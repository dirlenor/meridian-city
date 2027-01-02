/* ---------- ค่าสมดุลทั้งหมดของ V2 แก้ตัวเลขได้ที่ไฟล์นี้ไฟล์เดียว ----------
   ทุกค่าเป็นค่าทดลองจาก GDD V2 ยังไม่ผ่านการเล่นทดสอบจริง (เงินเป็นบาท เวลาเป็นมิลลิวินาที) */
const MIN=60000;
const CFG={
 version:9,
 players:{min:2,max:4},
 music:{src:'music/daydream.mp3',volume:1},
 money:{start:100000,startOptions:[80000,100000,150000],salary:20000,pot:8000,bail:8000},
 /* เวลา: minutes 0 = เล่นจนเหลือคนเดียว, prompt = เวลาตัดสินใจต่อครั้งเป็นวินาที 0 = ไม่จับเวลา */
 time:{minutes:20,minuteOptions:[10,20,30,0],prompt:15,promptOptions:[10,15,25,0]},
 /* ช่วงของเกม: เริ่มที่สัดส่วนใดของเวลาทั้งหมด (20 นาที = 0, 5, 10, 15) */
 phases:[{at:0,n:'ขยายเมือง'},{at:.25,n:'พัฒนาเมือง'},{at:.5,n:'ช่วงปะทะ'},{at:.75,n:'โค้งสุดท้าย'}],
 rush:{rent:.15},
 dice:{doublesAgain:true,doublesTrap:3,minSteps:1,maxSteps:12},
 rent:{district:1.5},
 sell:.5,
 buffTurns:3,
 /* การยึดตึก (VEX, HEX): maxLevel ดัชนีเลเวลสูงสุดที่ยึดได้ 2 = LV3 แลนด์มาร์กยึดไม่ได้ hold = กี่รอบที่ห้ามยึดซ้ำ */
 takeover:{maxLevel:2,hold:3,price:1.2},/* price: หยุดที่ตึกคู่แข่ง ซื้อต่อได้ในราคามูลค่าตึกทั้งหมด × price (ทุกคน ไม่ใช้พลัง) hold ไม่มีผลกับการซื้อต่อ */
 /* พลังงาน: การ์ดฮีโร่ใช้ hero (เต็มหลอด) แล้วหมดทั้งก้อน เต็มอีกครั้งเมื่อไหร่การ์ดฮีโร่กลับมาใช้ได้อีก turn = ได้ทุกจบเทิร์น */
 energy:{start:100,max:100,turn:20,rentPaid:10,comeback:5,comebackAt:.25,hero:100},
 /* ระบบการ์ด: hand ถือได้กี่ใบ, start ได้การ์ดแกล้งตอนเริ่มกี่ใบ (สุ่มจากหมวด startFrom), react วินาทีที่ให้กดตอบโต้นอกเทิร์น,
    traps กับดักต่อคน, trapRounds กับดักอยู่กี่รอบ, perTarget โจมตีคนเดิมได้กี่ครั้งต่อรอบ, chain ย้ายต่อเนื่องได้กี่ทอดต่อเหตุการณ์, legendary ใช้การ์ดตำนานได้กี่ใบต่อเกม */
 card:{hand:3,start:1,startFrom:['move','attack','trap'],react:5,traps:2,trapRounds:3,perTarget:3,duelTarget:4,chain:2,legendary:1},
 station:{fee:10000,plus:15000,charge:40},
 /* เวลาเล่าแต่ละเรื่องหลังผลเกิด (มิลลิวินาที): light เรื่องเล็ก, heavy เรื่องสำคัญ, event เปิดตัวเหตุการณ์ แตะข้ามได้ */
 show:{hit:800,act:1200,light:1300,heavy:2200,event:6000},
 events:{every:6,turns:{2:2,3:1,4:1},gap:2},/* เริ่มห่างกัน every เทิร์น (นับรวมทุกคน) เว้นหลังจบอย่างน้อย gap เทิร์น turns = คนละกี่เทิร์นตามจำนวนคน ลากเวลาไม่มีผล */
 /* สนามกลางโตตามเงินที่เข้ากองกลางทั้งเกม (S.fund): ถึงค่าไหนได้ขั้นนั้น (ขั้น 0 คือลานเดิม) */
 arena:[8000,18000,28000,38000],
 /* แต่ละขั้นของสนาม มูลค่าที่ดินทั้งเมืองเพิ่มเท่านี้ (ราคาซื้อ ซื้อต่อ และค่าเช่า) ค่าอัปเกรดไม่เพิ่ม */
 arenaUp:.1,
 /* ชนะทันที: มีแลนด์มาร์กครบ landmarks แห่ง หรือครองที่ดินทุกช่องในด้านเดียวกันของกระดาน (line) */
 win:{landmarks:3,line:true},
 /* คอมโบแกล้ง: การ์ดที่โดนคู่แข่ง หรือซื้อต่อตึก = 1 HIT นับเฉพาะในเทิร์นเดียวกัน จบเทิร์นเริ่มใหม่
    mult = ตัวคูณความแรงของการ์ดใบที่จะเป็น HIT ที่ 1, 2, 3, 4 ขึ้นไป (คูณตัวเลขที่สุ่มได้)  names = คำที่ขึ้นจอ
    ทุก HIT ตั้งแต่ draw จั่วเพิ่ม 1 ใบ, HIT ที่ steal ขโมยขั้นตึก, HIT ใน seize ยึดตึกมาเป็นแลนด์มาร์ก HIT อื่นหลังจากนั้น หรือไม่มีตึกให้เอา ปล้นเงิน cash
    pair = เงินที่ปล้นเพิ่มเมื่อลงคู่ลับใน PAIRS ครบสองใบในเทิร์นเดียว
    คนที่โดนได้การ์ดแค้น 1 ใบ (ถ้ามือยังไม่เต็ม) ใช้โล่หรือสะท้อนกลับ = COMBO BREAK คอมโบขาด */
 combo:{mult:[1,1.5,2,3],names:['HIT!','DOUBLE!','TRIPLE!','ULTRA COMBO!'],draw:1,steal:2,seize:[3,5],cash:8000,pair:6000},
 /* true = เพิ่มฮีโร่ชุดเดิม 8 ตัวกลับมาให้เลือก (มีแต่หน้าตา ไม่มีพลังใน V2) */
 legacyHeroes:false};

