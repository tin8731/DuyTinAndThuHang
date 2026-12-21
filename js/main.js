/* =========================================================
   Thiệp cưới Duy Tín & Thu Hằng
   Link cá nhân hoá: ?name=Tên khách&ben=trai|gai&gio=16:00
   (dùng tao-link.html để tạo link cho từng khách)
   ========================================================= */

/* ===== Thông tin sự kiện theo từng nhà (sửa ở đây) ===== */
const SIDES = {
  trai: {
    parents: { label: 'Nhà Trai', names: ['Bà Công Thị Tuyết'], addr: 'Số 06 ngách 79/45, Cụm 1 Tân Lập, Xã Ô Diên, TP. Hà Nội' },
    ceremony: { title: 'Lễ Thành Hôn', place: 'tư gia nhà trai', time: '10:00', date: '2026-12-28', lunar: '20 tháng 11 năm Bính Ngọ' },
    party: {
      time: '17:00', date: '2026-12-27', lunar: '19 tháng 11 năm Bính Ngọ',
      place: 'Tư gia nhà trai', addr: 'Số 06, ngách 79/45, Cụm 1 Tân Lập, Xã Ô Diên, TP. Hà Nội',
      map: '21.095637,105.723772',
    },
  },
  gai: {
    parents: { label: 'Nhà Gái', names: ['Ông Trần Xuân Đại', 'Bà Ngô Thị Lan'], addr: 'Số 80, đường Phan Xích Tân Hội, Xã Ô Diên, TP. Hà Nội' },
    ceremony: { title: 'Lễ Vu Quy', place: 'tư gia nhà gái', time: '09:00', date: '2026-12-28', lunar: '20 tháng 11 năm Bính Ngọ' },
    party: {
      time: '17:00', date: '2026-12-27', lunar: '19 tháng 11 năm Bính Ngọ',
      place: 'Nhà Văn Hóa Cụm 4', note: '(Mặt sau trường mầm non Tân Hội A)',
      addr: 'Đường Đỗ Bá Lược, thôn Vĩnh Kỳ, Xã Ô Diên, TP. Hà Nội',
      map: '21.094176,105.698964', // toạ độ 'vĩ độ,kinh độ'; để trống thì bản đồ tìm theo địa chỉ
    },
  },
};
const GROOM = 'Duy Tín';
const BRIDE = 'Thu Hằng';
const COUPLE = `${GROOM} & ${BRIDE}`;

/* Ảnh album (images/prewedding/<tên>.jpg, ảnh nhỏ ở images/prewedding/thumb/) */
const PHOTOS = [
  'DSC_8756', 'DSC_9500', 'DSC_9173', 'DSC_4415', 'DSC_5382', 'DSC_8957', 'DSC_9005', 'DSC_9224', 'DSC_9574',
  'DSC_8654', 'DSC_9417', 'DSC_4243', 'DSC_4763', 'DSC_5115', 'DSC_5084', 'DSC_5469', 'DSC_5663', 'DSC_6136',
  'DSC_6323', 'DSC_6367', 'DSC_6406', 'DSC_6463', 'DSC_6892', 'DSC_6917', 'DSC_6934', 'DSC_7474',
];

/* Lời chúc + xác nhận tham dự lưu vào Google Sheet (xem google-apps-script.gs) */
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbzXoELhMAi1zTumgppToBxbY0KjIeKameKl1Bzbc7BFnVpp4NvBcCBmw6HJxxiEZ-6Y/exec';

/* ========================================================= */
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, '0');
const WD = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const WD_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Cá nhân hoá theo link ---------- */
const params = new URLSearchParams(location.search);
const guest = (params.get('name') || '').trim().slice(0, 80);
const ben = params.get('ben') === 'gai' ? 'gai' : 'trai';

/* Giờ tiệc riêng: ?gio=16:00 — giờ trong lịch trình dời theo cùng khoảng chênh lệch */
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fromMin = n => { n = ((n % 1440) + 1440) % 1440; return `${pad(Math.floor(n / 60))}:${pad(n % 60)}`; };
const gm = (params.get('gio') || '').trim().match(/^(\d{1,2})\s*(?:[:hH.]\s*(\d{2})?)?$/);
if (gm && +gm[1] <= 23 && +(gm[2] || 0) <= 59) {
  const pa = SIDES[ben].party;
  const gio = `${pad(+gm[1])}:${gm[2] || '00'}`;
  const off = toMin(gio) - toMin(pa.time);
  pa.time = gio;
  document.querySelectorAll('.tl .tm').forEach(el => { el.textContent = fromMin(toMin(el.textContent) + off); });
}
if (guest) {
  $('guestName').textContent = guest;
  $('coverGuest').textContent = guest;
  // Tên dài thì thu nhỏ chữ để không đè lên phong bì
  if (guest.length > 30) $('coverGuest').classList.add('xlong');
  else if (guest.length > 18) $('coverGuest').classList.add('long');
  $('f-name').value = guest;
  document.title = `Kính mời ${guest} · Thiệp cưới ${COUPLE}`;
}
$('f-side').value = ben;

