/* Start-up safety net: if anything fails while the app opens, show what failed and a way out,
   instead of leaving a black screen. Nothing is deleted. */
function showStartError(err){
  if(!document.body.classList.contains("booting")&&document.getElementById("view").innerHTML)return; // already running: not a start-up failure
  const msg=String((err&&(err.stack||err.message))||err||"error").slice(0,600);
  document.body.classList.remove("booting");
  let box=document.getElementById("startErr");
  if(!box){box=document.createElement("div");box.id="startErr";document.body.appendChild(box)}
  box.innerHTML=`<div class="se-in"><h2>No pude abrir MasterFit</h2><p>Tus datos siguen guardados en este teléfono. Toca Reintentar; si vuelve a pasar, mándale una captura de esta pantalla a quien te ayuda con la app.</p>
    <pre>${msg.replace(/[<>&]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;"}[c]))}</pre>
    <button id="seRetry">Reintentar</button><button id="seFresh" class="ghost">Recargar la última versión</button></div>`;
  document.getElementById("seRetry").onclick=()=>location.reload();
  document.getElementById("seFresh").onclick=async()=>{
    try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()));const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}catch(e){}
    location.reload()};
}
window.addEventListener("error",e=>showStartError(e.error||e.message));
window.addEventListener("unhandledrejection",e=>showStartError(e.reason));
Promise.resolve().then(()=>boot()).catch(showStartError);
// if start-up never finishes (stuck), offer the same way out
setTimeout(()=>{if(document.body.classList.contains("booting"))showStartError("La app tardó demasiado en abrir")},12000);
