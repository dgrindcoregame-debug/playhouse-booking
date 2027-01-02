// =====================================================
// booking.js — PlayHouseStation Online Booking (v20261129l)
// =====================================================

const WA_ADMIN_NUMBER = '6282156405960';
const MAX_TV_SLOTS    = 4;   // slot TV Main di Tempat bersamaan

// Unit / konsol yang tersedia
const UNITS = [
  { id: 'PS4 Pro 1',        label: 'PS4 Pro 1',        emoji: '🎮', stock: 1, rate: 10000 },
  { id: 'PS4 Pro 2',        label: 'PS4 Pro 2',        emoji: '🎮', stock: 1, rate: 10000 },
  { id: 'PS4 Pro 3',        label: 'PS4 Pro 3',        emoji: '🎮', stock: 1, rate: 10000 },
  { id: 'PS4 Pro 4',        label: 'PS4 Pro 4',        emoji: '🎮', stock: 1, rate: 10000 },
  { id: 'PS5 Slim Digital', label: 'PS5 Slim Digital', emoji: '🎮', stock: 1, rate: 15000 },
  { id: 'PS5 Slim Disc',    label: 'PS5 Slim Disc',    emoji: '💿', stock: 1, rate: 15000 },
];

const PS5_DISC_GAMES = [
  'Astro\'s Playroom', 'Borderlands 3', 'Crash Team Racing (CTR) Nitro-Fueled',
  'EA Sports FC 27', 'eFootball', 'GTA VI', 'It Takes Two', 'Moving Out 2',
  'NBA 2K26', 'Overcooked! 2', 'Roblox', 'Street Fighter 6', 'Stumble Guys'
];

const PS5_DIGITAL_GAMES = [
  'Borderlands 3', 'Crash Team Racing (CTR) Nitro-Fueled', 'EA Sports FC 27',
  'eFootball', 'GTA VI', 'It Takes Two', 'Marvel Rivals',
  'Mortal Kombat II Ultimate', 'Moving Out 2', 'NBA 2K26',
  'Overcooked! 2', 'Roblox', 'Stumble Guys'
];

const GAMES_BY_UNIT = {
  'PS4 Pro 1': [
    'A Way Out', 'EA Sports FC 27', 'F1 24', 'Gang Beasts', 'God of War Ragnarök',
    'inFAMOUS Second Son', 'It Takes Two', 'LEGO Marvel Super Heroes 2', 'Minecraft',
    'MotoGP 25', 'Naruto Shippuden: Ultimate Ninja Storm 4', 'PES 2027 (Monster Patch)',
    'Road Redemption', 'Sonic Team Racing', 'Tekken 7', 'The Last of Us Part II',
    'UFC 4', 'Uncharted 4'
  ],
  'PS4 Pro 2': [
    'A Way Out', 'Ace Combat 7', 'Crash Team Racing (CTR) Nitro-Fueled', 'EA Sports FC 27',
    'F1 24', 'Gang Beasts', 'Gran Turismo 7', 'GTA V', 'It Takes Two', 'Minecraft',
    'Mortal Kombat 11', 'Naruto Shippuden: Ultimate Ninja Storm 4', 'Overcooked! 2',
    'PES 2027 (Monster Patch)', 'Road Redemption', 'WWE 2K25'
  ],
  'PS4 Pro 3': [
    'A Way Out', 'Crash Team Racing (CTR) Nitro-Fueled', 'EA Sports FC 27', 'F1 24',
    'Gang Beasts', 'GTA V', 'It Takes Two', 'Minecraft', 'Mortal Kombat 11', 'MotoGP 25',
    'Naruto Shippuden: Ultimate Ninja Storm 4', 'PES 2027 (Monster Patch)',
    'Resident Evil 4', 'Road Redemption', 'Spider-Man: Miles Morales', 'WWE 2K25'
  ],
  'PS4 Pro 4': [
    'A Way Out', 'Crash Team Racing (CTR) Nitro-Fueled', 'EA Sports FC 27', 'F1 24',
    'Gang Beasts', 'GTA V', 'It Takes Two', "Marvel's Spider-Man", 'Moving Out 2',
    'Naruto Shippuden: Ultimate Ninja Storm 4', 'Overcooked! 2', 'PES 2027 (Monster Patch)',
    'Red Dead Redemption 2', 'Road Redemption', 'Tekken 7', 'WWE 2K25'
  ],
  'PS5 Slim Digital': PS5_DIGITAL_GAMES,
  'PS5 Slim Disc':    PS5_DISC_GAMES,
};

const PS4_INPLACE_PKGS = [
  { label:'3 Jam (Hemat Rp 3.000)', hours:3, price:27000, group:'main' },
  { label:'5 Jam (Hemat Rp 5.000)', hours:5, price:45000, group:'main' },
  { label:'Main Kenyang 2 Jam (1 Indomie + 1 Minum) — Rp 28.000', hours:2, price:28000, group:'bundle', isBundle:true, desc:'Isi: 2 jam main + 1 Indomie + 1 Nutrisari/Teh Sisri (hemat Rp 3.000)' },
  { label:'Happy Hour (11:00–15:00 WITA) — Rp 30.000', hours:4, price:30000, group:'happy', isHappyHour:true }
];
const PS5_INPLACE_PKGS = [
  { label:'3 Jam (Hemat Rp 3.000)', hours:3, price:42000, group:'main' },
  { label:'5 Jam (Hemat Rp 5.000)', hours:5, price:70000, group:'main' },
  { label:'Main Kenyang 2 Jam (1 Indomie + 1 Minum) — Rp 38.000', hours:2, price:38000, group:'bundle', isBundle:true, desc:'Isi: 2 jam main + 1 Indomie + 1 Nutrisari/Teh Sisri (hemat Rp 3.000)' },
  { label:'Happy Hour (11:00–15:00 WITA) — Rp 45.000', hours:4, price:45000, group:'happy', isHappyHour:true }
];
const PS4_TAKEHOME_PKGS = [
  { label:'1 Hari (24 Jam)', hours:24, price:100000 },
  { label:'2 Hari', hours:48, price:195000 },
  { label:'3 Hari', hours:72, price:270000 },
  { label:'4 Hari', hours:96, price:360000 },
  { label:'5 Hari', hours:120, price:450000 },
  { label:'6 Hari + Bonus 1 Hari (7 Hari)', hours:168, price:600000 }
];

// Paket harga per tipe sewa
const PACKAGES = {
  inplace: {
    'PS4 Pro 1':        PS4_INPLACE_PKGS,
    'PS4 Pro 2':        PS4_INPLACE_PKGS,
    'PS4 Pro 3':        PS4_INPLACE_PKGS,
    'PS4 Pro 4':        PS4_INPLACE_PKGS,
    'PS5 Slim Digital': PS5_INPLACE_PKGS,
    'PS5 Slim Disc':    PS5_INPLACE_PKGS,
  },
  takehome: {
    'PS4 Pro 1':        PS4_TAKEHOME_PKGS,
    'PS4 Pro 2':        PS4_TAKEHOME_PKGS,
    'PS4 Pro 3':        PS4_TAKEHOME_PKGS,
    'PS4 Pro 4':        PS4_TAKEHOME_PKGS,
    'PS5 Slim Digital': [
      { label:'1 Hari (24 Jam)', hours:24,  price:200000 },
      { label:'2 Hari', hours:48,  price:390000 },
      { label:'3 Hari', hours:72,  price:550000 },
      { label:'4 Hari', hours:96,  price:730000 },
      { label:'5 Hari', hours:120, price:900000 },
      { label:'6 Hari + Bonus 1 Hari (7 Hari)', hours:168, price:1100000 }
    ],
    'PS5 Slim Disc':    [
      { label:'1 Hari (24 Jam)', hours:24,  price:200000 },
      { label:'2 Hari', hours:48,  price:390000 },
      { label:'3 Hari', hours:72,  price:550000 },
      { label:'4 Hari', hours:96,  price:730000 },
      { label:'5 Hari', hours:120, price:900000 },
      { label:'6 Hari + Bonus 1 Hari (7 Hari)', hours:168, price:1100000 }
    ],
  }
};

