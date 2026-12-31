/* ---------- add food ---------- */
function openAddSheet(){
  const d=DRAFT;
  openSheet(`<h3 style="margin-top:2px">Registrar comida</h3><div class="muted" style="margin-bottom:12px">Se guarda en ${esc(dayLabel(S.date,true).toLowerCase())}.</div>
  <div class="action-list">
    <button id="opPhoto"><div class="badgeic" style="background:var(--red);color:#fff">${ic("camera")}</div><div><div class="t1">Foto del plato</div><div class="t2">${ANDROID?"Abre la cámara directo":"La IA identifica y calcula todo"}</div></div></button>
    ${ANDROID?`<button id="opGallery"><div class="badgeic" style="background:var(--orange);color:#fff">${ic("image")}</div><div><div class="t1">Foto de la galería</div><div class="t2">Una foto que ya tomaste</div></div></button>`:""}
    <button id="opFood"><div class="badgeic" style="background:var(--green);color:#fff">${ic("search")}</div><div><div class="t1">Buscar alimento</div><div class="t2">Más de 450 alimentos y platillos, sin IA</div></div></button>
    <button id="opBarcode"><div class="badgeic" style="background:var(--blue);color:#fff">${ic("barcode")}</div><div><div class="t1">Código de barras</div><div class="t2">Productos empacados</div></div></button>
    <button id="opText"><div class="badgeic" style="background:var(--purple);color:#fff">${ic("text")}</div><div><div class="t1">Describir lo que comí</div><div class="t2">Ej. “3 tacos al pastor y un agua”</div></div></button>
    <button id="opManual"><div class="badgeic" style="background:#636366;color:#fff">${ic("pencil")}</div><div><div class="t1">Capturar a mano</div><div class="t2">Escribe calorías y macros</div></div></button>
  </div>
  <button class="btn gray" style="margin-top:12px" id="opCancel">Cancelar</button>`);
  $("#opPhoto").onclick=()=>{closeSheet();startScan(ANDROID?"cam":"")};
  const og=$("#opGallery");if(og)og.onclick=()=>{closeSheet();startScan("gal")};
  $("#opText").onclick=()=>openDescribe();
  $("#opBarcode").onclick=openBarcode;
  $("#opFood").onclick=()=>{fsState={q:"",cat:""};openFoodSearch()};
  $("#opManual").onclick=()=>{openReview({});R.items=[blankItem()];renderReview()};
  $("#opCancel").onclick=closeSheet;
}
function blankItem(name){return{nombre:name||"",porcion:"",gramos:0,kcal:"",p:"",c:"",f:""}}
/* On Android "cam" opens the camera directly (the system camera app, so no permission prompt) and "gal" the photo picker.
   On iPhone the file input already offers both. */
function startScan(src){if(!S.apiKey){openKeySheet(true);return}const f=$("#file");f.value="";
  if(src==="cam")f.setAttribute("capture","environment");else f.removeAttribute("capture");f.click()}
function openDescribe(text){
  let going=false;
  openSheet(`<textarea class="field" id="tDesc" placeholder="Ej. 3 tacos de pastor con piña y un agua de horchata mediana">${esc(text||"")}</textarea>
  <div class="foot" style="padding:8px 4px 0">Entre más detalle (cantidades, tamaño, cómo se preparó), mejor el cálculo.</div>`,
  {title:"Describir comida",right:"Calcular",onRight:()=>{const d=$("#tDesc").value.trim();if(!d){toast("Describe tu comida");return}if(!S.apiKey){openKeySheet(true);return}going=true;openReview({});analyze("text",d)}});
  setSheetCleanup(()=>{const t=$("#tDesc");const v=t?t.value.trim():"";if(!going&&v)DRAFT={kind:"desc",text:v};});
  setTimeout(()=>{const t=$("#tDesc");if(t)t.focus()},300);
}
$("#file").onchange=async e=>{
  const f=e.target.files&&e.target.files[0];if(!f)return;
  let loaded;try{loaded=await loadImg(f)}catch(err){toast("No pude abrir esa imagen");return}
  const big=draw(loaded.im,1024);
  const dataUrl=big.toDataURL("image/jpeg",.82);
  const thumb=squareThumb(loaded.im,140);
  URL.revokeObjectURL(loaded.u);
  openPhotoPrep({preview:dataUrl,b64:dataUrl.split(",")[1],thumb});
};
/* after the photo: an optional note, then Analizar. The note goes to Gemini together with the photo,
   in the same single request, so it costs nothing extra and the first answer is already right */