/* ---------- Hiển thị thông tin theo nhà trai / nhà gái ---------- */
// Link nhúng bản đồ có ghim tại toạ độ (cùng định dạng "Chia sẻ → Nhúng bản đồ" của Google Maps)
function pinEmbed(lat, lng) {
  const dms = (v, p, n) => {
    const a = Math.abs(v), d = Math.floor(a), m = (a - d) * 60, mi = Math.floor(m);
    return `${d}°${pad(mi)}'${((m - mi) * 60).toFixed(1)}"${v >= 0 ? p : n}`;
  };
  const label = btoa(unescape(encodeURIComponent(`${dms(lat, 'N', 'S')} ${dms(lng, 'E', 'W')}`))).replace(/=+$/, '');
  return 'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d1200'
    + `!2d${lng}!3d${lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2z${label}`
    + '!5e0!3m2!1svi!2s!4v1764000000000!5m2!1svi!2s';
}
const parentHTML = p => `<h4>${esc(p.label)}</h4>${p.names.map(n => `<p>${esc(n)}</p>`).join('')}<small>${esc(p.addr)}</small>`;
const dateOf = s => new Date(s + 'T00:00:00');

let target = 0;
function showSide(s) {
  const other = s === 'gai' ? 'trai' : 'gai';
  const { ceremony: ce, party: pa } = SIDES[s];

  // Thiệp nhà gái: ghi bố mẹ cô dâu và tên cô dâu trước
  $('parL').innerHTML = parentHTML(SIDES[s].parents);
  $('parR').innerHTML = parentHTML(SIDES[other].parents);
  const [n1, n2] = s === 'gai' ? [BRIDE, GROOM] : [GROOM, BRIDE];
  $('oiNames').innerHTML = `<span>${n1}</span><small>&amp;</small><span>${n2}</span>`;

  // Tiệc cưới
  const d = dateOf(pa.date);
  $('paWhen').textContent = `${pa.time}, ${WD[d.getDay()]}`;
  $('paDay').textContent = pad(d.getDate());
  $('paMon').textContent = `Tháng ${pad(d.getMonth() + 1)}`;
  $('paYear').textContent = `Năm ${d.getFullYear()}`;
  $('paLunar').textContent = `( Tức ngày ${pa.lunar} )`;
  $('paPlace').textContent = `Tại ${pa.place}`;
  $('paNote').textContent = pa.note || '';
  $('paNote').hidden = !pa.note;
  $('paAddr').textContent = pa.addr;
  $('hcDay').textContent = pad(d.getDate());
  $('hcMon').textContent = pad(d.getMonth() + 1);
  $('hcYear').textContent = d.getFullYear();
  $('cvDate').textContent = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;

  // Lễ cưới tại tư gia
  const cd = dateOf(ce.date);
  $('ceremony').innerHTML = `<b>${esc(ce.title)}</b> được cử hành tại ${esc(ce.place)}<br>`
    + `vào lúc ${ce.time}, ${WD[cd.getDay()]} ngày ${pad(cd.getDate())}/${pad(cd.getMonth() + 1)}/${cd.getFullYear()}<br>`
    + `<i>( Tức ngày ${esc(ce.lunar)} )</i>`;

  // Bản đồ + chỉ đường: ưu tiên toạ độ để ghim đúng chỗ, không có thì tìm theo địa chỉ
  const q = encodeURIComponent(`${pa.place}, ${pa.addr}`);
  const [lat, lng] = (pa.map || '').split(',').map(Number);
  const hasPin = !!pa.map && isFinite(lat) && isFinite(lng);
  $('map').src = hasPin ? pinEmbed(lat, lng) : `https://maps.google.com/maps?q=${q}&output=embed`;
  $('dirLink').href = `https://www.google.com/maps/dir/?api=1&destination=${hasPin ? lat + ',' + lng : q}`;

  // Đếm ngược + thêm vào lịch
  target = new Date(`${pa.date}T${pa.time}:00+07:00`);
  const iso = x => x.toISOString().replace(/[-:]|\.\d{3}/g, '');
  $('addCal').href = 'https://www.google.com/calendar/render?action=TEMPLATE'
    + `&text=${encodeURIComponent('Đám cưới ' + COUPLE)}`
    + `&dates=${iso(target)}/${iso(new Date(+target + 3 * 36e5))}`
    + `&location=${q}&ctz=Asia/Ho_Chi_Minh`;

  // Một tuần quanh ngày tiệc, ngày tiệc nằm giữa (có trái tim)
  $('calTitle').textContent = `Tháng ${d.getMonth() + 1}`;
  let dows = '', days = '';
  for (let i = -3; i <= 3; i++) {
    const x = new Date(d); x.setDate(d.getDate() + i);
    dows += `<span class="dow">${WD_SHORT[x.getDay()]}</span>`;
    days += `<span class="d${i ? '' : ' on'}">${x.getDate()}</span>`;
  }
  $('week').innerHTML = dows + days;
  tick();
}

