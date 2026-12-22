/* ==========================================================
   训练播放器
   ========================================================== */
const T = {
  steps: [], i: -1, active: false, paused: false,
  remain: 0, total: 0, endAt: 0, timer: null,
  sessionStart: 0, lastTick: null, finishedWorks: 0, totalWorks: 0
};
let lastFlowIdx = -1;

function startSession(){
  if(!state.steps.length){ toast('从首页选择门类开始训练'); switchView('home'); return; }
  stopTimer();
  T.steps = state.steps;
  T.totalWorks = T.steps.filter(s => s.kind === 'work').length;
  T.finishedWorks = 0;
  T.i = -1; T.active = true; T.paused = false;
  T.sessionStart = Date.now();
  lastFlowIdx = -1;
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
    const done = T.steps.filter(s=>s.kind==='work').slice(0, T.i+1);
    const timerOnly = done.length ? done[0].timerOnly : false;
    const cats = timerOnly ? [] : Array.from(new Set(done.map(s => s.cat)));
    const names = done.map(s => s.name);
    state.history.unshift({
      ts: Date.now(), seconds: seconds, works: works, total: T.totalWorks,
      cats: cats, names: names, completed: !!completed, timerOnly: timerOnly
    });
    state.history = state.history.slice(0, 60);
    save();
  }
  if(completed) cue('done');
  renderDone(works, seconds, completed);
}

function renderDone(works, seconds, completed){
  const stage = $('#trainStage');
  const timerOnly = T.steps.length && T.steps[0].timerOnly;
  stage.innerHTML = '<div class="card"><div class="done-card">'
    + '<h2><span>' + (completed ? '训练完成' : '本次训练已结束') + '</span></h2>'
    + '<p><span>' + (completed ? '收功，喝口水。' : '已保存本次进度。') + '</span></p>'
    + '<div class="done-stats">'
    +   '<div><b>' + works + '</b><span>' + (timerOnly ? '完成组数' : '完成动作') + '</span></div>'
    +   '<div><b>' + mmss(seconds) + '</b><span>用时</span></div>'
    +   '<div><b>' + Math.round(seconds/60) + '</b><span>分钟</span></div>'
    + '</div>'
    + '<div class="ctrl">'
    +   '<button class="btn primary" data-action="restart"><span>再来一遍</span></button>'
    +   '<button class="btn ghost" data-action="to-history"><span>查看记录</span></button>'
    +   '<button class="btn ghost" data-action="back-home"><span>返回首页</span></button>'
    + '</div></div></div>';
}

function browseSub(cat, sub){
  state.timerMode = false;
  browseSel = { cat: cat, sub: sub };
  switchView('train');
  renderBrowse();
}

function browseRowHtml(a, i, collapsed){
  const m = [];
  if(a.unit==='time') m.push(a.value+' 秒');
  else if(a.unit==='dist') m.push(a.value+' 米');
  else m.push(a.value+' 次');
  if(collapsed){
    const detail = [];
    if(a.note) detail.push(a.note);
    if(a.intro) detail.push(a.intro);
    return '<div class="browse-row br-collapsed">'
      + '<button class="br-row-toggle" data-action="toggle-detail">'
      + '<span class="br-idx">' + (i+1) + '</span>'
      + '<span class="br-name">' + esc(a.name) + '</span>'
      + '<span class="br-meta">' + esc(m.join(' · ')) + '</span>'
      + '<span class="br-chev">▸</span></button>'
      + (detail.length ? '<div class="br-detail" hidden>' + detail.map(x => '<div class="br-intro"><span>' + esc(x) + '</span></div>').join('') + '</div>' : '')
      + '</div>';
  }
  if(a.note) m.push(a.note);
  return '<div class="browse-row">'
    + '<div class="br-head"><span class="br-idx">' + (i+1) + '</span><span class="br-name">' + esc(a.name) + '</span>'
    + '<span class="br-meta">' + esc(m.join(' · ')) + '</span></div>'
    + (a.intro ? '<div class="br-intro"><span>' + esc(a.intro) + '</span></div>' : '')
    + '</div>';
}