/* ที่ดิน: [ย่าน, ชื่อ, ราคาซื้อ, อัปเกรดต่อขั้น, [ค่าเช่า LV1–4], พลังพื้นที่, ค่า, ชนิดตึกสำหรับฉาก]
   พลังพื้นที่: cash รับเงิน, set รับเงินต่อที่ดินในย่าน (สูงสุด max), up ลดค่าอัปเกรด, boost เพิ่มค่าเช่าช่องนี้, cut ลดค่าเช่าที่จ่าย,
   draw จั่วการ์ดกี่ใบ, step เพิ่มแต้มเดิน, pm เลือกบวกหรือลบแต้มเดิน, energy ชาร์จพลัง */
const LAND={
 1:['A','สวนเมือง',8000,4000,[2400,6400,12800,20800],'cash',2000,'park'],
 2:['A','ร้านโดนัท',8800,4400,[2800,7200,14000,22800],'cash',2500,'donut'],
 4:['A','ตลาด',9600,4800,[2800,7600,15200,24800],'set',1000,'shop'],
 5:['B','โรงเรียน',11200,5600,[3200,8800,18000,29200],'up',.1,'school'],
 6:['B','โรงพยาบาล',12000,6000,[3600,9600,19200,31200],'up',.15,'med'],
 7:['B','พิพิธภัณฑ์',12800,6400,[4000,10400,20400,33200],'up',.2,'museum'],
 9:['C','ไชน่าทาวน์',14400,7200,[4400,11600,23200,37600],'boost',.1,'china'],
 10:['C','ท่าเรือ',15200,7600,[4400,12000,24400,39600],'boost',.15,'port'],
 12:['C','โรงงาน',16000,8000,[4800,12800,25600,41600],'boost',.2,'factory'],
 14:['D','ธนาคาร',17600,8800,[5200,14000,28000,45600],'cut',.1,'bank'],
 15:['D','คอนโด',18400,9200,[5600,14800,29600,48000],'cut',.15,'condo'],
 17:['D','หอวิทยุ',19200,9600,[5600,15200,30800,50000],'cut',.2,'radio'],
 19:['E','ศูนย์อวกาศ',20800,10400,[6400,16800,33200,54000],'draw',1,'space'],
 20:['E','สนามกีฬา',21600,10800,[6400,17200,34400,56000],'draw',1,'stadium'],
 21:['E','สวนสนุก',22400,11200,[6800,18000,36000,58400],'draw',2,'fun'],
 23:['F','เกมเซ็นเตอร์',24000,12000,[7200,19200,38400,62400],'step',1,'game'],
 25:['F','ชายหาด',24800,12400,[7600,20000,39600,64400],'pm',1,'beach'],
 26:['F','รีสอร์ต',25600,12800,[7600,20400,40800,66400],'pm',2,'resort'],
 28:['G','เรือนกระจก',28000,14000,[8400,22400,44800,72800],'energy',10,'eco'],
 29:['G','โรงไฟฟ้า',30400,15200,[9200,24400,48800,79200],'energy',15,'power'],
 31:['G','ฐานลับ',33600,16800,[10000,26800,53600,87200],'energy',20,'base']};
