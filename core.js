/* ==========================================================
   数据层
   ========================================================== */
const STORE_KEY = 'wushu_trainer_v2';
const CAT_ORDER = ['热身','压腿','踢腿','手法','防手','转马','攻手','肘法','攻防','体能','桩功','八极单操','器械','其他'];

function A(name, cat, unit, value, note, est, intro){
  return { id: 'a_' + Math.random().toString(36).slice(2,8), name, cat, unit, value, note: note||'', est: est||0, intro: intro||'' };
}

/* 热身综合（来自 热身综合.xlsx） */
const PRESET_WARM = [
  A('活动周身关节','热身','time',300,'',300),
  A('跳绳','热身','reps',500,'500 个',180),
  A('跑步','热身','dist',1000,'1000 米',360),
  A('拉伸腿、腰、肩','热身','time',120,'',120),
  A('正压','压腿','time',120,'',120),
  A('侧压','压腿','time',120,'',120),
  A('横压（后侧胯）','压腿','time',120,'',120),
  A('后压','压腿','time',240,'',240),
  A('提膝侧压','压腿','time',120,'',120),
  A('弓、仆步压腿','压腿','time',240,'',240),
  A('一字马（下横、竖叉）','压腿','time',240,'',240),
  A('压肩腰','压腿','time',120,'',120),
  A('后撩','踢腿','reps',20,'胸腰热身后抬头上看',30),
  A('正踢腿','踢腿','reps',20,'',25),
  A('侧踢腿','踢腿','reps',20,'',25),
  A('里合腿','踢腿','reps',20,'',25),
  A('外摆腿','踢腿','reps',20,'',25),
  A('行进间弓步出拳','踢腿','dist',30,'30 米',45),
  A('蛙跳','踢腿','dist',50,'50 米',60),
  A('立卧撑','体能','reps',30,'20~50 次，量力而行',90)
];

/* 咏春基本功（来自 训练计划基本功.docx） */
const PRESET_BASIC = [
  A('日字冲捶','手法','reps',100,'',60),
  A('正掌','手法','reps',100,'',60),
  A('标指','手法','reps',100,'',60),
  A('正铲掌','手法','reps',100,'',60),
  A('反铲掌','手法','reps',100,'',60),
  A('底掌','手法','reps',100,'',60),
  A('三品掌','防手','reps',40,'30~50 次',35),
  A('摊伏撑','防手','reps',40,'30~50 次',35),
  A('膀手','防手','reps',40,'30~50 次',35),
  A('耕拦手','防手','reps',40,'30~50 次',35),
  A('摊抐掌','防手','reps',40,'30~50 次',35),
  A('蛇形手','防手','reps',40,'30~50 次',35),
  A('正旁转','转马','reps',40,'30~50 次',45),
  A('披肘转马','转马','reps',40,'',45),
  A('耕拦手转马','转马','reps',40,'',45),
  A('扣手底掌转马','转马','reps',40,'',45),
  A('三星捶','攻手','reps',40,'30~50 次',40),
  A('偏身捶','攻手','reps',40,'30~50 次',40),
  A('独角捶','攻手','reps',40,'30~50 次',40),
  A('战捶（箭拳）','攻手','reps',40,'30~50 次',40),
  A('闯步撑捶（八极）','攻手','reps',40,'30~50 次',40),
  A('升龙钻拳','攻手','reps',40,'30~50 次',40),
  A('级肘','肘法','reps',40,'30~50 次',40),
  A('劈肘','肘法','reps',40,'30~50 次',40),
  A('顶肘','肘法','reps',40,'30~50 次',40),
  A('反肘','肘法','reps',40,'30~50 次',40),
  A('蝴蝶肘','肘法','reps',40,'30~50 次',40),
  A('摊铲掌','攻防','reps',40,'30~50 次',45),
  A('摊打','攻防','reps',40,'30~50 次',45),
  A('高摊伏打','攻防','reps',40,'30~50 次',45),
  A('偏身摊伏正掌','攻防','reps',40,'30~50 次',45),
  A('十字手','攻防','reps',40,'30~50 次',45),
  A('七星扣手','攻防','reps',40,'30~50 次',45),
  A('耕拦手捶','攻防','reps',40,'30~50 次',45),
  A('膀手变打','攻防','reps',40,'30~50 次',45),
  A('膀手揆打','攻防','reps',40,'30~50 次',45),
  A('膀手拉打伏打','攻防','reps',40,'30~50 次',45),
  A('膀手摊铲伏打','攻防','reps',40,'30~50 次',45),
  A('膀手摊铲钉脚','攻防','reps',40,'30~50 次',45),
  A('膀手蝴蝶掌','攻防','reps',40,'30~50 次',45)
];