function renderBrowse(){
  const b = browseSel;
  const box = $('#trainStage');
  if(!b){ renderTrain(); return; }
  const meta = CARD_META[b.cat] || { icon:'🥋', label:b.cat };
  const all = state.acts.filter(a => (a.cat||'未分类')===b.cat);
  const isRec = sub => (RECORD_SUBS[b.cat] || []).includes(sub);
  let head, body, topBtn, subCount;

  if(b.sub){
    const list = all.filter(a => (a.sub||'其他')===b.sub);
    subCount = list.length;
    const collapsed = isRec(b.sub);
    head = meta.icon + ' ' + esc(meta.label) + ' · ' + esc(b.sub);
    body = '<div class="browse-list">' + (list.length ? list.map((a,i)=>browseRowHtml(a,i,collapsed)).join('') : '<div class="empty"><span>暂无动作</span></div>') + '</div>';
    topBtn = isRec(b.sub)
      ? '<span class="br-tag">记录查阅 · 不进入训练</span>'
      : '<button class="btn primary" data-action="start-sub" data-cat="' + esc(b.cat) + '" data-sub="' + esc(b.sub) + '"><span>训练此组</span></button>';
  }else{
    const subs = subsOf(b.cat, all);
    subCount = all.length;
    head = meta.icon + ' ' + esc(meta.label);
    const recordSubs = subs.filter(isRec);
    const routineSubs = subs.filter(s => !isRec(s));
    let off = 0;
    const groupHtml = sub => {
      const list = all.filter(a => (a.sub||'其他')===sub);
      const readonly = isRec(sub);
      const rows = list.map((a,i)=>browseRowHtml(a, off+i, readonly)).join('');
      off += list.length;
      const headBtn = readonly
        ? '<span class="br-tag">记录查阅</span>'
        : '<button class="btn sm ghost" data-action="start-sub" data-cat="' + esc(b.cat) + '" data-sub="' + esc(sub) + '"><span>训练此组</span></button>';
      return '<div class="br-group">'
        + '<div class="br-group-head"><span>' + esc(sub) + '</span><span class="br-meta">' + list.length + ' 个</span>' + headBtn + '</div>'
        + '<div class="browse-list">' + rows + '</div></div>';
    };
    const parts = [];
    if(recordSubs.length){
      parts.push('<div class="br-section-title">单式基本功 · 记录查阅</div>' + recordSubs.map(groupHtml).join(''));
    }
    if(routineSubs.length){
      parts.push('<div class="br-section-title">套路 · 可训练</div>' + routineSubs.map(groupHtml).join(''));
    }
    body = parts.join('');
    topBtn = routineSubs.length
      ? '<button class="btn primary" data-action="start-cat" data-cat="' + esc(b.cat) + '"><span>开始训练本门类套路</span></button>'
      : '';
  }

  box.innerHTML = '<div class="card"><div class="done-card">'
    + '<h2><span>' + head + '</span></h2>'
    + '<p><span>共 ' + subCount + ' 个动作 · 先看安排，再点击开始训练</span></p>'
    + body
    + '<div class="ctrl">' + topBtn
    + '<button class="btn ghost" data-action="back-home"><span>返回首页</span></button></div>'
    + '</div></div>';
}

function renderTimerSetup(){
  const t = state.timer;
  const totalMin = Math.round(t.mins * t.groups + t.rest * Math.max(0, t.groups - 1) / 60);
  $('#trainStage').innerHTML = '<div class="card"><div class="done-card">'
    + '<h2><span>纯计时训练</span></h2>'
    + '<p><span>不指定具体动作，按所选分钟与分组循环倒计时</span></p>'
    + '<div class="timer-fields">'
    + '<label class="field"><span>每组时长（分钟）</span><input id="tMins" type="number" min="1" step="1" value="' + esc(t.mins) + '"></label>'
    + '<label class="field"><span>组数（分组）</span><input id="tGroups" type="number" min="1" step="1" value="' + esc(t.groups) + '"></label>'
    + '<label class="field"><span>组间休息（秒）</span><input id="tRest" type="number" min="0" step="5" value="' + esc(t.rest) + '"></label>'
    + '</div>'
    + '<p class="timer-total"><span id="timerTotal">约 ' + totalMin + ' 分钟 · ' + t.groups + ' 组</span></p>'
    + '<div class="ctrl"><button class="btn primary" data-action="start-timer"><span>开始计时</span></button>'
    + '<button class="btn ghost" data-action="back-home"><span>返回首页</span></button></div>'
    + '</div></div>';
}

