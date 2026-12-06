/* ==========================================================
   事件
   ========================================================== */
document.addEventListener('click', e => {
  const tab = e.target.closest('.tab');
  if(tab){ switchView(tab.dataset.view); return; }

  const el = e.target.closest('[data-action]');
  if(!el) return;
  const act = el.dataset.action;

  switch(act){
    case 'import': doImport(); break;
    case 'del-act': {
      const id = el.dataset.id;
      state.acts = state.acts.filter(a => a.id !== id);
      state.steps = [];
      save(); renderLibrary(); break;
    }
    case 'only-cat': {
      state.sel = [el.dataset.cat];
      save();
      switchView('plan');
      generate();
      break;
    }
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
      state.sel = ['热身','压腿','踢腿'];
      state.cfg.block = 5; state.cfg.rounds = 1; state.cfg.rest = 30; state.cfg.group = 'cat';
      save(); renderPlanPanel(); generate(); break;
    }
    case 'quick-yc': {
      state.sel = ['手法','防手'];
      state.cfg.block = 4; state.cfg.rounds = 1; state.cfg.rest = 30; state.cfg.group = 'mix';
      save(); renderPlanPanel(); generate(); break;
    }
    case 'quick-fight': {
      state.sel = ['攻手','攻防','转马'];
      state.cfg.block = 5; state.cfg.rounds = 2; state.cfg.rest = 40; state.cfg.group = 'mix';
      save(); renderPlanPanel(); generate(); break;
    }

    case 'load-warmup': {
      const names = new Set(state.acts.map(a => a.name));
      PRESET_WARM.forEach(a => { if(!names.has(a.name)) state.acts.push(A(a.name, a.cat, a.unit, a.value, a.note, a.est)); });
      save(); renderLibrary(); toast('已载入热身综合 20 个动作'); break;
    }
    case 'load-basic': {
      const names = new Set(state.acts.map(a => a.name));
      PRESET_BASIC.forEach(a => { if(!names.has(a.name)) state.acts.push(A(a.name, a.cat, a.unit, a.value, a.note, a.est)); });
      save(); renderLibrary(); toast('已载入咏春基本功 ' + PRESET_BASIC.length + ' 个动作'); break;
    }
    case 'restore-all': {
      state.acts = PRESET_WARM.concat(PRESET_BASIC).map(a => A(a.name, a.cat, a.unit, a.value, a.note, a.est));
      state.steps = [];
      save(); renderLibrary(); toast('已恢复全部示例动作'); break;
    }
    case 'clear-all': {
      if(!confirm('清空动作库？此操作不可撤销。')) return;
      state.acts = []; state.steps = []; state.sel = [];
      save(); renderLibrary(); toast('动作库已清空'); break;
    }

    case 'start': startSession(); break;
    case 'pause': togglePause(); break;
    case 'next': nextStep(); break;
    case 'prev': prevStep(); break;
    case 'stop': stopSession(); break;
    case 'restart': startSession(); break;
    case 'to-plan': switchView('plan'); break;
    case 'to-history': switchView('history'); break;
    case 'clear-history': {
      if(!confirm('清空全部训练记录？')) return;
      state.history = []; save(); renderHistory(); toast('记录已清空'); break;
    }
  }
});

document.addEventListener('change', e => {
  const sel = e.target.closest('.cat-sel');
  if(sel){
    const id = sel.dataset.act;
    const a = state.acts.find(x => x.id === id);
    if(a){ a.cat = sel.value; state.steps = []; save(); renderLibrary(); }
    return;
  }
  if(e.target.id === 'cfgBlock'){ state.cfg.block = Math.max(1, Math.min(12, +e.target.value || 1)); save(); }
  if(e.target.id === 'cfgRounds'){ state.cfg.rounds = Math.max(1, Math.min(8, +e.target.value || 1)); save(); }
  if(e.target.id === 'cfgRest'){ state.cfg.rest = Math.max(0, Math.min(300, +e.target.value || 0)); save(); }
  if(e.target.id === 'cfgGroup'){ state.cfg.group = e.target.value; save(); }
  if(e.target.id === 'cfgEstimate'){ state.cfg.estimate = e.target.checked; save(); }
});

document.addEventListener('input', e => {
  if(e.target.id === 'search'){ query = e.target.value; renderLibrary(); }
  if(e.target.id === 'cfgBlock'){ state.cfg.block = Math.max(1, Math.min(12, +e.target.value || 1)); }
  if(e.target.id === 'cfgRounds'){ state.cfg.rounds = Math.max(1, Math.min(8, +e.target.value || 1)); }
  if(e.target.id === 'cfgRest'){ state.cfg.rest = Math.max(0, Math.min(300, +e.target.value || 0)); }
});

document.addEventListener('keydown', e => {
  if(currentView !== 'train') return;
  if(e.target.matches('input, textarea, select')) return;
  if(e.code === 'Space'){ e.preventDefault(); togglePause(); }
  else if(e.key === 'ArrowRight'){ e.preventDefault(); nextStep(); }
  else if(e.key === 'ArrowLeft'){ e.preventDefault(); prevStep(); }
  else if(e.key === 'Escape'){ stopSession(); }
});

/* 初始化 */
renderLibrary();
renderPlanPanel();
renderTrain();
