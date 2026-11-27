// 侧边导航切换
document.querySelectorAll('.side button[data-v]').forEach(b => b.onclick = () => {
  document.querySelectorAll('.side button[data-v]').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === b.dataset.v));
});

const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- 优雅 Toast 轻提示 & 蓝金确认弹窗 ----------
function showToast(msg, isErr = false) {
  const box = document.getElementById('toastBox');
  const el = document.createElement('div');
  el.className = 'toast' + (isErr ? ' err' : '');
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(16px)';
    el.style.transition = 'all .25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

function showConfirm(title, msg, onConfirm) {
  const mask = document.getElementById('confirmModal');
  document.getElementById('cmTitle').textContent = title;
  document.getElementById('cmMsg').textContent = msg;
  mask.classList.add('show');
  const close = () => mask.classList.remove('show');
  document.getElementById('cmCancel').onclick = close;
  mask.onclick = e => { if (e.target === mask) close(); };
  document.getElementById('cmOk').onclick = () => { close(); onConfirm(); };
}

// ---------- 课表 ----------
const COURSES = [
  '高等数学','线性代数','大学物理','程序设计基础','数据结构',
  '中国近现代史纲要','大学英语','概率论与数理统计','有机化学',
  '微观经济学','艺术鉴赏','心理学导论','体育（羽毛球）',
  '人工智能导论','文学写作','计算机网络','宏观经济学','创新创业基础'
];
const BUILDINGS = ['明德楼','致远楼','博文楼','格物楼','昱辰图书馆','实验中心'];
const TEACHERS = ['王','李','张','刘','陈','杨','赵','周','吴','孙'];
const DAYS = ['周一','周二','周三','周四','周五'];
const SLOTS = ['08:00-09:35','10:00-11:35','14:00-15:35','16:00-17:35','19:00-20:35'];

function hashTone(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return 't' + (Math.abs(h) % 6);
}

function genTimetable() {
  const grid = SLOTS.map(() => DAYS.map(() => null));
  const names = [...COURSES].sort(() => Math.random() - .5).slice(0, 10);
  names.forEach(name => {
    const room = pick(BUILDINGS) + ' ' + pick(['A','B','C']) + (100 + Math.floor(Math.random() * 400));
    const teacher = pick(TEACHERS) + '老师';
    for (let n = 0; n < 2; n++) {
      for (let t = 0; t < 30; t++) {
        const s = Math.floor(Math.random() * SLOTS.length), d = Math.floor(Math.random() * DAYS.length);
        if (!grid[s][d]) { grid[s][d] = { name, room, teacher }; break; }
      }
    }
  });
  localStorage.setItem('yc_timetable', JSON.stringify(grid));
  return grid;
}

function renderTimetable() {
  let grid; try { grid = JSON.parse(localStorage.getItem('yc_timetable')); } catch (e) {}
  if (!grid) grid = genTimetable();
  let h = '<thead><tr><th style="width:118px">节次 / 时间</th>' + DAYS.map(d => `<th>${d}</th>`).join('') + '</tr></thead><tbody>';
  grid.forEach((row, s) => {
    h += `<tr><th>第 ${s * 2 + 1}-${s * 2 + 2} 节<span class="slot-time">${SLOTS[s]}</span></th>`;
    row.forEach(c => {
      h += '<td>' + (c
        ? `<div class="c ${hashTone(c.name)}"><b>${c.name}</b><div class="meta">${c.room}<br>${c.teacher}</div></div>`
        : '') + '</td>';
    });
    h += '</tr>';
  });
  h += '</tbody>';
  document.getElementById('tt').innerHTML = h;
}

document.getElementById('regen').onclick = () => {
  genTimetable();
  renderTimetable();
  showToast('已为您重新生成本学期课表');
};
renderTimetable();

// ---------- 校园卡 ----------
const INIT = 20000;
const fmt = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function loadCard() {
  let c; try { c = JSON.parse(localStorage.getItem('yc_card')); } catch (e) {}
  if (!c) c = { balance: INIT, no: String(Math.floor(1e9 + Math.random() * 9e9)), log: [{ t: Date.now(), d: '开卡初始余额', a: INIT }] };
  return c;
}
let card = loadCard();
const save = () => localStorage.setItem('yc_card', JSON.stringify(card));

function renderCard() {
  document.getElementById('bal').textContent = fmt(card.balance);
  document.getElementById('cardno').textContent = card.no;
  const cnt = document.getElementById('logCount');
  if (cnt) cnt.textContent = `共 ${card.log.length} 笔记录`;
  document.getElementById('log').innerHTML = card.log.slice().reverse().map(x =>
    `<div class="log-item">
      <div><span class="desc">${x.d}</span><span class="time">${new Date(x.t).toLocaleString('zh-CN')}</span></div>
      <span class="${x.a >= 0 ? 'plus' : 'minus'}">${x.a >= 0 ? '+' : '-'}${fmt(Math.abs(x.a))}</span>
    </div>`).join('');
  save();
}

function amount() {
  const input = document.getElementById('amt');
  const v = Math.round(parseFloat(input.value) * 100) / 100;
  if (!(v > 0)) {
    showToast('请输入大于 0 的有效金额', true);
    input.focus();
    return null;
  }
  return v;
}

document.getElementById('topup').onclick = () => {
  const v = amount(); if (v == null) return;
  card.balance += v;
  card.log.push({ t: Date.now(), d: '账户充值（虚拟）', a: v });
  document.getElementById('amt').value = '';
  renderCard();
  showToast(`充值成功 +${fmt(v)}`);
};

document.getElementById('spend').onclick = () => {
  const v = amount(); if (v == null) return;
  if (v > card.balance) { showToast('校园卡余额不足，请先充值', true); return; }
  const shop = document.getElementById('shop').value;
  card.balance -= v;
  card.log.push({ t: Date.now(), d: '校内消费 · ' + shop, a: -v });
  document.getElementById('amt').value = '';
  renderCard();
  showToast(`已在「${shop}」消费 ${fmt(v)}`);
};

document.getElementById('reset').onclick = () => {
  showConfirm('重置校园卡账户', '确定将余额重置为 $20,000.00 并清空所有历史交易记录吗？', () => {
    localStorage.removeItem('yc_card');
    card = loadCard();
    renderCard();
    showToast('校园卡余额已重置为 $20,000.00');
  });
};

renderCard();
