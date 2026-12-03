import {rotas} from '../rotas/rotas.js';
export function renderizarMenu(path){document.querySelector('#menu').innerHTML=rotas.filter(r=>r.menu).map(r=>`<a class="nav-link ${path===(r.href.slice(1))?'active':''}" href="${r.href}" ${path===(r.href.slice(1))?'aria-current="page"':''}><span class="nav-icon" aria-hidden="true">${r.icone}</span>${r.nome}</a>`).join('');}
