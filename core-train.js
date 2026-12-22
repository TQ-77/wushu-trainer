/* ==========================================================
   训练播放器
   ========================================================== */
const T = {
  steps: [], i: -1, active: false, paused: false,
  remain: 0, total: 0, endAt: 0, timer: null,
  sessionStart: 0, lastTick: null, finishedWorks: 0, totalWorks: 0
};

function startSession(){
  if(!state.steps.length){ toast('从首页选择门类开始训练'); switchView('home'); return; }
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
    const done = T.steps.filter(s=>s.kind==='work').slice(0, T.i+1);
    const cats = Array.from(new Set(done.map(s => s.cat)));
    const names = done.map(s => s.name);
    state.history.unshift({
      ts: Date.now(), seconds: seconds, works: works, total: T.totalWorks,
      cats: cats, names: names, completed: !!completed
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
    +   '<button class="btn ghost" data-action="back-home"><span>返回首页</span></button>'
    + '</div></div></div>';
}

function renderTrain(){
  if(!T.active){
    if(!state.steps.length){
      $('#trainStage').innerHTML = '<div class="card"><div class="empty"><span>从首页选择门类开始训练。</span></div></div>';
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
    +   (!isRest && st.cat ? '<span>' + esc(catLabel(st.cat)) + '</span>' : '')
    +   (!isRest && st.note ? '<span>' + esc(st.note) + '</span>' : '')
    + '</div>'
    + (!isRest && st.intro ? '<div class="act-intro"><span>' + esc(st.intro) + '</span></div>' : '')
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
