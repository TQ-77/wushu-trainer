/* ==========================================================
   事件
   ========================================================== */
document.addEventListener('click', e => {
  if(e.target.id === 'detailMask'){ closeDetail(); return; }
  const tab = e.target.closest('.tab');
  if(tab){ switchView(tab.dataset.view); return; }

  const el = e.target.closest('[data-action]');
  if(!el) return;
  const act = el.dataset.action;

  switch(act){
    case 'create-cat': createCat(); break;
    case 'del-cat': {
      const c = el.dataset.cat;
      const n = state.acts.filter(a => (a.cat||'未分类') === c).length;
      if(!confirm(n ? '删除分类「' + c + '」及其下 ' + n + ' 个动作？' : '删除空分类「' + c + '」？')) return;
      state.acts = state.acts.filter(a => (a.cat||'未分类') !== c);
      state.cats = (state.cats || []).filter(x => x !== c);
      state.sel = state.sel.filter(x => x !== c);
      state.steps = [];
      if(addingCat === c){ addingCat = null; addingSub = null; }
      save(); renderLibrary(); toast('已删除分类「' + c + '」'); break;
    }
    case 'start-add': {
      addingCat = el.dataset.cat;
      addingSub = el.dataset.sub || null;
      rerenderCurrent();
      const row = document.querySelector('.add-row');
      if(row) row.querySelector('.add-name').focus();
      break;
    }
    case 'cancel-add': addingCat = null; addingSub = null; rerenderCurrent(); break;
    case 'add-act': addAction(el.dataset.cat, el.dataset.sub || '', el.closest('.add-row')); break;
    case 'open-detail': openDetail(el.dataset.id); break;
    case 'close-detail': closeDetail(); break;
    case 'del-act': {
      const id = el.dataset.id;
      const a = state.acts.find(x => x.id === id);
      if(a && !confirm('删除动作「' + a.name + '」？')) return;
      state.acts = state.acts.filter(a => a.id !== id);
      state.steps = [];
      closeDetail();
      save(); renderLibrary(); break;
    }
    case 'start-all': state.timerMode = true; state.steps = []; save(); switchView('train'); break;
    case 'start-timer': {
      const r = buildTimerSteps();
      state.steps = r.steps; save(); startSession(); break;
    }
    case 'open-cat': {
      menuCat = null;
      const cat = el.dataset.cat;
      const list = state.acts.filter(a => (a.cat||'未分类')===cat);
      const hasRecord = (RECORD_SUBS[cat]||[]).some(s => list.some(a => (a.sub||'其他')===s));
      const hasRoutine = list.some(a => !(RECORD_SUBS[cat]||[]).includes(a.sub||''));
      browseSel = { cat: cat, sub: null, group: (hasRecord && hasRoutine) ? 'menu' : null };
      switchView('train'); break;
    }
    case 'browse-group': browseSel = { cat: el.dataset.cat, group: el.dataset.group }; switchView('train'); break;
    case 'back-menu': if(browseSel){ browseSel = { cat: browseSel.cat, group: 'menu' }; } switchView('train'); break;
    case 'start-cat': beginTraining([el.dataset.cat], null); break;
    case 'start-sub': beginTraining([el.dataset.cat], el.dataset.sub); break;
    case 'start-record': beginTraining([el.dataset.cat], null, { recordOnly: true }); break;
    case 'browse-sub': browseSub(el.dataset.cat, el.dataset.sub); break;
    case 'jump-step': goTo(+el.dataset.index); break;
    case 'toggle-detail': {
      const row = el.closest('.browse-row');
      const d = row && row.querySelector('.br-detail');
      const chev = row && row.querySelector('.br-chev');
      if(d) d.hidden = !d.hidden;
      if(chev) chev.textContent = (d && !d.hidden) ? '▾' : '▸';
      break;
    }
    case 'back-cat': { if(browseSel && browseSel.sub){ browseSel = { cat:browseSel.cat, sub:null }; switchView('train'); } else { browseSel = null; menuCat = null; switchView('home'); } break; }
    case 'back-home': browseSel = null; menuCat = null; switchView('home'); break;
    case 'to-train': switchView('train'); break;
    case 'toggle-cat': {
      const c = el.dataset.cat;
      state.sel = state.sel.includes(c) ? state.sel.filter(x => x !== c) : state.sel.concat([c]);
      save(); renderPlanPanel(); break;
    }
    case 'sel-all': state.sel = catsOf(); save(); renderPlanPanel(); break;
    case 'sel-none': state.sel = []; save(); renderPlanPanel(); break;
    case 'generate': generate(); break;
    case 'export-plan': exportPlan(); break;

    case 'quick-warm': {
      state.sel = ['热身动作库'];
      state.cfg.block = 5; state.cfg.rounds = 1; state.cfg.rest = 30; state.cfg.group = 'cat';
      save(); renderPlanPanel(); generate(); break;
    }
    case 'quick-yc': {
      state.sel = ['咏春拳动作库'];
      state.cfg.block = 4; state.cfg.rounds = 1; state.cfg.rest = 30; state.cfg.group = 'mix';
      save(); renderPlanPanel(); generate(); break;
    }
    case 'quick-fight': {
      state.sel = ['咏春拳动作库'];
      state.cfg.block = 5; state.cfg.rounds = 2; state.cfg.rest = 40; state.cfg.group = 'mix';
      save(); renderPlanPanel(); generate(); break;
    }

    case 'load-warmup': {
      const names = new Set(state.acts.map(a => a.name));
      PRESET_WARM.forEach(a => { if(!names.has(a.name)) state.acts.push(A(a.name, a.cat, a.unit, a.value, a.note, a.est, a.intro, a.sub)); });
      save(); renderLibrary(); toast('已载入热身动作库 20 个动作'); break;
    }
    case 'load-basic': {
      const names = new Set(state.acts.map(a => a.name));
      PRESET_BASIC.forEach(a => { if(!names.has(a.name)) state.acts.push(A(a.name, a.cat, a.unit, a.value, a.note, a.est, a.intro, a.sub)); });
      save(); renderLibrary(); toast('已载入咏春拳动作库 ' + PRESET_BASIC.length + ' 个动作'); break;
    }
    case 'load-baji': {
      const names = new Set(state.acts.map(a => a.name));
      PRESET_BAJI.forEach(a => { if(!names.has(a.name)) state.acts.push(A(a.name, a.cat, a.unit, a.value, a.note, a.est, a.intro, a.sub)); });
      save(); renderLibrary(); toast('已载入八极拳动作库 ' + PRESET_BAJI.length + ' 式'); break;
    }
    case 'load-pile': {
      const names = new Set(state.acts.map(a => a.name));
      PRESET_PILE.forEach(a => { if(!names.has(a.name)) state.acts.push(A(a.name, a.cat, a.unit, a.value, a.note, a.est, a.intro, a.sub)); });
      save(); renderLibrary(); toast('已载入桩功 ' + PRESET_PILE.length + ' 项'); break;
    }
    case 'restore-all': {
      state.acts = PRESET_WARM.concat(PRESET_BASIC, PRESET_BAJI, PRESET_PILE).map(a => A(a.name, a.cat, a.unit, a.value, a.note, a.est, a.intro, a.sub));
      state.cats = []; addingCat = null; addingSub = null;
      state.steps = [];
      save(); renderLibrary(); toast('已恢复示例动作'); break;
    }
    case 'clear-all': {
      if(!confirm('清空动作库（分类也会一起清掉）？此操作不可撤销。')) return;
      state.acts = []; state.cats = []; addingCat = null; addingSub = null; state.steps = []; state.sel = [];
      save(); renderLibrary(); toast('动作库已清空'); break;
    }

    case 'start': startSession(); break;
    case 'pause': togglePause(); break;
    case 'next': nextStep(); break;
    case 'prev': prevStep(); break;
    case 'stop': stopSession(); break;
    case 'restart': startSession(); break;
    case 'to-plan': switchView('home'); break;
    case 'to-history': switchView('history'); break;
    case 'clear-history': {
      if(!confirm('清空全部训练记录？')) return;
      state.history = []; save(); renderHistory(); toast('记录已清空'); break;
    }
  }
});