/* ---------- Đếm ngược ---------- */
const cdNums = [...document.querySelectorAll('#countdown b')];
function tick() {
  const diff = Math.max(0, target - Date.now());
  [Math.floor(diff / 864e5), Math.floor(diff / 36e5) % 24, Math.floor(diff / 6e4) % 60, Math.floor(diff / 1e3) % 60]
    .forEach((v, i) => { cdNums[i].textContent = pad(v); });
}
showSide(ben);
setInterval(tick, 1000);

/* ---------- Hiện dần khi cuộn ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.fx').forEach(el => io.observe(el));

/* ---------- Nhạc ---------- */
const audio = $('audio'), musicBtn = $('music'), cover = $('cover');
audio.addEventListener('error', () => musicBtn.remove());
audio.addEventListener('play', () => musicBtn.classList.add('playing'));
audio.addEventListener('pause', () => musicBtn.classList.remove('playing'));
// Trình duyệt chỉ cho phát nhạc khi người dùng bấm: phát ngay lúc mở thiệp, âm lượng tăng dần
function playMusic() {
  let v = 0.15;
  audio.volume = v;
  audio.play().then(() => {
    const f = setInterval(() => { v = Math.min(1, v + 0.05); audio.volume = v; if (v >= 1) clearInterval(f); }, 100);
  }).catch(() => {});
}
musicBtn.addEventListener('click', () => {
  if (audio.paused) { audio.volume = 1; audio.play().catch(() => {}); } else audio.pause();
});

/* ---------- Mở thiệp ---------- */
// Chạm vào bất kỳ đâu: phủ trắng 0.7s rồi mờ dần để lộ thiệp (giống mẫu)
function openCard() {
  if (cover.classList.contains('opening')) return;
  playMusic();
  cover.classList.add('opening');
  setTimeout(() => {
    document.body.classList.add('opened');
    document.body.classList.remove('locked');
    musicBtn.hidden = false;
    cover.classList.add('hide');
  }, 750);
  setTimeout(() => cover.remove(), 1800);
}
cover.addEventListener('click', openCard);
cover.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(); } });

/* ---------- Album ---------- */
const n = PHOTOS.length;
const big = name => `images/prewedding/${name}.jpg`;
const gImg = $('gImg'), gThumbs = $('gThumbs');
let gi = 0, gTimer = 0, gVisible = false, gToken = 0;

gThumbs.innerHTML = PHOTOS.map((p, i) =>
  `<button type="button" aria-label="Ảnh ${i + 1}"><img src="images/prewedding/thumb/${p}.jpg" alt="" loading="lazy"></button>`).join('');
const thumbBtns = [...gThumbs.children];
thumbBtns.forEach((b, i) => b.addEventListener('click', () => gShow(i)));

function gShow(i, instant) {
  gi = (i + n) % n;
  const token = ++gToken, src = big(PHOTOS[gi]);
  thumbBtns.forEach((b, k) => b.classList.toggle('on', k === gi));
  const b = thumbBtns[gi];
  gThumbs.scrollTo({ left: b.offsetLeft - (gThumbs.clientWidth - b.offsetWidth) / 2, behavior: instant ? 'auto' : 'smooth' });
  $('gCount').textContent = `${gi + 1} / ${n}`;
  const pre = new Image();
  pre.src = src;
  const swap = () => {
    if (token !== gToken) return;
    if (instant) { gImg.src = src; return; }
    gImg.classList.add('fading');
    setTimeout(() => { if (token === gToken) { gImg.src = src; gImg.classList.remove('fading'); } }, 300);
  };
  (pre.decode ? pre.decode() : Promise.resolve()).then(swap, swap);
  // Tải trước ảnh kế tiếp
  new Image().src = big(PHOTOS[(gi + 1) % n]);
  gAuto();
}
function gAuto() {
  clearInterval(gTimer);
  if (gVisible && !lb.classList.contains('open')) gTimer = setInterval(() => gShow(gi + 1), 4000);
}
$('gPrev').addEventListener('click', e => { e.stopPropagation(); gShow(gi - 1); });
$('gNext').addEventListener('click', e => { e.stopPropagation(); gShow(gi + 1); });
$('gMain').addEventListener('click', () => openLb(gi));
let gx = 0;
$('gMain').addEventListener('touchstart', e => { gx = e.touches[0].clientX; }, { passive: true });
$('gMain').addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - gx;
  if (Math.abs(dx) > 40) { e.preventDefault(); gShow(gi + (dx < 0 ? 1 : -1)); }
});
// Chỉ tự chuyển ảnh khi album đang nằm trên màn hình
new IntersectionObserver(([e]) => { gVisible = e.isIntersecting; gAuto(); }, { threshold: 0.2 }).observe($('gMain'));

