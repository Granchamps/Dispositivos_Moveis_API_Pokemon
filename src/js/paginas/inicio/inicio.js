import {render,on} from '../../util/dom.js';
import {TIPOS,chip,escapeHtml,formatarNome} from '../../util/dados.js';
import {ultimaBusca} from '../../servicos/cache.js';
import {listarEspecies} from '../../servicos/api.js';
export async function inicio({ativo=()=>true}={}){
 const ultima=ultimaBusca();
 render(`<section class="hero"><span class="hero-dot">⚡ EXPLORE • APRENDA • COMPARE</span><h1>Qual Pokémon vence esse tipo?</h1><p>Pesquise um adversário ou escolha um tipo. Descubra as vantagens de ataque e explore Pokémon de todas as gerações, com imagens e golpes.</p><div class="hero-monster" aria-hidden="true">◓</div></section><section class="panel search-panel"><h2>Comece a pesquisa</h2><form id="busca" class="search-form"><div class="input-row"><label class="field">O que pesquisar?<select id="modo"><option value="pokemon">Nome ou ID do Pokémon</option><option value="tipo">Tipo do Pokémon</option></select></label><label class="field">Pesquisa<input id="termo" type="search" required placeholder="Ex.: bulbasaur ou 1" autocomplete="off" maxlength="80"/></label></div><button class="btn btn-primary" type="submit">🔎 Descobrir vantagens</button></form><h3 class="section-title">Ou selecione um tipo</h3><div class="quick-types">${TIPOS.map(t=>`<button class="quick-type" data-tipo="${t}">${chip(t)}</button>`).join('')}</div>${ultima?`<p class="footer-note">Última consulta: <a class="link-text" href="#/resultados?modo=${encodeURIComponent(ultima.modo)}&termo=${encodeURIComponent(ultima.termo)}">${escapeHtml(ultima.termo)}</a></p>`:''}</section><section class="panel browse-panel"><h2>Escolher Pokémon pela lista</h2><p class="muted">Carregue o catálogo para selecionar um Pokémon por geração, ID ou ordem alfabética, sem precisar digitar o nome.</p><button id="carregar-catalogo" class="btn btn-secondary">Carregar lista de Pokémon</button><div id="catalogo-controles" aria-live="polite"></div></section><p class="footer-note">Dados de <a class="link-text" href="https://pokeapi.co" target="_blank" rel="noopener noreferrer">PokéAPI</a> • Imagens da PokéAPI/sprites • Sem simulação de batalhas.</p>`);
 on('#busca','submit',event=>{event.preventDefault();const modo=document.querySelector('#modo').value;const termo=document.querySelector('#termo').value.trim();if(termo)location.hash=`#/resultados?modo=${encodeURIComponent(modo)}&termo=${encodeURIComponent(termo)}`});
 document.querySelectorAll('[data-tipo]').forEach(b=>b.addEventListener('click',()=>{location.hash=`#/resultados?modo=tipo&termo=${encodeURIComponent(b.dataset.tipo)}`}));
 on('#carregar-catalogo','click',async()=>{
  const botao=document.querySelector('#carregar-catalogo');botao.disabled=true;botao.textContent='Carregando gerações…';
  let catalogo;try{catalogo=await listarEspecies()}catch(err){if(!ativo())return;botao.disabled=false;botao.textContent='Tentar carregar novamente';document.querySelector('#catalogo-controles').textContent=`Não foi possível carregar o catálogo: ${err.message}`;return}if(!ativo())return;
  botao.hidden=true;
  document.querySelector('#catalogo-controles').innerHTML=`<div class="browse-fields"><label class="field">Geração<select id="catalogo-geracao"><option value="todas">Todas</option>${catalogo.geracoes.map(g=>`<option value="${g.id}">${escapeHtml(g.nome)}</option>`).join('')}</select></label><label class="field">Ordem<select id="catalogo-ordem"><option value="id">ID crescente</option><option value="id-desc">ID decrescente</option><option value="nome">Alfabética A–Z</option></select></label><label class="field">Pokémon<select id="catalogo-pokemon"></select></label></div><button id="pesquisar-selecionado" class="btn btn-primary" type="button">Pesquisar Pokémon selecionado</button><p id="catalogo-status" class="muted"></p>`;
  const preencher=()=>{
   const gen=document.querySelector('#catalogo-geracao').value,ordem=document.querySelector('#catalogo-ordem').value;
   const itens=catalogo.itens.filter(x=>gen==='todas'||x.geracao===Number(gen)).sort((a,b)=>ordem==='nome'?a.nome.localeCompare(b.nome,'pt-BR'):ordem==='id-desc'?b.id-a.id:a.id-b.id);
   document.querySelector('#catalogo-pokemon').innerHTML=itens.map(x=>`<option value="${x.id}">#${String(x.id).padStart(4,'0')} ${escapeHtml(formatarNome(x.nome))}</option>`).join('');
   document.querySelector('#catalogo-status').textContent=`${itens.length} espécies disponíveis. ${catalogo.offline?'Catálogo em cache (sem internet).':''}`;
  };
  on('#catalogo-geracao','change',preencher);on('#catalogo-ordem','change',preencher);
  on('#pesquisar-selecionado','click',()=>{const id=document.querySelector('#catalogo-pokemon').value;if(id)location.hash=`#/resultados?modo=pokemon&termo=${id}`});preencher();
 });
}
