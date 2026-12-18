/* --- setup assistant --- */
function aiPrompt(putUrl,tok){return `Crea un atajo llamado "${SHORTCUT}" que haga exactamente esto:
1. Buscar muestras de salud de tipo Energía activa con fecha de inicio en los últimos 3 días, agrupadas por día.
2. Repetir con cada muestra y crear un texto así: activa= seguido de la fecha de inicio con formato personalizado yyyy-MM-dd, luego el carácter | y luego el valor.
3. Buscar muestras de salud de tipo Entrenamientos con fecha de inicio en los últimos 3 días.
4. Repetir con cada entrenamiento y crear un texto así: entreno= seguido de la fecha de inicio con formato yyyy-MM-dd, |, el tipo de entrenamiento, |, la duración, |, la energía activa.
5. Crear un texto con la primera línea MACROS-SALUD, después los resultados del paso 2 y después los resultados del paso 4, cada uno en su propia línea.
6. Codificar ese texto en Base64 sin saltos de línea.
7. Obtener contenido de URL con método PUT a la dirección ${putUrl} seguida de la fecha actual con formato yyyyMMdd-HHmmss y luego .txt. Agregar el encabezado Authorization con el valor Bearer ${tok}. Cuerpo de la solicitud JSON con dos campos de texto: message con el valor salud, y content con el texto codificado en Base64 del paso 6.
8. Ejecutar este atajo automáticamente, sin preguntar y sin notificar, cuando abra WhatsApp y cuando termine cualquier entrenamiento del Apple Watch.`}

function copyBtn(label,value){return `<button class="chip" data-copy="${esc(value)}">${ic("copy")}${esc(label)}</button>`}
function copyText(t){
  // Clipboard API first; if iOS refuses, fall back to a hidden text box + copy command (works from a tap).
  const fallback=()=>{const ta=document.createElement("textarea");ta.value=t;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand("copy")}catch(e){}ta.remove();return ok};
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t).then(()=>true,()=>fallback());
  return Promise.resolve(fallback());
}
function bindCopy(root){root.querySelectorAll("[data-copy]").forEach(b=>b.onclick=async e=>{
  e.stopPropagation();
  if(b.closest(".locked")){toast("Primero conecta tu clave en el paso 2");return}
  const t=b.innerHTML,ok=await copyText(b.dataset.copy);
  b.innerHTML=ok?ic("copy")+"Copiado":"No se pudo copiar";if(!ok)toast("Tu iPhone no permitió copiar. Mantén presionado y copia a mano.");
  setTimeout(()=>{b.innerHTML=t},1400)})}
