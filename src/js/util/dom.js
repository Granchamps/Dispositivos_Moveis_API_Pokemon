export const app=()=>document.querySelector('#app');
export const render=html=>{app().innerHTML=html;};
export const on=(selector,event,handler)=>{const el=app().querySelector(selector);if(el)el.addEventListener(event,handler);return el};