// Slot waktu mulai (11:00 – 23:00): per 10 menit untuk Main di Tempat, per 1 jam untuk Bawa Pulang
const TAKEHOME_SLOTS = ['11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00','23:00','24:00'];
const INPLACE_SLOTS = [];
for (let h = 11; h <= 23; h++) {
  for (let m = 0; m < 60; m += 10) {
    if (h === 23 && m > 0) break;
    INPLACE_SLOTS.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }
}

// ─── State ───────────────────────────────────────────
let st = {
  bookingType : 'inplace',   // 'inplace' | 'takehome'
  consoleType : 'PS4 Pro 1',
  packageIdx  : 0,
  extendHours : 0,
  selectedSlot: '',           // "HH:MM"
  jaminan2    : 'SIM',        // 'SIM' | 'STNK' | 'BPKB'
  metode      : 'CASH',
  statusBayar : 'DP',
  isAvailable : false,
  busySlots   : [],           // array of { start, end } ms — terisi saat loadSlots()
  disabledInplaceUnits: [],
};

// ─── Helpers ─────────────────────────────────────────
const formatRp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const pad2 = n => String(n).padStart(2, '0');

function todayStr() {
  const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
}

function slotToMs(dateStr, timeStr) {
  // dateStr: "YYYY-MM-DD", timeStr: "HH:MM"
  const [h, m] = timeStr.split(':').map(Number);
  const d = new Date(dateStr);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

function msToDisplayTime(ms) {
  return new Date(ms).toLocaleString('id-ID', { day:'2-digit', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' });
}

function bkToast(msg, dur = 3000) {
  const el = document.getElementById('bkToast');
  if (!el) return;
  el.textContent = msg; el.style.display = 'block';
  clearTimeout(bkToast._t);
  bkToast._t = setTimeout(() => { el.style.display = 'none'; }, dur);
}

function mapBookingConsole(b) {
  if (b.stationId === 'st-1') return 'PS5 Slim Digital';
  if (b.stationId === 'st-2' || b.stationId === 'st-ps5-disc') return 'PS5 Slim Disc';
  const name = (b.stationName || '').toLowerCase();
  if (name.includes('digital')) return 'PS5 Slim Digital';
  if (name.includes('disc')) return 'PS5 Slim Disc';
  if (name.includes('ps5')) return 'PS5 Slim Digital';
  return 'PS4 Pro';
}

function _mapPs4UnitNum(rawName) {
  const n = String(rawName || '').toLowerCase();
  if (n.includes('1')) return 'PS4 Pro 1';
  if (n.includes('2')) return 'PS4 Pro 2';
  if (n.includes('3')) return 'PS4 Pro 3';
  if (n.includes('4')) return 'PS4 Pro 4';
  return 'PS4 Pro 1';
}

function mapStationConsole(st) {
  const name = (st.name || '').toLowerCase();
  if (st.id === 'st-1' || (st.console === 'PS5' && name.includes('digital'))) return 'PS5 Slim Digital';
  if (st.id === 'st-ps5-disc' || (st.console === 'PS5' && name.includes('disc'))) return 'PS5 Slim Disc';
  return _mapPs4UnitNum(name);
}
function mapDailyConsole(r) {
  const unit = (r.unitName || '').toLowerCase();
  if (r.console === 'PS5' && unit.includes('digital')) return 'PS5 Slim Digital';
  if (r.console === 'PS5' && unit.includes('disc')) return 'PS5 Slim Disc';
  if (r.console === 'PS5') return 'PS5 Slim Digital';
  return _mapPs4UnitNum(unit);
}

// ─── Step-label renumbering for Bawa Pulang ──────────
function reNumberSteps() {
  const isTakehome = st.bookingType === 'takehome';
  const step2Title = document.getElementById('step2Title');
  if (step2Title) {
    step2Title.innerHTML = `<span class="bk-step-num">2</span> ${isTakehome ? 'Nama Pemesan, WA &amp; Alamat' : 'Nama Pemesan &amp; WA'}`;
  }
  document.getElementById('stepPayLabel').querySelector('.bk-step-num').textContent   = isTakehome ? '6' : '5';
  document.getElementById('stepCatatanLabel').querySelector('.bk-step-num').textContent = isTakehome ? '7' : '6';
}

// ─── 1. Booking type ─────────────────────────────────
function selectBookingType(type) {
  st.bookingType  = type;
  st.packageIdx   = 0;
  st.selectedSlot = '';

  document.getElementById('optTypeInplace').classList.toggle('active', type === 'inplace');
  document.getElementById('optTypeTakehome').classList.toggle('active', type === 'takehome');
  document.getElementById('jaminanCard').style.display = type === 'takehome' ? '' : 'none';
  const pickupWrap = document.getElementById('pickupReturnWrap');
  if (pickupWrap) pickupWrap.style.display = type === 'takehome' ? 'block' : 'none';
  const blackoutNote = document.getElementById('inplaceBlackoutNote');
  if (blackoutNote) blackoutNote.style.display = type === 'inplace' ? 'block' : 'none';
  const step4Title = document.getElementById('step4Title');
  if (step4Title) {
    step4Title.innerHTML = type === 'takehome'
      ? '<span class="bk-step-num">4</span> Pilih Paket, Jadwal, Pengambilan &amp; Pengembalian Unit'
      : '<span class="bk-step-num">4</span> Pilih Paket &amp; Jadwal';
  }
  const addrGroup = document.getElementById('addressGroup');
  if (addrGroup) addrGroup.style.display = type === 'takehome' ? 'block' : 'none';

  // Wajib Transfer untuk kunci slot booking (sisa pelunasan baru bisa Cash/Transfer)
  const pillCash = document.getElementById('pillCash');
  if (pillCash) pillCash.style.display = 'none';
  if (st.metode !== 'TRANSFER') selectMetode('TRANSFER');

  const payInfoNote = document.getElementById('payInfoNote');
  if (payInfoNote) {
    payInfoNote.innerHTML = type === 'inplace'
      ? 'ℹ️ <strong>Info Pembayaran:</strong> Booking Main di Tempat wajib <strong>Lunas via Transfer</strong> di awal untuk mengunci slot jadwal agar tidak diambil pelanggan lain.'
      : 'ℹ️ <strong>Info Pembayaran:</strong> Transfer <strong>DP (Rp 50rb PS4 / Rp 100rb PS5)</strong> diperlukan untuk mengunci slot jadwal agar tidak diambil pelanggan lain. Sisa pelunasan bisa dibayar <strong>Cash / Transfer</strong> saat pengambilan unit.';
  }

  const pillBelum = document.getElementById('pillBelum');
  const pillDP = document.getElementById('pillDP');
  if (pillBelum) pillBelum.style.display = 'none';
  if (type === 'inplace') {
    // Main di Tempat wajib langsung LUNAS full tanpa DP
    if (pillDP) pillDP.style.display = 'none';
    if (st.statusBayar !== 'LUNAS') selectStatus('LUNAS');
  } else {
    // Sewa Bawa Pulang bisa DP (50rb PS4 / 100rb PS5) atau LUNAS
    if (pillDP) pillDP.style.display = '';
    if (st.statusBayar === 'BELUM BAYAR') selectStatus('DP');
  }

  reNumberSteps();
  renderUnitGrid();
  renderPackages();
  updateNominalAuto();
  onDateOrPackageChange();
}

// ─── 2. Unit grid ────────────────────────────────────
function renderUnitGrid() {
  const grid = document.getElementById('unitGrid');
  const disabledUnits = st.bookingType === 'inplace' ? (st.disabledInplaceUnits || []) : [];
  const nowMs = Date.now();
  const activeTvEnds = (st.allInplaceBusy || []).filter(b => b.start <= nowMs && b.end > nowMs).map(b => b.end);
  const isTvFullNow = activeTvEnds.length >= MAX_TV_SLOTS;
  const nextTvFreeStr = isTvFullNow
    ? new Date(Math.min(...activeTvEnds)).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    : '';
  const isTempClosedNow = st.bookingType === 'inplace' && st.tempClose && st.tempClose.untilMs > nowMs;
  const dEl = document.getElementById('bkDate');
  const tEl = document.getElementById('bkTimeSelect');
  const tVal = (tEl && tEl.value) ? tEl.value : st.selectedSlot;
  const selStart = (dEl && dEl.value && tVal) ? new Date(`${dEl.value}T${tVal}:00`).getTime() : null;
  const selPkg = typeof getSelectedPackage === 'function' ? getSelectedPackage() : null;
  const selEnd = (selStart && !isNaN(selStart) && selPkg) ? (selStart + selPkg.hours * 3600000) : (selStart ? selStart + 3600000 : null);
  grid.innerHTML = UNITS.map(u => {
    const isManualOff = st.bookingType === 'inplace' && disabledUnits.includes(u.id);
    const conflictBooking = (selStart && selEnd) ? [
      ...(st.allInplaceBusy || []),
      ...(_bookedScheduleCache || []).filter(item => item.startMs && item.endMs).map(item => ({
        unit: item.unit,
        start: item.startMs,
        end: item.endMs
      }))
    ].find(b => {
      const uName = String(b.unit || b.console_type || b.stationName || '').toLowerCase();
      const matchUnit = uName.includes(u.id.toLowerCase()) ||
        (u.id === 'PS5 Slim Digital' && (uName.includes('digital') || uName.includes('2018'))) ||
        (u.id === 'PS5 Slim Disc' && (uName.includes('disc') || uName.includes('2118'))) ||
        (u.id.startsWith('PS4 Pro ') && uName.includes(u.id.replace('PS4 ', '').toLowerCase()));
      return matchUnit && selStart < b.end && selEnd > b.start;
    }) : null;
    const isSlotBusy = !!conflictBooking;
    const freeAtStr = conflictBooking ? new Date(conflictBooking.end).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';
    const isOff = isManualOff || isSlotBusy || (st.bookingType === 'inplace' && isTvFullNow);
    const isCardBlocked = isManualOff || isSlotBusy;
    const subNote = isManualOff
      ? `<div class="bk-opt-sub"><span style="color:#f87171;">🚫 Nonaktif (Rolling TV)</span></div>`
      : isSlotBusy
      ? `<div class="bk-opt-sub"><span style="color:#f87171;">⛔ Tersewa s/d ${freeAtStr}</span></div>`
      : isTempClosedNow
      ? `<div class="bk-opt-sub"><span style="color:#fb923c;">🚪 Tutup s/d ${st.tempClose.untilLabel}</span></div>`
      : (isOff ? `<div class="bk-opt-sub"><span style="color:#fbbf24;">📺 TV Penuh${nextTvFreeStr ? ` (Tersedia ${nextTvFreeStr})` : ' Saat Ini'}</span></div>` : '');
    return `
    <div class="bk-opt ${u.id === st.consoleType ? 'active' : ''}" ${isCardBlocked ? 'style="opacity:0.45;cursor:not-allowed;"' : `onclick="selectConsole('${u.id}')"`}>
      <div class="bk-opt-title">${u.emoji} ${u.label}</div>
      ${subNote}
      <div class="bk-opt-price">${isManualOff ? 'Tersedia utk Sewa Harian' : (st.bookingType === 'inplace' ? formatRp(u.rate) + '/jam' : 'Lihat paket →')}</div>
    </div>
  `;
  }).join('');
  renderUnitGames();
}

function renderUnitGames() {
  const titleEl = document.getElementById('unitGamesTitle');
  const listEl = document.getElementById('unitGamesList');
  if (!listEl) return;
  if (titleEl) titleEl.textContent = st.consoleType;
  const map = (st.gamesByUnit && Array.isArray(st.gamesByUnit[st.consoleType])) ? st.gamesByUnit[st.consoleType] : (GAMES_BY_UNIT[st.consoleType] || []);
  const games = [...map].sort((a, b) => String(a).localeCompare(String(b), 'id', { sensitivity: 'base' }));
  if (games.length === 0) {
    listEl.innerHTML = '<div style="color:#64748b;">Daftar game belum tersedia.</div>';
    return;
  }
  listEl.innerHTML = games.map(g => `<div style="padding:2px 0;">• ${g}</div>`).join('');
}

function selectConsole(c) {
  st.consoleType  = c;
  st.packageIdx   = 0;
  st.selectedSlot = '';
  renderUnitGrid();
  renderPackages();
  updateNominalAuto();
  onDateOrPackageChange();
}

// ─── 3. Paket & Extend ───────────────────────────────
function getSelectedPkgInfo() {
  const pkg = PACKAGES[st.bookingType]?.[st.consoleType]?.[st.packageIdx];
  if (!pkg) return { baseLabel: '', label: '', hours: 0, price: 0, extendHours: 0, extendPrice: 0 };
  const extHours = st.bookingType === 'inplace' ? (st.extendHours || 0) : 0;
  const unitRate = UNITS.find(u => u.id === st.consoleType)?.rate || 0;
  const isPs5Ext = String(st.consoleType || '').toUpperCase().includes('PS5');
  const extPrice = extHours === 3
    ? (isPs5Ext ? 42000 : 27000)
    : (extHours === 4
      ? (isPs5Ext ? 42000 : 27000) + unitRate
      : (extHours === 5 ? (isPs5Ext ? 70000 : 45000) : (extHours * unitRate)));
  const totalHours = pkg.hours + extHours;
  const totalPrice = pkg.price + extPrice;
  const label = extHours > 0 ? `${pkg.label} + Extend ${extHours} Jam` : pkg.label;
  return {
    baseLabel: pkg.label,
    label,
    hours: totalHours,
    price: totalPrice,
    extendHours: extHours,
    extendPrice: extPrice
  };
}

function renderPackages() {
  const list = PACKAGES[st.bookingType][st.consoleType];
  const grid = document.getElementById('packageGrid');
  let html = list.map((p, i) => `
    <div class="bk-opt ${i === st.packageIdx ? 'active' : ''}" onclick="selectPackage(${i})">
      <div class="bk-opt-title">${p.label}</div>
      <div class="bk-opt-price">${formatRp(p.price)}</div>
    </div>
  `).join('');

  if (st.bookingType === 'inplace') {
    const unitRate = UNITS.find(u => u.id === st.consoleType)?.rate || 0;
    const extendOpts = [1, 2, 3, 4, 5];
    html += `
      <div style="grid-column:1/-1;margin-top:0.65rem;">
        <div style="font-size:0.78rem;color:#94a3b8;margin-bottom:0.4rem;">
          ⏱️ Tambah Extend (Opsional — ${formatRp(unitRate)}/jam, geser ke samping):
        </div>
        <div style="display:flex;gap:0.5rem;overflow-x:auto;padding-bottom:0.45rem;-webkit-overflow-scrolling:touch;">
          ${extendOpts.map(h => {
            const isAct = (st.extendHours || 0) === h;
            const isPs5Ext = String(st.consoleType || '').toUpperCase().includes('PS5');
            const hPrice = h === 3 ? (isPs5Ext ? 42000 : 27000) : (h === 4 ? (isPs5Ext ? 42000 : 27000) + unitRate : (h === 5 ? (isPs5Ext ? 70000 : 45000) : (h * unitRate)));
            return `
              <div class="bk-opt ${isAct ? 'active' : ''}" onclick="selectExtend(${h})" style="flex:0 0 auto;min-width:105px;padding:0.55rem 0.7rem;">
                <div class="bk-opt-title" style="font-size:0.82rem;">+${h} Jam</div>
                <div class="bk-opt-price" style="font-size:0.72rem;">+${formatRp(hPrice)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  grid.innerHTML = html;
}

function selectExtend(h) {
  st.extendHours = (st.extendHours === h) ? 0 : h;
  st.selectedSlot = '';
  renderPackages();
  updateNominalAuto();
  onDateOrPackageChange();
}

function selectPackage(i) {
  st.packageIdx   = i;
  st.selectedSlot = '';
  renderPackages();
  updateNominalAuto();
  onDateOrPackageChange();
}

// ─── 4. Slot loading & rendering ─────────────────────
async function onDateOrPackageChange() {
  const dateInput = document.getElementById('bkDate');
  let dateVal = dateInput ? dateInput.value : '';
  if (!dateVal) {
    dateVal = todayStr();
    if (dateInput) dateInput.value = dateVal;
  }
  const container = document.getElementById('slotContainer');
  const preview = document.getElementById('endTimePreview');

  st.selectedSlot = '';
  preview.style.display = 'none';
  updateSummary();

  if (!dateVal) {
    container.innerHTML = '<div class="avail-loading">⏳ Pilih tanggal untuk melihat slot tersedia…</div>';
    return;
  }

  container.innerHTML = '<div class="avail-loading">⏳ Memuat ketersediaan slot…</div>';

  // Fetch busy data dari Supabase
  try {
    await loadBusySlots(dateVal);
  } catch(e) {
    container.innerHTML = `<div class="avail-loading" style="color:#f87171;">❌ Gagal memuat jadwal: ${e.message}</div>`;
    return;
  }

  renderSlotGrid(dateVal);
}

async function loadBusySlots(dateStr) {
  if (typeof supabaseClient === 'undefined' || !supabaseClient) return;

  const now = Date.now();
  // Rentang tanggal yang dicek: 00:00 – 23:59 pada tanggal tersebut
  const dayStart = new Date(dateStr + 'T00:00:00').getTime();
  const dayEnd   = new Date(dateStr + 'T23:59:59').getTime();

  const [{ data: storeRow }, { data: onlineRows }] = await Promise.all([
    supabaseClient.from('app_store').select('data').eq('id', 'main').single(),
    supabaseClient.from('online_bookings').select('*')
      .in('status', ['Pending', 'Confirmed'])
      .lte('start_time', dayEnd)
      .gte('end_time', dayStart),
  ]);

  const appData = (storeRow && storeRow.data) ? storeRow.data : { stations: [], dailyRentals: [] };
  st.isBlackout = !!(appData.blackout && appData.blackout.active);
  st.tempClose = (appData.tempClose && appData.tempClose.active && appData.tempClose.untilMs > now) ? appData.tempClose : null;
  st.closedSchedules = (appData.closedSchedules || []).filter(s => s.endMs > now);
  st.disabledInplaceUnits = appData.disabledInplaceUnits || [];
  if (appData.gamesByUnit && typeof appData.gamesByUnit === 'object') {
    st.gamesByUnit = appData.gamesByUnit;
    renderUnitGames();
  }
  renderUnitGrid();
  const busy = [];
  const allInplaceBusy = [];
  const ps5DigitalTakehome = [];
  const ps5DiscTakehome = [];
  // Jeda berdasarkan sesi SEBELUMNYA: Main di Tempat = 10 menit, Sewa Bawa Pulang = 1 jam
  const GAP_INPLACE_MS  = 10 * 60 * 1000;
  const GAP_TAKEHOME_MS = 60 * 60 * 1000;

  // Walk-in aktif di station (termasuk jika lewat waktu tapi belum diselesaikan kasir)
  (appData.stations || []).forEach(s => {
    if (s.status === 'available') return;
    const sStart = s.startTime || now;
    const sEnd = s.mode === 'open' ? (now + 3 * 3600000) : Math.max(s.endTime || now, now);
    allInplaceBusy.push({ start: sStart, end: sEnd + GAP_INPLACE_MS });
    if (mapStationConsole(s) === st.consoleType) busy.push({ start: sStart, end: sEnd + GAP_INPLACE_MS, src: 'walkin' });
  });

  // Sewa harian aktif (mundur otomatis jika lewat jadwal tapi belum dikembalikan di kasir) -> jeda 1 jam
  (appData.dailyRentals || []).forEach(r => {
    if (r.status !== 'active') return;
    const mapped = mapDailyConsole(r);
    const rStart = new Date(r.startDate).getTime();
    const rEnd = Math.max(new Date(r.dueDate).getTime(), now);
    if (mapped === 'PS5 Slim Digital') ps5DigitalTakehome.push({ start: rStart, end: rEnd });
    if (mapped === 'PS5 Slim Disc') ps5DiscTakehome.push({ start: rStart, end: rEnd });
    if (mapped !== st.consoleType) return;
    busy.push({ start: rStart, end: rEnd + GAP_TAKEHOME_MS, src: 'daily' });
  });

  // Booking terjadwal/fix di kasir (appData.bookings)
  (appData.bookings || []).forEach(b => {
    if (b.status !== 'confirmed' && b.status !== 'checked_in') return;
    const mapped = mapBookingConsole(b);
    if (b.type === 'takehome') {
      if (mapped === 'PS5 Slim Digital') ps5DigitalTakehome.push({ start: Number(b.startTime), end: Number(b.endTime) });
      if (mapped === 'PS5 Slim Disc') ps5DiscTakehome.push({ start: Number(b.startTime), end: Number(b.endTime) });
    }
    if (mapped !== st.consoleType) return;
    const gap = b.type === 'takehome' ? GAP_TAKEHOME_MS : GAP_INPLACE_MS;
    busy.push({ start: Number(b.startTime), end: Number(b.endTime) + gap, src: 'kasir_booking' });
  });

  // Booking online (Pending aktif / Confirmed)
  (onlineRows || []).forEach(b => {
    if (b.status === 'Pending' && new Date(b.expires_at).getTime() < now) return;
    if (b.booking_type === 'takehome') {
      if (b.console_type === 'PS5 Slim Digital') ps5DigitalTakehome.push({ start: b.start_time, end: b.end_time });
      if (b.console_type === 'PS5 Slim Disc') ps5DiscTakehome.push({ start: b.start_time, end: b.end_time });
    }
    if (b.console_type !== st.consoleType) return;
    const gap = b.booking_type === 'takehome' ? GAP_TAKEHOME_MS : GAP_INPLACE_MS;
    busy.push({ start: b.start_time, end: b.end_time + gap, src: 'online' });
  });

  st.busySlots = busy;
  st.allInplaceBusy = allInplaceBusy;
  st.ps5DigitalTakehome = ps5DigitalTakehome;
  st.ps5DiscTakehome = ps5DiscTakehome;
}

function renderSlotGrid(dateStr) {
  const pkg       = getSelectedPkgInfo();
  const slots     = st.bookingType === 'inplace' ? INPLACE_SLOTS : TAKEHOME_SLOTS;
  const stock     = UNITS.find(u => u.id === st.consoleType)?.stock || 1;
  const now       = Date.now();
  const container = document.getElementById('slotContainer');

  const closingLimitMs = st.bookingType === 'inplace' ? (slotToMs(dateStr, '00:30') + 86400000) : Infinity;
  const blackoutLimitMs = (st.bookingType === 'inplace' && st.isBlackout) ? (now + 2 * 3600000) : 0;

  const optionsHtml = slots.map(timeStr => {
    const dispTime = timeStr === '24:00' ? '00:00' : timeStr;
    const slotStart = slotToMs(dateStr, timeStr);
    const slotEnd   = slotStart + pkg.hours * 3600000;
    const isPast    = slotStart < now;
    const isOverClosing = st.bookingType === 'inplace' && slotEnd > closingLimitMs;
    const isBlackoutBlocked = st.bookingType === 'inplace' && st.isBlackout && slotStart >= now && slotStart < blackoutLimitMs;

    let usedCount = 0;
    st.busySlots.forEach(b => {
      if (slotStart < b.end && slotEnd > b.start) usedCount++;
    });

    const isTaken  = usedCount >= stock;
    const sisa     = Math.max(0, stock - usedCount);
    const overlappingTvs = (st.allInplaceBusy || []).filter(b => slotStart < b.end && slotEnd > b.start);
    const tvUsedAtSlot = overlappingTvs.length;
    const isManualDisabledInplace = st.bookingType === 'inplace' && (st.disabledInplaceUnits || []).includes(st.consoleType);
    const isUnitDisabledInplace = st.bookingType === 'inplace' && tvUsedAtSlot >= MAX_TV_SLOTS;
    const earliestTvFreeMs = isUnitDisabledInplace ? Math.min(...overlappingTvs.map(b => b.end)) : 0;
    const earliestTvFreeStr = earliestTvFreeMs ? new Date(earliestTvFreeMs).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';
    const isTempClosed = st.bookingType === 'inplace' && st.tempClose && slotStart >= now && slotStart < st.tempClose.untilMs;
    const matchedClosedSched = (st.closedSchedules || []).find(s => slotStart < s.endMs && slotEnd > s.startMs);
    const isSchedClosed = !!matchedClosedSched;
    const disabled = (isManualDisabledInplace || isUnitDisabledInplace || isPast || isOverClosing || isBlackoutBlocked || isTempClosed || isSchedClosed || isTaken) ? 'disabled' : '';
    const selected = timeStr === st.selectedSlot ? 'selected' : '';
    const label    = isManualDisabledInplace
      ? `${dispTime} — 🚫 Nonaktif (Rolling TV)`
      : isUnitDisabledInplace
      ? `${dispTime} — 📺 TV Penuh (Tersedia lagi jam ${earliestTvFreeStr})`
      : isPast
      ? `${dispTime} — (Sudah lewat)`
      : isSchedClosed
        ? `${dispTime} — 🚪 Tutup Terjadwal${matchedClosedSched.note ? ` (${matchedClosedSched.note})` : ''}`
      : isTempClosed
        ? `${dispTime} — 🚪 Tutup Sementara (Buka ${st.tempClose.untilLabel})`
      : isBlackoutBlocked
        ? `${dispTime} — ⚡ Mati Lampu (Tutup Sementara)`
        : isOverClosing
          ? `${dispTime} — 🔒 Tutup (Lewat 00.30)`
          : isTaken
            ? `${dispTime} — ❌ Penuh`
            : `${dispTime} — ✅ Tersedia`;

    return `<option value="${timeStr}" ${disabled} ${selected}>${label}</option>`;
  }).join('');

  container.innerHTML = `
    <select id="bkTimeSelect" class="bk-input" onchange="onTimeSelectChange('${dateStr}')">
      <option value="">-- Pilih Jam Mulai (11:00 - 23:00) --</option>
      ${optionsHtml}
    </select>`;
}

function onTimeSelectChange(dateStr) {
  const sel = document.getElementById('bkTimeSelect');
  const timeStr = sel ? sel.value : '';
  if (!timeStr) {
    st.selectedSlot = '';
    st.isAvailable = false;
    document.getElementById('endTimePreview').style.display = 'none';
    updateSummary();
    return;
  }
  selectSlot(timeStr, dateStr);
}

function selectSlot(timeStr, dateStr) {
  st.selectedSlot = timeStr;
  renderUnitGrid();
  st.isAvailable  = true;

  const pkg      = getSelectedPkgInfo();
  const slotStart = slotToMs(dateStr, timeStr);
  const slotEnd   = slotStart + pkg.hours * 3600000;

  document.getElementById('endTimeText').textContent = msToDisplayTime(slotEnd);
  document.getElementById('endTimePreview').style.display = 'block';

  updateSummary();
}

// ─── 5. Jaminan ──────────────────────────────────────
function selectJaminan(j) {
  st.jaminan2 = j;
  ['SIM','STNK','BPKB'].forEach(x => {
    document.getElementById('jp' + x).classList.toggle('active', x === j);
  });
}

function selectPickupMethod(val) {
  st.pickupMethod = val;
  document.getElementById('pkAmbil')?.classList.toggle('active', val === 'Ambil Sendiri');
  document.getElementById('pkDiantar')?.classList.toggle('active', val === 'Diantar');
  renderSummary();
}

function selectReturnMethod(val) {
  st.returnMethod = val;
  document.getElementById('rtKembali')?.classList.toggle('active', val === 'Kembalikan Sendiri');
  document.getElementById('rtDijemput')?.classList.toggle('active', val === 'Dijemput');
  renderSummary();
}

// ─── 6. Metode & Status Bayar ────────────────────────
function selectMetode(m) {
  st.metode = m;
  document.getElementById('pillCash').classList.toggle('active', m === 'CASH');
  document.getElementById('pillTransfer').classList.toggle('active', m === 'TRANSFER');
}
function updateNominalAuto() {
  const nomInput = document.getElementById('bkNominal');
  if (!nomInput) return;
  const pkg = getSelectedPkgInfo();
  if (!pkg) return;

  nomInput.readOnly = true;
  if (st.bookingType === 'inplace') {
    nomInput.value = pkg.price;
    return;
  }

  if (st.statusBayar === 'DP') {
    const dpTarget = st.consoleType.includes('PS4') ? 50000 : 100000;
    nomInput.value = Math.min(dpTarget, pkg.price);
  } else if (st.statusBayar === 'LUNAS') {
    nomInput.value = pkg.price;
  } else {
    nomInput.value = 0;
  }
}

function selectStatus(s) {
  st.statusBayar = s;
  document.getElementById('pillBelum')?.classList.toggle('active', s === 'BELUM BAYAR');
  document.getElementById('pillDP').classList.toggle('active', s === 'DP');
  document.getElementById('pillLunas').classList.toggle('active', s === 'LUNAS');
  const nomGroup = document.getElementById('nominalGroup');
  if (nomGroup) nomGroup.style.display = s === 'BELUM BAYAR' ? 'none' : 'block';
  updateNominalAuto();
  updateSummary();
}

// ─── Summary ─────────────────────────────────────────
function updateSummary() {
  const box = document.getElementById('bkSummaryBox');
  if (!box) return;

  const pkg  = getSelectedPkgInfo();
  const dateVal = document.getElementById('bkDate')?.value || '';
  const name = document.getElementById('bkName')?.value?.trim() || '';

  if (!st.selectedSlot || !dateVal) {
    box.innerHTML = '<div style="color:#64748b;font-size:0.82rem;">Pilih tanggal dan waktu untuk melihat ringkasan…</div>';
    document.getElementById('btnSubmitBooking').disabled = true;
    return;
  }

  const slotStart = slotToMs(dateVal, st.selectedSlot);
  const slotEnd   = slotStart + pkg.hours * 3600000;
  const tipeLabel = st.bookingType === 'inplace' ? 'Main di Tempat' : 'Sewa Bawa Pulang';

  const rows = [
    ['Pemesan',      name || '<span style="color:#f87171">Belum diisi</span>'],
    ['Tipe Sewa',    tipeLabel],
    ['Unit',         st.consoleType],
    ['Paket',        pkg.label],
    ['Mulai',        msToDisplayTime(slotStart)],
    ['Selesai',      msToDisplayTime(slotEnd)],
    ['Metode',       st.metode],
    ['Status Bayar', st.statusBayar],
  ];

  if (st.bookingType === 'takehome') {
    rows.push(['Jaminan', `KTP + ${st.jaminan2}`]);
  }

  box.innerHTML = rows.map(([lbl, val]) =>
    `<div class="bk-summary-row"><span class="lbl">${lbl}</span><span class="val">${val}</span></div>`
  ).join('') +
  `<div class="bk-summary-row" style="margin-top:0.5rem;padding-top:0.5rem;border-top:1px solid #334155;">
    <span class="lbl">Total Tagihan</span>
    <span class="val bk-summary-total">${formatRp(pkg.price)}</span>
  </div>`;

  document.getElementById('btnSubmitBooking').disabled = false;
}

// ─── Submit ──────────────────────────────────────────
async function submitOnlineBooking() {
  const name    = document.getElementById('bkName').value.trim();
  const phone   = (document.getElementById('bkPhone')?.value || '').trim();
  const address = (document.getElementById('bkAddress')?.value || '').trim();
  const dateVal = document.getElementById('bkDate').value;
  const nominal = document.getElementById('bkNominal').value.trim();
  const note    = document.getElementById('bkNote').value.trim();

  if (!name) { bkToast('⚠️ Mohon isi Nama terlebih dahulu.'); return; }
  if (!phone) { bkToast('⚠️ Mohon isi Nomor WhatsApp terlebih dahulu.'); return; }
  if (st.bookingType === 'takehome' && !address) { bkToast('⚠️ Mohon isi Alamat Lengkap untuk Sewa Bawa Pulang.'); return; }
  if (!dateVal || !st.selectedSlot) { bkToast('⚠️ Pilih tanggal dan slot waktu terlebih dahulu.'); return; }
  if (st.statusBayar !== 'BELUM BAYAR' && !nominal) { bkToast('⚠️ Mohon isi nominal pembayaran.'); return; }
  if (!st.isAvailable) { bkToast('⚠️ Slot tidak tersedia, silakan pilih ulang.'); return; }

  const pkg       = getSelectedPkgInfo();
  const slotStart = slotToMs(dateVal, st.selectedSlot);
  const slotEnd   = slotStart + pkg.hours * 3600000;
  const now       = Date.now();
  const bookCode  = 'BK-' + now.toString(36).toUpperCase();

  const btn = document.getElementById('btnSubmitBooking');
  btn.disabled = true; btn.textContent = '⏳ Menyimpan pesanan…';

  // Payload Supabase
  const nowDate = new Date(now);
  let expiresAt = now + 15 * 60 * 1000;
  if (nowDate.getHours() < 7) {
    const pagi07 = new Date(now);
    pagi07.setHours(7, 0, 0, 0);
    expiresAt = pagi07.getTime();
  }

  const payload = {
    id              : bookCode,
    booking_code    : bookCode,
    customer_name   : name,
    customer_phone  : phone,
    customer_address: st.bookingType === 'takehome' ? address : '',
    booking_type    : st.bookingType,
    service_type    : st.bookingType === 'inplace' ? 'Main di Tempat' : 'Sewa Bawa Pulang',
    console_type    : st.consoleType,
    duration_hours  : pkg.hours,
    duration_label  : pkg.label,
    start_time      : slotStart,
    end_time        : slotEnd,
    total_price     : pkg.price,
    payment_method  : st.metode,
    payment_status  : st.statusBayar,
    payment_nominal : Number(nominal) || 0,
    guarantee_1     : st.bookingType === 'takehome' ? 'KTP' : '',
    guarantee_2     : st.bookingType === 'takehome' ? st.jaminan2 : '',
    pickup_option   : st.bookingType === 'takehome' ? `Ambil: ${st.pickupMethod || 'Ambil Sendiri'} | Kembali: ${st.returnMethod || 'Kembalikan Sendiri'}` : '',
    notes           : note,
    status          : 'Pending',
    expires_at      : expiresAt,
  };

  if (typeof supabaseClient !== 'undefined' && supabaseClient) {
    const { error } = await supabaseClient.from('online_bookings').insert([payload]);
    if (error) {
      bkToast('❌ Gagal menyimpan: ' + error.message, 5000);
      btn.disabled = false; btn.innerHTML = '💬 Pesan &amp; Lanjut ke WhatsApp (Tahan Slot 15 Menit)';
      return;
    }
  }

  // Format pesan WA
  const tgl = new Date(slotStart).toLocaleDateString('id-ID', { day:'2-digit', month:'long', year:'numeric' });
  const jam = new Date(slotStart).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit', hour12:false });
  const totalRp = Number(pkg.price).toLocaleString('id-ID');
  const nominalRp = Number(nominal).toLocaleString('id-ID');

  let msg = '';
  if (st.bookingType === 'takehome') {
    msg =
      `*RENTAL PS PLAYHOUSESTATION*\n` +
      `Kode Booking : *${bookCode}*\n\n` +
      `*FORMAT ORDER (SEWA BAWA PULANG)*\n\n` +
      `• Nama : ${name}\n` +
      `• No. WA : ${phone}\n` +
      `• Alamat : ${address}\n` +
      `• Unit : ${st.consoleType}\n` +
      `• Paket : ${pkg.label}\n` +
      `• Mulai : ${tgl}, jam ${jam}\n` +
      `• Jaminan : KTP + ${st.jaminan2}\n` +
      `• Pengambilan : ${st.pickupMethod || 'Ambil Sendiri'}\n` +
      `• Pengembalian : ${st.returnMethod || 'Kembalikan Sendiri'}\n` +
      `• Pembayaran : ${st.metode} (${st.statusBayar})\n` +
      `• Nominal : Rp ${nominalRp}\n` +
      `• Total Tagihan : *Rp ${totalRp}*\n` +
      (note ? `• Catatan : ${note}\n` : '') +
      `\nMohon konfirmasinya Min! (Slot ditahan 15 menit)`;
  } else {
    msg =
      `*RENTAL PS PLAYHOUSESTATION*\n` +
      `Kode Booking : *${bookCode}*\n\n` +
      `*FORMAT ORDER (MAIN DI TEMPAT)*\n\n` +
      `• Nama : ${name}\n` +
      `• No. WA : ${phone}\n` +
      (address ? `• Alamat : ${address}\n` : '') +
      `• Unit : ${st.consoleType}\n` +
      `• Paket : ${pkg.label}\n` +
      `• Mulai : ${tgl}, jam ${jam}\n` +
      `• Pembayaran : ${st.metode} (${st.statusBayar})\n` +
      `• Nominal : Rp ${nominalRp}\n` +
      `• Total Tagihan : *Rp ${totalRp}*\n` +
      (note ? `• Catatan : ${note}\n` : '') +
      `\nMohon konfirmasinya Min! (Slot ditahan 15 menit)`;
  }

  window.location.href = `https://wa.me/${WA_ADMIN_NUMBER}?text=${encodeURIComponent(msg)}`;
}

// ─── Papan Jadwal Terbooking Live ────────────────────
let _bookedScheduleCache = [];
let _bookedScheduleUnitFilter = 'ALL';

function _normalizeUnitName(raw) {
  const s = String(raw || '').toLowerCase();
  if (s.includes('disc') || s.includes('2118')) return 'PS5 Slim Disc';
  if (s.includes('digital') || s.includes('2018') || s.includes('ps5')) return 'PS5 Slim Digital';
  if (s.includes('ps4')) return String(raw).trim() || 'PS4 Pro';
  if (s.includes('pro')) return 'PS4 ' + String(raw).trim();
  return raw || 'Unit PS';
}

function _toMs(val) {
  if (typeof val === 'number' && !isNaN(val)) return val;
  if (!val) return NaN;
  const n = Number(val);
  if (!isNaN(n)) return n;
  const p = Date.parse(val);
  return isNaN(p) ? NaN : p;
}

function _fmtSchTime(ms) {
  const t = _toMs(ms);
  if (isNaN(t)) return '-';
  const d = new Date(t);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const tom = new Date(now.getTime() + 86400000);
  const isTom = d.toDateString() === tom.toDateString();
  const jam = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  if (isToday) return `Hari ini ${jam}`;
  if (isTom) return `Besok ${jam}`;
  const tgl = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
  return `${tgl} ${jam}`;
}

function filterBookedSchedule(unit, btnEl) {
  _bookedScheduleUnitFilter = unit;
  document.querySelectorAll('#bkScheduleFilter .bk-sch-tab').forEach(b => {
    b.style.background = 'rgba(15,23,42,0.6)';
    b.style.color = '#94a3b8';
    b.style.borderColor = '#334155';
  });
  if (btnEl) {
    btnEl.style.background = 'rgba(56,189,248,0.2)';
    btnEl.style.color = '#38bdf8';
    btnEl.style.borderColor = 'rgba(56,189,248,0.4)';
  }
  renderBookedScheduleList();
}

function renderBookedScheduleList() {
  const wrap = document.getElementById('bkScheduleList');
  if (!wrap) return;

  setTimeout(renderUnitGrid, 800);
  const filtered = _bookedScheduleCache.filter(item => {
    if (_bookedScheduleUnitFilter === 'ALL') return true;
    if (_bookedScheduleUnitFilter === 'PS4') return item.unit.includes('PS4');
    if (_bookedScheduleUnitFilter === 'PS5') return item.unit.includes('PS5');
    return true;
  });

  const blackoutBanner = st.isBlackout
    ? `<div style="background:rgba(239,68,68,0.16); border:1px solid rgba(239,68,68,0.45); color:#fca5a5; border-radius:8px; padding:0.55rem 0.75rem; font-size:0.78rem; font-weight:600; margin-bottom:0.35rem;">⚡ <strong>SEDANG MATI LAMPU PLN:</strong> Booking Main di Tempat untuk 2 jam ke depan ditutup sementara.</div>`
    : '';
  const tempCloseBanner = st.tempClose
    ? `<div style="background:rgba(249,115,22,0.16); border:1px solid rgba(249,115,22,0.45); color:#fdba74; border-radius:8px; padding:0.55rem 0.75rem; font-size:0.78rem; font-weight:600; margin-bottom:0.35rem;">🚪 <strong>RENTAL TUTUP SEMENTARA:</strong> Main di Tempat buka kembali pukul <strong>${st.tempClose.untilLabel}</strong>.</div>`
    : '';
  const schedCloseBanners = (st.closedSchedules || []).map(s => {
    const tgl = new Date(s.date + 'T00:00:00').toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    return `<div style="background:rgba(249,115,22,0.12); border:1px solid rgba(249,115,22,0.35); color:#fed7aa; border-radius:8px; padding:0.5rem 0.75rem; font-size:0.76rem; font-weight:600; margin-bottom:0.35rem;">📅 <strong>JADWAL TUTUP:</strong> ${tgl} (${s.startTime} – ${s.endTime})${s.note ? ` • ${s.note}` : ''}</div>`;
  }).join('');
  const topBanners = blackoutBanner + tempCloseBanner + schedCloseBanners;

  if (filtered.length === 0) {
    wrap.innerHTML = topBanners + `<div style="color:#4ade80; font-size:0.8rem; text-align:center; padding:0.75rem; background:rgba(34,197,94,0.08); border:1px dashed rgba(34,197,94,0.3); border-radius:8px;">✅ Semua jadwal untuk filter ini masih kosong / tersedia!</div>`;
    return;
  }

  wrap.innerHTML = topBanners + filtered.map(it => {
    const unitColor = it.unit.includes('PS4') ? '#38bdf8' : (it.unit.includes('Disc') ? '#c084fc' : '#60a5fa');
    const statusBadge = it.isActual || it.status === 'Sedang Main' || it.status === 'Sedang Disewa'
      ? `<span style="background:rgba(239,68,68,0.18);color:#f87171;padding:2px 7px;border-radius:999px;font-size:0.68rem;font-weight:700;">🔴 ${it.status}</span>`
      : (it.status === 'Menunggu Konfirmasi'
        ? `<span style="background:rgba(251,191,36,0.18);color:#fbbf24;padding:2px 7px;border-radius:999px;font-size:0.68rem;font-weight:700;">⏳ Hold</span>`
        : `<span style="background:rgba(56,189,248,0.18);color:#38bdf8;padding:2px 7px;border-radius:999px;font-size:0.68rem;font-weight:700;">📅 Terbooking</span>`);

    return `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem; background:rgba(15,23,42,0.65); border:1px solid #1e293b; border-radius:8px; padding:0.55rem 0.75rem; font-size:0.78rem;">
      <div>
        <div style="font-weight:700; color:${unitColor};">${it.unit} <span style="color:#94a3b8; font-weight:500;">• ${it.service}</span></div>
        <div style="color:#cbd5e1; font-size:0.74rem; margin-top:2px;">🕒 ${_fmtSchTime(it.startTime)} → ${_fmtSchTime(it.endTime)}</div>
      </div>
      <div>${statusBadge}</div>
    </div>`;
  }).join('');
}

async function loadBookedScheduleBoard() {
  const wrap = document.getElementById('bkScheduleList');
  if (!wrap || typeof supabaseClient === 'undefined' || !supabaseClient) return;
  const now = Date.now();

  try {
    const [{ data: storeRow }, { data: onlineRows }] = await Promise.all([
      supabaseClient.from('app_store').select('data').eq('id', 'main').single(),
      supabaseClient.from('online_bookings').select('id, console_type, booking_type, service_type, duration_label, start_time, end_time, status, expires_at')
        .in('status', ['Pending', 'Confirmed', 'CheckedIn'])
        .gte('end_time', now)
    ]);

    const items = [];
    const seenKeys = new Set();

    const appData = (storeRow && storeRow.data) ? storeRow.data : {};
    st.isBlackout = !!(appData.blackout && appData.blackout.active);
    st.tempClose = (appData.tempClose && appData.tempClose.active && appData.tempClose.untilMs > now) ? appData.tempClose : null;
    st.closedSchedules = (appData.closedSchedules || []).filter(s => s.endMs > now);
    const activeStations = (appData.stations || []).filter(s => s.status === 'active');
    const activeDaily = (appData.dailyRentals || []).filter(r => r.status === 'active');
    const localBookings = appData.bookings || [];

    // 1. Dari meja aktif (stations) -> PRIORITAS UTAMA (waktu aktual check-in, tambah/kurang waktu)
    activeStations.forEach(s => {
      if (!s.startTime) return;
      const stT = _toMs(s.startTime);
      const enT = _toMs(s.endTime) || (stT + (s.durationMinutes || 60) * 60000);
      if (isNaN(stT) || isNaN(enT)) return;
      const unit = _normalizeUnitName(s.name || s.console);
      const totalHrs = s.durationMinutes ? Math.round(Number(s.durationMinutes) / 60) : Math.round((enT - stT) / 3600000);
      const bonusHrs = Math.round(Number(s.loyaltyBonusMinutes || 0) / 60);
      const paidHrs = Math.max(0, totalHrs - bonusHrs);
      let pkgLabel = s.packageName || '';
      if (s.mode === 'package' && totalHrs >= 1) {
        if (paidHrs > 5) pkgLabel = `5 Jam + Extend ${paidHrs - 5} Jam`;
        else if (paidHrs === 5) pkgLabel = 'Paket 5 Jam';
        else if (paidHrs === 4) pkgLabel = '3 Jam + Extend 1 Jam';
        else if (paidHrs === 3) pkgLabel = 'Paket 3 Jam';
        else if (paidHrs > 0) pkgLabel = `${paidHrs} Jam`;
        else pkgLabel = 'Klaim Loyalty';
        if (bonusHrs > 0) pkgLabel += ` + ${bonusHrs} Jam Loyalty`;
        pkgLabel += ` (${totalHrs} Jam)`;
      }
      items.push({
        unit,
        service: 'Main di Tempat' + (pkgLabel ? ` (${pkgLabel})` : ''),
        startTime: stT,
        endTime: enT,
        status: enT < now ? 'Lewat Waktu (Belum Selesai)' : 'Sedang Main',
        isActual: true
      });
    });

    // 2. Dari sewa harian aktif (dailyRentals) -> PRIORITAS UTAMA (waktu aktual)
    activeDaily.forEach(r => {
      if (!r.dueDate) return;
      const enT = _toMs(r.dueDate);
      if (isNaN(enT)) return;
      const stT = _toMs(r.startDate) || (enT - (r.durationDays || 1) * 86400000);
      const unit = _normalizeUnitName(r.unitName || r.console);
      const hrs = Math.round((enT - stT) / 3600000);
      const is12h = r.durationHours === 12 || (hrs > 0 && hrs < 24);
      items.push({
        unit,
        service: is12h ? 'Sewa Bawa Pulang' : `Sewa Bawa Pulang (${r.durationDays || 1} Hari)`,
        startTime: stT,
        endTime: enT,
        status: enT < now ? 'Telat / Belum Kembali' : 'Sedang Disewa',
        isActual: true
      });
    });

    // 3. Dari bookings lokal (kasir - tab Booking & Jadwal, bisa diedit kasir sewaktu-waktu)
    const handledOnlineIds = new Set();
    localBookings.forEach(b => {
      if (b.onlineId) handledOnlineIds.add(b.onlineId);
      if (b.onlineBookingId) handledOnlineIds.add(b.onlineBookingId);
      if (String(b.id || '').startsWith('ONL-')) handledOnlineIds.add(String(b.id).replace(/^ONL-/, ''));

      if (b.status !== 'confirmed' && b.status !== 'checked_in') return;
      const stT = _toMs(b.startTime);
      const enT = _toMs(b.endTime);
      if (isNaN(stT) || isNaN(enT) || enT < now) return;
      const unit = _normalizeUnitName(b.stationName || b.console);
      if (b.status === 'checked_in' && items.some(it => it.isActual && it.unit === unit)) return;
      items.push({
        unit,
        service: b.type === 'takehome' ? 'Sewa Bawa Pulang' : 'Main di Tempat',
        startTime: stT,
        endTime: enT,
        status: b.status === 'checked_in' ? 'Sedang Main' : 'Terbooking'
      });
    });

    // 4. Dari online_bookings (hanya untuk yang belum ada di bookings kasir)
    (onlineRows || []).forEach(b => {
      if (handledOnlineIds.has(b.id)) return;
      const expT = _toMs(b.expires_at);
      const stT = _toMs(b.start_time);
      const enT = _toMs(b.end_time);
      if (b.status === 'Pending' && ((!isNaN(expT) && expT < now) || (!isNaN(stT) && stT < now - 3600000))) return;
      if (isNaN(stT) || isNaN(enT) || enT < now) return;

      const unit = _normalizeUnitName(b.console_type);
      if (b.status === 'CheckedIn') {
        if (items.some(it => it.isActual && it.unit === unit)) return;
        if (stT < now) return;
      }

      const svc = (b.booking_type === 'takehome' ? 'Sewa Bawa Pulang' : 'Main di Tempat') + (b.duration_label ? ` (${b.duration_label})` : '');
      items.push({
        unit,
        service: svc,
        startTime: stT,
        endTime: enT,
        status: b.status === 'Pending' ? 'Menunggu Konfirmasi' : (b.status === 'CheckedIn' ? 'Sedang Main' : 'Terbooking')
      });
    });

    // Deduplikasi item yang unit sama & waktunya overlap
    const deduped = [];
    items.sort((a, b) => a.startTime - b.startTime);
    items.forEach(it => {
      const dup = deduped.find(d => {
        if (d.unit !== it.unit) return false;
        const overlapMs = Math.min(d.endTime, it.endTime) - Math.max(d.startTime, it.startTime);
        return overlapMs > 15 * 60000;
      });
      if (!dup) {
        deduped.push(it);
      } else if (it.isActual && !dup.isActual) {
        dup.startTime = it.startTime;
        dup.endTime = it.endTime;
        dup.status = it.status;
        dup.service = it.service;
        dup.isActual = true;
      } else if ((it.status === 'Sedang Main' || it.status === 'Sedang Disewa') && dup.status === 'Terbooking') {
        dup.status = it.status;
      }
    });

    _bookedScheduleCache = deduped;
    renderBookedScheduleList();
  } catch (err) {
    console.error('loadBookedScheduleBoard error:', err);
    wrap.innerHTML = `<div style="color:#94a3b8; font-size:0.78rem; text-align:center; padding:0.5rem;">Gagal memuat jadwal. Klik Refresh untuk coba lagi.</div>`;
  }
}

async function cekMemberStamp() {
  const qEl = document.getElementById('bkStampQuery');
  const resEl = document.getElementById('bkStampResult');
  if (!qEl || !resEl) return;
  const raw = (qEl.value || '').trim();
  if (!raw) {
    resEl.style.display = 'block';
    resEl.innerHTML = '<div style="color:#f87171; font-size:0.8rem;">Masukkan No. WA atau Nama Lengkap Anda.</div>';
    return;
  }
  if (typeof supabaseClient === 'undefined' || !supabaseClient) {
    resEl.style.display = 'block';
    resEl.innerHTML = '<div style="color:#94a3b8; font-size:0.8rem;">Fitur cek stamp hanya tersedia saat online.</div>';
    return;
  }
  resEl.style.display = 'block';
  resEl.innerHTML = '<div style="color:#94a3b8; font-size:0.8rem;">⏳ Mencari data member...</div>';

  try {
    const { data: storeRow } = await supabaseClient.from('app_store').select('data').eq('id', 'main').single();
    const loyalty = (storeRow && storeRow.data && storeRow.data.loyalty) ? storeRow.data.loyalty : [];
    const qLow = raw.toLowerCase();
    let qPhone = raw.replace(/\D/g, '');
    if (qPhone.startsWith('0')) qPhone = '62' + qPhone.slice(1);

    const found = loyalty.find(c => {
      let cp = String(c.phone || '').replace(/\D/g, '');
      if (cp.startsWith('0')) cp = '62' + cp.slice(1);
      if (qPhone.length >= 8 && cp === qPhone) return true;
      const cNameLow = String(c.name || '').trim().toLowerCase();
      if (cNameLow === qLow) return true;
      if (qLow.length >= 4 && cNameLow.includes(qLow)) return true;
      if ((c.memberId || '').toLowerCase() === qLow) return true;
      return false;
    });

    if (!found) {
      resEl.innerHTML = '<div style="background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.3); border-radius:8px; padding:0.65rem 0.85rem; font-size:0.8rem; color:#fca5a5;">❌ Data member tidak ditemukan. Pastikan No. WA atau Nama Lengkap sudah benar, atau hubungi admin jika belum terdaftar.</div>';
      return;
    }

    const p4 = Number(found.stampsPs4 || 0);
    const p5 = Number(found.stampsPs5 || 0);
    const readyPs4 = (p4 >= 10 || p5 >= 10);
    const readyPs5 = (p5 >= 10 || p4 >= 15);
    resEl.innerHTML = `
      <div style="background:rgba(15,23,42,0.75); border:1px solid rgba(251,191,36,0.35); border-radius:10px; padding:0.75rem 0.9rem; font-size:0.82rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.45rem;">
          <div><strong style="color:#f8fafc; font-size:0.9rem;">${found.name}</strong> <span style="color:#38bdf8; font-size:0.78rem; font-weight:700;">(${String(found.memberId || 'Member').replace(/^MBR-/i, 'PHS-')})</span>${found.phone ? ` <span style="color:#cbd5e1; font-size:0.8rem; font-weight:600;">${found.phone}</span>` : ''}</div>
          <div style="display:flex; gap:4px; flex-wrap:wrap;">
            ${readyPs4 ? '<span style="background:rgba(56,189,248,0.18);color:#38bdf8;padding:2px 8px;border-radius:999px;font-size:0.7rem;font-weight:700;">✅ Siap Klaim PS4</span>' : ''}
            ${readyPs5 ? '<span style="background:rgba(168,85,247,0.18);color:#c084fc;padding:2px 8px;border-radius:999px;font-size:0.7rem;font-weight:700;">✅ Siap Klaim PS5</span>' : ''}
          </div>
        </div>
        <div style="display:flex; gap:0.65rem; flex-wrap:wrap;">
          <div style="background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.3); border-radius:8px; padding:0.4rem 0.75rem; color:#38bdf8; font-weight:800;">🎮 Stamp PS4: ${p4}</div>
          <div style="background:rgba(168,85,247,0.14); border:1px solid rgba(168,85,247,0.32); border-radius:8px; padding:0.4rem 0.75rem; color:#c084fc; font-weight:800;">🎮 Stamp PS5: ${p5}</div>
        </div>
      </div>`;
  } catch (err) {
    resEl.innerHTML = '<div style="color:#f87171; font-size:0.8rem;">Gagal memuat data. Coba lagi.</div>';
  }
}

// ─── Init ────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  // Set tanggal default = hari ini
  document.getElementById('bkDate').value = todayStr();
  renderUnitGrid();
  renderPackages();
  reNumberSteps();
  selectBookingType(st.bookingType);
  updateNominalAuto();
  onDateOrPackageChange();
  loadBookedScheduleBoard();
});
