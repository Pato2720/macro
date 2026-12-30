(function(){
"use strict";
const $=s=>document.querySelector(s);

/* ---------- icons (drawn for this app; stroke style) ---------- */
const P={
  rings:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2"/>',
  flame:'<path d="M12 3c.5 3.5 4.5 5.5 4.5 10a4.5 4.5 0 0 1-9 0c0-2 1-3.5 2-4.5.3 1.5 1 2.5 2 3 0-3 .5-6 .5-8.5z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  chart:'<path d="M5 20V11M10 20V5M15 20v-7M20 20V9"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"/><circle cx="12" cy="12" r="7"/>',
  image:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 4.6-4.4a1.6 1.6 0 0 1 2.2 0L15 16.5l1.6-1.5a1.6 1.6 0 0 1 2.2 0l1.7 1.6"/>',
  barcode:'<path d="M4 7V5.5A1.5 1.5 0 0 1 5.5 4H7M17 4h1.5A1.5 1.5 0 0 1 20 5.5V7M20 17v1.5a1.5 1.5 0 0 1-1.5 1.5H17M7 20H5.5A1.5 1.5 0 0 1 4 18.5V17"/><path d="M8 8v8M11 8v8M13.5 8v8M16 8v8"/>',
  minus:'<path d="M5 12h14"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  camera:'<path d="M3.2 9.2A2.7 2.7 0 0 1 5.9 6.5h1.6l1.1-1.6c.35-.5.9-.8 1.5-.8h3.8c.6 0 1.15.3 1.5.8l1.1 1.6h1.6a2.7 2.7 0 0 1 2.7 2.7v8.1a2.7 2.7 0 0 1-2.7 2.7H5.9a2.7 2.7 0 0 1-2.7-2.7z"/><circle cx="12" cy="13.1" r="3.7"/>',
  text:'<path d="M5 6h14M5 11h14M5 16h9"/>',
  pencil:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  chevL:'<path d="M15 5l-7 7 7 7"/>',chevR:'<path d="M9 5l7 7-7 7"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  watch:'<rect x="6" y="6" width="12" height="12" rx="3.5"/><path d="M9 6l.6-3h4.8L15 6M9 18l.6 3h4.8L15 18M12 9.5V12l1.5 1"/>',
  sync:'<path d="M20 11a8 8 0 0 0-14.5-4.5M4 13a8 8 0 0 0 14.5 4.5"/><path d="M5 3v4h4M19 21v-4h-4"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  sparkle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  key:'<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M17 5l2 2M15 7l2 2"/>',
  box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  up:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
  down:'<path d="M12 4v12M7 11l5 5 5-5"/><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  scale:'<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M8.3 9.8a5.2 5.2 0 0 1 7.4 0L12 13z"/>',
  cloud:'<path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.2 4.7 4.7 0 0 0 7 18.5z"/>',
  target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  // meals
  desayuno:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 5v4M5.6 10.6l1.8 1.4M18.4 10.6l-1.8 1.4"/>',
  comida:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
  cena:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  colacion:'<path d="M12 8.5c-2.5-2.5-8-1.5-8 3.5 0 5 3.5 9 6 9 .8 0 1.2-.4 2-.4s1.2.4 2 .4c2.5 0 6-4 6-9 0-5-5.5-6-8-3.5z"/><path d="M12 8.5c0-2 1-4 3-5"/>',
  // workouts
  caminar:'<ellipse cx="9" cy="7.5" rx="2.6" ry="4.2"/><ellipse cx="15.5" cy="15.5" rx="2.6" ry="4.2"/>',
  correr:'<circle cx="15" cy="4.5" r="1.8"/><path d="M6 21l3.5-5 3 2 1-5.5M8 10.5l3-3 3.5 2 2.5 3H20M12.5 12.5L10 16"/>',
  bici:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l3 7M9 6h3"/>',
  fuerza:'<path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/>',
  hiit:'<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  yoga:'<circle cx="12" cy="5" r="2"/><path d="M12 8v5M4.5 11.5 12 13l7.5-1.5M7.5 20.5l4.5-7.5 4.5 7.5M5 20.5h14"/>',
  pilates:'<circle cx="6" cy="12" r="2"/><path d="M8 13l5 1 3-4 3 1M3 18h18"/>',
  natacion:'<circle cx="16" cy="6.5" r="2"/><path d="M5 12l4-3.5 3.5 2.5M2.5 16c2 0 2-1.3 4-1.3s2 1.3 4 1.3 2-1.3 4-1.3 2 1.3 4 1.3 2-1.3 3-1.3M2.5 20c2 0 2-1.3 4-1.3s2 1.3 4 1.3 2-1.3 4-1.3 2 1.3 4 1.3 2-1.3 3-1.3"/>',
  baile:'<path d="M9 18V5.5l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  eliptica:'<path d="M5 19c0-6.5 3.5-12.5 7-12.5S19 12.5 19 19M3 19h18M12 6.5V3"/>',
  otro:'<path d="M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z"/>'
};
function ic(n,cls){return `<svg class="ic ${cls||""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]||P.otro}</svg>`}
function paintIcons(root){(root||document).querySelectorAll("[data-ic]").forEach(el=>{el.outerHTML=ic(el.dataset.ic)})}

/* ---------- basics ---------- */
const MEALS=[["desayuno","Desayuno","--orange"],["comida","Comida","--yellow"],["cena","Cena","--indigo"],["colacion","Colación","--mint"]];
const DEFAULT_GOALS={kcal:2000,p:120,c:220,f:65,move:500};
const API="https://generativelanguage.googleapis.com/v1beta";
const S={date:startOfDay(new Date()),goals:{...DEFAULT_GOALS},day:{entries:[]},week:{},apiKey:"",model:"",addBurn:false,carry:false,weight:0,gh:null,profile:null,weights:[],tab:"hoy",trendRange:7};
try{const t=localStorage.getItem("macros-tab");if(t)S.tab=t}catch(e){}

function startOfDay(d){const x=new Date(d);x.setHours(0,0,0,0);return x}
function keyOf(d){return "d-"+d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function dateOfKey(k){const [y,m,d]=k.slice(2).split("-").map(Number);return new Date(y,m-1,d)}
function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x}
function isToday(d){return keyOf(d)===keyOf(new Date())}
function num(v){const n=parseFloat(String(v??"").replace(",","."));return isFinite(n)&&n>0?n:0}
function r0(n){return Math.round(n)}
function fmt(n){return r0(n).toLocaleString("es-MX")}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function guessMeal(){const h=new Date().getHours();return h<11?"desayuno":h<17?"comida":h<21?"cena":"colacion"}
/* Only messages about a problem or a missing field are shown: confirmations of something you just did stay quiet
   (the screen itself already shows the result). */
const QUIET=/^(Comida registrada|Cambios guardados|Registro (eliminado|borrado|descartado)|Peso guardado|Metas actualizadas|Listo\b|Calorías activas guardadas|Entrenamiento (guardado|eliminado)|Guardé |Sigo |Tu comida ya está analizada|Ya leí la tabla|Leyendo el código|Respaldo (guardado|importado|completo)|Restaurados |Actualizado$|Ya estaba al día|Reloj (conectado|desconectado)|Apple Salud (actualizado|desconectado)|Conectado a GitHub|Buscando actualizaciones|Lo que te pases|Cada día empieza|No se pudo analizar\. Toca \+)/;
function toast(t){if(QUIET.test(String(t)))return;const el=$("#toast");el.textContent=t;el.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove("on"),2600)}
function totalsOf(items,mult){const m=mult||1;return (items||[]).reduce((a,i)=>({kcal:a.kcal+num(i.kcal)*m,p:a.p+num(i.p)*m,c:a.c+num(i.c)*m,f:a.f+num(i.f)*m}),{kcal:0,p:0,c:0,f:0})}
function dayTotals(day){return ((day&&day.entries)||[]).reduce((a,e)=>{const t=totalsOf(e.items,e.mult);return{kcal:a.kcal+t.kcal,p:a.p+t.p,c:a.c+t.c,f:a.f+t.f}},{kcal:0,p:0,c:0,f:0})}
function dayLabel(d,long){
  if(isToday(d))return "Hoy";
  if(keyOf(d)===keyOf(addDays(new Date(),-1)))return "Ayer";
  return d.toLocaleDateString("es-MX",long?{weekday:"long",day:"numeric",month:"long"}:{weekday:"short",day:"numeric",month:"short"});
}
function darkenHex(hex,amt){const m=/^#?([0-9a-f]{6})$/i.exec(String(hex).trim());if(!m)return hex;const n=parseInt(m[1],16);
  return "#"+[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v*(1-amt)).toString(16).padStart(2,"0")).join("")}