/* 八极拳单操（两份手录综合整理） */
const PRESET_BAJI = [
  A('上步撑锤','八极单操','reps',40,'跟提步、搓提步、丁步、上步',60,'拉弓蓄劲，四步递进上步；上步跺碾闯，马步沉坠；前拳撑出，后手回拉，头顶脚踩，练十字劲，沉坠合一，忌耸肩浮身。迎门直撑，击胸面。'),
  A('上步撑掌','八极单操','reps',40,'跟提步、搓提步、丁步、上步',60,'步法同撑锤，四步递进；掌根撑出，后手回拉贴身，腰胯催劲，马步坐实，出手沉脆，忌飘掌。'),
  A('穿抱扣顶','八极单操','reps',40,'穿抱＋扣顶',45,'穿手探入，裹抱收合，随即扣肘顶出；腰胯同步拧转，肘不离肋，进身贴靠，穿—抱—顶连贯成劲。'),
  A('项锤','八极单操','reps',40,'',40,'顶头竖项，沉肩坠肘，借腰胯拧转直顶打出；头项与手锤同向相合，马步沉实，近身短打。'),
  A('膀胯','八极单操','reps',40,'斜胯、拽胯、膀胯；拉弓式：前手劈、后手砸、抱手拧身、变脸摆头、胯打、马步坐胯',45,'拉弓式蓄势：前手劈截、后手反砸；抱手裹身，拧腰转胯，变脸摆头护中门；斜胯、拽胯催劲，马步坐胯下沉，以肩横靠、胯打为核心，属近身靠劲。'),
  A('后横','八极单操','reps',40,'',40,'回身横拦横打，臂膊横向抡拦，腰胯拧转带横劲；步法随转身扣稳，防侧面来手，横截中带反击。'),
  A('圈抱','八极单操','reps',40,'',40,'双臂划弧圈拦，胸前裹合抱收，腰胯催劲，马步沉身；圈为引、抱为合，练缠丝裹劲，圈化来手后抱控身臂，为靠摔、顶打铺路。'),
  A('搓提','八极单操','reps',40,'抱搓提',40,'抱手中带搓提劲，臂腕搓擦而上，提膝护裆，贴身短促；搓是摩擦刁捋，提是向上拎拿，两劲合一。'),
  A('黑虎提伏虎式','八极单操','reps',40,'黑虎提＋伏虎式',40,'先黑虎提：抓拿提拎、低头沉肩；接伏虎式：俯身压按、两手按伏，马步低沉；一提一伏，上下合劲，连贯不断。'),
  A('降龙式','八极单操','reps',40,'',40,'压按降龙，两手下压前推，身腰下沉、臀胯坐坠；对手来高势即按伏压低，劲走下盘，守中带动。'),
  A('抽别子挂塔','八极单操','reps',40,'抽别子＋挂塔；挂步掌、崩肘',45,'抽别子：别腿扣步、抽身让击；挂塔：臂上挂架，接挂步掌、崩肘；腿别步挂，手上挂架崩肘，远近衔接。'),
  A('攉打顶肘','八极单操','reps',40,'攉打＋顶肘；量天地—翻打—攉打—单仪顶',45,'量天地：大开展架，上下开合，拉开门户、蓄势；翻打：臂膊翻抡横摆截击；攉打：摆臂挎拦、翻打而出；单仪顶：扣肘顶出，单臂顶进。由开到合，落于肘顶。'),
  A('提胯合练单阳打','八极单操','reps',40,'',40,'提胯与单阳打合一：胯提腰拧，单拳单向打出，另一手收护；提胯送劲，拳胯同向，侧身单阳直击，步稳拳沉。'),
  A('猛虎爬山大缠','八极单操','reps',40,'猛虎爬山＋大缠、大折缰；远打折缰，近打扒',45,'猛虎爬山：俯身探进、搂抓上提；大缠：臂臂缠裹；大折缰为远打拉开牵拽，近打则用扒靠。远打折缰，近打扒身，缠裹中带搂抱。'),
  A('顺步单提','八极单操','reps',40,'',40,'顺步同肩同脚，单手提拎上挑；提劲由腰胯起，步随身进，手出一条线，贴身刁拿上提。'),
  A('扶猴','八极单操','reps',40,'',40,'身法低活，如猴扶枝：手按扶撑架，步点轻快，身形紧凑起伏；练低势的灵活转换与扶手护架。'),
  A('摇膀胯','八极单操','reps',40,'',40,'膀胯连环摇动，肩胯左右开合催劲，腰为轴、膀胯随动；肩胯合一，靠劲先由摇松而出，为膀靠、胯打蓄力。'),
  A('盘怀（槐）','八极单操','reps',40,'',40,'两手在胸前盘绕怀抱，肘护心口，腰胯收合；圈抱贴身，盘守中门，练怀中缠裹、起落收放。'),
  A('穿林','八极单操','reps',40,'',40,'身法穿进如入林，两手分拨左右，步身连续穿插；拨挡开路，身位钻闪，练连续穿进中的护架与进身。'),
  A('抱肘、提肘','八极单操','reps',40,'抱肘、提肘',40,'抱肘：双臂裹抱、肘收贴身；提肘：肘尖上提顶出。先抱后提，肘不离肋，贴身短顶。')
];