function renderTrain(){
  if(!T.active){
    if(browseSel){ renderBrowse(); return; }
    if(!state.steps.length){
      if(state.timerMode){ renderTimerSetup(); }
      else{ $('#trainStage').innerHTML = '<div class="card"><div class="empty"><span>从首页选择门类开始训练。</span></div></div>'; }
      return;
    }
    // 有计划但未开始
    const works = state.steps.filter(s => s.kind === 'work').length;
    const blocks = state.steps.filter(s => s.kind === 'rest').length;
    $('#trainStage').innerHTML = '<div class="card"><div class="done-card">'
      + '<h2><span>准备开始</span></h2>'
      + '<p><span>共 ' + works + ' 个动作 · ' + blocks + ' 组 · 预计 ' + Math.round(totalSeconds(state.steps)/60) + ' 分钟</span></p>'
      + '<div class="ctrl"><button class="btn primary" data-action="start"><span>开始训练</span></button>'
      + '<button class="btn ghost" data-action="back-home"><span>返回首页</span></button></div>'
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
  const timerOnly = !isRest && !!st.timerOnly;
  const phaseTxt = isRest ? '组间休息' : (timerOnly ? '计时中' : (manual ? '计次完成' : '训练中'));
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

  const flowItems = T.steps.map((s, i) => {
    const cls = i === T.i ? 'cur' : (i < T.i ? 'done' : '');
    const label = s.kind === 'rest' ? '休息 ' + s.seconds + ' 秒' : s.name;
    const kind = s.kind === 'rest' ? '休息' : (s.timerOnly ? '计时' : '动作');
    return '<button class="flow-item ' + cls + '" data-action="jump-step" data-index="' + i + '">'
      + '<span class="flow-idx">' + (i + 1) + '</span>'
      + '<span class="flow-label">' + esc(label) + '</span>'
      + '<span class="flow-kind">' + kind + '</span></button>';
  }).join('');
  const flowHtml = '<aside class="flow-panel">'
    + '<div class="flow-title">训练流程 · 共 ' + T.steps.length + ' 步</div>'
    + '<div class="flow-list" id="flowList">' + flowItems + '</div>'
    + '</aside>';

  $('#trainStage').innerHTML =
    '<div class="player-layout">'
    + '<div class="player">'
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
    +   '<span>' + (isRest ? '第 ' + st.blockNo + ' 组之后' : (timerOnly ? '第 ' + st.blockNo + ' 组' : '第 ' + st.blockNo + ' 组 · 第 ' + posInBlock + ' 个')) + '</span>'
    +   (st.rounds>1 && !isRest ? '<span>第 ' + st.round + '/' + st.rounds + ' 轮</span>' : '')
    +   (!isRest && st.cat ? '<span>' + esc(catLabel(st.cat)) + '</span>' : '')
    +   (!isRest && st.note ? '<span>' + esc(st.note) + '</span>' : '')
    + '</div>'
    + (!isRest && st.intro ? '<div class="act-intro"><span>' + esc(st.intro) + '</span></div>' : '')
    + '<div class="next-up"><span>' + (timerOnly ? '下一组：' : '下一个：') + '</span><b><span>' + (next ? esc(next.kind === 'rest' ? '休息 ' + next.seconds + ' 秒' : next.name) : '结束') + '</span></b></div>'
    + '<div class="ctrl">'
    +   '<button class="btn ghost" data-action="prev"><span>上一动</span></button>'
    +   (manual
        ? '<button class="btn primary" data-action="next"><span>完成本组</span></button>'
        : '<button class="btn primary" data-action="pause"><span>' + (T.paused ? '继续' : '暂停') + '</span></button>')
    +   '<button class="btn ghost" data-action="next"><span>跳过</span></button>'
    +   '<button class="btn ghost" data-action="stop"><span>结束</span></button>'
    + '</div>'
    + '<div class="progress"><i style="width:' + pct + '%"></i></div>'
    + '<div class="progress-txt"><span>' + (timerOnly ? '已完成 ' + T.finishedWorks + ' / ' + T.totalWorks + ' 组' : '已完成 ' + T.finishedWorks + ' / ' + T.totalWorks + ' 个动作') + '</span></div>'
    + '<div class="kbd-hint"><span>空格 暂停/继续 · → 下一动 · ← 上一动 · Esc 结束</span></div>'
    + '</div>'
    + flowHtml
    + '</div>';
  const prevList = $('#flowList');
  const flowTop = prevList ? prevList.scrollTop : 0;
  const list = $('#flowList');
  if(list) list.scrollTop = flowTop;
  if(T.i !== lastFlowIdx){
    lastFlowIdx = T.i;
    const cur = $('#flowList .flow-item.cur');
    if(cur) cur.scrollIntoView({ block:'nearest' });
  }
}
