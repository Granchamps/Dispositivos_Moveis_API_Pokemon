// A4: cache da última resposta de cada consulta. Não é o recurso nativo avaliado.
const PREFIX='pokedex-cache-v1:';const LAST='pokedex-last-search-v1';
export function lerCache(key){try{const t=JSON.parse(localStorage.getItem(PREFIX+key));return t&&t.data? t:null}catch{return null}}
export function gravarCache(key,data){try{localStorage.setItem(PREFIX+key,JSON.stringify({data,time:Date.now()}))}catch{/* armazenamento cheio */}}
export function ultimaBusca(){try{return JSON.parse(localStorage.getItem(LAST)||'null')}catch{return null}}
export function gravarUltimaBusca(search){try{localStorage.setItem(LAST,JSON.stringify(search))}catch{}}
export function ultimaAtualizacao(){try{return Number(localStorage.getItem('pokedex-ultima-atualizacao')||0)}catch{return 0}}
export function marcarAtualizacao(){try{localStorage.setItem('pokedex-ultima-atualizacao',String(Date.now()))}catch{}}
