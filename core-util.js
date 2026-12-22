/* ==========================================================
   工具
   ========================================================== */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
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
