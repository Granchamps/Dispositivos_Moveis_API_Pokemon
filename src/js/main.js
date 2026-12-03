import {rotas} from './rotas/rotas.js';import {renderizarMenu} from './navbar/navbar.js';import {render} from './util/dom.js';
let serial=0;
export function rotaAtual(){const hash=window.location.hash.slice(1)||'/';const [path,query='']=hash.split('?');return {path,query:new URLSearchParams(query)};}
export async function navegar(){const atual=++serial;const {path,query}=rotaAtual();const rota=rotas.find(r=>r.caminho.test(path));const match=path.match(rota.caminho)||[];renderizarMenu(path);render('<section class="state"><h2>Carregando...</h2></section>');try{await rota.render({params:match.slice(1),query,ativo:()=>atual===serial});}catch(err){if(atual===serial)render(`<div class="state"><h2>Erro inesperado</h2><p>${String(err.message).replaceAll('<','&lt;')}</p><a href="#/" class="btn btn-primary">Início</a></div>`)}if(atual===serial)document.querySelector('#app').scrollTop=0;}
window.addEventListener('hashchange',navegar);window.addEventListener('DOMContentLoaded',navegar);
