(() => {
"use strict";
const held=new Map();
const names={KeyA:"a",KeyD:"d",KeyW:"w",KeyS:"s",KeyJ:"j",KeyK:"k",KeyL:"l",KeyU:"u",ArrowLeft:"ArrowLeft",ArrowRight:"ArrowRight",ArrowUp:"ArrowUp",ArrowDown:"ArrowDown",Numpad1:"1",Numpad2:"2",Numpad3:"3",Numpad4:"4",Digit2:"2",Enter:"Enter",Escape:"Escape",KeyR:"r"};
function send(type,code){window.dispatchEvent(new KeyboardEvent(type,{key:names[code]||code,code,bubbles:true,cancelable:true}));}
document.querySelectorAll("[data-code]").forEach(button=>{
 const code=button.dataset.code;
 const release=()=>{if(held.has(code)){held.delete(code);send("keyup",code);}};
 button.addEventListener("pointerdown",event=>{
  event.preventDefault();button.setPointerCapture?.(event.pointerId);
  if(button.hasAttribute("data-pulse")){send("keydown",code);window.setTimeout(()=>send("keyup",code),90);}
  else if(!held.has(code)){held.set(code,event.pointerId);send("keydown",code);}
 });
 button.addEventListener("pointerup",event=>{event.preventDefault();release();});
 button.addEventListener("pointercancel",release);
 button.addEventListener("lostpointercapture",release);
 button.addEventListener("contextmenu",event=>event.preventDefault());
});
window.addEventListener("blur",()=>{for(const code of [...held.keys()]){held.delete(code);send("keyup",code);}});
})();