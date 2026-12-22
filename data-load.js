const DEFAULT_STATE = {
  acts: PRESET_WARM.concat(PRESET_BASIC, PRESET_BAJI, PRESET_PILE),
  cats: [],
  sel: ['热身动作库'],
  cfg: { block:4, rounds:1, rest:45, group:'cat', estimate:true },
  timer: { mins:3, groups:3, rest:30 },
  timerMode: false,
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
      if(b.name === '顺步单提') b.name = '顺步掸提';
      // 旧数据兼容：套路动作的二级分组由统称「套路」改为各套路名
      if(b.sub === '套路' && (b.cat === '咏春拳动作库' || b.cat === '八极拳动作库')){
        b.sub = b.name;
      }
      // 旧数据兼容：咏春散式由统称「单操基本功」按备注前缀还原为攻击手法/防御手法/防手组合/转马/攻手/肘法/攻防
      if(b.cat === '咏春拳动作库' && (b.sub === '单操基本功' || !b.sub)){
        const pref = (b.note || '').split(' · ')[0].trim();
        if(['攻击手法','手法','防御手法','防手组合','防手','转马','攻手','肘法','攻防'].includes(pref)) b.sub = pref === '手法' ? '攻击手法' : (pref === '防手' ? '防手组合' : pref);
      }
      // 旧数据兼容：咏春「手法」分组更名为「攻击手法」，「防手」更名为「防手组合」
      if(b.cat === '咏春拳动作库' && b.sub === '手法') b.sub = '攻击手法';
      if(b.cat === '咏春拳动作库' && b.sub === '防手') b.sub = '防手组合';
      return b;
    });
    const cats = (Array.isArray(s.cats)? s.cats : []).map(remap);
    const sel = (Array.isArray(s.sel)? s.sel : DEFAULT_STATE.sel).map(remap);
    const dropped = new Set(['一指顶墙踮脚马步蹲桩','后横','提胯合练单阳打','猛虎爬山大缠','扶猴','摇膀胯','穿林','抱肘、提肘','黑虎提伏虎式','盘怀（槐）','抽别子挂塔','进步盘提','退步盘提']);
    const cleanSaved = acts.filter(a => !dropped.has(a.name));
    // 以预设为基底：预设新增/补回的动作自动并入旧记录；旧记录里保留的条目覆盖预设；用户自加条目附在末尾
    const presetOrder = {};
    DEFAULT_STATE.acts.forEach((x, idx) => { presetOrder[x.name] = idx; });
    const savedByName = {};
    cleanSaved.forEach(a => { savedByName[a.name] = a; });
    const merged = DEFAULT_STATE.acts.map(p => {
      const a = savedByName[p.name];
      if(!a) return JSON.parse(JSON.stringify(p));
      const m = Object.assign({}, p, a);
      // 分组与备注前缀以预设为准，纠正旧存档里遗留的陈旧分组（如膀手误归防手组合）
      m.sub = p.sub;
      m.note = p.note;
      return m;
    });
    cleanSaved.forEach(a => { if(!(a.name in presetOrder)) merged.push(a); });
    merged.sort((a, b) => (presetOrder[a.name] ?? 1e9) - (presetOrder[b.name] ?? 1e9));
    return {
      acts: merged,
      cats: cats,
      sel: sel,
      cfg: Object.assign({}, DEFAULT_STATE.cfg, s.cfg||{}),
      timer: Object.assign({}, DEFAULT_STATE.timer, s.timer||{}),
      timerMode: !!s.timerMode,
      steps: renamed? [] : (Array.isArray(s.steps)? s.steps : []),
      history: Array.isArray(s.history)? s.history : []
    };
  }catch(e){ return JSON.parse(JSON.stringify(DEFAULT_STATE)); }
}
function save(){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }catch(e){}
}