function openPhotoPrep(ph,note0){
  let going=false;
  openSheet(`<img class="preview" src="${esc(ph.preview)}" alt="">
  <div class="sec" style="margin-top:2px">¿Algo que la foto no muestre?</div>
  <textarea class="field" id="pNote" rows="2" placeholder="Opcional. Ej. es refresco de dieta, sin aceite, eran 2 tortillas">${esc(note0||"")}</textarea>
  <button class="btn blue" id="pGo" style="margin-top:14px">${ic("sparkle")}Analizar</button>
  <div class="foot" style="padding:10px 4px 0">Si no hace falta, toca Analizar directamente.</div>`,
  {title:"Tu foto",left:"Cancelar",right:"Analizar",onRight:go});
  function go(){const note=($("#pNote")?$("#pNote").value:"").trim();going=true;
    openReview({preview:ph.preview,b64:ph.b64});R.thumb=ph.thumb;analyze("photo",note)}
  $("#pGo").onclick=go;
  setSheetCleanup(()=>{if(going)return;const t=$("#pNote");DRAFT={kind:"prep",ph,note:t?t.value.trim():""};toast("Guardé tu foto sin analizar. La encuentras en +")});
}

function fmtMult(v){return Number.isInteger(v)?String(v):String(Math.round(v*100)/100)}
function multTxt(v){return v<=1?"porción":"porciones"}
/* ---------- drafts: a record closed without saving can be picked up again from + ---------- */
let DRAFT=null;   // {kind:"review",r} | {kind:"prep",ph,note} | {kind:"desc",text} | {kind:"portion",prod,opt}
function keepReviewDraft(){
  if(!R||R.saved)return;
  if(R.editing){if(R.abort)R.abort.abort();return}          // editing an existing meal: closing just cancels
  const has=R.loading||R.b64||R.items.some(i=>String(i.nombre).trim()||num(i.kcal));
  if(!has)return;
  DRAFT={kind:"review",r:R};
  toast(R.loading?"Sigo analizando tu comida. Te aviso cuando esté":"Guardé tu registro sin terminar. Lo encuentras en +");
}
function draftLabel(d){
  if(d.kind==="review"){const r=d.r;return r.loading?"Analizando tu comida…":r.error&&!r.items.length?"No se pudo analizar":(r.name||(r.items[0]&&r.items[0].nombre)||"Comida sin nombre")}
  if(d.kind==="prep")return d.note?`Foto: “${d.note}”`:"Foto sin analizar";
  if(d.kind==="desc")return `“${d.text}”`;
  if(d.kind==="portion")return d.prod.name||"Producto";
  return "Registro";
}
/* the yellow bar above the tab bar: shows the record left open, or the analysis still running; hidden while a menu is open */
function renderDraftBar(){
  const bar=document.getElementById("draftBar");if(!bar)return;
  const d=DRAFT,show=!!d&&!sheetIsOpen;
  document.body.classList.toggle("has-draft",show);
  if(!show){bar.classList.remove("on");return}
  const busy=d.kind==="review"&&d.r.loading;
  bar.innerHTML=`<button class="db-main" id="dbGo"><div class="badgeic">${busy?'<span class="spin dark"></span>':ic("pencil")}</div><div class="main"><div class="t1">${busy?"Procesando registro":"Continuar registro"}</div><div class="t2">${esc(draftLabel(d))}</div></div>${ic("chevR","chev")}</button><button class="x" id="dbX" aria-label="Descartar">${ic("x")}</button>`;
  bar.classList.add("on");
  bar.querySelector("#dbGo").onclick=()=>{hap();resumeDraft()};
  bar.querySelector("#dbX").onclick=()=>{if(DRAFT&&DRAFT.r&&DRAFT.r.abort)DRAFT.r.abort.abort();DRAFT=null;renderDraftBar()};
}
function resumeDraft(){
  const d=DRAFT;if(!d)return;DRAFT=null;
  if(d.kind==="review"){R=d.r;renderReview()}
  else if(d.kind==="prep")openPhotoPrep(d.ph,d.note);
  else if(d.kind==="desc")openDescribe(d.text);
  else if(d.kind==="portion")openPortion(d.prod,d.opt);
}