/* 桩功（站桩 / 卧桩 / 动桩 / 收功） */
const PRESET_PILE = [
  A('两仪桩','桩功','time',180,'站桩 · 对拉撑拔',180,'左手在胸肌下沿，掌根下按；右手上翻，掌根顶天，左右手裹抱。肘向外由肩顶射，方向都是 45 度，肘尖与膝盖相同；肘与肘尖一条横线，肘与膝一条竖线。顶：头顶力、舌顶、肩落力、胯落力、腿支撑力、大腿向外撑圆小腿往里、脚的支撑力，对拉发力。脚面正踩大地，不外翻（膝盖外翻、开裆），不内扣（夹裆），不后仰（脚跟受力多），不前倾（前脚掌受力多）。圆：怀里圆、裆圆、腋下圆。桩不是死的，呼吸在调深呼吸，身体也在微调；要找到肱三头肌的撑拔劲儿。千斤坠、落胯沉劲，头顶顶劲。'),
  A('十字悬指桩','桩功','time',180,'弓步 · 每边 3 分钟',180,'弓步站立，前脚掌略内扣，后脚朝斜前方平行；后膝关节蹬直或微屈。身体前倾，头肩背呈斜直线，腰椎外顶。弓步膝关节不过踝关节，过踝关节也压迫膝盖。松肩，肘伸直，立腕回拉，要有拉伸感，十指。一边站三分钟，坚持的时候就是在长功力。收功放松时踮脚跟站起，再下甩双臂。'),
  A('双搬手','桩功','reps',40,'马步 · 双扳手—双撑手',40,'马步，双扳手—双撑手，劳宫朝前，十指相对。吸气：小指领，螺旋回收由掌变拳，回收摒气；吐气：旋转外撑。'),
  A('剑指桩','桩功','reps',40,'马步 · 箭指',40,'马步，箭指旋腕朝腰内走，肘朝外顶。'),
  A('悬肢贯指桩','桩功','time',120,'抵墙马步 · 脚跟抬起',120,'脚间距 ≥ 肩距，单独食指抵墙蹲马步，脚跟抬起。'),
  A('罗汉卧桩（罗汉功）','桩功','reps',30,'卧桩 · 关节支撑力',30,'①双手拳卧撑；②单臂卧桩——单手拳支撑展体；③拳式铁牛耕地。皆为训练关节支撑力。'),
  A('靠墙马步蹲桩','桩功','time',120,'铁板凳功 · 强肾壮体桩 · 靠墙马步',120,'背靠墙静蹲，腰脊贴实墙面，马步下沉，重心稳固，静持练下盘与腰胯，强腿壮肾；屈膝角度量力而行。'),
  A('一指顶墙踮脚马步蹲桩','桩功','time',120,'练踝关节 · 一指抵墙 · 踮脚马步',120,'马步蹲身，单指轻抵墙维持平衡，脚跟抬起、前脚掌承重，专门锻炼踝关节力量与稳定性。'),
  A('缠丝功（铁臂功）','桩功','reps',40,'身侧掌/拳缠丝',40,'身侧掌缠丝——身侧拳缠丝，练骨增劲。'),
  A('开合内桩功（混元桩）','桩功','time',180,'马步 · 内抱 · 慢呼吸',180,'蹲马步（可微蹲，练入静，命门外凸）；手前抱，劳宫穴相对。吸气开，呼气合；鼻吸气鼻呼气，越慢越好。'),
  A('海底捞月（动桩）','桩功','time',120,'动桩 · 一分钟下、一分钟起',120,'脚与肩同宽，两脚正向平行，手平举于肩，肘微屈；手向下抓，撑起手掌，义在劳宫穴，一分钟下；蹲到底，翻手上捞，一分钟起。'),
  A('踮脚桩','桩功','reps',40,'练架子 · 脚踝',40,'练一路架子、蹲架子，练脚踝。'),
  A('收功及放松','桩功','reps',50,'收功 · 拍打放松',50,'深呼吸收功；快速高抬腿 30 个；拍打后腰肾俞穴，重点膝盖后方委中穴，后膝从上往下拍打到脚踝，密度大、力度逐渐增大；大腿内侧拍打一直到脚踝（拍打血海穴、足三阴交）；捶打足三里穴可缓解肩膀疼痛、小腿胀及不适；拍丹田拍后腰，震后脚跟并擤气，总计 50 下。')
];

const DEFAULT_STATE = {
  acts: PRESET_WARM.concat(PRESET_BASIC, PRESET_BAJI, PRESET_PILE),
  cats: [],
  sel: ['热身','压腿','踢腿'],
  cfg: { block:4, rounds:1, rest:45, group:'cat', estimate:true },
  steps: [],
  history: []
};
let state = loadState();
let query = '';

function loadState(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const s = JSON.parse(raw);
    // 旧数据兼容：动作名里的「锤」统一改为「捶」
    let renamed = false;
    const acts = (Array.isArray(s.acts)? s.acts : DEFAULT_STATE.acts).map(a => {
      if(a && typeof a.name === 'string' && a.name.indexOf('锤') !== -1){
        renamed = true;
        return Object.assign({}, a, { name: a.name.split('锤').join('捶') });
      }
      return a;
    });
    return {
      acts: acts,
      cats: Array.isArray(s.cats)? s.cats : [],
      sel: Array.isArray(s.sel)? s.sel : DEFAULT_STATE.sel,
      cfg: Object.assign({}, DEFAULT_STATE.cfg, s.cfg||{}),
      steps: renamed? [] : (Array.isArray(s.steps)? s.steps : []),
      history: Array.isArray(s.history)? s.history : []
    };
  }catch(e){ return JSON.parse(JSON.stringify(DEFAULT_STATE)); }
}
function save(){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }catch(e){}
}

/* ==========================================================
   工具
   ========================================================== */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
function esc(s){ return String(s).replace(/[&<>"]'/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function mmss(sec){
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec/60), s = sec%60;
  return m + ':' + String(s).padStart(2,'0');
}
function human(sec){
  sec = Math.round(sec);
  if(sec < 60) return sec + ' 秒';
  const m = Math.round(sec/60);
  return m + ' 分钟';
}
function unitLabel(a){
  if(a.unit === 'time') return human(a.value);
  if(a.unit === 'dist') return a.value + ' 米';
  return a.value + ' 次';
}
function stepLabel(st){
  if(st.unit === 'time') return '计时 ' + mmss(st.seconds);
  const base = st.unit === 'dist' ? st.value + ' 米' : st.value + ' 次';
  return base + (st.seconds ? ' · 约 ' + Math.round(st.seconds) + ' 秒' : '');
}
let toastTimer = null;
function toast(msg){
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> el.classList.remove('on'), 2200);
}
function catsOf(){
  const set = new Set(state.acts.map(a => a.cat || '未分类'));
  (state.cats || []).forEach(c => set.add(c));
  return Array.from(set).sort((a,b)=>{
    const ia = CAT_ORDER.indexOf(a), ib = CAT_ORDER.indexOf(b);
    if(ia !== -1 && ib !== -1) return ia - ib;
    if(ia !== -1) return -1;
    if(ib !== -1) return 1;
    return a.localeCompare(b,'zh');
  });
}
function shuffle(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}

