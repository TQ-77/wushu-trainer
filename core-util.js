/* ==========================================================
   工具
   ========================================================== */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
function esc(s){ return String(s).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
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
let currentView = 'home';
let menuCat = null;   // 首页二级菜单当前分类（null = 一级）
let browseSel = null; // 查阅中的动作分组 {cat, sub}
let viewCat = null;   // 遗留动作库浏览分类（已无入口，保留以防休眠代码引用）
function switchView(v){
  currentView = v;
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.view === v));
  $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  if(v === 'home') renderHome();
  if(v === 'train') renderTrain();
  if(v === 'history') renderHistory();
  window.scrollTo({top:0, behavior:'smooth'});
}

/* ==========================================================
   首页（两级菜单）
   ========================================================== */
const CARD_META = {
  '热身动作库': { icon:'🔥', tag:'活动关节 · 踢腿 · 协调体能', label:'热身训练' },
  '咏春拳动作库': { icon:'✋', tag:'散式基本功 · 套路', label:'咏春拳训练' },
  '八极拳动作库': { icon:'✊', tag:'单操基本功 · 套路', label:'八极拳训练' },
  '桩功': { icon:'🧘', tag:'站桩 · 卧桩 · 动桩 · 收功', label:'桩功训练' }
};
function catLabel(cat){ return (CARD_META[cat] && CARD_META[cat].label) || cat; }

function beginTraining(cats, sub, opts){
  state.timerMode = false;
  browseSel = null;
  state.sel = cats.slice();
  state.subFilter = sub || null;
  state.recordOnly = !!(opts && opts.recordOnly);
  const r = buildSteps();
  if(!r){ toast('该门类暂无可训练动作'); return; }
  state.steps = r.steps;
  save();
  startSession();
}

function renderHome(){
  const grid = $('#homeGrid');
  const cats = catsOf();
  let html = '';

  if(!menuCat){
    // 一级：题名 + 大按钮（全部）+ 门类卡片 + 记录入口
    html += '<div class="hp-brand">'
      + '<div class="hp-seal"><span>拳</span></div>'
      + '<h1 class="hp-title">练拳记</h1>'
      + '<p class="hp-sub">拳 · 桩 · 每日功课</p>'
      + '</div>';
    html += '<button class="hp-primary" data-action="start-all">'
      + '<span class="hp-primary-title">开始训练</span>'
      + '<span class="hp-primary-sub">纯计时 · 可选每组分钟与分组 · 组间休息</span></button>';

    cats.forEach(cat => {
      const meta = CARD_META[cat] || { icon:'🥋', tag:'', label:cat };
      const subTxt = meta.tag || '';
      html += '<button class="hp-card" data-action="open-cat" data-cat="' + esc(cat) + '">'
        + '<span class="hp-card-title">' + meta.icon + ' ' + esc(meta.label) + '</span>'
        + '<span class="hp-card-sub">' + esc(subTxt) + '</span></button>';
    });

    html += '<button class="hp-card" data-action="to-history">'
      + '<span class="hp-card-title">📋 训练记录</span>'
      + '<span class="hp-card-sub">历次训练时间、动作与用时</span></button>';
  }else{
    // 二级：某门类内部分组
    const list = state.acts.filter(a => (a.cat||'未分类') === menuCat);
    const meta = CARD_META[menuCat] || { icon:'🥋', label:menuCat };
    const subs = subsOf(menuCat, list);
    html += '<button class="hp-back" data-action="back-home"><span>← 返回门类</span></button>';
    html += '<h3 class="hp-group-title">' + meta.icon + ' ' + esc(meta.label) + '</h3>';
    subs.forEach(sub => {
      const n = list.filter(a => (a.sub||'其他') === sub).length;
      const browse = (RECORD_SUBS[menuCat] || []).includes(sub);
      html += '<button class="hp-card" data-action="' + (browse ? 'browse-sub' : 'start-sub') + '" data-cat="' + esc(menuCat) + '" data-sub="' + esc(sub) + '">'
        + '<span class="hp-card-title">' + esc(sub) + '</span>'
        + '<span class="hp-card-sub">' + n + ' 个动作' + (browse ? ' · 查阅' : '') + '</span></button>';
    });
  }
  if(!html) html = '<div class="empty"><span>动作库为空</span></div>';
  grid.innerHTML = html;
}
