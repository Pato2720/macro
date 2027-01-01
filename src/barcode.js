/* ---------- barcode scanner ----------
   Live camera scan -> product from Open Food Facts (free public database, no key) -> how much you ate -> saved.
   Not in the database: a photo of the nutrition table read by Gemini in one request, or typed by hand.
   Every product found or added is kept on the phone, so the next scan of it is instant and works offline. */
// web / iPhone: the reader ships with the app (vendor/) and the service worker keeps it, so scanning works offline
const ZX_LOCAL=ANDROID?"":new URL("vendor/zxing-reader-3.1.9",document.baseURI).href;
const ZX_URL=ZX_LOCAL?ZX_LOCAL+".js":"https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/iife/reader/index.js";
let PRODS=null;           // code -> product, kept in the DB under "productos"
let scan=null;            // live scanner state
let lastScan={code:"",t:0}; // the code just read: ignored for a few seconds when coming back to the scanner
async function loadProds(){if(!PRODS)PRODS=(await DB.get("productos"))||{};return PRODS}
async function keepProd(p){await loadProds();p.ts=Date.now();PRODS[p.code]=p;
  const keys=Object.keys(PRODS);if(keys.length>300){keys.sort((a,b)=>(PRODS[a].ts||0)-(PRODS[b].ts||0)).slice(0,keys.length-300).forEach(k=>delete PRODS[k])}
  await DB.set("productos",PRODS)}
function recentProds(n){return Object.values(PRODS||{}).sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,n)}
function validCode(t){
  const s=String(t||"").replace(/\D/g,"");if(![8,12,13,14].includes(s.length))return "";
  const d=s.split("").map(Number),chk=d.pop();let sum=0;
  d.reverse().forEach((x,i)=>{sum+=x*(i%2===0?3:1)});
  return (10-sum%10)%10===chk?s:"";
}

/* decoder: the phone's own when it has one (Android Chrome), otherwise ZXing compiled to WebAssembly (iPhone) */
let decoderP=null;
function getDecoder(){
  if(decoderP)return decoderP;
  decoderP=(async()=>{
    if("BarcodeDetector" in window){
      try{const f=await BarcodeDetector.getSupportedFormats();
        if(f.includes("ean_13")){const bd=new BarcodeDetector({formats:["ean_13","ean_8","upc_a","upc_e"].filter(x=>f.includes(x))});
          return async src=>{const r=await bd.detect(src);return r.map(x=>x.rawValue)}}}catch(e){}
    }
    if(!window.ZXingWASM)await new Promise((res,rej)=>{const s=document.createElement("script");s.src=ZX_URL;s.onload=res;s.onerror=()=>rej(new Error("zx"));document.head.appendChild(s)});
    if(ZX_LOCAL)ZXingWASM.prepareZXingModule({overrides:{locateFile:(f,pre)=>f.endsWith(".wasm")?ZX_LOCAL+".wasm":pre+f}});
    const opts={formats:["EAN-13","EAN-8","UPC-A","UPC-E"],tryHarder:true,maxNumberOfSymbols:1};
    return async src=>{
      const cv=src instanceof HTMLCanvasElement?src:null;if(!cv)return[];
      const id=cv.getContext("2d",{willReadFrequently:true}).getImageData(0,0,cv.width,cv.height);
      const r=await ZXingWASM.readBarcodes(id,opts);return r.map(x=>x.text);
    };
  })();
  decoderP.catch(()=>{decoderP=null});
  return decoderP;
}

function stopScan(){if(!scan)return;scan.on=false;cancelAnimationFrame(scan.raf);clearTimeout(scan.t);
  if(scan.stream)scan.stream.getTracks().forEach(t=>t.stop());scan=null}

