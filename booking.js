// Halaman Booking Online Pelanggan - PlayHouseStation
const WA_ADMIN_NUMBER = '6282156405960';
const MAX_TV_SLOTS = 4;
const STOCK_MAP = {
  'PS4 Pro': 4,
  'PS5 Slim Digital': 1,
  'PS5 Slim Disc': 1
};

const PACKAGES = {
  inplace: {
    'PS4 Pro': [
      { label: '1 Jam', hours: 1, price: 9000 },
      { label: '3 Jam (Paket Hemat)', hours: 3, price: 25000 },
      { label: '5 Jam (Paket Hemat)', hours: 5, price: 40000 }
    ],
    'PS5 Slim Digital': [
      { label: '1 Jam', hours: 1, price: 13000 },
      { label: '3 Jam (Paket Hemat)', hours: 3, price: 37000 },
      { label: '5 Jam (Paket Hemat)', hours: 5, price: 60000 }
    ],
    'PS5 Slim Disc': [
      { label: '1 Jam', hours: 1, price: 13000 },
      { label: '3 Jam (Paket Hemat)', hours: 3, price: 37000 },
      { label: '5 Jam (Paket Hemat)', hours: 5, price: 60000 }
    ]
  },
  takehome: {
    'PS4 Pro': [
      { label: '1 Hari (24 Jam)', hours: 24, price: 100000 },
      { label: '3 Hari', hours: 72, price: 270000 },
      { label: '7 Hari (1 Minggu)', hours: 168, price: 600000 }
    ],
    'PS5 Slim Digital': [
      { label: '1 Hari (24 Jam)', hours: 24, price: 200000 },
      { label: '3 Hari', hours: 72, price: 550000 },
      { label: '7 Hari (1 Minggu)', hours: 168, price: 1000000 }
    ],
    'PS5 Slim Disc': [
      { label: '1 Hari (24 Jam)', hours: 24, price: 200000 },
      { label: '3 Hari', hours: 72, price: 550000 },
      { label: '7 Hari (1 Minggu)', hours: 168, price: 1000000 }
    ]
  }
};

let state = {
  bookingType: 'inplace',
  consoleType: 'PS4 Pro',
  packageIdx: 0,
  isAvailable: false
};

