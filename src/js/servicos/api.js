// A1: ESTE É O ÚNICO ARQUIVO COM FETCH EM TODO O PROJETO.
// A2: chamadas async/await/try/catch e conversão de JSON bruto para modelo do aplicativo.
import {lerCache,gravarCache,marcarAtualizacao} from './cache.js';
import {TIPOS,formatarNome,urlImagem,tipoDoTexto} from '../util/dados.js';
const BASE='https://pokeapi.co/api/v2';
export class ErroAPI extends Error{constructor(mensagem,tipo='erro'){super(mensagem);this.tipo=tipo}}
export async function consultar(endpoint,{forcar=false}={}){
  const salvo=lerCache(endpoint);if(typeof navigator!=='undefined'&&!navigator.onLine){if(salvo)return {...salvo,offline:true};throw new ErroAPI('Você está sem internet e não há dados armazenados para esta consulta.','offline')}
  // A consulta volta para a rede a cada busca; cache entra se houver desconexão/falha de conexão.
  try{
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);
    let response;try{response=await fetch(`${BASE}/${endpoint}`,{signal:controller.signal,headers:{Accept:'application/json'}})}finally{clearTimeout(timer)}
    if(response.status===404)throw new ErroAPI('Nada encontrado para esta pesquisa.','vazio');
    if(!response.ok)throw new ErroAPI(`Falha na PokéAPI (HTTP ${response.status}).`);
    const data=await response.json();gravarCache(endpoint,data);marcarAtualizacao();return {data,time:Date.now(),offline:false};
  }catch(erro){
    if(erro instanceof ErroAPI&&erro.tipo==='vazio')throw erro;
    // Se a rede caiu no meio da requisição, usa a última resposta com horário.
    const offline=typeof navigator!=='undefined'&&!navigator.onLine;
    if(salvo&&(offline||erro instanceof TypeError||erro.name==='AbortError'))return {...salvo,offline:true};
    if(erro.name==='AbortError')throw new ErroAPI('Tempo limite de conexão excedido. Tente novamente.');
    if(offline||erro instanceof TypeError)throw new ErroAPI('Sem internet e sem dados salvos para esta pesquisa.','offline');
    throw erro instanceof ErroAPI?erro:new ErroAPI('A API não respondeu. Tente novamente.');
  }
}
export function converterPokemon(p){return {id:p.id,nome:formatarNome(p.name),slug:p.name,imagem:p.sprites?.other?.['official-artwork']?.front_default||p.sprites?.front_default||urlImagem(p.id),tipos:(p.types||[]).sort((a,b)=>a.slot-b.slot).map(x=>x.type.name),atributos:(p.stats||[]).map(s=>({nome:s.stat.name,valor:s.base_stat})),golpes:(p.moves||[]).map(m=>({slug:m.move.name,nome:formatarNome(m.move.name)})),altura:p.height/10,peso:p.weight/10};}
export function converterTipo(t){return {id:t.id,nome:t.name,relacoes:{dobroDe:t.damage_relations.double_damage_from.map(x=>x.name),metadeDe:t.damage_relations.half_damage_from.map(x=>x.name),nuloDe:t.damage_relations.no_damage_from.map(x=>x.name)},pokemons:(t.pokemon||[]).map(x=>({nome:x.pokemon.name,id:Number(x.pokemon.url.match(/\/pokemon\/(\d+)\//)?.[1]||0)})).filter(p=>p.id>0)};}
export function converterGolpe(g){return {id:g.id,nome:formatarNome(g.name),tipo:g.type?.name||'normal',poder:g.power,precisao:g.accuracy,pp:g.pp,categoria:g.damage_class?.name||'status'};}
export async function buscarPokemon(nome){const identificador=encodeURIComponent(String(nome).trim().toLocaleLowerCase('en-US'));const r=await consultar(`pokemon/${identificador}`);return {item:converterPokemon(r.data),offline:r.offline,time:r.time};}
export async function buscarTipo(nome){const slug=tipoDoTexto(nome)||nome;const r=await consultar(`type/${encodeURIComponent(slug)}`);return {item:converterTipo(r.data),offline:r.offline,time:r.time};}
export async function buscarGolpe(nome){const r=await consultar(`move/${encodeURIComponent(nome)}`);return {item:converterGolpe(r.data),offline:r.offline,time:r.time};}
// O fator defensivo é multiplicativo: duas fraquezas x2 dão x4; resistência x0.5 pode compensar x2.
export function multiplicadorAtaque(tipoAtaque,defensores,relacoes){let fator=1;for(const defensor of defensores){const r=relacoes[defensor];if(!r)continue;if(r.relacoes.nuloDe.includes(tipoAtaque))return 0;if(r.relacoes.dobroDe.includes(tipoAtaque))fator*=2;if(r.relacoes.metadeDe.includes(tipoAtaque))fator*=.5;}return fator;}
// Catálogo completo de espécies: o endpoint generation/{id} declara a geração
// de estreia. Não se infere geração a partir de faixas fixas de IDs.
export function converterGeracao(g){return {id:g.id,nome:`Geração ${g.id}`,especies:(g.pokemon_species||[]).map(x=>({nome:x.name,id:Number(x.url.match(/\/pokemon-species\/(\d+)\//)?.[1]||0)})).filter(x=>x.id>0)};}
export async function buscarCatalogo(){
  const indice=await consultar('generation/?limit=100');
  const entradas=(indice.data.results||[]).map(x=>({id:Number(x.url.match(/\/generation\/(\d+)\//)?.[1]||0)})).filter(x=>x.id>0).sort((a,b)=>a.id-b.id);
  const dados=await Promise.all(entradas.map(async x=>{const r=await consultar(`generation/${x.id}`);return {item:converterGeracao(r.data),offline:r.offline,time:r.time}}));
  const especies=new Map();let offline=indice.offline;let time=indice.time;
  const geracoes=dados.map(r=>{offline||=r.offline;time=Math.min(time,r.time);for(const e of r.item.especies)especies.set(e.id,{...e,geracao:r.item.id});return {id:r.item.id,nome:r.item.nome,quantidade:r.item.especies.length}});
  return {especies,geracoes,offline,time};
}
// Catálogo leve para as listas suspensas da tela inicial (sem centenas de /pokemon).
export async function listarEspecies(){const r=await buscarCatalogo();return {itens:[...r.especies.values()].sort((a,b)=>a.id-b.id),geracoes:r.geracoes,offline:r.offline,time:r.time};}
export function filtrarOrdenarCandidatos(candidatos,{geracao='todas',idMin='',idMax='',ordem='id'}={}){
  const minimo=idMin===''?0:Number(idMin),maximo=idMax===''?Infinity:Number(idMax);
  return candidatos.filter(x=>(geracao==='todas'||x.geracao===Number(geracao))&&x.id>=minimo&&x.id<=maximo).sort((a,b)=>ordem==='nome'?a.nome.localeCompare(b.nome,'pt-BR')||a.id-b.id:ordem==='id-desc'?b.id-a.id:ordem==='vantagem'?b.vantagem-a.vantagem||a.id-b.id:a.id-b.id);
}
export function agruparPorGeracao(candidatos,geracoes){return geracoes.map(g=>({...g,itens:candidatos.filter(p=>p.geracao===g.id)})).filter(g=>g.itens.length);}
export async function pesquisarVantagens(termo,modo){
  let alvo,defensores,offline=false,time=Date.now();
  if(modo==='tipo') {const r=await buscarTipo(termo);alvo={nome:r.item.nome,tipos:[r.item.nome],id:null};defensores=[r.item.nome];offline||=r.offline;time=Math.min(time,r.time)}
  else {const r=await buscarPokemon(termo);alvo=r.item;defensores=r.item.tipos;offline||=r.offline;time=Math.min(time,r.time)}
  const relacoes={};const defensivas=await Promise.all(defensores.map(t=>buscarTipo(t)));
  defensivas.forEach((r,i)=>{relacoes[defensores[i]]=r.item;offline||=r.offline;time=Math.min(time,r.time)});
  const fraquezas=TIPOS.map(tipo=>({tipo,multiplicador:multiplicadorAtaque(tipo,defensores,relacoes)})).filter(x=>x.multiplicador>1).sort((a,b)=>b.multiplicador-a.multiplicador||a.tipo.localeCompare(b.tipo));
  // Todas as fraquezas, todas as gerações: sem limites artificiais de ID/candidatos.
  // As listas da PokéAPI são consultadas por tipo; detalhes individuais são abertos sob demanda.
  if(!fraquezas.length)return {alvo,defensores,fraquezas,candidatos:[],geracoes:[],offline,time};
  const [catalogo,...fontes]=await Promise.all([buscarCatalogo(),...fraquezas.map(f=>buscarTipo(f.tipo))]);
  offline||=catalogo.offline;time=Math.min(time,catalogo.time);
  const encontrados=new Map();
  fontes.forEach((r,i)=>{
    offline||=r.offline;time=Math.min(time,r.time);
    const f=fraquezas[i];
    for(const p of r.item.pokemons){
      const especie=catalogo.especies.get(p.id);
      // Filtra variedades especiais de IDs distintos e mantém a espécie canônica.
      if(!especie||p.id===alvo.id)continue;
      const atual=encontrados.get(p.id);
      if(!atual||f.multiplicador>atual.vantagem){
        encontrados.set(p.id,{id:p.id,slug:p.nome,nome:formatarNome(p.nome),imagem:urlImagem(p.id),geracao:especie.geracao,
          tipoRecomendado:f.tipo,vantagem:f.multiplicador,tipos:[f.tipo],tipoParcial:true});
      }
    }
  });
  return {alvo,defensores,fraquezas,candidatos:[...encontrados.values()].sort((a,b)=>a.id-b.id),geracoes:catalogo.geracoes,offline,time};
}