const SET_MAX=3000;
/* ช่องพิเศษ: [ชนิด, ชื่อ] */
const SPECIAL={0:['start','เริ่ม'],3:['card','กล่องสมบัติ'],8:['lost','หลุดมิติ'],11:['card','กล่องสมบัติ'],13:['fix','ศูนย์ซ่อม'],16:['stage','หอรางวัล'],18:['card','กล่องสมบัติ'],22:['card','กล่องสมบัติ'],24:['wheel','ฐานบิน'],27:['card','กล่องสมบัติ'],30:['bolt','สถานีพลัง']};

/* การ์ดฮีโร่: คนละ 1 ใบ ได้ตั้งแต่เริ่มเกม ใช้พลังเต็มหลอด (CFG.energy.hero) ใช้แล้วพลังหมด เต็มอีกครั้งก็ใช้ได้อีก
   smash ลดขั้นตึกคู่แข่งแล้วเพิ่มตึกเรา (LV1 ปิดกิจการ rounds รอบแทน), bill เก็บค่าเช่าตึกแพงสุดของเราจากคู่แข่งทันที ไม่เกิน max, raid ซื้อตึกคู่แข่งหลังไหนก็ได้ v ของมูลค่า แล้วเพิ่ม up ขั้น,
   send ส่งคู่แข่งไปช่องไหนก็ได้, tax เก็บเงินสดคู่แข่งทุกคน r% ไม่เกินคนละ max, duel ทอยแข่งชิงตึก แพ้จ่าย v */
const HERO={
 zig:{k:'smash',down:1,up:1,rounds:1},
 aegis:{k:'bill',max:20000},
 vex:{k:'raid',v:.7,up:2},
 nova:{k:'send'},
 lux:{k:'tax',r:{min:10,max:25,step:1},max:13000},
 hex:{k:'duel',v:10000}};

/* หมวดการ์ด: สุ่มหมวดตาม rate (%) ก่อน แล้วสุ่มการ์ดในหมวดเท่ากันทุกใบ */
const CATS={
 move:{n:'เคลื่อนที่',en:'MOVEMENT',c:'#38BDF8',rate:25},
 attack:{n:'โจมตี',en:'ATTACK',c:'#EF4444',rate:25},
 trap:{n:'กับดัก',en:'TRAP',c:'#A855F7',rate:20},
 counter:{n:'ตอบโต้',en:'COUNTER',c:'#22C55E',rate:25},
 legend:{n:'ตำนาน',en:'LEGENDARY',c:'#FACC15',rate:5}};