function lightenHex(hex,amt){const m=/^#?([0-9a-f]{6})$/i.exec(String(hex).trim());if(!m)return hex;const n=parseInt(m[1],16);
  const ch=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v+(255-v)*amt));return "#"+ch.map(v=>v.toString(16).padStart(2,"0")).join("")}
function ringArc(cx,r,frac,color,w,key){
  const C=2*Math.PI*r,f=Math.max(0,frac);
  const track=`<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${color}" stroke-opacity=".22" stroke-width="${w}"/>`;
  // arcs start empty and are filled by animateIn(), from the value they showed last time
  const arc=(len,k,col)=>`<circle data-arc="${k}" data-to="${len} ${C}" cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${col||color}" stroke-width="${w}" stroke-linecap="round" style="stroke-dasharray:${len<=0.01?0:len} ${C}" transform="rotate(-90 ${cx} ${cx})"/>`;
  // an empty ring shows only its track: a zero-length round-capped arc would leave a dot
  if(f<=0.001){delete prevArc[key];delete prevArc[key+"o"];return track}
  let out=track+arc(C*Math.min(f,1),key);
  if(f>1){
    // over the goal: a second lap in a darker shade, so you can see how much extra it is,
    // with a soft shadow only just past its tip (like Apple Fitness)
    const o=Math.min(f-1,1),len=C*o,deg=360*o;
    const tip=Math.min(len,w*1.4),tipDeg=tip/C*360,off=(w*0.45)/C*360;
    out+=`<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="${w*0.9}" stroke-linecap="round" stroke-dasharray="${tip} ${C}" transform="rotate(${-90+deg-tipDeg+off} ${cx} ${cx})" style="filter:blur(${Math.max(1,w*0.12)}px)"/>`;
    out+=arc(len,key+"o",darkenHex(color,.42));
  }else delete prevArc[key+"o"];
  return out;
}
function ringsSVG(size,rings,key){
  const w=size*0.115,gap=size*0.018,cx=size/2;let r=cx-w/2,out="";
  rings.forEach((g,i)=>{out+=ringArc(cx,r,g.frac,g.color,w,(key||"r")+i);r-=w+gap});
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${out}</svg>`;
}
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()}

/* ---------- motion ---------- */
const REDUCE=matchMedia("(prefers-reduced-motion: reduce)").matches;
const prevArc={},prevNum={},prevBar={};
const raf2=fn=>requestAnimationFrame(()=>requestAnimationFrame(fn));
function cnt(k,v){v=r0(v);return `<span data-cnt="${k}" data-v="${v}">${fmt(prevNum[k]??v)}</span>`}
function animateNum(el,from,to,dur){
  if(REDUCE||from===to){el.textContent=fmt(to);return}
  dur=dur||700;const t0=performance.now();el.textContent=fmt(from);
  const step=t=>{const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=fmt(from+(to-from)*e);if(p<1&&el.isConnected)requestAnimationFrame(step)};
  requestAnimationFrame(step);
}
/* counts a number shown with 0 or 1 decimal from one value to another */
function tweenText(el,from,to,dec){
  const f=v=>dec?(Math.round(v*10)/10).toFixed(Math.round(to*10)%10===0&&Math.abs(v-to)<.05?0:1):String(Math.round(v));
  if(REDUCE||Math.abs(from-to)<(dec?.05:.5)){el.textContent=f(to);return}
  cancelAnimationFrame(el._tw);const t0=performance.now(),dur=320;
  const step=t=>{const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=f(from+(to-from)*e);if(p<1&&el.isConnected)el._tw=requestAnimationFrame(step)};
  el._tw=requestAnimationFrame(step);
  el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump");
}
/* Runs after every render: numbers count from their previous value, rings and bars fill from where they were. */
function animateIn(root){
  root.querySelectorAll("[data-arc]").forEach(c=>{
    const k=c.dataset.arc,to=c.dataset.to,C=to.split(" ")[1],from=prevArc[k]||("0 "+C);prevArc[k]=to;
    if(REDUCE||from===to){c.style.strokeDasharray=to;return}
    c.style.transition="none";c.style.strokeDasharray=from;
    raf2(()=>{c.style.transition="";c.style.strokeDasharray=to});
  });
  root.querySelectorAll("[data-bar]").forEach(i=>{
    const k=i.dataset.bar,to=+i.dataset.to,from=prevBar[k]??0;prevBar[k]=to;
    if(REDUCE||from===to){i.style.width=to+"%";return}
    i.style.transition="none";i.style.width=from+"%";
    raf2(()=>{i.style.transition="";i.style.width=to+"%"});
  });
  root.querySelectorAll("[data-cnt]").forEach(el=>{const k=el.dataset.cnt,to=+el.dataset.v,from=prevNum[k]??0;prevNum[k]=to;animateNum(el,from,to)});
}
function segHTML(id,opts,sel,style){
  const ix=Math.max(0,opts.findIndex(o=>String(o[0])===String(sel)));
  return `<div class="seg" id="${id}" style="--n:${opts.length};${style||""}"><i class="ind" style="transform:translateX(${ix*100}%)"></i>${opts.map(([v,l])=>`<button class="${String(v)===String(sel)?"on":""}" data-v="${v}">${l}</button>`).join("")}</div>`;
}
function bindSeg(id,cb){
  const el=document.getElementById(id);if(!el)return;
  el.onclick=e=>{const b=e.target.closest("button");if(!b)return;const bs=[...el.querySelectorAll("button")],ix=bs.indexOf(b);
    bs.forEach(x=>x.classList.toggle("on",x===b));el.querySelector(".ind").style.transform=`translateX(${ix*100}%)`;cb(b.dataset.v)};
}

/* ---------- no zoom: pinch or focusing a field (double tap is handled by touch-action) ---------- */
// Pinch zoom is blocked by Safari's own gesture events only. A global non-passive touchmove listener
// would make iOS wait for JavaScript on every scroll, which delays taps, so there is none.
["gesturestart","gesturechange"].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault()));