/* ==========================================================
   音效与语音
   ========================================================== */
let ac = null;
function beep(freq, dur, vol){
  if(!state.cfg.soundoff){ /* 声音始终开启，无需设置项 */ }
  try{
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.value = vol || 0.06;
    o.connect(g); g.connect(ac.destination);
    const t = ac.currentTime;
    o.start(t); g.gain.setValueAtTime(vol||0.06, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.stop(t + dur + 0.02);
  }catch(e){}
}
function cue(kind){
  if(kind === 'work'){ beep(880,.12); setTimeout(()=>beep(1180,.16),160); }
  else if(kind === 'rest'){ beep(520,.18); setTimeout(()=>beep(440,.22),200); }
  else if(kind === 'tick'){ beep(1040,.05,.035); }
  else if(kind === 'done'){ beep(660,.2); setTimeout(()=>beep(880,.2),220); setTimeout(()=>beep(1320,.26),460); }
}
function speak(text){
  if(!('speechSynthesis' in window)) return;
  try{
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN'; u.rate = 1.02; u.pitch = 1;
    speechSynthesis.speak(u);
  }catch(e){}
}

/* ==========================================================
   视图切换
   ========================================================== */
let currentView = 'library';
function switchView(v){
  currentView = v;
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.view === v));
  $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  if(v === 'library') renderLibrary();
  if(v === 'plan') renderPlanPanel();
  if(v === 'train') renderTrain();
  if(v === 'history') renderHistory();
  window.scrollTo({top:0, behavior:'smooth'});
}

/* ==========================================================
   动作库
   ========================================================== */
const UNIT_EST = { reps: 1.5, dist: 1.2 };

let addingCat = null;   // 当前展开「添加动作」的分类

function unitName(u){ return u === 'time' ? '秒' : (u === 'dist' ? '米' : '次'); }

function renderLibrary(){
  const cats = catsOf();
  const dl = $('#catOptions');
  dl.innerHTML = cats.map(c => '<option value="' + esc(c) + '">').join('');

  $('#actCount').innerHTML = '<span>' + state.acts.length + ' 个动作</span>';

  // 分类标签
  const tags = $('#catTags');
  if(cats.length){
    tags.innerHTML = cats.map(c => {
      const n = state.acts.filter(a => (a.cat||'未分类') === c).length;
      return '<span class="tag"><span class="tag-name">' + esc(c) + '</span>'
        + '<span class="tag-n">' + n + '</span>'
        + '<button class="tag-x" data-action="del-cat" data-cat="' + esc(c) + '" title="删除分类">×</button></span>';
    }).join('');
  }else{
    tags.innerHTML = '<span class="hint"><span>还没有分类，先在上面建一个</span></span>';
  }

  const q = query.trim().toLowerCase();
  let html = '';
  cats.forEach(cat => {
    const all = state.acts.filter(a => (a.cat||'未分类') === cat);
    const list = all.filter(a => !q || a.name.toLowerCase().includes(q));
    if(q && !list.length) return;

    html += '<div class="cat-group">'
      + '<div class="cat-head">'
      +   '<span class="cat-name">' + esc(cat) + '</span>'
      +   '<span class="cat-count">' + all.length + ' 个</span>'
      +   '<button class="mini" data-action="start-add" data-cat="' + esc(cat) + '"><span>＋ 添加动作</span></button>'
      +   (all.length ? '<button class="mini" data-action="only-cat" data-cat="' + esc(cat) + '"><span>只练这类</span></button>' : '')
      + '</div>';

    if(addingCat === cat && !q){
      html += '<div class="add-row">'
        + '<input class="add-name" placeholder="动作名称" maxlength="20">'
        + '<input class="add-val" type="number" min="1" step="1" value="40" title="次数／时长">'
        + '<select class="add-unit"><option value="reps">次</option><option value="time">秒</option><option value="dist">米</option></select>'
        + '<button class="btn primary sm" data-action="add-act" data-cat="' + esc(cat) + '"><span>添加</span></button>'
        + '<button class="del" data-action="cancel-add" title="收起">×</button>'
        + '</div>';
    }

    html += '<div class="act-rows">';
    list.forEach(a => {
      html += '<div class="act-row" data-action="open-detail" data-id="' + a.id + '">'
        + '<span class="act-main">'
        +   '<span class="act-name">' + esc(a.name) + '</span>'
        +   (a.note ? '<span class="act-sub">' + esc(a.note) + '</span>' : '')
        + '</span>'
        + '<span class="act-right">'
        +   (a.intro ? '<span class="meta-chip">要点</span>' : '')
        +   '<span class="act-meta">' + esc(unitLabel(a)) + '</span>'
        +   '<span class="chev">›</span>'
        + '</span>'
        + '</div>';
    });
    html += '</div></div>';
  });
  if(!html) html = '<div class="empty"><span>' + (q ? '没有匹配的动作' : '还没有分类，先在上面创建分类，再到分类里添加动作') + '</span></div>';
  $('#actList').innerHTML = html;
}

function createCat(){
  const el = $('#newCatName');
  const name = (el.value || '').trim();
  if(!name){ toast('先输入分类名称'); el.focus(); return; }
  if(catsOf().includes(name)){ toast('已经有同名分类了'); return; }
  state.cats = (state.cats || []).concat([name]);
  save();
  el.value = '';
  addingCat = name;
  renderLibrary();
  toast('已创建分类「' + name + '」');
}