/* การ์ดภารกิจ 20 ใบ เพิ่มการ์ดใหม่ = เพิ่มแถวที่นี่ ถ้า effectType ซ้ำของเดิมไม่ต้องแก้โค้ด
    low:1 = ค่าน้อยคือผลดี (ใช้กับฉากเปิดผล)
  targetType: rival เลือกคู่แข่ง, random สุ่มคู่แข่งให้, building เลือกตึกคู่แข่ง, tile เลือกช่อง, self ใช้กับตัวเอง, react ใช้ตอนโดนโจมตีหรือเหยียบกับดัก, rent ใช้ตอนต้องจ่ายค่าเช่า
   randomRange สุ่มครั้งเดียวตอนยืนยัน (กับดักสุ่มตอนมีคนเหยียบ) unit หน่วยของค่าที่สุ่ม  durationRange = ผลอยู่นานเท่าไร (สุ่มค่าเดียวกัน)
   canBeCountered โล่จักรวาลกันได้, reflect สะท้อนกลับได้, when ช่วงที่ใช้ได้ (ไม่ใส่ = ตอนไหนก็ได้ในเทิร์นตัวเอง), maxUsesPerGame ต่อคน (0 = ไม่จำกัด)  ในคำอธิบาย {v} = ช่วงที่สุ่ม */