/* ---------- review ---------- */
let R=null;
function openReview(o){
  if(o.entry){const e=o.entry;R={id:e.id,ts:e.ts,editing:true,name:e.name,meal:e.meal,items:(e.items||[]).map(x=>(e.mult&&e.mult!==1)?scaleItem({...x},e.mult):{...x}),mult:1,plate:(e.mult&&e.mult!==1)?e.mult:(e.plate||1),thumb:e.thumb||"",preview:e.thumb||"",conf:e.conf||"",note:"",nameTouched:true}}
  else R={id:uid(),ts:Date.now(),editing:false,name:"",meal:guessMeal(),items:[],mult:1,plate:1,thumb:"",preview:o.preview||"",b64:o.b64||"",conf:"",note:"",nameTouched:false};
  renderReview();
}
const r1=v=>Math.round(num(v)*10)/10;
// scale one food: its macros, grams and portion count all move together
function scaleItem(it,k){["kcal","p","c","f"].forEach(f=>{if(it[f]!==""&&it[f]!=null)it[f]=num(it[f])*k});if(num(it.gramos))it.gramos=num(it.gramos)*k;it.q=(num(it.q)||1)*k;return it}
function refreshCard(card,it){["kcal","p","c","f"].forEach(f=>{const inp=card.querySelector(`[data-f="${f}"]`);if(inp&&it[f]!==""&&it[f]!=null)inp.value=r1(it[f])});
  const por=card.querySelector(".por");if(por)por.innerHTML=porTxt(it);
  const qi=card.querySelector("[data-qi]");if(qi&&document.activeElement!==qi)qi.value=fmtMult(Math.round((num(it.q)||1)*100)/100)}
function porTxt(i){const q=num(i.q)||1,g=num(i.gramos),changed=Math.abs(q-(num(i.q0)||1))>.001;
  const por=changed?`${fmtMult(q)} ${multTxt(q)}`:(i.porcion||"");
  return esc(por)+(g&&!new RegExp("\\b"+r0(g)+"\\s*g").test(por)?`${por?" · ":""}~${r0(g)} g`:"")}
