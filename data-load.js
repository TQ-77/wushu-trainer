const DEFAULT_STATE = {
  acts: PRESET_WARM.concat(PRESET_BASIC, PRESET_BAJI, PRESET_PILE),
  cats: [],
  sel: ['热身动作库'],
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
    // 旧数据兼容：动作名里的「锤」统一改为「捶」；旧分类映射到新动作库
    let renamed = false;
    const remap = c => (CAT_MAP[c] || c || '未分类');
    const acts = (Array.isArray(s.acts)? s.acts : DEFAULT_STATE.acts).map(a => {
      if(!a) return a;
      let b = Object.assign({}, a, { cat: remap(a.cat), sub: a.sub || '' });
      if(typeof a.name === 'string' && a.name.indexOf('锤') !== -1){
        renamed = true;
        b.name = a.name.split('锤').join('捶');
      }
      return b;
    });
    const cats = (Array.isArray(s.cats)? s.cats : []).map(remap);
    const sel = (Array.isArray(s.sel)? s.sel : DEFAULT_STATE.sel).map(remap);
    return {
      acts: acts,
      cats: cats,
      sel: sel,
      cfg: Object.assign({}, DEFAULT_STATE.cfg, s.cfg||{}),
      steps: renamed? [] : (Array.isArray(s.steps)? s.steps : []),
      history: Array.isArray(s.history)? s.history : []
    };
  }catch(e){ return JSON.parse(JSON.stringify(DEFAULT_STATE)); }
}
function save(){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }catch(e){}
}