const CARDS=[
 {id:'reverse',no:1,name:'REVERSE',nameTh:'ย้อนศร',category:'move',description:'คู่แข่งที่เลือกถอยหลัง {v} ช่อง แล้วเจอผลของช่องที่ไปหยุด',targetType:'rival',effectType:'push',dir:-1,randomRange:{min:1,max:6,step:1},unit:'ช่อง',canBeCountered:true,reflect:true,maxUsesPerGame:0,iconAsset:'reverse',effectAsset:'arrows'},
 {id:'swap',no:2,name:'DIMENSION SWAP',nameTh:'สลับมิติ',category:'move',description:'สลับที่กับคู่แข่งที่ระบบสุ่มให้ ไม่ได้เงินจุดเริ่ม',targetType:'random',effectType:'swap',canBeCountered:true,maxUsesPerGame:0,iconAsset:'swap',effectAsset:'portal'},
 {id:'legs',no:3,name:'WEAK LEGS',nameTh:'ขาสั่น',category:'move',description:'คู่แข่งที่เลือก ทอยครั้งหน้าแต้มลด {v} (เหลืออย่างน้อย 1)',targetType:'rival',effectType:'legs',randomRange:{min:1,max:3,step:1},unit:'แต้ม',canBeCountered:true,reflect:true,maxUsesPerGame:0,iconAsset:'legs',effectAsset:'shake'},
 {id:'hole',no:4,name:'BLACK HOLE',nameTh:'หลุมดำ',category:'move',description:'ดูดคู่แข่งที่เลือกไป {v} ช่อง สุ่มว่าเดินหน้าหรือถอยหลัง แล้วเจอผลของช่องนั้น',targetType:'rival',effectType:'push',dir:0,randomRange:{min:4,max:8,step:1},unit:'ช่อง',canBeCountered:true,reflect:true,maxUsesPerGame:0,iconAsset:'hole',effectAsset:'hole'},
 {id:'thief',no:5,name:'COSMIC THIEF',nameTh:'โจรจักรวาล',category:'attack',description:'ขโมยเงินคู่แข่งที่เลือก {v} (ไม่เกินเงินที่เขามี)',targetType:'rival',effectType:'steal',randomRange:{min:3000,max:15000,step:1000},unit:'฿',canBeCountered:true,reflect:true,maxUsesPerGame:0,iconAsset:'thief',effectAsset:'coins'},
 {id:'crash',no:6,name:'BUILDING CRASH',nameTh:'ตึกถล่ม',category:'attack',description:'ตึกคู่แข่งที่เลือกลด {v} ขั้น ไม่ต่ำกว่า LV1 (แลนด์มาร์กไม่โดน)',targetType:'building',effectType:'crash',randomRange:{min:1,max:2,step:1},unit:'ขั้น',canBeCountered:true,reflect:true,maxUsesPerGame:0,iconAsset:'crash',effectAsset:'boom'},
 {id:'shut',no:7,name:'SHUTDOWN',nameTh:'ปิดกิจการ',category:'attack',description:'ตึกคู่แข่งที่เลือกเก็บค่าเช่าไม่ได้ {v} รอบ',targetType:'building',effectType:'shut',randomRange:{min:1,max:2,step:1},durationRange:{min:1,max:2},unit:'รอบ',canBeCountered:true,reflect:true,maxUsesPerGame:0,iconAsset:'shut',effectAsset:'closed'},
 {id:'drain',no:8,name:'ENERGY STEAL',nameTh:'ดูดพลัง',category:'attack',description:'ดูดพลังคู่แข่งที่เลือก {v} มาเป็นของคุณ',targetType:'rival',effectType:'drain',randomRange:{min:10,max:30,step:5},unit:'พลัง',canBeCountered:true,reflect:true,maxUsesPerGame:0,iconAsset:'drain',effectAsset:'zap'},
 {id:'bomb',no:9,name:'ENERGY BOMB',nameTh:'ระเบิดพลังงาน',category:'trap',description:'วางบนช่องที่เลือก คู่แข่งที่มาหยุดเสีย {v} เข้ากองกลาง',targetType:'tile',effectType:'trapCash',randomRange:{min:5000,max:15000,step:1000},unit:'฿',canBeCountered:true,maxUsesPerGame:0,iconAsset:'bomb',effectAsset:'bomb'},
 {id:'ice',no:10,name:'ICE FLOOR',nameTh:'พื้นน้ำแข็ง',category:'trap',description:'วางบนช่องที่เลือก คู่แข่งที่มาหยุดลื่นไปข้างหน้า {v} ช่อง แล้วเจอผลของช่องใหม่',targetType:'tile',effectType:'trapSlide',randomRange:{min:1,max:5,step:1},unit:'ช่อง',canBeCountered:true,maxUsesPerGame:0,iconAsset:'ice',effectAsset:'ice'},
 {id:'portal',no:11,name:'FAKE PORTAL',nameTh:'ประตูมิติปลอม',category:'trap',description:'วางบนช่องที่เลือก คู่แข่งที่มาหยุดถูกส่งไปช่องสุ่ม แล้วเจอผลของช่องใหม่',targetType:'tile',effectType:'trapWarp',canBeCountered:true,maxUsesPerGame:0,iconAsset:'portal',effectAsset:'portal'},
 {id:'net',no:12,name:'HERO NET',nameTh:'ตาข่ายจับฮีโร่',category:'trap',description:'วางบนช่องที่เลือก คู่แข่งที่มาหยุดใช้การ์ดฮีโร่ไม่ได้ {v} เทิร์น (ยังทอยและเดินได้)',targetType:'tile',effectType:'trapNet',randomRange:{min:1,max:2,step:1},durationRange:{min:1,max:2},unit:'เทิร์น',canBeCountered:true,maxUsesPerGame:0,iconAsset:'net',effectAsset:'net'},
 {id:'shield',no:13,name:'COSMIC SHIELD',nameTh:'โล่จักรวาล',category:'counter',description:'กันการ์ดหรือกับดักที่กำลังโดน 1 ครั้ง ไม่มีผลใด ๆ กับคุณ',targetType:'react',effectType:'shield',canBeCountered:false,maxUsesPerGame:0,iconAsset:'shield',effectAsset:'shield'},
 {id:'reflect',no:14,name:'REFLECT',nameTh:'สะท้อนกลับ',category:'counter',description:'สะท้อนการ์ดโจมตีที่โดนกลับไปหาคนใช้ ด้วยผลสุ่มเดียวกัน',targetType:'react',effectType:'reflect',canBeCountered:false,maxUsesPerGame:0,iconAsset:'reflect',effectAsset:'beam'},
 {id:'vip',no:15,name:'VIP PASS',nameTh:'บัตรผ่าน VIP',category:'counter',description:'ตอนต้องจ่ายค่าเช่า ได้ส่วนลด {v}',targetType:'rent',effectType:'vip',randomRange:{min:50,max:100,step:10},unit:'%',canBeCountered:false,maxUsesPerGame:0,iconAsset:'vip',effectAsset:'gold'},
 {id:'recover',no:16,name:'SYSTEM RECOVERY',nameTh:'กู้คืนระบบ',category:'counter',description:'ล้างผลร้ายที่ติดตัวคุณทั้งหมด: ขาสั่น ตาข่าย และตึกที่ถูกปิด',targetType:'self',effectType:'recover',canBeCountered:false,maxUsesPerGame:0,iconAsset:'recover',effectAsset:'heal'},
 {id:'time',no:17,name:'TIME CONTROL',nameTh:'ควบคุมเวลา',category:'legend',description:'เล่นต่ออีก {v} เทิร์นเต็ม ๆ หลังจบเทิร์นนี้',targetType:'self',effectType:'time',randomRange:{min:1,max:2,step:1},unit:'เทิร์น',canBeCountered:false,maxUsesPerGame:1,iconAsset:'time',effectAsset:'clock'},
 {id:'destiny',no:18,name:'DESTINY DICE',nameTh:'ควบคุมโชคชะตา',category:'legend',description:'ทอยเต๋า 3 ชุด เลือก 1 ชุดไว้เดิน',targetType:'self',effectType:'destiny',sets:3,when:['roll'],canBeCountered:false,maxUsesPerGame:1,iconAsset:'destiny',effectAsset:'gold'},
 {id:'empire',no:19,name:'EMPIRE TAKEOVER',nameTh:'ยึดอาณาจักร',category:'legend',description:'ซื้อตึกคู่แข่งหลังไหนก็ได้ ราคา {v} ของมูลค่าตึก ได้ทั้งขั้นเดิม (ยกเว้นแลนด์มาร์ก)',targetType:'building',effectType:'empire',randomRange:{min:100,max:130,step:5},unit:'%',low:1,canBeCountered:false,maxUsesPerGame:1,iconAsset:'empire',effectAsset:'gold'},
 {id:'hope',no:20,name:'HOPE POWER',nameTh:'พลังแห่งความหวัง',category:'legend',description:'เฉพาะคนที่ทรัพย์สินน้อยที่สุด: รับ {v} และพลัง {e}',targetType:'self',effectType:'hope',randomRange:{min:10000,max:30000,step:1000},energy:{min:20,max:40,step:5},unit:'฿',canBeCountered:false,maxUsesPerGame:1,iconAsset:'hope',effectAsset:'gold'}];