document.addEventListener('change', e => {
  const t = e.target;
  if(t.classList.contains('cat-sel') || t.classList.contains('sub-sel') || t.classList.contains('name-edit') || t.classList.contains('val-edit') || t.classList.contains('unit-sel') || t.classList.contains('note-edit') || t.classList.contains('intro-edit')){
    const a = state.acts.find(x => x.id === t.dataset.id);
    if(!a) return;
    if(t.classList.contains('name-edit')){
      const v = t.value.trim();
      if(!v){ toast('名称不能空着'); t.value = a.name; return; }
      a.name = v;
    }else if(t.classList.contains('note-edit')){
      a.note = t.value.trim();
    }else if(t.classList.contains('intro-edit')){
      a.intro = t.value.trim();
    }else if(t.classList.contains('val-edit')){
      const v = Math.max(1, Math.round((+t.value) || 0));
      if(!(+t.value)){ t.value = a.value; return; }
      a.value = v;
      if(a.unit === 'time') a.est = v;
    }else if(t.classList.contains('unit-sel')){
      a.unit = t.value;
      a.est = a.unit === 'time' ? a.value : 0;
    }else if(t.classList.contains('sub-sel')){
      a.sub = t.value;
    }else{
      a.cat = t.value;
    }
    state.steps = [];
    save();
    renderLibrary();
    if(a.intro) renderDetailBody(a);
    toast('已更新「' + a.name + '」');
    return;
  }
  if(e.target.id === 'cfgBlock'){ state.cfg.block = Math.max(1, Math.min(12, +e.target.value || 1)); save(); }
  if(e.target.id === 'cfgRounds'){ state.cfg.rounds = Math.max(1, Math.min(8, +e.target.value || 1)); save(); }
  if(e.target.id === 'cfgRest'){ state.cfg.rest = Math.max(0, Math.min(300, +e.target.value || 0)); save(); }
  if(e.target.id === 'cfgGroup'){ state.cfg.group = e.target.value; save(); }
  if(e.target.id === 'cfgEstimate'){ state.cfg.estimate = e.target.checked; save(); }
});