function openBarcode(){
  stopScan();
  const rec=recentProds(6);
  openSheet(`<div class="scanbox" id="scanBox"><video id="scanVid" playsinline muted autoplay></video><div class="scanframe"><i></i></div>
    <div class="scanmsg" id="scanMsg">Abriendo la cámara…</div></div>
  <div class="muted" style="text-align:center;margin:10px 4px 12px">Apunta al código de barras del empaque. Se lee solo.</div>
  <div class="btns"><button class="btn gray" id="bcType">${ic("pencil")}Escribir número</button><button class="btn gray" id="bcPhoto">${ic("camera")}Foto del código</button></div>
  ${rec.length?`<div class="sec">Recientes</div><div class="list">${rec.map(p=>`<button class="row" data-pc="${esc(p.code)}"><div class="main"><div class="t1">${esc(p.name)}</div><div class="t2">${esc([p.brand,`${r0(p.per100.kcal)} kcal por 100 ${p.unit}`].filter(Boolean).join(" · "))}</div></div>${ic("chevR","chev")}</button>`).join("")}</div>`:""}`,
  {title:"Código de barras",left:"Cerrar",right:""});
  setSheetCleanup(stopScan);
  $("#bcType").onclick=()=>{stopScan();openTypeCode()};
  $("#bcPhoto").onclick=()=>{stopScan();pickImage(true,decodePhoto)};
  document.querySelectorAll("[data-pc]").forEach(b=>b.onclick=()=>{stopScan();openPortion(PRODS[b.dataset.pc])});
  startLive();
}
async function startLive(){
  const vid=$("#scanVid"),msg=$("#scanMsg");
  const st={on:true,stream:null,raf:0,t:0,busy:false};scan=st;
  let decode;
  try{
    const [stream,dec]=await Promise.all([
      navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}}}),
      getDecoder()]);
    if(!st.on){stream.getTracks().forEach(t=>t.stop());return}
    st.stream=stream;decode=dec;vid.srcObject=stream;await vid.play().catch(()=>{});
    msg.textContent="";msg.classList.add("hide");
  }catch(e){
    if(!st.on)return;
    msg.innerHTML=e&&e.message==="zx"?"No pude cargar el lector. Revisa tu conexión.":"No tengo acceso a la cámara.<br>Usa “Foto del código” o escribe el número.";
    return;
  }
  const cv=document.createElement("canvas");
  const tick=async()=>{
    if(!st.on)return;
    if(!st.busy&&vid.readyState>=2&&vid.videoWidth){
      st.busy=true;
      try{
        // only the middle band, where the frame is: less to read, faster
        const vw=vid.videoWidth,vh=vid.videoHeight,cw=Math.round(vw*0.8),ch=Math.round(vh*0.5);
        const sc=Math.min(1,960/cw);cv.width=Math.round(cw*sc);cv.height=Math.round(ch*sc);
        cv.getContext("2d",{willReadFrequently:true}).drawImage(vid,(vw-cw)/2,(vh-ch)/2,cw,ch,0,0,cv.width,cv.height);
        const codes=await decode(cv);
        const code=codes.map(validCode).find(c=>c&&!(c===lastScan.code&&Date.now()-lastScan.t<3500));
        if(code&&st.on){lastScan={code,t:Date.now()};hap("ok");if(navigator.vibrate)navigator.vibrate(30);stopScan();lookupCode(code);return}
      }catch(e){}
      st.busy=false;
    }
    st.t=setTimeout(()=>{st.raf=requestAnimationFrame(tick)},110);
  };
  tick();
}
function pickImage(camera,cb){
  const i=document.createElement("input");i.type="file";i.accept="image/*";if(camera)i.setAttribute("capture","environment");
  i.style.display="none";document.body.appendChild(i);
  i.onchange=async()=>{const f=i.files&&i.files[0];i.remove();if(!f)return;
    let l;try{l=await loadImg(f)}catch(e){toast("No pude abrir esa imagen");return}
    try{await cb(l.im)}finally{URL.revokeObjectURL(l.u)}};
  i.click();
}
async function decodePhoto(im){
  toast("Leyendo el código…");
  try{
    const dec=await getDecoder();
    for(const max of [1600,1000]){const cv=draw(im,max);const code=(await dec(cv)).map(validCode).find(Boolean);if(code){lookupCode(code);return}}
    toast("No encontré un código en la foto. Acércate más y que salga derecho");openBarcode();
  }catch(e){toast("No pude cargar el lector. Revisa tu conexión")}
}
function openTypeCode(){
  openSheet(`<input class="field num" id="bcNum" inputmode="numeric" placeholder="Número bajo las barras (8 a 13 dígitos)">
  <div class="foot" style="padding:8px 4px 0">Es el número impreso debajo del código de barras.</div>`,
  {title:"Escribir código",left:"Atrás",right:"Buscar",onLeft:openBarcode,onRight:()=>{
    const raw=$("#bcNum").value.replace(/\D/g,"");const code=validCode(raw);
    if(!code){toast(raw.length<8?"Faltan dígitos":"Revisa el número, no parece válido");return}lookupCode(code)}});
  setTimeout(()=>{const t=$("#bcNum");if(t)t.focus()},300);
}