/* คู่ลับ: การ์ดสองใบที่โดนคู่แข่งในเทิร์นเดียวกัน ลำดับไหนก็ได้ */
const PAIRS=[['drain','thief','ปล้นเกลี้ยง'],['reverse','hole','หมุนติ้ว'],['crash','shut','รื้อทั้งตึก'],['legs','reverse','ขาพันกัน'],['swap','thief','วิ่งราวข้ามมิติ'],['legs','drain','หมดแรงข้าวต้ม']];

/* บอสบุกเมือง: ทุกคนช่วยกันตี แต้มเต๋าทุกครั้งที่ทอยเดินคือดาเมจ
   hp = เลือดบอสต่อหนึ่งเทิร์นที่มีให้ตี, cost = พลังที่ใช้โจมตีเสริม (ทอยอีกชุด ไม่เดิน เทิร์นละครั้ง)
   ชนะ: reward ต่อหัว รวมเป็นกองแล้วแบ่งตามดาเมจ คนปิดฉากได้ last เพิ่ม  แพ้: ทุกคนจ่าย fine เข้ากองกลาง (เท่าที่มี) */
const BOSS={hp:12,cost:20,reward:10000,last:5000,fine:8000,
 /* บอสโจมตีท้ายเทิร์นของทุกคน บอกล่วงหน้าว่าจะทำอะไร ใครทำดาเมจในเทิร์นตัวเองถึง stun บอสเสียจังหวะ ท่านั้นถูกยกเลิก
    smash ทุบตึกลง 1 ขั้น (LV1 ปิด rounds รอบ แลนด์มาร์กไม่โดน), laser ปิดตึกทั้งด้านของกระดาน rounds รอบ, rob ปล้นคนเงินมากสุด v เข้ากองกลาง, roar ทุกคนเสียพลัง v, toss เหวี่ยงคนไปช่องสุ่ม */
 stun:12,moves:{smash:{n:'ทุบตึก',rounds:1},laser:{n:'ยิงเลเซอร์',rounds:1},rob:{n:'ปล้น',v:6000},roar:{n:'คำราม',v:20},toss:{n:'จับเหวี่ยง'}}};