function addAction(cat, row){
  const nameEl = row.querySelector('.add-name');
  const name = (nameEl.value || '').trim();
  if(!name){ toast('先填动作名称'); nameEl.focus(); return; }
  const val = Math.max(1, Math.round(+(row.querySelector('.add-val').value) || 40));
  const unit = row.querySelector('.add-unit').value;
  state.acts.push(A(name, cat, unit, val, '', unit === 'time' ? val : 0));
  state.steps = [];
  save();
  renderLibrary();
  const next = document.querySelector('.add-row .add-name');
  if(next) next.focus();
  toast('已添加「' + name + '」');
}

function renderDetailBody(a){
  const cats = catsOf();
  $('#detailBody').innerHTML =
    '<label class="field"><span>动作名称</span><input class="name-edit" data-id="' + a.id + '" value="' + esc(a.name) + '" maxlength="20"></label>'
    + '<label class="field"><span>组合／步型</span><input class="note-edit" data-id="' + a.id + '" value="' + esc(a.note) + '" maxlength="60" placeholder="如：穿抱＋扣顶"></label>'
    + '<div class="setting">'
    +   '<label class="field"><span>次数／时长</span><input class="val-edit" type="number" min="1" step="1" data-id="' + a.id + '" value="' + a.value + '"></label>'
    +   '<label class="field"><span>单位</span><select class="unit-sel" data-id="' + a.id + '">'
    +     ['reps','time','dist'].map(u => '<option value="' + u + '"' + (a.unit === u ? ' selected' : '') + '>' + unitName(u) + '</option>').join('')
    +   '</select></label>'
    +   '<label class="field"><span>所属分类</span><select class="cat-sel" data-id="' + a.id + '">'
    +     cats.map(c => '<option value="' + esc(c) + '"' + (c === a.cat ? ' selected' : '') + '>' + esc(c) + '</option>').join('')
    +   '</select></label>'
    + '</div>'
    + '<label class="field"><span>要点介绍</span><textarea class="intro-edit" data-id="' + a.id + '" rows="5" placeholder="填写这个动作的要领、劲路、用法">' + esc(a.intro) + '</textarea></label>'
    + '<div class="row-actions">'
    +   '<button class="btn danger" data-action="del-act" data-id="' + a.id + '">删除此动作</button>'
    +   '<button class="btn ghost" data-action="close-detail">关闭</button>'
    + '</div>';
}

function openDetail(id){
  const a = state.acts.find(x => x.id === id);
  if(!a) return;
  renderDetailBody(a);
  $('#detailMask').hidden = false;
}

function closeDetail(){ $('#detailMask').hidden = true; }


/* ==========================================================
   排课
   ========================================================== */
function renderPlanPanel(){
  const cats = catsOf();
  if(!state.sel.length || !state.sel.every(c => cats.includes(c))){
    state.sel = state.sel.filter(c => cats.includes(c));
  }
  const counts = {};
  state.acts.forEach(a => counts[a.cat] = (counts[a.cat]||0)+1);

  $('#catChips').innerHTML = cats.map(c => {
    const on = state.sel.includes(c);
    return '<button class="chip' + (on?' on':'') + '" data-action="toggle-cat" data-cat="' + esc(c) + '">'
      + '<span>' + esc(c) + '</span><span class="chip-n">' + (counts[c]||0) + '</span></button>';
  }).join('') || '<div class="empty"><span>动作库为空</span></div>';

  const picked = state.acts.filter(a => state.sel.includes(a.cat)).length;
  $('#selCount').innerHTML = '<span>已选 ' + picked + ' 个动作</span>';

  $('#cfgBlock').value = state.cfg.block;
  $('#cfgRounds').value = state.cfg.rounds;
  $('#cfgRest').value = state.cfg.rest;
  $('#cfgGroup').value = state.cfg.group;
  $('#cfgEstimate').checked = !!state.cfg.estimate;

  renderPlanPreview();
}

function estimateStep(a){
  if(a.unit === 'time') return Math.round(a.value);
  if(a.est) return Math.round(a.est);
  return Math.max(8, Math.round(a.value * (UNIT_EST[a.unit]||1.5)));
}

function buildSteps(){
  const cfg = state.cfg;
  const pool = state.acts.filter(a => state.sel.includes(a.cat));
  if(!pool.length) return null;

  let blocks = [];
  if(cfg.group === 'cat'){
    const byCat = {};
    pool.forEach(a => { (byCat[a.cat] = byCat[a.cat] || []).push(a); });
    catsOf().forEach(cat => {
      const list = byCat[cat];
      if(!list) return;
      for(let i=0;i<list.length;i+=cfg.block){
        blocks.push({ cat: cat, acts: list.slice(i, i+cfg.block) });
      }
    });
  }else{
    const seq = cfg.group === 'shuffle' ? shuffle(pool) : pool.slice();
    for(let i=0;i<seq.length;i+=cfg.block){
      const part = seq.slice(i, i+cfg.block);
      const cs = Array.from(new Set(part.map(a => a.cat)));
      blocks.push({ cat: cs.length === 1 ? cs[0] : '混合', acts: part });
    }
  }
  if(!blocks.length) return null;

  const steps = [];
  const rounds = Math.max(1, cfg.rounds);
  for(let r=1;r<=rounds;r++){
    blocks.forEach((b, bi) => {
      b.acts.forEach(a => {
        steps.push({
          kind:'work', name:a.name, cat:a.cat, unit:a.unit, value:a.value, note:a.note,
          blockNo: bi+1, round: r, rounds: rounds,
          seconds: cfg.estimate ? estimateStep(a) : (a.unit==='time' ? a.value : 0)
        });
      });
      if(cfg.rest > 0){
        steps.push({ kind:'rest', seconds: cfg.rest, blockNo: bi+1, round: r, rounds: rounds, last: (r===rounds && bi===blocks.length-1) });
      }
    });
  }
  return { steps, blocks, rounds, pool };
}