/* ---------- Lightbox ---------- */
const lb = $('lightbox'), lbImg = $('lbImg');
let cur = 0;
function lbShow(i) {
  cur = (i + n) % n;
  lbImg.src = big(PHOTOS[cur]);
  lbImg.style.animation = 'none'; void lbImg.offsetHeight; lbImg.style.animation = '';
  $('lbCount').textContent = `${cur + 1} / ${n}`;
}
function openLb(i) { lbShow(i); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); clearInterval(gTimer); }
function closeLb() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); gShow(cur, true); }
$('lbClose').onclick = closeLb;
$('lbPrev').onclick = () => lbShow(cur - 1);
$('lbNext').onclick = () => lbShow(cur + 1);
lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
document.addEventListener('keydown', e => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowLeft') lbShow(cur - 1);
  if (e.key === 'ArrowRight') lbShow(cur + 1);
});
let sx = 0;
lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - sx;
  if (Math.abs(dx) > 50) lbShow(cur + (dx < 0 ? 1 : -1));
});
gShow(0, true);

/* ---------- Popup ---------- */
document.querySelectorAll('dialog').forEach(d => {
  d.querySelector('[data-close]').onclick = () => d.close();
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
});
$('giftOpen').onclick = () => $('giftDlg').showModal();

document.querySelectorAll('.copy').forEach(b => b.addEventListener('click', () => {
  const stk = b.parentElement.querySelector('.stk').textContent;
  const done = () => { b.textContent = 'Đã copy ✓'; setTimeout(() => { b.textContent = 'Copy STK'; }, 1800); };
  if (navigator.clipboard) navigator.clipboard.writeText(stk).then(done, () => prompt('Số tài khoản:', stk));
  else prompt('Số tài khoản:', stk);
}));

/* ---------- Lời chúc ---------- */
const wishList = $('wishList');
function addWish(w, atTop) {
  const el = document.createElement('div');
  el.className = 'wish';
  el.innerHTML = '<header><b></b><span></span></header><p></p>';
  el.querySelector('b').textContent = w.name || 'Khách mời';
  const t = w.time ? new Date(w.time) : null;
  el.querySelector('span').textContent = t && !isNaN(t)
    ? t.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric', year: 'numeric' }) : '';
  el.querySelector('p').textContent = w.message;
  wishList.querySelector('.wish-empty')?.remove();
  atTop ? wishList.prepend(el) : wishList.appendChild(el);
}
function emptyWishes(text) { wishList.innerHTML = `<p class="wish-empty">${text}</p>`; }

if (SHEET_URL) {
  fetch(SHEET_URL).then(r => r.json()).then(data => {
    const list = (data.wishes || []).filter(w => w.message);
    if (!list.length) return emptyWishes('Hãy là người đầu tiên gửi lời chúc nhé ♥');
    wishList.innerHTML = '';
    list.forEach(w => addWish(w));
  }).catch(() => emptyWishes('Chưa tải được lời chúc.'));
} else emptyWishes('Hãy là người đầu tiên gửi lời chúc nhé ♥');

/* ---------- Xác nhận tham dự ---------- */
function send(data, btn, done) {
  if (!SHEET_URL) return done();
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Đang gửi...';
  // Gửi dạng text/plain để không bị chặn CORS bởi Google Apps Script
  fetch(SHEET_URL, { method: 'POST', body: JSON.stringify(data) })
    .then(r => r.json())
    .then(j => { if (!j.ok) throw new Error(); done(); })
    .catch(() => alert('Gửi chưa thành công, bạn thử lại giúp mình nhé!'))
    .finally(() => { btn.disabled = false; btn.textContent = label; });
}
$('rsvpForm').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const data = {
    name: $('f-name').value.trim(),
    attend: $('f-attend').value,
    guests: $('f-guests').value,
    side: $('f-side').selectedOptions[0].text.replace('Khách mời của ', ''),
    message: $('f-msg').value.trim(),
  };
  send(data, form.querySelector('button'), () => {
    if (data.message) addWish({ ...data, time: new Date() }, true);
    $('f-msg').value = '';
    $('thanksDlg').showModal();
  });
});
