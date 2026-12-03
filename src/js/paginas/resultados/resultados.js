import {render,on} from '../../util/dom.js';
import {pesquisarVantagens,filtrarOrdenarCandidatos,agruparPorGeracao} from '../../servicos/api.js';
import {gravarUltimaBusca,ultimaBusca} from '../../servicos/cache.js';
import {chip,escapeHtml,notaOffline,nomeTipo} from '../../util/dados.js';
import {carregando,estadoVazio,estadoErro} from '../../componentes/estados.js';
import {cartaoPokemon} from '../../componentes/cartao.js';
import {listarFavoritos,alternarFavorito} from '../../servicos/favoritos.js';
const TAMANHO_PAGINA=12;
export async function resultados({query,ativo}){
 const anterior=ultimaBusca(),modo=query.get('modo')||anterior?.modo||'pokemon',termo=query.get('termo')||anterior?.termo||'';
 if(!termo){render(estadoVazio('Nenhuma pesquisa realizada','Volte ao início e informe um Pokémon ou tipo.'));return}
 gravarUltimaBusca({modo,termo});
 render(`<header class="page-heading"><div><p class="eyebrow">Pesquisa de vantagens</p><h1>Resultados</h1><p class="muted">Buscando: <strong>${escapeHtml(termo)}</strong></p></div><a href="#/" class="btn btn-outline btn-small">Nova busca</a></header>${carregando()}`);
 let dados;try{dados=await pesquisarVantagens(termo,modo)}catch(err){if(!ativo())return;render(`<h1>Resultados</h1>${estadoErro(err)}`);on('#tentar-novamente','click',()=>resultados({query,ativo}));return}if(!ativo())return;
 const cab=`<header class="page-heading"><div><p class="eyebrow">Análise de tipos</p><h1>Contra ${escapeHtml(dados.alvo.nome)}</h1><div class="chips">${dados.defensores.map(chip).join('')}</div></div><a href="#/" class="btn btn-outline btn-small">Nova busca</a></header>`;
 const alvo=dados.alvo.id?`<section class="target-section"><h2 class="section-title">🎯 Pokémon pesquisado</h2><div class="card-list target-card">${cartaoPokemon(dados.alvo)}</div></section>`:`<section class="panel"><h2>Tipo escolhido: ${escapeHtml(nomeTipo(dados.alvo.nome))}</h2><p>Os resultados abaixo consideram os Pokémon que possuem tipos de ataque vantajosos contra esse tipo.</p></section>`;
 const opcoesGeracoes=dados.geracoes.map(g=>`<option value="${g.id}">${escapeHtml(g.nome)}</option>`).join('');
 render(`${cab}${dados.offline?notaOffline(dados.time):''}${alvo}<section class="panel summary"><h2>⚔️ Tipos de ataque recomendados</h2>${dados.fraquezas.length?`<div class="weakness-list">${dados.fraquezas.map(x=>`<div class="weakness">${chip(x.tipo)}<strong>${x.multiplicador}×</strong></div>`).join('')}</div>`:'<p>Não foram encontradas fraquezas de tipo.</p>'}<p class="muted">A vantagem representa o dano do tipo do golpe. Não garante vitória em batalha.</p></section><section class="panel filter-panel"><h2>Explorar as gerações</h2><div class="filter-fields"><label class="field">Geração<select id="filtro-geracao"><option value="todas">Todas as gerações</option>${opcoesGeracoes}</select></label><label class="field">ID mínimo<input id="id-min" type="number" min="1" placeholder="Ex.: 152"/></label><label class="field">ID máximo<input id="id-max" type="number" min="1" placeholder="Ex.: 386"/></label><label class="field">Ordenar<select id="ordenar"><option value="id">ID crescente</option><option value="id-desc">ID decrescente</option><option value="nome">Ordem alfabética (A–Z)</option><option value="vantagem">Maior vantagem</option></select></label></div><button id="limpar-filtros" class="btn btn-outline btn-small">Limpar filtros</button><p id="quantidade-resultados" class="muted" role="status"></p></section><section id="resultado-geracoes" aria-live="polite"></section>`);
 const limites=new Map();const root=document.querySelector('#resultado-geracoes');
 let favoritos=await listarFavoritos();if(!ativo())return;
 function montar(){
  if(!ativo())return;
  const filtros={geracao:document.querySelector('#filtro-geracao').value,idMin:document.querySelector('#id-min').value,idMax:document.querySelector('#id-max').value,ordem:document.querySelector('#ordenar').value};
  const itens=filtrarOrdenarCandidatos(dados.candidatos,filtros);
  document.querySelector('#quantidade-resultados').textContent=`${itens.length} Pokémon encontrados em ${new Set(itens.map(x=>x.geracao)).size} gerações.`;
  const grupos=agruparPorGeracao(itens,dados.geracoes);
  root.innerHTML=grupos.length?grupos.map(g=>{
    const qtd=limites.get(g.id)||TAMANHO_PAGINA,visiveis=g.itens.slice(0,qtd);
    return `<section class="generation-section" data-generation="${g.id}"><div class="generation-header"><div><h2>${escapeHtml(g.nome)}</h2><p>${g.itens.length} Pokémon com vantagem</p></div><span class="generation-count">${visiveis.length} de ${g.itens.length}</span></div><div class="card-list">${visiveis.map(cartaoPokemon).join('')}</div>${qtd<g.itens.length?`<button type="button" class="btn btn-secondary more-results" data-more="${g.id}">Mostrar mais ${Math.min(TAMANHO_PAGINA,g.itens.length-qtd)} desta geração</button>`:''}</section>`;
  }).join(''):estadoVazio('Nenhum Pokémon neste filtro','Altere a geração ou o intervalo de IDs para ver outras opções.');
  // O cartão do alvo também participa dos favoritos; todas as opções têm detalhe por ID.
  document.querySelectorAll('[data-fav]').forEach(botao=>{
    const id=Number(botao.dataset.fav),p=id===dados.alvo.id?dados.alvo:itens.find(x=>x.id===id);
    if(!p)return;
    botao.textContent=favoritos.some(x=>x.id===id)?'♥':'♡';
    botao.onclick=async()=>{try{await alternarFavorito(p);favoritos=await listarFavoritos();if(ativo())montar()}catch{alert('Não foi possível alterar o favorito.')}};
  });
  document.querySelectorAll('[data-more]').forEach(botao=>botao.addEventListener('click',()=>{
    const id=Number(botao.dataset.more);limites.set(id,(limites.get(id)||TAMANHO_PAGINA)+TAMANHO_PAGINA);montar();
  }));
 }
 const resetar=()=>{limites.clear();montar()};
 for(const id of ['#filtro-geracao','#ordenar'])on(id,'change',resetar);
 for(const id of ['#id-min','#id-max'])on(id,'input',resetar);
 on('#limpar-filtros','click',()=>{document.querySelector('#filtro-geracao').value='todas';document.querySelector('#ordenar').value='id';document.querySelector('#id-min').value='';document.querySelector('#id-max').value='';resetar()});
 montar();
}
