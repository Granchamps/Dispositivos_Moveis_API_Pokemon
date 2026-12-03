// Recurso NATIVO exigido: Capacitor Preferences guarda os Pokémon favoritos no aparelho.
// No navegador, o plugin oferece fallback localStorage. Sem pedido de permissão ao usuário.
import { Preferences } from '@capacitor/preferences';
const KEY='pokedex-favoritos-v1';
export async function listarFavoritos(){try{const {value}=await Preferences.get({key:KEY});const data=JSON.parse(value||'[]');return Array.isArray(data)?data:[]}catch{return []}}
export async function ehFavorito(id){return (await listarFavoritos()).some(p=>p.id===Number(id))}
export async function alternarFavorito(p){const atual=await listarFavoritos();const index=atual.findIndex(x=>x.id===Number(p.id));const escolhido=index<0;if(escolhido)atual.unshift({id:p.id,nome:p.nome,imagem:p.imagem,tipos:p.tipos});else atual.splice(index,1);await Preferences.set({key:KEY,value:JSON.stringify(atual)});return escolhido}
