/* ---------- storage: IndexedDB with localStorage fallback ---------- */
const DB=(function(){
  let dbp=null;
  function open(){
    if(dbp)return dbp;
    dbp=new Promise((res,rej)=>{
      try{const r=indexedDB.open("macros",1);
        r.onupgradeneeded=()=>r.result.createObjectStore("kv");
        r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
      }catch(e){rej(e)}
    });
    return dbp;
  }
  function tx(mode,fn){return open().then(db=>new Promise((res,rej)=>{const t=db.transaction("kv",mode);const st=t.objectStore("kv");const out=fn(st);t.oncomplete=()=>res(out&&out.result!==undefined?out.result:out);t.onerror=()=>rej(t.error)}))}
  const ls={
    get:k=>{try{const v=localStorage.getItem("macros:"+k);return v?JSON.parse(v):null}catch(e){return null}},
    set:(k,v)=>{try{localStorage.setItem("macros:"+k,JSON.stringify(v))}catch(e){}},
    all:()=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith("macros:"))o[k.slice(7)]=JSON.parse(localStorage.getItem(k))}}catch(e){}return o}
  };
  return{
    async get(k){try{const v=await tx("readonly",st=>st.get(k));return v??null}catch(e){return ls.get(k)}},
    async set(k,v){const val=JSON.parse(JSON.stringify(v));try{await tx("readwrite",st=>st.put(val,k))}catch(e){ls.set(k,val)}},
    async all(){try{const db=await open();return await new Promise((res,rej)=>{const o={};const t=db.transaction("kv","readonly");const c=t.objectStore("kv").openCursor();c.onsuccess=()=>{const cur=c.result;if(cur){o[cur.key]=cur.value;cur.continue()}else res(o)};c.onerror=()=>rej(c.error)})}catch(e){return ls.all()}}
  };
})();
