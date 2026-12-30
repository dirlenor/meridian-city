/* ---------- เพลงพื้นหลัง: เล่นวน เริ่มเมื่อแตะจอครั้งแรก หยุดเมื่อสลับไปแอปอื่น ----------
   ความดังลดไว้ในไฟล์แล้ว เพราะ iPhone ไม่ให้หน้าเว็บปรับ volume เอง */
const MUSIC=(()=>{const a=new Audio();let off=!!mem.get('fair-music-off'),touched=false;a.loop=true;a.preload='auto';a.volume=CFG.music.volume;
const want=()=>touched&&!off&&!SFX.off&&!document.hidden;
const sync=()=>{if(want()){if(a.src&&a.paused)a.play().catch(()=>{})}else if(!a.paused)a.pause()};
/* โหลดทั้งไฟล์ก่อน จะได้วนกลับต้นเพลงได้แม้เซิร์ฟเวอร์ไม่รองรับการขอไฟล์เป็นช่วง */
fetch(CFG.music.src).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{a.src=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))}).catch(()=>{a.src=CFG.music.src}).then(sync);
for(const e of['pointerup','keydown'])addEventListener(e,()=>{touched=true;sync()},true);
document.addEventListener('visibilitychange',sync);
const draw=()=>document.querySelectorAll('.mus').forEach(b=>{b.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24"><path d="M9 18V5l11-2v13" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linejoin="round"/><circle cx="6.2" cy="18" r="3.2" fill="currentColor"/><circle cx="17.2" cy="16" r="3.2" fill="currentColor"/>'+(off?'<path d="M3 3l18 18" stroke="#ff6b6b" stroke-width="2.8" stroke-linecap="round"/>':'')+'</svg>';b.setAttribute('aria-pressed',!off)});
document.querySelectorAll('.mus').forEach(b=>b.onclick=()=>{off=!off;mem.set('fair-music-off',off||null);draw();sync()});draw();
return{sync,get on(){return!a.paused},el:a}})();