function openHealthSetup(){
  if(ANDROID)return openHCSetup();
  const g=S.gh||{};const owner=g.owner||"",repo=g.repo||"macro-datos",tok=g.token||"";
  const ready=ghReady();
  const repoUrl="https://github.com/new?name=macro-datos&visibility=private&description="+encodeURIComponent("Datos de Apple Salud para la app MasterFit");
  const tokUrl="https://github.com/settings/personal-access-tokens/new?name="+encodeURIComponent("Macros Salud")+"&description="+encodeURIComponent("Sube y lee datos de Apple Salud en macro-datos")+"&expires_in=366&contents=write";
  const putUrl=`https://api.github.com/repos/${owner||"TU_USUARIO"}/${repo}/contents/salud/`;
  openSheet(`<h3>Conexión privada</h3>
  <div class="muted" style="margin-bottom:12px">Se configura una sola vez. Los pasos 1 y 2 activan el respaldo en la nube. Los pasos 3 y 4 hacen que tu Apple Watch se sincronice solo.</div>
  <div class="item"><b>1 · Crea el lugar donde se guardan tus datos</b>
    <div class="muted" style="margin:6px 0 10px">Se abre GitHub con todo lleno. Solo toca <b>Create repository</b>.</div>
    <a class="btn ghost" style="text-decoration:none;height:44px" href="${repoUrl}" target="_blank" rel="noopener">Crear repositorio privado</a></div>
  <div class="item"><b>2 · Crea la clave</b>
    <div class="muted" style="margin:6px 0 10px">También se abre lleno. En <b>Repository access</b> elige <b>Only select repositories</b> → <b>macro-datos</b>, toca <b>Generate token</b> y cópiala.</div>
    <a class="btn ghost" style="text-decoration:none;height:44px;margin-bottom:10px" href="${tokUrl}" target="_blank" rel="noopener">Crear clave</a>
    <input class="field keybox" id="ghTok" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…" value="${esc(tok)}">
    <button class="btn primary" style="width:100%;height:46px" id="ghTest">${ready?"Volver a probar":"Conectar"}</button>
    <div class="muted" id="ghSt" style="margin-top:8px">${ready?`<span class="ok">Conectado</span> · ${esc(owner)}/${esc(repo)}`:""}</div></div>
  <div class="item ${ready?"":"locked"}" id="stepSc"><b>3 · Crea el atajo “${SHORTCUT}”</b>
    <div class="note" style="margin:8px 0 10px"><b>Con iOS 27 (más fácil):</b> en Atajos toca <b>+</b>, pega esta instrucción donde dice “¿Qué quieres que haga tu atajo?” y revisa que las acciones coincidan con los pasos de abajo.
      <div class="chips" style="margin:8px 0 0">${copyBtn("Copiar instrucción para Atajos",aiPrompt(putUrl,tok))}</div></div>
    <div class="muted" style="margin:6px 0 8px">O a mano: en la app <b>Atajos</b> toca <b>+</b>, nómbralo <b>${SHORTCUT}</b> y agrega estas acciones en orden. Los botones copian el texto exacto.</div>
    <ol class="steps" style="font-size:14px">
      <li><b>Buscar muestras de salud</b> · Tipo: Energía activa · Fecha de inicio: <i>en los últimos 3 días</i>.</li>
      <li><b>Repetir con cada elemento</b> y adentro un <b>Texto</b>: escribe <code>activa=</code>, inserta <i>Elemento de repetición</i> → propiedad <i>Fecha de inicio</i> con formato personalizado <code>yyyy-MM-dd</code>, escribe <code>|</code> e inserta <i>Elemento de repetición</i> → <i>Valor</i>.<div class="chips" style="margin:6px 0 0">${copyBtn("activa=","activa=")}${copyBtn("yyyy-MM-dd","yyyy-MM-dd")}</div></li>
      <li><b>Buscar muestras de salud</b> · Tipo: Entrenamientos · Fecha de inicio: <i>en los últimos 3 días</i>.</li>
      <li><b>Repetir con cada elemento</b> con un <b>Texto</b>: <code>entreno=</code>[Fecha de inicio, yyyy-MM-dd]<code>|</code>[Tipo de entrenamiento]<code>|</code>[Duración]<code>|</code>[Energía activa].<div class="chips" style="margin:6px 0 0">${copyBtn("entreno=","entreno=")}</div></li>
      <li>Un <b>Texto</b> con tres líneas: <code>MACROS-SALUD</code>, luego <i>Resultados de repetición</i> del paso 2 y luego <i>Resultados de repetición</i> del paso 4.<div class="chips" style="margin:6px 0 0">${copyBtn("MACROS-SALUD","MACROS-SALUD")}</div></li>
      <li><b>Codificar en Base64</b> (Saltos de línea: <i>Ninguno</i>).</li>
      <li><b>Obtener contenido de URL</b>. URL: pega la dirección e inserta al final <i>Fecha actual</i> con formato personalizado <code>yyyyMMdd-HHmmss</code> y escribe <code>.txt</code>. Método: <b>PUT</b>. Encabezado <code>Authorization</code> con el valor copiado. Cuerpo: <b>JSON</b> con <code>message</code> = <code>salud</code> y <code>content</code> = <i>Texto codificado en Base64</i>.
        <div class="chips" style="margin:6px 0 0">${copyBtn("URL",putUrl)}${copyBtn("yyyyMMdd-HHmmss","yyyyMMdd-HHmmss")}${copyBtn("Authorization","Authorization")}${copyBtn("Valor del encabezado","Bearer "+tok)}${copyBtn("message","message")}${copyBtn("content","content")}</div></li>
    </ol>
    <button class="btn ghost" style="width:100%;height:46px" id="scTest">Probar el atajo</button>
    <div class="muted" id="scSt" style="margin-top:8px">${g.lastData?`<span class="ok">Datos recibidos</span> · ${ago(g.lastData)}`:"Al tocarlo se abre Atajos. Regresa aquí y en unos segundos aparece tu actividad. Si Atajos dice que no encuentra el atajo, revisa que se llame exactamente Macros Salud."}</div></div>
  <div class="item ${ready?"":"locked"}" id="stepAuto"><b>4 · Que corra solo</b>
    <div class="muted" style="margin:6px 0 4px">En Atajos → <b>Automatización</b> → <b>+</b>, crea estas dos. En cada una elige <b>Ejecutar inmediatamente</b>, apaga <b>Notificar al ejecutarse</b> y como acción <b>Ejecutar atajo → ${SHORTCUT}</b>.</div>
    <ol class="steps" style="font-size:14px">
      <li><b>App</b> → <i>Se abre</i> → elige 2 o 3 apps que uses mucho (WhatsApp, Fitness, Instagram…). Así sincroniza con el teléfono desbloqueado.</li>
      <li><b>Entrenamiento de Apple Watch</b> → <i>Termina</i> → <i>Cualquier entrenamiento</i>.</li>
    </ol></div>
  <div class="rowbtns"><button class="btn ghost" id="hsClose">Cerrar</button>${ready?`<button class="btn gray danger" id="hsOff">Desconectar</button>`:""}</div>`);
  bindCopy($("#sheetBody"));
  $("#hsClose").onclick=()=>{closeSheet();render()};
  const off=$("#hsOff");if(off)off.onclick=async()=>{if(off.dataset.sure){S.gh=null;await saveSettings();closeSheet();render();toast("Apple Salud desconectado")}else{off.dataset.sure="1";off.textContent="¿Seguro?"}};
  $("#scTest").onclick=()=>{
    if(!ghReady()){toast("Primero conecta tu clave en el paso 2");return}
    toast("Abriendo Atajos… regresa a MasterFit cuando termine");
    setTimeout(runShortcut,250);
  };
  ["stepSc","stepAuto"].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener("click",e=>{if(el.classList.contains("locked")&&!e.target.closest("[data-copy]")){toast("Primero conecta tu clave en el paso 2")}})});
  $("#ghTest").onclick=async()=>{
    const t=$("#ghTok").value.trim(),st=$("#ghSt");
    if(!t){st.textContent="Pega la clave primero.";return}
    st.innerHTML='<span class="spin" style="display:inline-block;vertical-align:middle"></span> Probando…';
    try{
      const me=await (await gh("/user",{},t)).json();
      const ow=me.login;const rp="macro-datos";
      await gh(`/repos/${ow}/${rp}`,{},t);
      // write + delete a test file to confirm the key can upload
      const put=await (await gh(`/repos/${ow}/${rp}/contents/prueba.txt`,{method:"PUT",body:JSON.stringify({message:"prueba",content:b64("ok")})},t)).json();
      try{await gh(`/repos/${ow}/${rp}/contents/prueba.txt`,{method:"DELETE",body:JSON.stringify({message:"prueba",sha:put.content.sha})},t)}catch(e){}
      S.gh={...(S.gh||{}),token:t,owner:ow,repo:rp,error:""};await saveSettings();
      render();openHealthSetup();toast("Conectado a GitHub");syncHealth(true);setTimeout(()=>checkRestoreOffer(true),600);
    }catch(e){
      st.textContent=e.status===401?"Esa clave no es válida.":e.status===404?"No encuentro el repositorio macro-datos, o la clave no tiene acceso a él (revisa el paso 2).":e.status===403?"La clave no tiene permiso de escritura (Contents: Read and write).":"No pude conectar con GitHub.";
    }
  };
}
