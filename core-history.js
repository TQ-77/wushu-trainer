/* ==========================================================
   记录
   ========================================================== */
function renderHistory(){
  const box = $('#historyBox');
  const h = state.history;
  if(!h.length){
    box.innerHTML = '<div class="empty"><span>还没有训练记录</span></div>';
    return;
  }
  const totalSec = h.reduce((s, x) => s + (x.seconds||0), 0);
  const totalWorks = h.reduce((s, x) => s + (x.works||0), 0);
  const days = new Set(h.map(x => new Date(x.ts).toDateString())).size;

  let html = '<div class="stats">'
    + '<div class="stat"><b>' + h.length + '</b><span>训练次数</span></div>'
    + '<div class="stat"><b>' + Math.round(totalSec/60) + '</b><span>累计分钟</span></div>'
    + '<div class="stat"><b>' + totalWorks + '</b><span>累计动作</span></div>'
    + '<div class="stat"><b>' + days + '</b><span>训练天数</span></div>'
    + '</div><div class="row-actions" style="margin-bottom:10px"><button class="mini" data-action="clear-history"><span>清空记录</span></button></div>';

  h.forEach(x => {
    const d = new Date(x.ts);
    const ds = (d.getMonth()+1) + '月' + d.getDate() + '日 ' + String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
    html += '<div class="hrow">'
      + '<span class="hdate">' + ds + '</span>'
      + '<span class="hmain">' + x.works + ' / ' + (x.total||x.works) + (x.timerOnly ? ' 组' : ' 个动作')
      +   (x.cats && x.cats.length ? '<small> · ' + esc(x.cats.map(catLabel).join('、')) + '</small>' : '')
      +   (x.completed ? '' : '<small> · 中途结束</small>')
      +   (x.names && x.names.length ? '<small class="hnames">' + (x.timerOnly ? '组别：' : '动作：') + esc(x.names.join('、')) + '</small>' : '')
      + '</span>'
      + '<span class="htime">' + mmss(x.seconds) + '</span>'
      + '</div>';
  });
  box.innerHTML = html;
}
