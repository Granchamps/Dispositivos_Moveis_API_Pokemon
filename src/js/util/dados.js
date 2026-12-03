export const TIPOS=['normal','fire','water','electric','grass','ice','fighting','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','fairy'];
export const NOMES_TIPOS={normal:'Normal',fire:'Fogo',water:'Água',electric:'Elétrico',grass:'Planta',ice:'Gelo',fighting:'Lutador',poison:'Venenoso',ground:'Terra',flying:'Voador',psychic:'Psíquico',bug:'Inseto',rock:'Pedra',ghost:'Fantasma',dragon:'Dragão',dark:'Sombrio',steel:'Aço',fairy:'Fada'};
const ALIASES={'fogo':'fire','agua':'water','água':'water','planta':'grass','grama':'grass','eletrico':'electric','elétrico':'electric','psiquico':'psychic','psíquico':'psychic','terra':'ground','veneno':'poison','voador':'flying','lutador':'fighting','pedra':'rock','fantasma':'ghost','dragao':'dragon','dragão':'dragon','sombrio':'dark','aço':'steel','aco':'steel','fada':'fairy','inseto':'bug','gelo':'ice','normal':'normal'};
export const nomeTipo=t=>NOMES_TIPOS[t]||t;
export const tipoDoTexto=t=>{const s=String(t||'').trim().toLocaleLowerCase('pt-BR');return TIPOS.includes(s)?s:(ALIASES[s]||null)};
export const formatarNome=t=>String(t||'').split('-').map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' ');
export const urlImagem=id=>id?`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`:'';
export const hora=t=>t?new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'—';
export function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export const chip=t=>`<span class="type-chip type-${escapeHtml(t)}">${escapeHtml(nomeTipo(t))}</span>`;
export function notaOffline(time){return `<div class="notice offline" role="status">📴 Sem internet: exibindo dados salvos de ${hora(time)}. As imagens precisam ter sido carregadas anteriormente para aparecer offline.</div>`;}