/* เหตุการณ์ทั่วเมือง สุ่มทุก CFG.events.every เทิร์น ไม่ซ้ำกับครั้งก่อน จบเมื่อทุกคนเล่นครบ (turns ต่อจำนวนคน ไม่ใส่ = CFG.events.turns)
   w น้ำหนักการสุ่ม (ไม่ใส่ = 1), i ไอคอน, c สี, d เกิดอะไรขึ้น, t ต้องทำยังไง ในข้อความ {ชื่อค่า} คือตัวเลขของเหตุการณ์นั้น */
const EVENTS=[
 {k:'boss',w:2,i:'👹',c:'#c4162e',v:BOSS.fine,n:'บอสบุกเมือง',d:'ทอยเต๋าช่วยกันตี ล้มได้แบ่งเงิน ไม่ล้มจ่ายคนละ {v}',t:'บอสโจมตีท้ายเทิร์นของทุกคน ตีให้แรงพอเพื่อขัดจังหวะ'},
 {k:'swap',i:'📜',c:'#0b9a6b',v:.5,n:'สลับโฉนด',d:'จบรอบนี้ ตึกที่ติดป้ายจะถูกส่งให้คนถัดไปฟรี',t:'อยากเก็บไว้ จ่าย {v} ของมูลค่าตึก หรืออัปให้เป็นแลนด์มาร์ก'},
 {k:'bomb',i:'💣',c:'#e0561b',v:15000,turns:{2:3,3:2,4:2},n:'ระเบิดเวลา',d:'เดินผ่านกันเมื่อไหร่ ระเบิดเปลี่ยนมือทันที',t:'ใครถือตอนจบ เสีย {v} เข้ากองกลาง'},
 {k:'bounty',i:'🎯',c:'#d11f4f',v:6000,win:8000,n:'ล่าค่าหัว',d:'เดินผ่านหรือใช้การ์ดใส่คนที่มีค่าหัว ได้ {v} จากเงินเขา',t:'เก็บได้เทิร์นละครั้ง ถ้าไม่มีใครเก็บได้ คนโดนล่ารับ {win}'},
 {k:'frenzy',i:'⚡',c:'#1c7fe6',v:.5,n:'พลังคลั่ง',d:'การ์ดฮีโร่ใช้พลังแค่ {v}',t:'พลังครึ่งหลอดก็ใช้การ์ดฮีโร่ได้แล้ว'},
 {k:'reverse',i:'🔄',c:'#7a3fe0',n:'ย้อนศร',d:'ทุกคนเดินถอยหลัง',t:'ดูให้ดีว่าข้างหลังเป็นตึกใคร ผ่านจุดเริ่มยังได้เงินเหมือนเดิม'},
 {k:'rain',i:'💰',c:'#c98a00',tiles:6,min:3000,max:10000,n:'ฝนเงิน',d:'เงินตกบน {tiles} ช่อง เดินผ่านหรือหยุดก็ได้ไป',t:'ใครถึงก่อนได้ก่อน จบรอบแล้วเงินหาย'}];
