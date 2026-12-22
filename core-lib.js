/* ==========================================================
   动作库
   ========================================================== */
const UNIT_EST = { reps: 1.5, dist: 1.2 };

let addingCat = null;   // 当前展开「添加动作」的分类
let addingSub = null;  // 当前展开「添加动作」的二级分组

function unitName(u){ return u === 'time' ? '秒' : (u === 'dist' ? '米' : '次'); }

function subsOf(cat, all){
  const present = Array.from(new Set(all.map(a => a.sub || '其他')));
  const order = (SUB_ORDER[cat] || []).concat(['其他']);
  return present.sort((a,b)=>{
    const ia = order.indexOf(a), ib = order.indexOf(b);
    if(ia !== -1 && ib !== -1) return ia - ib;
    if(ia !== -1) return -1;
    if(ib !== -1) return 1;
    return a.localeCompare(b,'zh');
  });
}

function renderLibrary(){
  const cats = catsOf();
  const listCats = viewCat ? [viewCat] : cats;
  const dl = $('#catOptions');
  dl.innerHTML = cats.map(c => '<option value="' + esc(c) + '">').join('');

  const filtered = state.acts.filter(a => listCats.includes(a.cat||'未分类'));
  $('#actCount').innerHTML = '<span>' + filtered.length + ' 个动作</span>';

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
  let html = viewCat
    ? '<button class="btn ghost sm back-btn" data-action="back-home"><span>← 返回首页</span></button>'
    : '';
  listCats.forEach(cat => {
    const all = state.acts.filter(a => (a.cat||'未分类') === cat);
    const hit = all.filter(a => !q || a.name.toLowerCase().includes(q));
    if(q && !hit.length) return;

    html += '<div class="cat-group">'
      + '<div class="cat-head">'
      +   '<span class="cat-name">' + esc(cat) + '</span>'
      +   '<span class="cat-count">' + all.length + ' 个</span>'
      +   (all.length ? '<button class="mini" data-action="only-cat" data-cat="' + esc(cat) + '"><span>只练这类</span></button>' : '')
      + '</div>';

    subsOf(cat, hit).forEach(sub => {
      const list = hit.filter(a => (a.sub || '其他') === sub);
      if(!list.length) return;
      const subAll = all.filter(a => (a.sub || '其他') === sub);
      html += '<div class="sub-group">'
        + '<div class="sub-head">'
        +   '<span class="sub-name">' + esc(sub) + '</span>'
        +   '<span class="sub-count">' + subAll.length + ' 个</span>'
        +   '<button class="mini" data-action="start-add" data-cat="' + esc(cat) + '" data-sub="' + esc(sub) + '"><span>＋ 添加动作</span></button>'
        + '</div>';

      if(addingCat === cat && addingSub === sub && !q){
        html += '<div class="add-row">'
          + '<input class="add-name" placeholder="动作名称" maxlength="20">'
          + '<input class="add-val" type="number" min="1" step="1" value="40" title="次数／时长">'
          + '<select class="add-unit"><option value="reps">次</option><option value="time">秒</option><option value="dist">米</option></select>'
          + '<button class="btn primary sm" data-action="add-act" data-cat="' + esc(cat) + '" data-sub="' + esc(sub) + '"><span>添加</span></button>'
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
    html += '</div>';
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
  addingCat = name; addingSub = null;
  renderLibrary();
  toast('已创建分类「' + name + '」');
}

function addAction(cat, sub, row){
  const nameEl = row.querySelector('.add-name');
  const name = (nameEl.value || '').trim();
  if(!name){ toast('先填动作名称'); nameEl.focus(); return; }
  const valEl = row.querySelector('.add-val');
  const unitEl = row.querySelector('.add-unit');
  const val = valEl ? Math.max(1, Math.round(+(valEl.value) || 40)) : 40;
  const unit = unitEl ? unitEl.value : 'reps';
  state.acts.push(A(name, cat, unit, val, '', unit === 'time' ? val : 0, '', sub || ''));
  state.steps = [];
  save();
  rerenderCurrent();
  const next = document.querySelector('.add-row .add-name');
  if(next) next.focus();
  toast('已添加「' + name + '」');
}

function renderDetailBody(a){
  const cats = catsOf();
  const subOpts = Array.from(new Set(state.acts.filter(x => x.cat === a.cat).map(x => x.sub || '其他').concat([a.sub || '其他'])));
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
    +   '<label class="field"><span>所属分组</span><select class="sub-sel" data-id="' + a.id + '">'
    +     subOpts.map(s => '<option value="' + esc(s) + '"' + ((a.sub || '其他') === s ? ' selected' : '') + '>' + esc(s) + '</option>').join('')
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