function renderReview(){
  if(!R)return;
  const scroll=$("#sheetBody").scrollTop;
  const confTxt={alta:"confianza alta",media:"confianza media",baja:"confianza baja"}[String(R.conf).toLowerCase()]||"";
  const html=`
  ${R.preview?`<img class="preview" src="${esc(R.preview)}" alt="" style="${R.editing?"max-height:140px":""}">`:""}
  ${R.loading?`<div class="loading"><div class="spin"></div><span id="aiStatus">${R.status||"Analizando tu comida…"}</span><span class="muted num" id="aiSecs" style="margin-left:6px"></span></div>`:""}
  ${R.error?`<div class="note danger">${esc(R.error)}</div>`:""}
  ${!R.loading&&R.note?`<div class="note">${esc(R.note)}${confTxt?` · ${confTxt}`:""}</div>`:""}
  <input class="field" id="rName" placeholder="Nombre del platillo" value="${esc(R.name)}">
  ${segHTML("rMeal",MEALS.map(([k,n])=>[k,n]),R.meal,"margin:10px 0 12px")}
  ${R.items.length||!R.loading?`<div class="totals" id="rTot" style="margin:2px 0 12px"></div>`:""}
  <div class="sec" style="margin-top:0">Porción que comiste</div>
  <div class="amtrow"><button class="step" id="rMinus" aria-label="Menos">${ic("minus")}</button><input class="field num" id="rMultIn" inputmode="decimal" value="${fmtMult(R.plate)}"><span class="unit" id="rMultTxt">${multTxt(R.plate)}</span><button class="step" id="rPlus" aria-label="Más">${ic("plus")}</button></div>
  <div class="chips mini" id="rMultQ">${[[.5,"½"],[1,"1"],[1.5,"1½"],[2,"2"],[3,"3"],[4,"4"]].map(([v,l])=>`<button data-v="${v}" class="${+v===+R.plate?"on":""}">${l}</button>`).join("")}</div>
  <div style="height:14px"></div>
  ${S.apiKey&&(R.b64||R.items.length)&&!R.loading?`<div class="sec">Corregir con IA</div><div class="refine"><input class="field" id="rHint" placeholder="Ej. eran 3 tortillas, sin aceite" value="${esc(R.hintDraft||"")}" enterkeyhint="send"><button id="rRedo">Aplicar</button></div>`:""}
  ${R.items.length||!R.loading?`<div class="sec">Alimentos</div>`:""}
  <div id="rItems">${R.items.map((i,ix)=>`<div class="item" data-ix="${ix}"><div class="top"><textarea data-f="nombre" rows="1" placeholder="Alimento">${esc(i.nombre)}</textarea><button class="x" data-del="${ix}" aria-label="Quitar">${ic("x")}</button></div>
    ${i.porcion||i.gramos?`<div class="por">${porTxt(i)}</div>`:""}
    <div class="iq"><span>Porciones</span><button class="fix ${i.fijo?"on":""}" data-fix title="No cambia al mover la porción total">Fija</button><button class="step sm" data-q="-1" aria-label="Menos">${ic("minus")}</button><input class="num" inputmode="decimal" data-qi value="${fmtMult(Math.round((num(i.q)||1)*100)/100)}"><button class="step sm" data-q="1" aria-label="Más">${ic("plus")}</button></div>
    <div class="nums">${[["kcal","Kcal","--red"],["p","Prot","--green"],["c","Carb","--orange"],["f","Grasa","--purple"]].map(([f,l,c])=>`<label style="color:var(${c})">${l}<input inputmode="decimal" data-f="${f}" value="${i[f]===""||i[f]==null?"":r1(i[f])||""}"></label>`).join("")}</div></div>`).join("")}</div>
  ${R.loading?"":`<button class="addrow" id="rAdd">${ic("plus")}Agregar alimento</button>`}
  ${R.editing?`<button class="btn gray danger" style="margin-top:18px" id="rDel">${ic("trash")}Eliminar registro</button>`:""}`;
  openSheet(html,{title:R.editing?"Editar comida":"Revisa tu comida",right:R.editing?"Guardar":"Registrar",rightDisabled:R.loading||!R.items.length,onRight:saveReview});
  $("#sheetBody").scrollTop=scroll;
  updTotals();
  $("#rName").oninput=e=>{R.name=e.target.value;R.nameTouched=true};
  bindSeg("rMeal",v=>{R.meal=v});
  // how many of these you ate: any amount, by halves with − and +, or typed
  const setMult=(v,from)=>{v=Math.round(Math.max(0.25,Math.min(50,v))*100)/100;const old=R.plate||1;if(v===old)return;R.plate=v;const k=v/old;
    document.querySelectorAll("#rItems .item").forEach(card=>{const it=R.items[+card.dataset.ix];if(it&&!it.fijo){scaleItem(it,k);refreshCard(card,it)}});
    const inp=$("#rMultIn");if(from!=="input")inp.value=fmtMult(v);$("#rMultTxt").textContent=multTxt(v);
    document.querySelectorAll("#rMultQ button").forEach(b=>b.classList.toggle("on",+b.dataset.v===v));updTotals()};
  $("#rMinus").onclick=()=>{setMult(R.plate>1?R.plate-0.5:R.plate-0.25);hap()};
  $("#rPlus").onclick=()=>{setMult(R.plate<1?R.plate+0.25:R.plate+0.5);hap()};
  $("#rMultIn").oninput=e=>{const v=num(e.target.value.replace(",","."));if(v>0)setMult(v,"input")};
  $("#rMultIn").onblur=e=>{e.target.value=fmtMult(R.plate)};
  document.querySelectorAll("#rMultQ button").forEach(b=>b.onclick=()=>{setMult(+b.dataset.v);hap()});
  const fit=t=>{t.style.height="auto";t.style.height=t.scrollHeight+"px"};
  document.querySelectorAll('#rItems textarea').forEach(fit);
  $("#rItems").addEventListener("keydown",e=>{if(e.target.tagName==="TEXTAREA"&&e.key==="Enter"){e.preventDefault();e.target.blur()}});
  $("#rItems").addEventListener("input",e=>{if(e.target.tagName==="TEXTAREA"){e.target.value=e.target.value.replace(/\n/g," ");fit(e.target)}});
  $("#rItems").oninput=e=>{const el=e.target,card=el.closest(".item");if(!card||el.matches("[data-qi]"))return;R.items[+card.dataset.ix][el.dataset.f]=el.value;updTotals();$("#snR").disabled=!R.items.length};
  // portions per food: the numbers shown are for the whole amount, so they scale with it
  const setQ=(card,q)=>{const it=R.items[+card.dataset.ix],old=num(it.q)||1;q=Math.round(Math.max(.25,Math.min(50,q))*100)/100;if(Math.abs(q-old)<.001)return;
    scaleItem(it,q/old);it.q=q;refreshCard(card,it);updTotals()};
  $("#rItems").addEventListener("click",e=>{const b=e.target.closest("[data-fix]");if(!b)return;const it=R.items[+b.closest(".item").dataset.ix];it.fijo=!it.fijo;b.classList.toggle("on",it.fijo);hap()});
  $("#rItems").addEventListener("click",e=>{const b=e.target.closest("[data-q]");if(!b)return;const card=b.closest(".item"),q=num(R.items[+card.dataset.ix].q)||1,d=+b.dataset.q;
    setQ(card,d>0?(q<1?q+.25:q+.5):(q>1?q-.5:q-.25));hap()});
  $("#rItems").addEventListener("change",e=>{if(!e.target.matches("[data-qi]"))return;const card=e.target.closest(".item"),v=num(String(e.target.value).replace(",","."));if(v>0)setQ(card,v);e.target.value=fmtMult(num(R.items[+card.dataset.ix].q)||1)});
  $("#rItems").onclick=e=>{const b=e.target.closest("[data-del]");if(!b)return;R.items.splice(+b.dataset.del,1);renderReview()};
  const add=$("#rAdd");if(add)add.onclick=()=>{R.items.push(blankItem());renderReview();const ins=document.querySelectorAll('#rItems [data-f="nombre"]');if(ins.length)ins[ins.length-1].focus()};
  const hint=$("#rHint");
  const redo=$("#rRedo");if(redo)redo.onclick=()=>{const h=$("#rHint").value.trim();
    R.pendingRender=false;
    if(R.loading){
      // a hint typed while Gemini is still working: stop that request and start again with the hint,
      // so the first answer is already right and no second request is needed to correct it
      if(!h){toast("Escribe la aclaración");return}
      if(R.abort)R.abort.abort();R.hintDraft="";R.loading=false;analyze("photo",h);return}
    if(!h&&!R.b64){toast("Escribe qué corregir");return}R.hintDraft="";analyze(R.b64?"photo":"text",h)};
  if(hint){hint.oninput=e=>{R.hintDraft=e.target.value};
    hint.onblur=()=>setTimeout(()=>{if(R&&R.pendingRender&&document.activeElement!==hint){R.pendingRender=false;renderReview()}},150);hint.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();redo.click()}}}
  const del=$("#rDel");if(del)del.onclick=()=>{if(del.dataset.sure){R.saved=true;S.day.entries=S.day.entries.filter(x=>x.id!==R.id);closeSheet();saveDay();toast("Registro eliminado")}else{del.dataset.sure="1";del.innerHTML=ic("trash")+"Toca otra vez para confirmar"}};
}
function updTotals(){
  const t=totalsOf(R.items,1);const el=$("#rTot");if(!el)return;
  if(!el.firstChild)el.innerHTML=[["kcal","--red","kcal"],["p","--green","prot"],["c","--orange","carb"],["f","--purple","grasa"]].map(([k,c,l])=>`<div><b data-k="${k}" style="color:var(${c})">0</b><span>${l}</span></div>`).join("");
  el.querySelectorAll("b[data-k]").forEach(b=>{const to=r0(t[b.dataset.k]),from=+(b.dataset.v||0);b.dataset.v=to;animateNum(b,from,to,350)});
}
function saveReview(){
  const items=R.items.filter(i=>String(i.nombre).trim()||num(i.kcal)).map(i=>({nombre:String(i.nombre).trim()||"Alimento",porcion:i.porcion||"",gramos:num(i.gramos),kcal:r0(num(i.kcal)),p:r1(i.p),c:r1(i.c),f:r1(i.f),...(i.fijo?{fijo:true}:{}),...(num(i.q)&&Math.abs(num(i.q)-1)>.001?{q:Math.round(num(i.q)*100)/100}:{}),...(num(i.q0)&&num(i.q0)!==1?{q0:num(i.q0)}:{})}));
  if(!items.length){toast("Agrega al menos un alimento");return}
  const e={id:R.id,ts:R.ts,meal:R.meal,name:(R.name||"").trim()||items[0].nombre,items,mult:1,...(R.plate&&R.plate!==1?{plate:R.plate}:{}),thumb:R.thumb||"",conf:R.conf||""};
  R.saved=true;if(DRAFT&&DRAFT.r===R)DRAFT=null;
  const ix=S.day.entries.findIndex(x=>x.id===e.id);
  if(ix>=0)S.day.entries[ix]=e;else S.day.entries.push(e);
  const wasEdit=R.editing;closeSheet();if(S.tab!=="hoy")S.tab="hoy";saveDay();hap("ok");toast(wasEdit?"Cambios guardados":"Comida registrada");
}

