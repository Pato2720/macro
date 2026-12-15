/* ---------- images ---------- */
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>res({im,u});im.onerror=()=>{URL.revokeObjectURL(u);rej()};im.src=u})}
function draw(im,max){const sc=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));const w=Math.round(im.naturalWidth*sc),h=Math.round(im.naturalHeight*sc);const cv=document.createElement("canvas");cv.width=w;cv.height=h;cv.getContext("2d").drawImage(im,0,0,w,h);return cv}
function squareThumb(im,size){const s=Math.min(im.naturalWidth,im.naturalHeight);const cv=document.createElement("canvas");cv.width=cv.height=size;cv.getContext("2d").drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,size,size);return cv.toDataURL("image/jpeg",.62)}
