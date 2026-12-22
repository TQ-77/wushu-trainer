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
  let pool = state.acts.filter(a => state.sel.includes(a.cat) && (!isRecordAct(a) || isTrainableRecord(a)));
  if(state.recordOnly) pool = pool.filter(a => isRecordAct(a));
  if(state.subFilter) pool = pool.filter(a => (a.sub||'其他') === state.subFilter);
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
          kind:'work', name:a.name, cat:a.cat, sub:a.sub||'', unit:a.unit, value:a.value, note:a.note, intro:a.intro||'',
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

/* 纯计时器：不绑定具体动作，按每组分钟 × 组数循环，组间休息 */
function buildTimerSteps(){
  const t = state.timer || DEFAULT_STATE.timer;
  const mins = Math.max(1, Math.round(t.mins) || 3);
  const groups = Math.max(1, Math.round(t.groups) || 3);
  const rest = Math.max(0, Math.round(t.rest) || 0);
  const workSec = mins * 60;
  const steps = [];
  for(let g = 1; g <= groups; g++){
    steps.push({
      kind:'work', timerOnly:true, name:'第 ' + g + ' 组', cat:'', sub:'',
      unit:'time', value:workSec, note:'', intro:'',
      blockNo:g, round:1, rounds:1, seconds:workSec
    });
    if(rest > 0 && g < groups){
      steps.push({ kind:'rest', seconds:rest, blockNo:g, round:1, rounds:1, last:false });
    }
  }
  if(steps.length) steps[steps.length-1].last = true;
  return { steps, groups, workSec, rest };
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
  let txt = '练拳记 · 训练计划  ' + d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()) + '\n';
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
  a.download = '练拳记训练计划.txt';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 3000);
  toast('已导出计划文本');
}