function formatRp(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

function toDatetimeLocal(ms) {
  const d = new Date(ms);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function selectBookingType(type) {
  state.bookingType = type;
  state.packageIdx = 0;
  document.getElementById('optTypeInplace').classList.toggle('active', type === 'inplace');
  document.getElementById('optTypeTakehome').classList.toggle('active', type === 'takehome');
  document.getElementById('takehomeFields').style.display = type === 'takehome' ? 'block' : 'none';
  renderPackages();
  checkAvailability();
}

function selectConsole(consoleType) {
  state.consoleType = consoleType;
  state.packageIdx = 0;
  document.getElementById('optConsolePS4').classList.toggle('active', consoleType === 'PS4 Pro');
  document.getElementById('optConsolePS5Dig').classList.toggle('active', consoleType === 'PS5 Slim Digital');
  document.getElementById('optConsolePS5Disc').classList.toggle('active', consoleType === 'PS5 Slim Disc');
  renderPackages();
  checkAvailability();
}

function selectPackage(idx) {
  state.packageIdx = idx;
  renderPackages();
  checkAvailability();
}

function renderPackages() {
  const list = PACKAGES[state.bookingType][state.consoleType];
  const grid = document.getElementById('packageGrid');
  grid.innerHTML = list.map((p, i) => `
    <div class="bk-opt ${i === state.packageIdx ? 'active' : ''}" onclick="selectPackage(${i})">
      <div class="bk-opt-title">${p.label}</div>
      <div class="bk-opt-sub" style="color:#4ade80; font-weight:700;">${formatRp(p.price)}</div>
    </div>
  `).join('');
  updateSummary();
}

function updateSummary() {
  const pkg = PACKAGES[state.bookingType][state.consoleType][state.packageIdx];
  const startVal = document.getElementById('bkStartTime').value;
  const startMs = startVal ? new Date(startVal).getTime() : Date.now();
  const endMs = startMs + pkg.hours * 3600000;
  const fmt = ms => new Date(ms).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

  document.getElementById('bkSummaryBox').innerHTML = `
    <strong>Ringkasan Pesanan:</strong><br>
    • Tipe: <b>${state.bookingType === 'inplace' ? 'Main di Tempat' : 'Sewa Bawa Pulang'}</b><br>
    • Konsol: <b>${state.consoleType}</b> (${pkg.label})<br>
    • Jadwal: ${fmt(startMs)} s/d ${fmt(endMs)}<br>
    • Total Biaya: <b style="color:#4ade80;">${formatRp(pkg.price)}</b>
  `;
}

function mapStationConsole(st) {
  const name = (st.name || '').toLowerCase();
  if (st.id === 'st-1' || (st.console === 'PS5' && name.includes('digital'))) return 'PS5 Slim Digital';
  if (st.id === 'st-ps5-disc' || (st.console === 'PS5' && name.includes('disc'))) return 'PS5 Slim Disc';
  return 'PS4 Pro';
}

function mapDailyConsole(r) {
  const unit = (r.unitName || '').toLowerCase();
  if (r.console === 'PS5' && unit.includes('digital')) return 'PS5 Slim Digital';
  if (r.console === 'PS5' && unit.includes('disc')) return 'PS5 Slim Disc';
  if (r.console === 'PS5') return 'PS5 Slim Digital';
  return 'PS4 Pro';
}

async function checkAvailability() {
  updateSummary();
  const box = document.getElementById('availStatusBox');
  const btn = document.getElementById('btnSubmitBooking');
  const startVal = document.getElementById('bkStartTime').value;
  if (!startVal) return;

  const pkg = PACKAGES[state.bookingType][state.consoleType][state.packageIdx];
  const startMs = new Date(startVal).getTime();
  const endMs = startMs + pkg.hours * 3600000;
  const now = Date.now();

  if (!supabaseClient) {
    box.className = 'bk-avail-box bk-avail-err';
    box.textContent = '❌ Koneksi Supabase belum siap.';
    btn.disabled = true;
    return;
  }

  try {
    const [{ data: storeRow }, { data: onlineRows }] = await Promise.all([
      supabaseClient.from('app_store').select('data').eq('id', 'main').single(),
      supabaseClient.from('online_bookings').select('*').in('status', ['Pending', 'Confirmed'])
    ]);

    const appData = (storeRow && storeRow.data) ? storeRow.data : { stations: [], dailyRentals: [] };
    const activeOnline = (onlineRows || []).filter(b => b.status === 'Confirmed' || (b.status === 'Pending' && b.expires_at > now));

    let usedConsoleCount = 0;
    let usedTvCount = 0;

    // 1. Cek walk-in aktif di admin (termasuk Open Billing blok 3 jam bergulir)
    (appData.stations || []).forEach(st => {
      if (st.status === 'available') return;
      const stStart = st.startTime || now;
      const stEnd = st.mode === 'open' ? (now + 3 * 3600000) : (st.endTime || (now + 3600000));
      if (startMs < stEnd && endMs > stStart) {
        usedTvCount++;
        if (mapStationConsole(st) === state.consoleType) usedConsoleCount++;
      }
    });

    // 2. Cek sewa bawa pulang aktif di admin
    (appData.dailyRentals || []).forEach(r => {
      if (r.status !== 'active') return;
      const rStart = new Date(r.startDate).getTime();
      const rEnd = new Date(r.dueDate).getTime();
      if (startMs < rEnd && endMs > rStart) {
        if (mapDailyConsole(r) === state.consoleType) usedConsoleCount++;
      }
    });

    // 3. Cek booking online (Pending < 30 menit & Confirmed)
    activeOnline.forEach(b => {
      if (startMs < b.end_time && endMs > b.start_time) {
        if (b.booking_type === 'inplace') usedTvCount++;
        if (b.console_type === state.consoleType) usedConsoleCount++;
      }
    });

    const maxStock = STOCK_MAP[state.consoleType] || 1;
    const stockLeft = maxStock - usedConsoleCount;

    if (stockLeft <= 0) {
      state.isAvailable = false;
      box.className = 'bk-avail-box bk-avail-err';
      box.textContent = `❌ Maaf, stok ${state.consoleType} penuh pada jam tersebut. Silakan pilih jam lain atau konsol lain.`;
      btn.disabled = true;
    } else if (state.bookingType === 'inplace' && usedTvCount >= MAX_TV_SLOTS) {
      state.isAvailable = false;
      box.className = 'bk-avail-box bk-avail-err';
      box.textContent = `❌ Maaf, seluruh 4 TV untuk Main di Tempat sudah penuh pada jam tersebut.`;
      btn.disabled = true;
    } else {
      state.isAvailable = true;
      box.className = 'bk-avail-box bk-avail-ok';
      box.textContent = `✅ Tersedia! Sisa stok ${state.consoleType}: ${stockLeft} unit` +
        (state.bookingType === 'inplace' ? ` (Slot TV tersedia: ${MAX_TV_SLOTS - usedTvCount} dari 4)` : '');
      btn.disabled = false;
    }
  } catch (err) {
    box.className = 'bk-avail-box bk-avail-err';
    box.textContent = '❌ Gagal mengecek jadwal: ' + err.message;
    btn.disabled = true;
  }
}

async function submitOnlineBooking() {
  if (!state.isAvailable) return;
  const name = document.getElementById('bkName').value.trim();
  const phone = document.getElementById('bkPhone').value.trim();
  const address = document.getElementById('bkAddress').value.trim();
  const g1 = document.getElementById('bkGuarantee1').value.trim();
  const g2Type = document.getElementById('bkGuarantee2Type').value;
  const g2Num = document.getElementById('bkGuarantee2Num').value.trim();

  if (!name || !phone) {
    alert('Mohon isi Nama Lengkap dan Nomor WhatsApp.');
    return;
  }
  if (state.bookingType === 'takehome' && (!address || !g1 || !g2Num)) {
    alert('Untuk Sewa Bawa Pulang, wajib mengisi Alamat Lengkap, Nomor KTP, dan Jaminan Tambahan (SIM/STNK/BPKB).');
    return;
  }

  const pkg = PACKAGES[state.bookingType][state.consoleType][state.packageIdx];
  const startMs = new Date(document.getElementById('bkStartTime').value).getTime();
  const endMs = startMs + pkg.hours * 3600000;
  const now = Date.now();
  const id = 'ONL-' + now.toString(36).toUpperCase();

  const btn = document.getElementById('btnSubmitBooking');
  btn.disabled = true;
  btn.textContent = '⏳ Menyimpan pesanan...';

  const payload = {
    id,
    customer_name: name,
    customer_phone: phone,
    customer_address: state.bookingType === 'takehome' ? address : '',
    booking_type: state.bookingType,
    console_type: state.consoleType,
    start_time: startMs,
    end_time: endMs,
    duration_label: pkg.label,
    total_price: pkg.price,
    guarantee_1: state.bookingType === 'takehome' ? `KTP: ${g1}` : '',
    guarantee_2: state.bookingType === 'takehome' ? `${g2Type}: ${g2Num}` : '',
    status: 'Pending',
    expires_at: now + 30 * 60 * 1000
  };

  const { error } = await supabaseClient.from('online_bookings').insert([payload]);
  if (error) {
    alert('Gagal menyimpan pesanan: ' + error.message);
    btn.disabled = false;
    btn.textContent = '💬 Pesan & Lanjut ke WhatsApp (Tahan Slot 30 Menit)';
    return;
  }

  const fmt = ms => new Date(ms).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  let msg = `Halo Admin *PlayHouseStation*, saya mau konfirmasi Booking Online:\n` +
    `• Kode: *${id}*\n` +
    `• Nama: *${name}*\n` +
    `• No WA: ${phone}\n` +
    `• Tipe: *${state.bookingType === 'inplace' ? 'Main di Tempat' : 'Sewa Bawa Pulang'}*\n` +
    `• Konsol: *${state.consoleType}*\n` +
    `• Paket: ${pkg.label} (${formatRp(pkg.price)})\n` +
    `• Jadwal: ${fmt(startMs)} s/d ${fmt(endMs)}\n`;

  if (state.bookingType === 'takehome') {
    msg += `• Alamat: ${address}\n` +
      `• Jaminan 1 (Wajib): KTP (${g1})\n` +
      `• Jaminan 2: ${g2Type} (${g2Num})\n`;
  }
  msg += `\n_(Slot ditahan 30 menit — status Pending)_`;

  window.location.href = `https://wa.me/${WA_ADMIN_NUMBER}?text=${encodeURIComponent(msg)}`;
}

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('bkStartTime').value = toDatetimeLocal(Date.now() + 3600000);
  renderPackages();
  checkAvailability();
});
