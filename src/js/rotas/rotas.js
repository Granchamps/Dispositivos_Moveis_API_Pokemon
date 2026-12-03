import {inicio} from '../paginas/inicio/inicio.js';import {resultados} from '../paginas/resultados/resultados.js';import {detalhe} from '../paginas/detalhe/detalhe.js';import {favoritos} from '../paginas/favoritos/favoritos.js';import {sobre} from '../paginas/sobre/sobre.js';import {naoEncontrada} from '../paginas/nao-encontrada/nao-encontrada.js';
// Lista única: menu e roteador usam este mesmo array. find() no main.js.
export const rotas=[
 {caminho:/^\/$/,nome:'Início',icone:'⌂',href:'#/',menu:true,render:inicio},
 {caminho:/^\/resultados\/?$/,nome:'Resultados',icone:'☷',href:'#/resultados',menu:true,render:resultados},
 {caminho:/^\/detalhe\/(\d+)\/?$/,nome:'Detalhe',icone:'◎',href:null,menu:false,render:detalhe},
 {caminho:/^\/favoritos\/?$/,nome:'Favoritos',icone:'♡',href:'#/favoritos',menu:true,render:favoritos},
 {caminho:/^\/sobre\/?$/,nome:'Sobre',icone:'ⓘ',href:'#/sobre',menu:true,render:sobre},
 {caminho:/.*/,nome:'Não encontrada',menu:false,render:naoEncontrada}
];