function refreshTimerTotal(){
  const t = state.timer;
  const el = document.getElementById('timerTotal');
  if(!el) return;
  const totalMin = Math.round(t.mins * t.groups + t.rest * Math.max(0, t.groups - 1) / 60);
  el.textContent = '约 ' + totalMin + ' 分钟 · ' + t.groups + ' 组';
}

document.addEventListener('input', e => {
  if(e.target.id === 'search'){ query = e.target.value; renderLibrary(); }
  if(e.target.id === 'cfgBlock'){ state.cfg.block = Math.max(1, Math.min(12, +e.target.value || 1)); }
  if(e.target.id === 'cfgRounds'){ state.cfg.rounds = Math.max(1, Math.min(8, +e.target.value || 1)); }
  if(e.target.id === 'cfgRest'){ state.cfg.rest = Math.max(0, Math.min(300, +e.target.value || 0)); }
  if(e.target.id === 'tMins'){ state.timer.mins = Math.max(1, Math.round(+e.target.value || 1)); save(); refreshTimerTotal(); }
  if(e.target.id === 'tGroups'){ state.timer.groups = Math.max(1, Math.round(+e.target.value || 1)); save(); refreshTimerTotal(); }
  if(e.target.id === 'tRest'){ state.timer.rest = Math.max(0, Math.round(+e.target.value || 0)); save(); refreshTimerTotal(); }
});

document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && !$('#detailMask').hidden){ closeDetail(); return; }
  if(e.key === 'Enter' && e.target.classList.contains('add-name')){
    e.preventDefault();
    const row = e.target.closest('.add-row');
    const btn = row.querySelector('[data-action="add-act"]');
    addAction(btn.dataset.cat, btn.dataset.sub || '', row);
    return;
  }
  if(e.key === 'Enter' && e.target.id === 'newCatName'){ e.preventDefault(); createCat(); return; }
  if(currentView !== 'train') return;
  if(e.target.matches('input, textarea, select')) return;
  if(e.code === 'Space'){ e.preventDefault(); togglePause(); }
  else if(e.key === 'ArrowRight'){ e.preventDefault(); nextStep(); }
  else if(e.key === 'ArrowLeft'){ e.preventDefault(); prevStep(); }
  else if(e.key === 'Escape'){ stopSession(); }
});

/* 初始化 */
renderHome();
renderTrain();
