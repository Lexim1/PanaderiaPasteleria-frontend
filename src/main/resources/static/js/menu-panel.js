'use strict';
(()=>{
 const boton=document.querySelector('.menu-movil'), menu=document.querySelector('.panel-menu');
 if(!boton||!menu)return;
 document.body.append(boton);
 const cerrar=()=>{document.body.classList.remove('menu-abierto');boton.setAttribute('aria-expanded','false');};
 boton.addEventListener('click',()=>{const abierto=document.body.classList.toggle('menu-abierto');boton.setAttribute('aria-expanded',String(abierto));});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')cerrar();});
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!boton.contains(e.target))cerrar();});
 menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',cerrar));
})();