/* --- product lookup --- */
async function lookupCode(code){
  await loadProds();
  if(PRODS[code]){openPortion(PRODS[code]);return}
  openSheet(`<div class="loading" style="justify-content:center;padding:40px 0"><div class="spin"></div>Buscando el producto…</div>`,{title:"Código "+code,left:"Cerrar",right:""});
  let p=null,partial=null;
  try{
    const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=code,product_name,product_name_es,generic_name,brands,quantity,product_quantity,serving_size,serving_quantity,nutriments,image_front_small_url`,{cache:"no-store"});
    if(r.ok){const j=await r.json();if(j&&j.status===1&&j.product){const x=offProduct(code,j.product);if(x.ok)p=x.prod;else partial=x.prod}}
  }catch(e){
    if(!$("#sheet").classList.contains("on"))return;
    openNotFound(code,null,true);return;
  }
  if(!$("#sheet").classList.contains("on"))return;
  if(p){await keepProd(p);openPortion(p)}else openNotFound(code,partial,false);
}
function offProduct(code,x){
  const n=x.nutriments||{};
  const v=k=>{const a=n[k+"_100g"];return a===undefined||a===""?null:num(a)};
  let kcal=v("energy-kcal");if(kcal==null&&v("energy")!=null)kcal=v("energy")/4.184;
  const per100={kcal:kcal||0,p:v("proteins")||0,c:v("carbohydrates")||0,f:v("fat")||0};
  const q=String(x.quantity||"")+" "+String(x.serving_size||"");
  const unit=/\d\s*(ml|l|cl)\b/i.test(q)&&!/\d\s*(g|kg)\b/i.test(String(x.quantity||""))?"ml":"g";
  const name=String(x.product_name_es||x.product_name||x.generic_name||"").trim();
  const prod={code,name:name||"Producto "+code,brand:String(x.brands||"").split(",")[0].trim(),unit,per100,
    serving:num(x.serving_quantity)||null,servingLabel:String(x.serving_size||"").trim(),pack:num(x.product_quantity)||null,src:"off"};
  return{ok:kcal!=null&&kcal>0,prod};
}
function openNotFound(code,partial,offline){
  openSheet(`<div class="hero-big" style="color:var(--orange);background:color-mix(in srgb,var(--orange) 16%,transparent)">${ic("barcode")}</div>
  <h3 style="text-align:center">${offline?"Sin conexión":partial?"Faltan los datos nutrimentales":"No encontré este producto"}</h3>
  <div class="muted" style="text-align:center;margin-bottom:16px">${offline?"No pude buscar el código. Puedes leer la tabla nutrimental o capturarlo a mano.":
    `${partial&&partial.name?esc(partial.name)+" está en la base pública pero sin calorías. ":""}Tómale foto a la tabla nutrimental y la IA la lee. La próxima vez que escanees este código saldrá al instante.`}</div>
  <button class="btn blue" id="nfLabel">${ic("camera")}Foto de la tabla nutrimental</button>
  <button class="btn gray" style="margin-top:10px" id="nfManual">${ic("pencil")}Capturar a mano</button>`,
  {title:"Código "+code,left:"Atrás",right:"",onLeft:openBarcode});
  $("#nfLabel").onclick=()=>{if(!S.apiKey){openKeySheet(true);return}pickImage(true,im=>readLabel(code,im,partial))};
  $("#nfManual").onclick=()=>openManualProduct(code,partial);
}
/* the nutrition table read by Gemini: one request, photo and instructions together */
async function readLabel(code,im,partial){
  openSheet(`<div class="loading" style="justify-content:center;padding:40px 0"><div class="spin"></div>Leyendo la tabla…<span class="muted num" id="lbSecs" style="margin-left:6px"></span></div>`,{title:"Tabla nutrimental",left:"Cancelar",right:""});
  // closing does not stop it: the reading continues and waits under + when it is done
  const ac=new AbortController();let visible=true;
  setSheetCleanup(()=>{visible=false;toast("Sigo leyendo la tabla. Te aviso cuando esté")});
  const finish=(prod)=>{if(visible){setSheetCleanup(null);openPortion(prod,{fresh:true})}
    else{DRAFT={kind:"portion",prod,opt:{fresh:true}};hap("ok");renderDraftBar();toast("Ya leí la tabla. Toca + para continuar")}};
  const t0=Date.now(),tk=setInterval(()=>{const e=document.getElementById("lbSecs");if(e)e.textContent=Math.round((Date.now()-t0)/1000)+" s";else clearInterval(tk)},1000);
  const b64=draw(im,1400).toDataURL("image/jpeg",.85).split(",")[1];
  const prompt=`Lee la tabla nutrimental de la foto (puede decir "Información nutrimental", "Tabla nutrimental" o "Nutrition Facts"). Copia los números tal como están impresos, sin estimar.
Devuelve SOLO JSON: {"nombre":"nombre del producto si se ve, si no vacío","marca":"","unidad":"g o ml","porcion":número de g o ml de una porción o null,"contenido":número de g o ml del envase completo o null,"por100":{"kcal":0,"p":0,"c":0,"f":0} o null,"porPorcion":{"kcal":0,"p":0,"c":0,"f":0} o null,"legible":true o false}
p es proteína, c carbohidratos (hidratos de carbono disponibles), f grasa total, todo en gramos. Si la energía solo está en kJ, conviértela a kcal dividiendo entre 4.184. Si no se lee una tabla nutrimental, "legible": false.`;
  try{
    const out=await gemini([{text:prompt},{inlineData:{mimeType:"image/jpeg",data:b64}}],ac.signal);
    clearInterval(tk);
    let j={};try{j=JSON.parse(out)}catch(e){const m=String(out).match(/\{[\s\S]*\}/);if(m)j=JSON.parse(m[0])}
    if(j.legible===false||(!j.por100&&!j.porPorcion)){toast("No pude leer la tabla. Que salga completa y sin reflejos");if(visible){setSheetCleanup(null);openNotFound(code,partial,false)}return}
    const serving=num(j.porcion)||null;
    let per100=j.por100&&num(j.por100.kcal)?j.por100:null;
    if(!per100&&j.porPorcion&&serving){const k=100/serving;per100={kcal:num(j.porPorcion.kcal)*k,p:num(j.porPorcion.p)*k,c:num(j.porPorcion.c)*k,f:num(j.porPorcion.f)*k}}
    if(!per100){toast("La tabla no dice el tamaño de la porción. Captúralo a mano");if(visible){setSheetCleanup(null);openManualProduct(code,partial)}return}
    const prod={code,name:String(j.nombre||"").trim()||(partial&&partial.name)||"",brand:String(j.marca||"").trim()||(partial&&partial.brand)||"",
      unit:j.unidad==="ml"?"ml":"g",per100:{kcal:num(per100.kcal),p:num(per100.p),c:num(per100.c),f:num(per100.f)},
      serving,servingLabel:serving?`${r0(serving)} ${j.unidad==="ml"?"ml":"g"}`:"",pack:num(j.contenido)||(partial&&partial.pack)||null,src:"etiqueta"};
    finish(prod);
  }catch(e){clearInterval(tk);if(e.name==="AbortError")return;toast(errorText(e));if(visible){setSheetCleanup(null);openNotFound(code,partial,false)}}
}
function openManualProduct(code,partial){
  const p=partial||{};
  openSheet(`<input class="field" id="mpName" placeholder="Nombre del producto" value="${esc(p.name&&!/^Producto \d/.test(p.name)?p.name:"")}">
  <div class="sec">Por porción</div>
  <div class="grid2" style="align-items:center"><input class="field num" id="mpSize" inputmode="decimal" placeholder="Porción">${segHTML("mpUnit",[["g","gramos"],["ml","mililitros"]],p.unit||"g","")}</div>
  <div class="grid4" style="margin-top:10px">${[["kcal","kcal"],["p","Proteína"],["c","Carbs"],["f","Grasa"]].map(([k,l])=>`<label class="mini"><span>${l}</span><input class="field num" id="mp_${k}" inputmode="decimal" placeholder="0"></label>`).join("")}</div>
  <div class="foot" style="padding:10px 4px 0">Copia los datos de la tabla del empaque. Se guarda para la próxima vez que escanees este código.</div>`,
  {title:"Capturar producto",left:"Atrás",right:"Siguiente",onLeft:()=>openNotFound(code,partial,false),onRight:()=>{
    const size=num($("#mpSize").value),kcal=num($("#mp_kcal").value);
    if(!size||!kcal){toast("Escribe al menos la porción y las calorías");return}
    const unit=mpUnit,k=100/size;
    openPortion({code,name:$("#mpName").value.trim()||"Producto "+code,brand:p.brand||"",unit,
      per100:{kcal:kcal*k,p:num($("#mp_p").value)*k,c:num($("#mp_c").value)*k,f:num($("#mp_f").value)*k},
      serving:size,servingLabel:`${r0(size)} ${unit}`,pack:p.pack||null,src:"manual"},{fresh:true});
  }});
  let mpUnit=p.unit||"g";bindSeg("mpUnit",v=>{mpUnit=v});
}

/* --- how much you ate --- */
function openPortion(prod,opt){
  opt=opt||{};
  const u=prod.unit||"g";
  // database foods bring a list of typical portions; scanned products bring serving and package size
  const modes=[];
  if(prod.portions&&prod.portions.length)prod.portions.forEach(([l,g],i)=>modes.push(["p"+i,l,g]));
  else{
    if(prod.serving)modes.push(["por",`Porción${prod.servingLabel?" ("+esc(prod.servingLabel)+")":` (${r0(prod.serving)} ${u})`}`,prod.serving]);
    if(prod.pack&&prod.pack!==prod.serving)modes.push(["env",`Envase (${r0(prod.pack)} ${u})`,prod.pack]);
  }
  modes.splice(prod.portions?modes.length:(prod.serving?1:0),0,["peso",u==="ml"?"Mililitros":"Gramos",1]);
  const first=opt.mode&&modes.find(m=>m[0]===opt.mode)?opt.mode:modes[0][0];
  const st={mode:first,amt:first==="peso"?(opt.grams||100):(opt.amt||1),meal:opt.meal||guessMeal(),name:prod.name};
  const modeG=()=>(modes.find(m=>m[0]===st.mode)||modes[0])[2];
  const grams=()=>st.mode==="peso"?st.amt:st.amt*modeG();
  const tot=()=>{const g=grams()/100;return{kcal:prod.per100.kcal*g,p:prod.per100.p*g,c:prod.per100.c*g,f:prod.per100.f*g}};
  const totHTML=()=>{const t=tot();return [["kcal",r0(t.kcal),"KCAL","--red"],["p",fmt1(t.p),"PROT","--green"],["c",fmt1(t.c),"CARB","--orange"],["f",fmt1(t.f),"GRASA","--purple"]]
    .map(([k,v,l,c])=>`<div><b style="color:var(${c})">${v}</b><span>${l}</span></div>`).join("")};
  const needName=opt.fresh&&(!prod.name||/^Producto \d/.test(prod.name));
  const chips=!!prod.portions;
  openSheet(`<div class="prodhead"><div class="badgeic" style="background:${prod.src==="base"?"var(--green)":"var(--blue)"};color:#fff">${ic(prod.src==="base"?"rings":"barcode")}</div><div class="main">
    ${needName||opt.fresh?`<input class="field" id="ppName" placeholder="Nombre del producto" value="${esc(needName?"":prod.name)}">`:`<div class="t1">${esc(prod.name)}</div>`}
    <div class="t2">${esc([prod.brand,`${r0(prod.per100.kcal)} kcal por 100 ${u}`].filter(Boolean).join(" · "))}</div></div></div>
  ${chips?`<div class="chips" id="ppMode">${modes.map(([v,l,g])=>`<button data-v="${v}" class="${v===st.mode?"on":""}">${esc(l)}${v==="peso"?"":`<small>${r0(g)} ${u}</small>`}</button>`).join("")}</div>`
         :segHTML("ppMode",modes.map(m=>[m[0],m[1]]),st.mode,"margin:14px 0 10px")}
  <div class="amtrow"><button class="step" id="ppMinus" aria-label="Menos">${ic("minus")}</button><input class="field num" id="ppAmt" inputmode="decimal" value="${st.amt}"><span class="unit" id="ppUnit"></span><button class="step" id="ppPlus" aria-label="Más">${ic("plus")}</button></div>
  <div class="totals" id="ppTot" style="margin-top:12px">${totHTML()}</div>
  ${segHTML("ppMeal",MEALS.map(([k,n])=>[k,n]),st.meal,"margin:14px 0 4px")}
  ${prod.src==="off"?`<div class="foot" style="padding:10px 4px 0">Datos de Open Food Facts. Si algo no cuadra con tu empaque, puedes editarlo después de registrarlo.</div>`:""}
  ${prod.src==="base"&&prod.recipe?`<div class="foot" style="padding:10px 4px 0">Calculado con una receta típica. Si el tuyo fue distinto, ajusta la cantidad o edítalo después.</div>`:""}`,
  {title:"¿Cuánto comiste?",left:"Atrás",right:"Registrar",onLeft:()=>{if(opt.back)opt.back();else{lastScan.t=Date.now();openBarcode()}},onRight:save});
  const unitTxt=()=>{
    if(st.mode==="peso")return u;
    if(st.mode==="por")return st.amt===1?"porción":"porciones";
    if(st.mode==="env")return st.amt===1?"envase":"envases";
    return "× "+(modes.find(m=>m[0]===st.mode)||[])[1];
  };
  // totals count to the new value instead of jumping
  let shown=tot();
  const upd=()=>{
    const t=tot(),from=shown;shown=t;$("#ppUnit").textContent=unitTxt();
    const els=document.querySelectorAll("#ppTot b");if(els.length!==4){$("#ppTot").innerHTML=totHTML();return}
    [["kcal",0],["p",1],["c",1],["f",1]].forEach(([k,d],i)=>tweenText(els[i],from[k],t[k],d));
  };
  const amtEl=$("#ppAmt");
  amtEl.oninput=()=>{st.amt=Math.max(0,num(amtEl.value));upd()};
  const stepBy=d=>{const inc=st.mode==="peso"?(st.amt>=100?25:10):0.5;st.amt=Math.max(0,Math.round((st.amt+d*inc)*100)/100);amtEl.value=st.amt;upd();hap()};
  $("#ppMinus").onclick=()=>stepBy(-1);$("#ppPlus").onclick=()=>stepBy(1);
  const setMode=v=>{const prevG=grams();st.mode=v;st.amt=v==="peso"?r0(prevG||100):1;amtEl.value=st.amt;upd()};
  if(chips)document.querySelectorAll("#ppMode button").forEach(b=>b.onclick=()=>{document.querySelectorAll("#ppMode button").forEach(x=>x.classList.toggle("on",x===b));setMode(b.dataset.v);hap()});
  else bindSeg("ppMode",setMode);
  bindSeg("ppMeal",v=>{st.meal=v});
  const nm=$("#ppName");if(nm)nm.oninput=()=>{st.name=nm.value};
  upd();
  let leaving=false;
  const lt=$("#snL");if(lt){const f=lt.onclick;lt.onclick=()=>{leaving=true;f()}}
  setSheetCleanup(()=>{if(leaving||st.saved)return;
    if(nm)prod.name=(st.name||"").trim()||prod.name;
    DRAFT={kind:"portion",prod,opt:{...opt,mode:st.mode,amt:st.mode==="peso"?undefined:st.amt,grams:st.mode==="peso"?st.amt:undefined,meal:st.meal}};
    toast("Guardé tu registro sin terminar. Lo encuentras en +")});
  async function save(){
    if(!(st.amt>0)){toast("Escribe cuánto comiste");return}
    const name=(st.name||"").trim()||prod.name||"Producto";
    const t=tot(),g=grams();
    const ml=modes.find(m=>m[0]===st.mode)||[];
    const porcion=st.mode==="peso"?`${r0(g)} ${u}`:chips?`${st.amt===1?"":fmt1(st.amt)+" × "}${ml[1]} (${r0(g)} ${u})`:`${fmt1(st.amt)} ${unitTxt()} (${r0(g)} ${u})`;
    if(prod.src!=="base"){if(opt.fresh||name!==prod.name)prod.name=name;await keepProd(prod)}
    else await noteFoodUse(prod.name,{mode:st.mode,amt:st.amt});
    const label=prod.brand&&!name.toLowerCase().includes(prod.brand.toLowerCase())?`${name} · ${prod.brand}`:name;
    const e={id:uid(),ts:Date.now(),meal:st.meal,name:label,mult:1,thumb:"",conf:"",
      items:[{nombre:label,porcion,gramos:r0(g),kcal:r0(t.kcal),p:Math.round(t.p*10)/10,c:Math.round(t.c*10)/10,f:Math.round(t.f*10)/10}]};
    st.saved=true;if(DRAFT&&DRAFT.prod===prod)DRAFT=null;
    S.day.entries.push(e);closeSheet();if(S.tab!=="hoy")S.tab="hoy";saveDay();hap("ok");toast("Comida registrada");
  }
}
function fmt1(x){x=Math.round(num(x)*10)/10;return Number.isInteger(x)?String(x):x.toFixed(1)}