function totalSeconds(steps){
  return steps.reduce((s, x) => s + (x.kind === 'rest' ? x.seconds : (x.seconds || 0)), 0);
}

function renderPlanPreview(){
  const box = $('#planPreview');
  if(!state.steps.length){
    box.innerHTML = '<div class="empty"><span>选好分类与参数，点「生成训练计划」</span></div>';
    $('#planHint').innerHTML = '';
    return;
  }
  const steps = state.steps;
  const works = steps.filter(s => s.kind === 'work');
  const groups = steps.filter(s => s.kind === 'rest').map(s => s.blockNo);
  const maxBlock = Math.max.apply(null, groups.concat([0]));
  const rounds = works.length ? works[0].rounds : 1;
  const total = totalSeconds(steps);

  const byBlock = {};
  works.forEach(w => { const k = w.round + '-' + w.blockNo; (byBlock[k] = byBlock[k] || []).push(w); });

  let html = '<div class="sum-bar">'
    + '<span>共 <b>' + works.length + '</b> 个动作</span>'
    + '<span><b>' + maxBlock + '</b> 组 · <b>' + rounds + '</b> 轮</span>'
    + '<span>组间休息 <b>' + state.cfg.rest + ' 秒</b></span>'
    + '<span>预计 <b>' + Math.round(total/60) + ' 分钟</b></span>'
    + '<button class="mini" style="margin-left:auto" data-action="export-plan"><span>导出计划</span></button>'
    + '</div>';

  const keys = Object.keys(byBlock);
  keys.forEach(k => {
    const [rr, bb] = k.split('-');
    const items = byBlock[k];
    const secs = items.reduce((s, x) => s + (x.seconds||0), 0);
    html += '<div class="block">'
      + '<div class="block-head">'
      +   '<span class="badge">第 ' + bb + ' 组</span>'
      +   '<span class="block-cat">' + esc(items[0].cat) + (rounds>1 ? ' · 第 '+rr+' 轮' : '') + '</span>'
      +   '<span class="block-time">约 ' + human(secs) + '</span>'
      + '</div><ol class="block-acts">';
    items.forEach((it, i) => {
      html += '<li><span class="idx">' + (i+1) + '</span>'
        + '<span>' + esc(it.name) + (it.note ? ' <span class="anote">' + esc(it.note) + '</span>' : '') + '</span>'
        + '<span class="ameta">' + stepLabel(it) + '</span></li>';
    });
    html += '</ol>';
    const restAfter = steps.find(s => s.kind === 'rest' && s.blockNo === +bb && s.round === +rr);
    if(restAfter){
      html += '<div class="rest-line"><span>组间休息</span><span>' + restAfter.seconds + ' 秒</span></div>';
    }
    html += '</div>';
  });

  box.innerHTML = html;
  $('#planHint').innerHTML = '<span>可导出文本留档</span>';
}

function generate(){
  const r = buildSteps();
  if(!r){ toast('请先选择至少一个分类'); return; }
  state.steps = r.steps;
  save();
  renderPlanPreview();
  $('#planPreview').scrollIntoView({behavior:'smooth', block:'start'});
  toast('已生成 ' + r.steps.filter(s=>s.kind==='work').length + ' 个动作的训练计划');
}