/* ---------- Gemini key ---------- */
function openKeySheet(firstRun){
  openSheet(`<h3 style="margin-top:2px">${firstRun?"Activa el escáner con IA":"Escáner con IA"}</h3>
  <div class="muted" style="margin-bottom:12px">Usa Gemini de Google, gratis. La clave se guarda solo en este ${TXT.dev}.</div>
  <ol class="steps"><li>Abre <a class="link" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> con tu cuenta de Google.</li><li>Toca <b>Create API key</b> y cópiala.</li><li>Pégala aquí y toca <b>Probar</b>.</li></ol>
  <input class="field keybox" id="kKey" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="AIza…" value="${esc(S.apiKey)}">
  <button class="btn blue" style="margin-top:10px" id="kTest">Probar</button>
  <div class="muted" id="kStatus" style="margin-top:10px">${S.apiKey?(S.model?`<span class="ok">Conectado</span> · ${esc(S.model)}`:"Clave guardada"):""}</div>`,
  {title:"",left:firstRun?"Ahora no":"Cerrar",right:"Listo",onRight:async()=>{const k=$("#kKey").value.trim();if(k!==S.apiKey){S.apiKey=k;S.model=""}await saveSettings();closeSheet();render()}});
  $("#kTest").onclick=async()=>{
    const key=$("#kKey").value.trim();const st=$("#kStatus");
    if(!key){st.textContent="Pega tu clave primero.";return}
    st.innerHTML='<span class="loading" style="margin:0"><span class="spin"></span>Probando…</span>';
    try{const list=await listModels(key);
      if(!list.length){st.textContent="La clave funciona, pero no encontré un modelo Flash disponible.";return}
      S.apiKey=key;S.model=list[0];await saveSettings();
      st.innerHTML=`<span class="ok">Listo</span> · usando ${esc(S.model)}`;
    }catch(e){st.innerHTML=`<span class="danger">${e.kind==="key"?"Esa clave no es válida.":"No pude conectar. Revisa tu internet."}</span>`}
  };
}
const openSettings=openKeySheet;

