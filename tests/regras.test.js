import test from 'node:test';import assert from 'node:assert/strict';
import {multiplicadorAtaque,converterPokemon,converterGolpe,converterTipo} from '../src/js/servicos/api.js';
import {tipoDoTexto,TIPOS,urlImagem} from '../src/js/util/dados.js';
test('tipo em português mapeado para slug da API',()=>{assert.equal(tipoDoTexto('Água'),'water');assert.equal(tipoDoTexto('fogo'),'fire');assert.equal(tipoDoTexto('Elétrico'),'electric')});
test('pode ter fraqueza x4 com combinação de dois tipos',()=>{
 const t={grass:{relacoes:{dobroDe:['fire','ice'],metadeDe:[],nuloDe:[]}},bug:{relacoes:{dobroDe:['fire'],metadeDe:[],nuloDe:[]}}};
 assert.equal(multiplicadorAtaque('fire',['grass','bug'],t),4);assert.equal(multiplicadorAtaque('ice',['grass','bug'],t),2);
});
test('imunidade zera multiplicador e resistência compensa fraqueza',()=>{
 const t={ground:{relacoes:{dobroDe:['water'],metadeDe:['poison'],nuloDe:['electric']}},flying:{relacoes:{dobroDe:['electric'],metadeDe:['grass'],nuloDe:['ground']}}};
 assert.equal(multiplicadorAtaque('ground',['ground','flying'],t),0);assert.equal(multiplicadorAtaque('electric',['ground','flying'],t),0);
});
test('normalizador de pokemon não expõe os nomes crus da resposta',()=>{
 const m=converterPokemon({id:25,name:'pikachu',sprites:{other:{'official-artwork':{front_default:'https://example.test/pikachu.png'}}},types:[{slot:1,type:{name:'electric'}}],stats:[{base_stat:90,stat:{name:'speed'}}],moves:[{move:{name:'thunderbolt'}}],height:4,weight:60});
 assert.equal(m.nome,'Pikachu');assert.equal(m.tipos[0],'electric');assert.equal(m.golpes[0].nome,'Thunderbolt');assert.equal(m.altura,.4);assert.equal(m.peso,6)
});
test('normalizador de tipo e golpes',()=>{const t=converterTipo({id:10,name:'fire',damage_relations:{double_damage_from:[{name:'water'}],half_damage_from:[],no_damage_from:[]},pokemon:[{pokemon:{name:'charmander',url:'https://pokeapi.co/api/v2/pokemon/4/'}}]});assert.equal(t.pokemons[0].id,4);assert.equal(t.relacoes.dobroDe[0],'water');assert.equal(converterGolpe({id:1,name:'fire-punch',type:{name:'fire'},power:75,accuracy:100,pp:15,damage_class:{name:'physical'}}).nome,'Fire Punch')});