function exportPlan(){
  if(!state.steps.length){ toast('先生成训练计划'); return; }
  const d = new Date();
  const pad = n => String(n).padStart(2,'0');
  let txt = '武术训练计划  ' + d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()) + '\n';
  txt += '动作 ' + state.steps.filter(s=>s.kind==='work').length + ' 个，组间休息 ' + state.cfg.rest + ' 秒，预计 ' + Math.round(totalSeconds(state.steps)/60) + ' 分钟\n\n';

  let cur = '';
  state.steps.forEach(s => {
    if(s.kind === 'work'){
      const key = s.round + '-' + s.blockNo;
      if(key !== cur){
        cur = key;
        txt += '\n【第 ' + s.blockNo + ' 组' + (s.rounds > 1 ? ' · 第 ' + s.round + ' 轮' : '') + '】\n';
      }
      txt += '  ' + s.name + '  ' + (s.unit === 'time' ? human(s.seconds) : s.unit === 'dist' ? s.value + ' 米' : s.value + ' 次') + '\n';
    }else{
      txt += '  —— 休息 ' + s.seconds + ' 秒 ——\n';
    }
  });
  const blob = new Blob([txt], {type:'text/plain;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '武术训练计划.txt';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 3000);
  toast('已导出计划文本');
}

/* ==========================================================
   训练播放器
   ========================================================== */
const T = {
  steps: [], i: -1, active: false, paused: false,
  remain: 0, total: 0, endAt: 0, timer: null,
  sessionStart: 0, lastTick: null, finishedWorks: 0, totalWorks: 0
};

function startSession(){
  if(!state.steps.length){ toast('先去「排课」生成训练计划'); switchView('plan'); return; }
  stopTimer();
  T.steps = state.steps;
  T.totalWorks = T.steps.filter(s => s.kind === 'work').length;
  T.finishedWorks = 0;
  T.i = -1; T.active = true; T.paused = false;
  T.sessionStart = Date.now();
  switchView('train');
  goTo(0);
  startTimer();
}

function goTo(idx){
  T.i = idx;
  const st = T.steps[idx];
  if(!st){ endSession(true); return; }
  T.lastTick = null;
  if(st.kind === 'work'){
    T.finishedWorks = T.steps.slice(0, idx).filter(s => s.kind === 'work').length;
    if(st.seconds > 0){
      T.total = st.seconds; T.remain = st.seconds;
      T.endAt = performance.now() + st.seconds * 1000;
    }else{
      T.total = 0; T.remain = 0;
    }
    T.paused = false;
    cue('work');
    speak(st.name);
  }else{
    T.total = st.seconds; T.remain = st.seconds;
    T.endAt = performance.now() + st.seconds * 1000;
    T.paused = false;
    cue('rest');
    if(st.last){ /* 最后一组休息后结束 */ } else { speak('休息 ' + st.seconds + ' 秒'); }
  }
  renderTrain();
}

function startTimer(){
  stopTimer();
  T.timer = setInterval(tick, 100);
}
function stopTimer(){
  if(T.timer){ clearInterval(T.timer); T.timer = null; }
}

function tick(){
  if(!T.active) return;
  const st = T.steps[T.i];
  if(!st || st.kind === 'work' && st.seconds === 0) return;

  if(!T.paused){
    T.remain = Math.max(0, (T.endAt - performance.now()) / 1000);
  }

  const sec = Math.ceil(T.remain);
  if(sec <= 3 && sec > 0 && T.lastTick !== sec){
    T.lastTick = sec;
    cue('tick');
  }

  if(T.remain <= 0.02){
    const finished = st.kind === 'rest' ? 'endRest' : 'endWork';
    cue(finished);
    goTo(T.i + 1);
    return;
  }
  paintClock();
}

function paintClock(){
  const st = T.steps[T.i];
  if(!st) return;
  const clock = document.getElementById('clock');
  const bar = document.getElementById('ringFg');
  if(!clock) return;
  if(st.kind === 'work' && st.seconds === 0){
    clock.textContent = st.unit === 'dist' ? st.value + '米' : st.value + '次';
    return;
  }
  clock.textContent = mmss(T.remain);
  if(bar && T.total > 0){
    const pct = Math.max(0, Math.min(1, T.remain / T.total));
    bar.style.strokeDashoffset = String(RING_C * (1 - pct));
  }
}

const RING_C = 2 * Math.PI * 92;

function togglePause(){
  if(!T.active){ startSession(); return; }
  const st = T.steps[T.i];
  if(!st) return;
  if(st.kind === 'work' && st.seconds === 0){ toast('计次动作：做完点「完成本组」'); return; }
  T.paused = !T.paused;
  if(!T.paused) T.endAt = performance.now() + T.remain * 1000;
  renderTrain();
}

function nextStep(){
  if(!T.active) return;
  goTo(T.i + 1);
}
function prevStep(){
  if(!T.active) return;
  const cur = T.steps[T.i];
  if(cur && cur.kind === 'rest' && T.i > 0){ goTo(T.i - 1); return; }
  goTo(Math.max(0, T.i - 1));
}
function stopSession(){
  if(!T.active) return;
  if(T.finishedWorks > 0 && !confirm('结束本次训练并保存记录？')) return;
  endSession(false);
}

function endSession(completed){
  const works = T.finishedWorks;
  const seconds = Math.round((Date.now() - T.sessionStart) / 1000);
  T.active = false;
  stopTimer();
  if(works > 0){
    const cats = Array.from(new Set(T.steps.filter(s=>s.kind==='work').slice(0, T.i+1).map(s => s.cat)));
    state.history.unshift({
      ts: Date.now(), seconds: seconds, works: works, total: T.totalWorks,
      cats: cats, completed: !!completed
    });
    state.history = state.history.slice(0, 60);
    save();
  }
  if(completed) cue('done');
  renderDone(works, seconds, completed);
}

function renderDone(works, seconds, completed){
  const stage = $('#trainStage');
  stage.innerHTML = '<div class="card"><div class="done-card">'
    + '<h2><span>' + (completed ? '训练完成' : '本次训练已结束') + '</span></h2>'
    + '<p><span>' + (completed ? '收功，喝口水。' : '已保存本次进度。') + '</span></p>'
    + '<div class="done-stats">'
    +   '<div><b>' + works + '</b><span>完成动作</span></div>'
    +   '<div><b>' + mmss(seconds) + '</b><span>用时</span></div>'
    +   '<div><b>' + Math.round(seconds/60) + '</b><span>分钟</span></div>'
    + '</div>'
    + '<div class="ctrl">'
    +   '<button class="btn primary" data-action="restart"><span>再来一遍</span></button>'
    +   '<button class="btn ghost" data-action="to-history"><span>查看记录</span></button>'
    +   '<button class="btn ghost" data-action="to-plan"><span>重新排课</span></button>'
    + '</div></div></div>';
}

function renderTrain(){
  if(!T.active){
    if(!state.steps.length){
      $('#trainStage').innerHTML = '<div class="card"><div class="empty"><span>还没有训练计划，先去「排课」生成一份。</span></div></div>';
      return;
    }
    // 有计划但未开始
    const works = state.steps.filter(s => s.kind === 'work').length;
    const blocks = state.steps.filter(s => s.kind === 'rest').length;
    $('#trainStage').innerHTML = '<div class="card"><div class="done-card">'
      + '<h2><span>准备开始</span></h2>'
      + '<p><span>共 ' + works + ' 个动作 · ' + blocks + ' 组 · 预计 ' + Math.round(totalSeconds(state.steps)/60) + ' 分钟</span></p>'
      + '<div class="ctrl"><button class="btn primary" data-action="start"><span>开始训练</span></button>'
      + '<button class="btn ghost" data-action="to-plan"><span>调整计划</span></button></div>'
      + '<div class="kbd-hint"><span>空格 暂停/继续 · → 下一动 · ← 上一动 · Esc 结束</span></div>'
      + '</div></div>';
    return;
  }

  const st = T.steps[T.i];
  if(!st){
    $('#trainStage').innerHTML = '<div class="card"><div class="empty"><span>计划为空</span></div></div>';
    return;
  }
  const isRest = st.kind === 'rest';
  const manual = !isRest && st.seconds === 0;
  const phaseTxt = isRest ? '组间休息' : (manual ? '计次完成' : '训练中');
  const next = T.steps[T.i + 1];

  let clockTxt, unitTxt;
  if(isRest || !manual){
    clockTxt = mmss(T.remain);
    unitTxt = isRest ? '秒后进入下一组'
      : (st.unit === 'time' ? '倒计时' : '目标 ' + (st.unit === 'dist' ? st.value + ' 米' : st.value + ' 次'));
  }else{
    clockTxt = st.unit === 'dist' ? st.value + '米' : st.value + '次';
    unitTxt = '做完点「完成本组」';
  }

  const pct = T.totalWorks ? (T.finishedWorks / T.totalWorks) * 100 : 0;
  const posInBlock = isRest ? 0 : T.steps.slice(0, T.i + 1).filter(s => s.kind === 'work' && s.blockNo === st.blockNo && s.round === st.round).length;

  $('#trainStage').innerHTML =
    '<div class="player">'
    + '<div class="phase ' + (isRest ? 'rest' : 'work') + '"><span>' + phaseTxt + '</span></div>'
    + '<div class="ring-wrap">'
    +   '<svg viewBox="0 0 200 200">'
    +     '<defs><linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">'
    +       '<stop offset="0%" stop-color="#8f2d1d"/><stop offset="55%" stop-color="#e0573a"/><stop offset="100%" stop-color="#c9a86a"/>'
    +     '</linearGradient></defs>'
    +     '<circle class="ring-bg" cx="100" cy="100" r="92"/>'
    +     '<circle class="ring-fg" id="ringFg" cx="100" cy="100" r="92" '
    +       'stroke-dasharray="' + RING_C.toFixed(1) + '" '
    +       'style="stroke-dashoffset:' + (T.total>0 ? (RING_C*(1 - T.remain/T.total)).toFixed(1) : 0) + '"/>'
    +   '</svg>'
    +   '<div class="ring-mid">'
    +     '<div class="clock" id="clock"><span>' + clockTxt + '</span></div>'
    +     '<div class="unit-txt"><span>' + unitTxt + '</span></div>'
    +   '</div>'
    + '</div>'
    + '<div class="big-name"><span>' + esc(isRest ? '休 息' : st.name) + '</span></div>'
    + '<div class="meta-line">'
    +   '<span>' + (isRest ? '第 ' + st.blockNo + ' 组之后' : '第 ' + st.blockNo + ' 组 · 第 ' + posInBlock + ' 个') + '</span>'
    +   (st.rounds>1 && !isRest ? '<span>第 ' + st.round + '/' + st.rounds + ' 轮</span>' : '')
    +   (!isRest && st.cat ? '<span>' + esc(st.cat) + '</span>' : '')
    +   (!isRest && st.note ? '<span>' + esc(st.note) + '</span>' : '')
    + '</div>'
    + '<div class="next-up"><span>下一个：</span><b><span>' + (next ? esc(next.kind === 'rest' ? '休息 ' + next.seconds + ' 秒' : next.name) : '结束') + '</span></b></div>'
    + '<div class="ctrl">'
    +   '<button class="btn ghost" data-action="prev"><span>上一动</span></button>'
    +   (manual
        ? '<button class="btn primary" data-action="next"><span>完成本组</span></button>'
        : '<button class="btn primary" data-action="pause"><span>' + (T.paused ? '继续' : '暂停') + '</span></button>')
    +   '<button class="btn ghost" data-action="next"><span>跳过</span></button>'
    +   '<button class="btn ghost" data-action="stop"><span>结束</span></button>'
    + '</div>'
    + '<div class="progress"><i style="width:' + pct + '%"></i></div>'
    + '<div class="progress-txt"><span>已完成 ' + T.finishedWorks + ' / ' + T.totalWorks + ' 个动作</span></div>'
    + '<div class="kbd-hint"><span>空格 暂停/继续 · → 下一动 · ← 上一动 · Esc 结束</span></div>'
    + '</div>';
}

/* ==========================================================
   记录
   ========================================================== */
function renderHistory(){
  const box = $('#historyBox');
  const h = state.history;
  if(!h.length){
    box.innerHTML = '<div class="empty"><span>还没有训练记录</span></div>';
    return;
  }
  const totalSec = h.reduce((s, x) => s + (x.seconds||0), 0);
  const totalWorks = h.reduce((s, x) => s + (x.works||0), 0);
  const days = new Set(h.map(x => new Date(x.ts).toDateString())).size;

  let html = '<div class="stats">'
    + '<div class="stat"><b>' + h.length + '</b><span>训练次数</span></div>'
    + '<div class="stat"><b>' + Math.round(totalSec/60) + '</b><span>累计分钟</span></div>'
    + '<div class="stat"><b>' + totalWorks + '</b><span>累计动作</span></div>'
    + '<div class="stat"><b>' + days + '</b><span>训练天数</span></div>'
    + '</div><div class="row-actions" style="margin-bottom:10px"><button class="mini" data-action="clear-history"><span>清空记录</span></button></div>';

  h.forEach(x => {
    const d = new Date(x.ts);
    const ds = (d.getMonth()+1) + '月' + d.getDate() + '日 ' + String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
    html += '<div class="hrow">'
      + '<span class="hdate">' + ds + '</span>'
      + '<span class="hmain">' + x.works + ' / ' + (x.total||x.works) + ' 个动作'
      +   (x.cats && x.cats.length ? '<small> · ' + esc(x.cats.join('、')) + '</small>' : '')
      +   (x.completed ? '' : '<small> · 中途结束</small>') + '</span>'
      + '<span class="htime">' + mmss(x.seconds) + '</span>'
      + '</div>';
  });
  box.innerHTML = html;
}
