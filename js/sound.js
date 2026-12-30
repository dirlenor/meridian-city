/* ---------- หน้าจอเกม ---------- */
let busy=false,again=false,seen={},shown={},timer=0,help=0,helpT=0;
/* ---------- เสียง: สังเคราะห์สดด้วย Web Audio ไม่มีไฟล์เสียง ---------- */
const SFX=(()=>{let c,out,nb,off=!!mem.get('fair-mute');
const wake=()=>{if(off)return;try{if(!c){c=new(window.AudioContext||window.webkitAudioContext)();const k=c.createDynamicsCompressor();out=c.createGain();out.gain.value=.55;out.connect(k).connect(c.destination);nb=c.createBuffer(1,c.sampleRate*.5,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(c.state!=='running')c.resume().catch(()=>{})}catch(e){}};
for(const e of['pointerdown','pointerup','keydown'])addEventListener(e,wake,true);
/* t เริ่ม, d ยาว, a→b ความถี่ */
const tone=(a,t,d,v=.3,type='triangle',b=a)=>{const o=c.createOscillator(),g=c.createGain(),s=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(a,s);o.frequency.exponentialRampToValueAtTime(b,s+d);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(out);o.start(s);o.stop(s+d+.02)};
const hit=(t,d,v,fr,type='bandpass')=>{const n=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain(),s=c.currentTime+t;n.buffer=nb;q.type=type;q.frequency.value=fr;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);n.connect(q).connect(g).connect(out);n.start(s,Math.random()*.2,d+.02)};
const seqn=(l,gap,d,v,type)=>l.forEach((x,i)=>tone(x,i*gap,d,v,type));
const bell=(x,t,v=.18)=>{tone(x,t,.35,v,'sine');tone(x*2.76,t,.16,v*.4,'sine')};
const S1={tap:()=>tone(520,0,.06,.16,'triangle',700),
 roll:()=>{for(let i=0;i<8;i++){hit(i*.075+Math.random()*.02,.05,.5-i*.03,1500+Math.random()*1600);tone(240+Math.random()*160,i*.075,.04,.1,'square')}},
 /* เต๋ากระทบ x = [เวลา, แรง, 0 พื้น 1 ขอบ 2 ชนกัน] */dice:x=>{const v=.12+x[1]*.5;hit(0,.05,v,[1300,900,2900][x[2]]+Math.random()*400);tone([210,160,620][x[2]]*(1+Math.random()*.15),0,.05,v*.35,x[2]===2?'triangle':'square')},
 num0:()=>tone(520,0,.13,.3,'triangle',760),num1:()=>tone(660,0,.13,.3,'triangle',960),
 /* เลเวลเต็ม ตรงจังหวะกับ MO ใน view3d.js: B = ลูกพลังงานคลี่ออก, Z = กระแทกพื้น */max:()=>{const B=1.55,Z=2.65;tone(110,0,B,.16,'sawtooth',880);tone(165,.1,B-.1,.12,'triangle',1320);for(let i=0;i<15;i++){const t=(B-.05)*(1-Math.pow(1-i/15,1.8));tone(520+i*75,t,.07,.1+i*.007,'square')}hit(B-.28,.28,.2,5200);
  hit(B,.45,.6,420,'lowpass');hit(B,.4,.35,3200);tone(170,B,.5,.4,'sine',42);[523,659,784,1047].forEach((x,i)=>{tone(x,B+.05+i*.08,.8-i*.08,.17,'triangle');tone(x*2,B+.05+i*.08,.4,.06,'square')});for(let i=0;i<9;i++)bell(1568+Math.random()*1900,B+.3+i*.09,.07);
  hit(Z,.12,.55,260,'lowpass');tone(110,Z,.22,.35,'sine',48);bell(2093,Z+.05,.2);bell(3136,Z+.13,.16)},
 /* กำแพงแสงแต้มคู่ */beam:()=>{tone(130,0,.55,.2,'sawtooth',780);tone(196,.05,.9,.14,'triangle',1175);hit(0,.5,.22,1800);[2093,2637,3136].forEach((x,i)=>bell(x,.45+i*.11,.09))},
 sum:()=>{seqn([784,1047,1319],.07,.22,.26);hit(0,.08,.25,3000)},double:()=>{seqn([784,1047,1319,1568,2093],.07,.25,.26);bell(2637,.38)},
 step:n=>{const s=[523,587,659,784,880,1047,1175,1319][n%8];tone(s,0,.09,.2,'triangle',s*1.25);hit(0,.03,.14,700)},
 coin:n=>{const k=1+n*.05;tone(1319*k,0,.05,.13,'square');tone(1760*k,.045,.18,.13,'square')},
 pay:()=>{seqn([660,523,392],.09,.15,.24);hit(.02,.06,.15,2500)},
 buy:()=>{hit(0,.06,.5,3500);hit(.09,.05,.4,4500);bell(1568,.14,.26);bell(2093,.2,.24)},
 build:()=>{for(const t of[0,.15,.3]){hit(t,.05,.7,1100);tone(190,t,.07,.3,'square',120)}seqn([784,988,1175].map(x=>x),.06,.2,.2);bell(1568,.46,.22)},
 take:()=>{tone(220,0,.35,.3,'sawtooth',880);bell(1760,.34,.26);hit(.34,.12,.4,3000)},
 card:()=>{hit(0,.14,.4,2200,'highpass');seqn([988,1319,1661,1976].map(x=>x),.06,.25,.13,'sine')},
 lost:()=>seqn([494,466,440,370],.17,.24,.22,'triangle'),wheel:()=>seqn([523,659,784,1047,784,1047,1319],.1,.26,.17,'sine'),
 swap:()=>{tone(300,0,.25,.22,'sine',1400);tone(1400,.2,.25,.22,'sine',300)},sell:()=>{hit(0,.05,.4,3000);tone(880,.05,.14,.2,'triangle',590)},
 armor:()=>{tone(120,0,.5,.25,'sawtooth',420);for(let i=0;i<7;i++)hit(i*.06,.04,.18,900+i*220);bell(1175,.5)},vold:()=>{tone(90,0,.7,.3,'sawtooth',360);seqn([392,523,659,784,1047],.09,.3,.24,'square');bell(1568,.5,.24);hit(.45,.25,.35,2600)},
 skill:()=>{tone(220,0,.3,.22,'sawtooth',990);seqn([784,1175,1568],.07,.3,.18,'triangle');bell(2349,.24,.18);hit(.2,.2,.25,3600)},abil:()=>{seqn([659,880,1175],.06,.22,.2,'sine');bell(1760,.2,.16)},
 zap:()=>{for(let i=0;i<6;i++){hit(i*.045,.04,.35,1800+Math.random()*3200);tone(900-i*110,i*.045,.05,.14,'sawtooth',300)}tone(180,.28,.3,.22,'square',60)},
 event:()=>{seqn([392,523,392,523],.16,.2,.2,'sawtooth');tone(98,0,.9,.25,'sine',147);bell(1568,.66,.2)},rush:()=>{seqn([523,523,523,784],.13,.18,.24,'square');tone(131,0,.7,.25,'sawtooth',262);hit(.4,.3,.35,2400)},tick:()=>tone(1175,0,.05,.16,'square'),
 turn:()=>{bell(880,0,.2);bell(1175,.13,.2)},bust:()=>{seqn([392,370,349],.2,.22,.26,'sawtooth');tone(330,.6,.8,.26,'sawtooth',90)},
 win:()=>{const m=[[523,0],[523,.14],[523,.28],[698,.42],[659,.66],[698,.8],[784,.94],[1047,1.16]];m.forEach(([x,t],i)=>{const d=i===7?.9:.2;tone(x,t,d,.24,'square');tone(x*1.26,t,d,.12,'triangle');tone(x/2,t,d,.22,'triangle')});for(let i=0;i<10;i++)bell(1568+Math.random()*1500,1.2+i*.09,.08)}};
return{play(n,x){if(off||!c||c.state!=='running'||document.hidden)return;try{S1[n]?.(x)}catch(e){}},toggle(){off=!off;mem.set('fair-mute',off||null);if(!off){wake();setTimeout(()=>this.play('turn'),80)}return off},get off(){return off},names:Object.keys(S1),get state(){return c?.state}}})();
/* ---------- เสียงพูด: เสียงอ่านภาษาไทยของเครื่องผู้เล่น (Web Speech) ปรับให้แหลมเป็นเสียงเด็กผู้หญิง ----------
   ใช้เฉพาะเสียงไทย ถ้ารายชื่อเสียงยังโหลดไม่เสร็จให้รอ ห้ามปล่อยให้เครื่องเลือกเอง เพราะจะได้เสียงอังกฤษ */
const NUM=['ศูนย์','หนึ่ง','สอง','สาม','สี่','ห้า','หก','เจ็ด','แปด','เก้า','สิบ','สิบเอ็ด','สิบสอง'];
const VOICE=(()=>{const q=window.speechSynthesis;let v=null,ready=false,keep=null,T=0;
const GIRL=/kanya|narisa|premwadee|achara|google|female/i,MAN=/niwat|pattara|(^|[^e])male/i,rank=x=>(GIRL.test(x.name)?2:MAN.test(x.name)?0:1)+(/premium|enhanced|natural/i.test(x.name)?.5:0);
const pick=()=>{try{v=q.getVoices().filter(x=>/^th([-_]|$)/i.test(x.lang)).sort((a,b)=>rank(b)-rank(a))[0]||null}catch(e){v=null}return v};
const speak=(m,vol=1)=>{const u=keep=new SpeechSynthesisUtterance(m);u.lang='th-TH';if(v)u.voice=v;u.pitch=v&&MAN.test(v.name)?2:1.65;u.rate=1.05;u.volume=vol;q.speak(u)};
/* iPhone ยอมให้พูดก็ต่อเมื่อเคยสั่งพูดตอนแตะจอแล้ว จึงสั่งแบบไม่มีเสียงไว้หนึ่งครั้ง */
const wake=()=>{if(ready||SFX.off)return;ready=true;pick();try{speak(' ',0)}catch(e){}};
if(q){pick();q.addEventListener?.('voiceschanged',pick);for(const e of['pointerup','keydown'])addEventListener(e,wake,true)}
/* พูดประโยคใหม่แทนประโยคที่ค้างอยู่ รอ ms ให้เสียงเอฟเฟกต์นำก่อน และรอเสียงไทยโหลดได้อีกราว 1 วินาที */
const go=(m,left)=>{if(SFX.off||document.hidden)return;if(!pick()){if(left>0)T=setTimeout(()=>go(m,left-1),200);return}try{const busy=q.speaking||q.pending;if(busy)q.cancel();T=setTimeout(()=>speak(m),busy?70:0)}catch(e){}};
return{say(m,ms=0){if(!q||SFX.off)return;clearTimeout(T);T=setTimeout(()=>go(m,5),ms)},stop(){clearTimeout(T);try{q?.cancel()}catch(e){}},get name(){return q&&pick()?.name||''}}})();
