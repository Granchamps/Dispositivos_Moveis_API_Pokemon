import test from 'node:test';
import assert from 'node:assert/strict';
import {converterGeracao,filtrarOrdenarCandidatos,agruparPorGeracao,pesquisarVantagens} from '../src/js/servicos/api.js';

test('normaliza catálogo de espécies usando a geração declarada pela API',()=>{
 const entrada={id:9,pokemon_species:[{name:'sprigatito',url:'https://pokeapi.co/api/v2/pokemon-species/906/'},{name:'quaxly',url:'https://pokeapi.co/api/v2/pokemon-species/912/'}]};
 const g=converterGeracao(entrada);
 assert.equal(g.id,9);assert.deepEqual(g.especies.map(x=>x.id),[906,912]);
});
const lista=[{id:4,nome:'Charmander',geracao:1,vantagem:2},{id:155,nome:'Cyndaquil',geracao:2,vantagem:2},{id:909,nome:'Fuecoco',geracao:9,vantagem:2},{id:5,nome:'Charmeleon',geracao:1,vantagem:2}];
test('filtra por geração e por intervalo de IDs',()=>{
 assert.deepEqual(filtrarOrdenarCandidatos(lista,{geracao:'1'}).map(x=>x.id),[4,5]);
 assert.deepEqual(filtrarOrdenarCandidatos(lista,{idMin:'150',idMax:'909'}).map(x=>x.id),[155,909]);
});
test('ordena por nome, ID reverso e agrupa por geração',()=>{
 assert.deepEqual(filtrarOrdenarCandidatos(lista,{ordem:'nome'}).map(x=>x.nome),['Charmander','Charmeleon','Cyndaquil','Fuecoco']);
 assert.deepEqual(filtrarOrdenarCandidatos(lista,{ordem:'id-desc'}).map(x=>x.id),[909,155,5,4]);
 const grupos=agruparPorGeracao(lista,[{id:1,nome:'Geração 1'},{id:2,nome:'Geração 2'},{id:9,nome:'Geração 9'}]);
 assert.deepEqual(grupos.map(g=>g.itens.length),[2,1,1]);
});

test('não limita os candidatos à primeira geração nem aos seis primeiros',async()=>{
 const cache=new Map();globalThis.localStorage={getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,String(v))};
 Object.defineProperty(globalThis,'navigator',{value:{onLine:true},configurable:true});
 const spec=id=>({name:`species-${id}`,url:`https://pokeapi.co/api/v2/pokemon-species/${id}/`});
 const pokemon=id=>({name:`species-${id}`,url:`https://pokeapi.co/api/v2/pokemon/${id}/`});
 const gen=id=>({id,pokemon_species:[spec(id===1?4:100+id*100)]});
 const rel=(double_damage_from=[])=>({double_damage_from:double_damage_from.map(name=>({name})),half_damage_from:[],no_damage_from:[]});
 const type=(name,damage_relations,pokemons=[])=>({id:name==='grass'?12:10,name,damage_relations,pokemon:pokemons.map(p=>({pokemon:p}))});
 const fixtures=new Map([
  ['pokemon/1',{id:1,name:'bulbasaur',sprites:{front_default:'img'},types:[{slot:1,type:{name:'grass'}}],stats:[],moves:[],height:7,weight:69}],
  ['type/grass',type('grass',rel(['fire']))],
  ['type/fire',type('fire',rel(),[pokemon(4),...Array.from({length:8},(_,i)=>pokemon(100+(i+2)*100))])],
  ['generation/?limit=100',{results:Array.from({length:9},(_,i)=>({name:`generation-${i+1}`,url:`https://pokeapi.co/api/v2/generation/${i+1}/`}))}],
  ...Array.from({length:9},(_,i)=>[`generation/${i+1}`,gen(i+1)])
 ]);
 const original=globalThis.fetch;
 globalThis.fetch=async url=>{const endpoint=url.replace('https://pokeapi.co/api/v2/','');return fixtures.has(endpoint)?{ok:true,status:200,json:async()=>fixtures.get(endpoint)}:{ok:false,status:404}};
 try{
  const dados=await pesquisarVantagens('1','pokemon');
  assert.equal(dados.geracoes.length,9);
  assert.ok(dados.candidatos.some(p=>p.geracao===9),'Geração 9 deve aparecer');
  assert.ok(dados.candidatos.length>6,'Deve apresentar mais de seis candidatos');
  assert.ok(dados.candidatos.every(p=>p.imagem.includes('official-artwork')));
 }finally{globalThis.fetch=original;}
});
