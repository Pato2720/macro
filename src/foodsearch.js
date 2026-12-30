/* ---------- food database search ----------
   About 460 common foods and Mexican dishes, built into the app (src/foods.js): no AI, no internet, instant.
   The ones you log most often come first next time. */
const FOOD_CATS=["Platillos mexicanos","Tortillas y pan","Cereales y granos","Leguminosas","Huevo","Pollo y pavo","Carnes","Embutidos",
  "Pescados y mariscos","Lácteos","Quesos","Frutas","Verduras","Grasas y semillas","Bebidas","Dulces y botanas","Salsas y condimentos","Comida rápida"];
let FOODUSE=null;        // name -> {n, ts, mode, amt}
let fsState={q:"",cat:""};
async function loadFoodUse(){if(!FOODUSE)FOODUSE=(await DB.get("alimentos_uso"))||{};return FOODUSE}
async function noteFoodUse(name,last){await loadFoodUse();const u=FOODUSE[name]||{n:0};FOODUSE[name]={n:u.n+1,ts:Date.now(),mode:last.mode,amt:last.amt};await DB.set("alimentos_uso",FOODUSE)}
function foldTxt(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function foodProd(f){return{code:"f:"+f[0],name:f[0],brand:"",unit:f[7],per100:{kcal:f[3],p:f[4],c:f[5],f:f[6]},portions:f[8],recipe:!!f[9],src:"base",cat:f[2]}}
function searchFoods(q){
  const toks=foldTxt(q).split(/\s+/).filter(Boolean);if(!toks.length)return[];
  const out=[];
  for(const f of FOODS){
    const words=f[1].split(/[\s/(),.-]+/);
    let score=0,ok=true;
    for(const t of toks){
      if(words.some(w=>w===t))score+=3;
      else if(words.some(w=>w.startsWith(t)))score+=2;
      else if(f[1].includes(t))score+=1;
      else if(t.length>3&&t.endsWith("s")&&words.some(w=>w.startsWith(t.slice(0,-1))))score+=2; // plural: "tacos" finds "taco"
      else{ok=false;break}
    }
    if(!ok)continue;
    const nm=foldTxt(f[0]);
    if(nm.startsWith(toks[0]))score+=3;
    if(!f[9]&&f[2]!=="Dulces y botanas"&&f[2]!=="Comida rápida")score+=1; // plain basics before desserts and composed dishes
    const u=FOODUSE&&FOODUSE[f[0]];if(u)score+=Math.min(4,u.n);
    out.push([score,-nm.length,f]);
  }
  out.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
  return out.slice(0,40).map(x=>x[2]);
}
function foodRow(f){
  const p=f[8][0],k=p?Math.round(f[3]*p[1]/100):Math.round(f[3]);
  return `<button class="row" data-food="${esc(f[0])}"><div class="main"><div class="t1">${esc(f[0])}</div><div class="t2">${p?`${esc(p[0])} · ${k} kcal`:`${k} kcal por 100 ${f[7]}`}</div></div>${ic("chevR","chev")}</button>`;
}
async function openFoodSearch(){
  await loadFoodUse();
  openSheet(`<div class="searchbox">${ic("search")}<input class="field" id="fsQ" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Ej. tortilla, taco de pastor" value="${esc(fsState.q)}"></div>
  <div id="fsList"></div>
  <div class="foot" style="padding:14px 4px 0">Valores de USDA FoodData Central (vía TempoLife, CC-BY-4.0). Los platillos se calculan con recetas típicas.</div>`,
  {title:"Buscar alimento",left:"Cerrar",right:"",full:true});
  const q=$("#fsQ");
  const draw=()=>{
    const list=$("#fsList");if(!list)return;
    const txt=q.value.trim();fsState.q=txt;
    if(txt){
      const r=searchFoods(txt);
      list.innerHTML=r.length?`<div class="list fadein" style="margin-top:12px">${r.map(foodRow).join("")}</div>`
        :`<div class="muted" style="text-align:center;padding:26px 8px">No está en la base.<br><button class="link" id="fsAi" style="margin-top:10px">${ic("sparkle")} Calcularlo con IA: “${esc(txt)}”</button></div>`;
      const ai=$("#fsAi");if(ai)ai.onclick=()=>{if(!S.apiKey){openKeySheet(true);return}openReview({});analyze("text",txt)};
    }else if(fsState.cat){
      const r=FOODS.filter(f=>f[2]===fsState.cat).sort((a,b)=>a[0].localeCompare(b[0],"es"));
      list.innerHTML=`<button class="link" id="fsBack" style="margin:14px 2px 0">${ic("chevL")} Categorías</button><div class="sec">${esc(fsState.cat)}</div><div class="list fadein slidein">${r.map(foodRow).join("")}</div>`;
      $("#fsBack").onclick=()=>{fsState.cat="";draw()};
    }else{
      const fav=Object.entries(FOODUSE).sort((a,b)=>b[1].n-a[1].n||b[1].ts-a[1].ts).map(([n])=>FOODS.find(f=>f[0]===n)).filter(Boolean).slice(0,8);
      list.innerHTML=`${fav.length?`<div class="sec">Tus frecuentes</div><div class="list fadein">${fav.map(foodRow).join("")}</div>`:""}
        <div class="sec">Categorías</div><div class="catgrid fadein">${FOOD_CATS.map(c=>`<button data-cat="${esc(c)}">${esc(c)}<small>${FOODS.filter(f=>f[2]===c).length}</small></button>`).join("")}</div>`;
      document.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{fsState.cat=b.dataset.cat;draw();const sb=$("#sheetBody");if(sb)sb.scrollTop=0});
    }
    document.querySelectorAll("[data-food]").forEach(b=>b.onclick=()=>{
      const f=FOODS.find(x=>x[0]===b.dataset.food);if(!f)return;
      const u=FOODUSE[f[0]];
      openPortion(foodProd(f),{back:openFoodSearch,mode:u&&u.mode,amt:u&&u.mode!=="peso"?u.amt:undefined,grams:u&&u.mode==="peso"?u.amt:undefined});
    });
  };
  let t=0;q.oninput=()=>{clearTimeout(t);t=setTimeout(draw,90)};
  q.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();q.blur()}};
  draw();
}