/* ---------- activity sheets ---------- */
function openActiveManual(){
  const cur=S.day.burn?num(S.day.burn.active):"";
  openSheet(`<div class="muted" style="margin:4px 2px 12px">Escribe las calorías activas del día (${ANDROID?"las que marca tu reloj o Samsung Health / Fitbit":"el anillo de Moverse en la app Fitness"}). Si tu ${TXT.watch} se sincroniza, este número se reemplaza.</div>
  <input class="field num" inputmode="numeric" id="mA" value="${cur}" placeholder="Ej. 450">`,
  {title:"Calorías activas",right:"Guardar",onRight:()=>{const v=num($("#mA").value);S.day.burn=v?{active:v,source:"manual",at:Date.now()}:null;closeSheet();saveDay();toast("Calorías activas guardadas")}});
  setTimeout(()=>{const t=$("#mA");if(t)t.focus()},300);
}
function openWorkout(w){
  const isNew=!w;
  w=w||{id:uid(),ts:Date.now(),type:"caminar",name:"",min:"",kcal:"",source:"manual"};
  const fromWatch=w.source==="salud";
  openSheet(`${fromWatch?`<div class="note">Viene de tu ${TXT.watch}. Sus calorías ya están dentro de las activas del día, por eso no se suman dos veces.</div>`:""}
  <div class="sec" style="margin-top:4px">Tipo</div>
  <div class="types" id="wT">${WTYPES.map(t=>`<button class="${w.type===t[0]?"on":""}" data-t="${t[0]}">${ic(t[0])}${t[1]}</button>`).join("")}</div>
  <div class="sec">Detalles</div>
  <input class="field" id="wN" placeholder="Nombre (opcional)" value="${esc(w.name)}">
  <div class="grid2" style="margin-top:10px"><label>Duración (min)<input class="field num" inputmode="numeric" id="wM" value="${w.min||""}"></label><label>Calorías (kcal)<input class="field num" inputmode="numeric" id="wK" value="${w.kcal?r0(w.kcal):""}"></label></div>
  ${fromWatch?"":`<button class="addrow" id="wE">${ic("sparkle")}Estimar calorías</button><div class="foot" id="wEm" style="padding:0 4px"></div>`}
  ${isNew?"":`<button class="btn gray danger" style="margin-top:18px" id="wD">${ic("trash")}Eliminar entrenamiento</button>`}`,
  {title:isNew?"Nuevo entrenamiento":"Entrenamiento",right:"Guardar",onRight:()=>{
    const m=num($("#wM").value),k=num($("#wK").value);
    if(!m&&!k){toast("Escribe la duración o las calorías");return}
    const rec={...w,name:$("#wN").value.trim(),min:m,kcal:k};
    const list=S.day.workouts=S.day.workouts||[];const ix=list.findIndex(x=>x.id===rec.id);
    if(ix>=0)list[ix]=rec;else list.push(rec);
    closeSheet();saveDay();toast("Entrenamiento guardado");
  }});
  $("#wT").onclick=e=>{const b=e.target.closest("button");if(!b)return;w.type=b.dataset.t;[...$("#wT").children].forEach(c=>c.classList.toggle("on",c===b))};
  const est=$("#wE");if(est)est.onclick=()=>{
    const m=num($("#wM").value);if(!m){toast("Escribe la duración");return}
    const kg=S.weight||65;const met=wtypeOf(w.type)[2];
    $("#wK").value=r0(met*kg*(m/60)*0.9);
    $("#wEm").textContent=S.weight?"Estimación aproximada con tu peso.":"Estimación con 65 kg. Pon tu peso en Ajustes para afinarla.";
  };
  const del=$("#wD");if(del)del.onclick=()=>{if(del.dataset.sure){S.day.workouts=(S.day.workouts||[]).filter(x=>x.id!==w.id);closeSheet();saveDay();toast("Entrenamiento eliminado")}else{del.dataset.sure="1";del.innerHTML=ic("trash")+"Toca otra vez para confirmar"}};
}
