/**
 * PlayHouseStation Billing & Timer System
 * Modern PlayStation Rental Management with Audio Alarm Engine & Multi-Device Sync
 */

// ==========================================
// 1. DATA STATE & STORAGE
// ==========================================
const STORAGE_KEYS = {
  STATIONS: 'ps_billing_stations',
  FNB: 'ps_billing_fnb',
  HISTORY: 'ps_billing_history',
  SETTINGS: 'ps_billing_settings',
  DAILY_RENTALS: 'ps_billing_daily_rentals',
  DAILY_RENTAL_HISTORY: 'ps_billing_daily_history',
  BOOKINGS: 'ps_billing_bookings'
};

// ==========================================
// KONFIGURASI PAKET BILLING & HARIAN
// ==========================================
// Paket Billing Khusus (Main di Tempat)
const SPECIAL_PACKAGES = {
  PS4: [
    { name: 'Paket 3 Jam PS4', hours: 3, minutes: 180, price: 27000, badge: '🌟 Hemat 3 Jam', saving: 'Rp 27.000 (Hemat)' },
    { name: 'Paket 5 Jam PS4', hours: 5, minutes: 300, price: 45000, badge: '🔥 Hemat 5 Jam', saving: 'Rp 45.000 (Hemat)' },
    { name: 'Main Kenyang PS4 Pro 2 Jam', hours: 2, minutes: 120, price: 20000, fnbBundling: 8000, totalBundle: 28000, badge: '🍜 Main Kenyang 2 Jam', saving: 'Rp 28.000 (Hemat Rp 3.000)' },
    { name: 'Happy Hour PS4 Pro (11:00–15:00 WITA)', hours: 4, minutes: 240, price: 30000, isHappyHour: true, badge: '☀️ Happy Hour', saving: 'Rp 30.000 (s/d 15:00 WITA)' }
  ],
  PS5: [
    { name: 'Paket 3 Jam PS5', hours: 3, minutes: 180, price: 42000, badge: '🌟 Hemat 3 Jam', saving: 'Rp 42.000 (Hemat)' },
    { name: 'Paket 5 Jam PS5', hours: 5, minutes: 300, price: 70000, badge: '🔥 Hemat 5 Jam', saving: 'Rp 70.000 (Hemat)' },
    { name: 'Main Kenyang PS5 Slim 2 Jam', hours: 2, minutes: 120, price: 30000, fnbBundling: 8000, totalBundle: 38000, badge: '🍜 Main Kenyang 2 Jam', saving: 'Rp 38.000 (Hemat Rp 3.000)' },
    { name: 'Happy Hour PS5 Slim (11:00–15:00 WITA)', hours: 4, minutes: 240, price: 45000, isHappyHour: true, badge: '☀️ Happy Hour', saving: 'Rp 45.000 (s/d 15:00 WITA)' }
  ]
};

// Tarif Sewa PS Harian (Bawa Pulang / Rental Luar)
const DAILY_TARIFFS = {
  PS4: {
    name: 'PlayStation 4',
    dailyRate: 100000,
    packages: [
      { days: 0.5, price: 140000, title: '12 Jam', saving: 'Rp 140.000 (Langganan)' },
      { days: 1, price: 100000, title: '1 Hari (24 Jam)', saving: 'Rp 100.000' },
      { days: 2, price: 195000, title: '2 Hari', saving: 'Rp 195.000' },
      { days: 3, price: 270000, title: '3 Hari', saving: 'Rp 270.000' },
      { days: 4, price: 360000, title: '4 Hari', saving: 'Rp 360.000' },
      { days: 5, price: 450000, title: '5 Hari', saving: 'Rp 450.000' },
      { days: 7, price: 600000, title: '6 Hari + Bonus 1 Hari (7 Hari)', saving: 'Rp 600.000' }
    ]
  },
  PS5: {
    name: 'PlayStation 5',
    dailyRate: 200000,
    packages: [
      { days: 0.5, price: 140000, title: '12 Jam', saving: 'Rp 140.000 (Langganan)' },
      { days: 1, price: 200000, title: '1 Hari (24 Jam)', saving: 'Rp 200.000' },
      { days: 2, price: 390000, title: '2 Hari', saving: 'Rp 390.000' },
      { days: 3, price: 550000, title: '3 Hari', saving: 'Rp 550.000' },
      { days: 4, price: 730000, title: '4 Hari', saving: 'Rp 730.000' },
      { days: 5, price: 900000, title: '5 Hari', saving: 'Rp 900.000' },
      { days: 7, price: 1100000, title: '6 Hari + Bonus 1 Hari (7 Hari)', saving: 'Rp 1.100.000' }
    ]
  }
};

const DEFAULT_SETTINGS = {
  shopName: 'PlayHouseStation Billing',
  shopAddress: 'Jl. Pemuda No. 45 (Dekat Kampus)',
  shopPhone: '0812-3456-7890',
  receiptFooter: 'Terima kasih atas kunjungannya! Main lagi ya!',
  alarmTone: 'siren', // 'siren', 'cyber_pulse', 'ps_trophy', 'game_over', 'klaxon_hazard', 'racing_alert', 'tekken_ko', 'digital', 'arcade', 'chime'
  alarmVolume: 0.85,
  alarmDurationSeconds: 30, // Durasi alarm bunyi terus selama 30 detik
  speechAlert: true,
  warning5Min: true,
  ownerWhatsApp: '6282156405960'
};

const DEFAULT_FNB = [
  { id: 'fnb-1', name: 'Indomie Goreng + Telur', price: 12000, category: 'Makanan', icon: '🍜' },
  { id: 'fnb-2', name: 'Indomie Kuah Kari Ayam', price: 10000, category: 'Makanan', icon: '🍲' },
  { id: 'fnb-3', name: 'Es Teh Manis Jumbo', price: 5000, category: 'Minuman', icon: '🥤' },
  { id: 'fnb-4', name: 'Kopi Hitam / Kopi Susu', price: 6000, category: 'Minuman', icon: '☕' },
  { id: 'fnb-5', name: 'Air Mineral Dingin 600ml', price: 4000, category: 'Minuman', icon: '🧊' },
  { id: 'fnb-6', name: 'Kripik / Snack Chiki', price: 4000, category: 'Snack', icon: '🍿' },
  { id: 'fnb-7', name: 'Extra Stik PS (Single)', price: 3000, category: 'Aksesoris', icon: '🎮' }
];

const DEFAULT_STATIONS = [
  { id: 'st-1', name: 'Meja 01 - PS3 Regular', console: 'PS3', hourlyRate: 5000, status: 'available' },
  { id: 'st-2', name: 'Meja 02 - PS3 Regular', console: 'PS3', hourlyRate: 5000, status: 'available' },
  { id: 'st-3', name: 'Meja 03 - PS4 Slim', console: 'PS4', hourlyRate: 8000, status: 'available' },
  { id: 'st-4', name: 'Meja 04 - PS4 Pro', console: 'PS4', hourlyRate: 10000, status: 'available' },
  { id: 'st-5', name: 'Meja 05 - PS5 Digital', console: 'PS5', hourlyRate: 15000, status: 'available' },
  { id: 'st-6', name: 'Meja 06 - PS5 Disc VIP', console: 'VIP', hourlyRate: 15000, status: 'available' }
];

let appState = {
  stations: [],
  fnb: [],
  history: [],
  settings: {},
  dailyRentals: [],
  dailyRentalHistory: [],
  bookings: [],
  expenses: [],
  loyalty: [],
  bookingFilter: 'all',
  activeFilter: 'all',
  searchQuery: '',
  ringingStations: new Set(),
  serverConnected: false,
  lastSyncTimestamp: 0
};

// ==========================================
// UTILITY FUNCTIONS
// ==========================================
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ==========================================
// SMART TV AUTO-OFF & REMOTE CONTROLLER
// ==========================================
async function sendTvCommandDirect(ip, tvType = 'auto', action = 'off', title = null, message = null) {
  if (!ip) return { status: 'error', error: 'IP TV belum diisi' };
  try {
    const payload = { ip, type: tvType, action };
    if (title) payload.title = title;
    if (message) payload.message = message;
    const res = await fetch('/api/tv/control', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      return await res.json();
    } else {
      const err = await res.json();
      return { status: 'error', error: err.error || 'Server error' };
    }
  } catch (e) {
    return { status: 'error', error: 'Gagal terhubung ke server lokal: ' + e.message };
  }
}

async function triggerTvNotification5Min(station) {
  if (!station || !station.tvIp) return;
  const ip = station.tvIp;
  const tvType = station.tvType || 'auto';
  const title = "SISA WAKTU: 5 MENIT LAGI";
  const message = "Segera Save Game / Tambah Billing";

  console.log(`[Smart TV] Mengirim notifikasi 5 menit ke ${station.name} (${ip})...`);
  try {
    const res = await sendTvCommandDirect(ip, tvType, 'notify', title, message);
    if (res && res.status === 'ok') {
      console.log(`[Smart TV] Notifikasi 5 menit terkirim ke ${station.name}:`, res);
    }
  } catch (err) {
    console.error(`[Smart TV] Error kirim notifikasi:`, err);
  }
}

async function triggerTvPowerOff(station) {
  if (!station || !station.tvIp || station.tvAutoOff === false) return;
  if (station.tvTurnedOff) return; // Cegah pemanggilan berulang kali

  station.tvTurnedOff = true;
  saveStations();

  const ip = station.tvIp;
  const tvType = station.tvType || 'auto';
  console.log(`[Smart TV] Mengirim perintah matikan ke ${station.name} (${ip}, ${tvType})...`);
  showToast(`📺 Mengirim sinyal matikan ke TV ${station.name} (${ip})...`, 'info');

  try {
    const res = await sendTvCommandDirect(ip, tvType, 'off');
    if (res && res.status === 'ok') {
      console.log(`[Smart TV] Berhasil matikan TV ${station.name}:`, res);
      showToast(`✅ TV ${station.name} (${ip}) berhasil dimatikan otomatis!`, 'success');
    } else {
      console.warn(`[Smart TV] Respon matikan TV ${station.name}:`, res);
      showToast(`⚠️ TV ${station.name} (${ip}): ${res.error || 'Tidak merespons'}`, 'warning');
    }
  } catch (err) {
    console.error(`[Smart TV] Error matikan TV:`, err);
  }
}

async function triggerTvPowerOffDirect(stationId) {
  const station = appState.stations.find(s => s.id === stationId);
  if (!station) return;
  if (!station.tvIp) {
    alert(`Meja ${station.name} belum memiliki IP Smart TV. Silakan klik tombol Edit untuk memasukkan IP TV.`);
    return;
  }

  showToast(`📺 Mengirim sinyal matikan ke TV ${station.name} (${station.tvIp})...`, 'info');
  const res = await sendTvCommandDirect(station.tvIp, station.tvType || 'auto', 'off');
  if (res && res.status === 'ok') {
    showToast(`✅ TV ${station.name} berhasil dimatikan!`, 'success');
  } else {
    alert(`Gagal mematikan TV ${station.name} (${station.tvIp}):\n${res.error || 'TV tidak merespons'}`);
  }
}

function openTvGuideModal() {
  openModal('modalTvGuide');
}

async function testModalTvConnection() {
  const ipInput = document.getElementById('editStationTvIp');
  const typeSelect = document.getElementById('editStationTvType');
  const statusEl = document.getElementById('modalTvTestStatus');
  if (!ipInput || !statusEl) return;

  const ip = ipInput.value.trim();
  const tvType = typeSelect ? typeSelect.value : 'auto';

  if (!ip) {
    statusEl.style.display = 'block';
    statusEl.style.color = '#ef4444';
    statusEl.innerHTML = '❌ Masukkan IP Address TV terlebih dahulu (misal: <code>192.168.1.50</code>).';
    return;
  }

  statusEl.style.display = 'block';
  statusEl.style.color = '#38bdf8';
  statusEl.innerHTML = `⏳ Sedang menguji koneksi & mengirim sinyal matikan ke TV (${escapeHtml(ip)})...`;

  const res = await sendTvCommandDirect(ip, tvType, 'off');
  if (res && res.status === 'ok') {
    statusEl.style.color = '#22c55e';
    statusEl.innerHTML = `✅ <b>Berhasil!</b> ${escapeHtml(res.message || 'Sinyal matikan TV berhasil terkirim.')}`;
  } else {
    statusEl.style.color = '#ef4444';
    statusEl.innerHTML = `❌ <b>Gagal:</b> ${escapeHtml(res.error || 'TV tidak merespons.')} <br><small style="color:var(--text-muted);">Pastikan TV menyala, terhubung ke Wi-Fi yang sama, dan opsi remote aktif.</small>`;
  }
}

async function testModalTvNotification() {
  const ipInput = document.getElementById('editStationTvIp');
  const typeSelect = document.getElementById('editStationTvType');
  const statusEl = document.getElementById('modalTvTestStatus');
  if (!ipInput || !statusEl) return;

  const ip = ipInput.value.trim();
  const tvType = typeSelect ? typeSelect.value : 'auto';

  if (!ip) {
    statusEl.style.display = 'block';
    statusEl.style.color = '#ef4444';
    statusEl.innerHTML = '❌ Masukkan IP Address TV terlebih dahulu.';
    return;
  }

  statusEl.style.display = 'block';
  statusEl.style.color = '#38bdf8';
  statusEl.innerHTML = `⏳ Mengirim tes notifikasi 5 menit ke layar TV (${escapeHtml(ip)})...`;

  const res = await sendTvCommandDirect(ip, tvType, 'notify', 'SISA WAKTU: 5 MENIT LAGI', 'Segera Save Game / Tambah Billing');
  if (res && res.status === 'ok') {
    statusEl.style.color = '#22c55e';
    statusEl.innerHTML = `✅ <b>Berhasil!</b> Pesan pengingat 5 menit terkirim ke TV: <i>${escapeHtml(res.message)}</i>`;
  } else {
    statusEl.style.color = '#f59e0b';
    statusEl.innerHTML = `ℹ️ <b>Info Notifikasi:</b> ${escapeHtml(res.message || res.error || 'TV merespons.')} <br><small style="color:var(--text-muted);">Untuk Android TV, pasang app "Notifications for Android TV" di TV agar pesan bisa muncul overlay di atas game.</small>`;
  }
}

async function scanTvForModal() {
  const resultsEl = document.getElementById('modalTvScanResults');
  if (!resultsEl) return;

  resultsEl.style.display = 'block';
  resultsEl.innerHTML = '⏳ <i>Memindai jaringan Wi-Fi untuk mendeteksi Smart TV... (1-2 detik)</i>';

  try {
    const res = await fetch('/api/tv/scan');
    if (res.ok) {
      const data = await res.json();
      const devs = data.devices || [];
      if (devs.length === 0) {
        resultsEl.innerHTML = `
          <div style="color: #f59e0b;">
            ⚠️ Tidak ada Smart TV dengan port remote terbuka yang terdeteksi secara otomatis.<br>
            <span style="font-size:10px; color:var(--text-muted);">Tips: Pastikan TV menyala & opsi "Wake on LAN / TV On via Wi-Fi" (Toshiba) atau "USB/Network Debugging" (Xiaomi) sudah diaktifkan di TV. Anda juga bisa memasukkan IP secara manual.</span>
          </div>
        `;
      } else {
        let html = `<strong>🎉 Ditemukan ${devs.length} perangkat Smart TV:</strong><div style="margin-top:4px; display:flex; flex-direction:column; gap:4px;">`;
        devs.forEach(d => {
          html += `
            <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.05); padding:4px 8px; border-radius:4px;">
              <span>📺 <b>${escapeHtml(d.ip)}</b> - ${escapeHtml(d.label)}</span>
              <button type="button" class="btn btn-outline btn-sm" style="font-size:10px; padding:2px 6px;" onclick="selectScannedTv('${d.ip}', '${d.type}')">Pilih IP Ini</button>
            </div>
          `;
        });
        html += `</div>`;
        resultsEl.innerHTML = html;
      }
    } else {
      resultsEl.innerHTML = '<span style="color:#ef4444;">❌ Gagal menjalankan pemindaian jaringan.</span>';
    }
  } catch (e) {
    resultsEl.innerHTML = `<span style="color:#ef4444;">❌ Error pemindaian: ${escapeHtml(e.message)}</span>`;
  }
}

function selectScannedTv(ip, tvType) {
  const ipInput = document.getElementById('editStationTvIp');
  const typeSelect = document.getElementById('editStationTvType');
  if (ipInput) ipInput.value = ip;
  if (typeSelect && tvType) typeSelect.value = tvType;
  showToast(`IP TV ${ip} dipilih!`, 'info');
}

// ==========================================
// FITUR PAUSE & RESUME BILLING (MATI LISTRIK)
// ==========================================
function toggleStationPause(stationId) {
  const station = appState.stations.find(s => s.id === stationId);
  if (!station) return;
  if (station.status === 'available') {
    alert('Meja ini sedang kosong.');
    return;
  }

  const now = Date.now();

  if (station.isPaused) {
    // RESUME BILLING
    station.isPaused = false;
    station.pauseTime = null;

    if (station.mode === 'package') {
      const remainingMs = (station.pausedRemainingMs != null && station.pausedRemainingMs > 0)
        ? station.pausedRemainingMs
        : (station.endTime - now);
      station.endTime = now + Math.max(0, remainingMs);
      station.pausedRemainingMs = null;
    } else {
      // mode open
      const elapsedMs = (station.pausedElapsedMs != null && station.pausedElapsedMs >= 0)
        ? station.pausedElapsedMs
        : (now - station.startTime);
      station.startTime = now - elapsedMs;
      station.pausedElapsedMs = null;
    }

    saveStations();
    renderStations();
    evaluateStations();
    showToast(`▶️ Waktu billing ${station.name} DILANJUTKAN!`, 'success');
  } else {
    // PAUSE BILLING
    station.isPaused = true;
    station.pauseTime = now;

    if (station.mode === 'package') {
      station.pausedRemainingMs = Math.max(0, station.endTime - now);
    } else {
      station.pausedElapsedMs = Math.max(0, now - station.startTime);
    }

    // Jika sedang alarm, matikan bunyi alarm agar tidak bising saat mati lampu
    if (appState.ringingStations.has(station.id)) {
      dismissAlarm(station.id);
    }

    saveStations();
    renderStations();
    evaluateStations();
    showToast(`⏸️ Waktu billing ${station.name} DIJEDA (Pause)!`, 'warning');
  }

  updateToggleAllPauseButton();
}

function togglePauseAllActiveStations() {
  const activeStations = appState.stations.filter(s => s.status !== 'available');
  if (activeStations.length === 0) {
    showToast('Tidak ada meja yang sedang aktif saat ini.', 'info');
    return;
  }

  // Jika ada setidaknya 1 yang belum di-pause, maka aksinya PAUSE ALL
  const anyNotPaused = activeStations.some(s => !s.isPaused);
  const now = Date.now();

  if (anyNotPaused) {
    // PAUSE SEMUA MEJA AKTIF
    activeStations.forEach(station => {
      if (!station.isPaused) {
        station.isPaused = true;
        station.pauseTime = now;
        if (station.mode === 'package') {
          station.pausedRemainingMs = Math.max(0, station.endTime - now);
        } else {
          station.pausedElapsedMs = Math.max(0, now - station.startTime);
        }
        if (appState.ringingStations.has(station.id)) {
          dismissAlarm(station.id);
        }
      }
    });
    saveStations();
    renderStations();
    evaluateStations();
    showToast(`⏸️ Seluruh meja aktif (${activeStations.length} meja) berhasil DIJEDA (Mati Listrik)!`, 'warning');
  } else {
    // RESUME SEMUA MEJA
    activeStations.forEach(station => {
      if (station.isPaused) {
        station.isPaused = false;
        station.pauseTime = null;
        if (station.mode === 'package') {
          const remainingMs = (station.pausedRemainingMs != null && station.pausedRemainingMs > 0)
            ? station.pausedRemainingMs
            : (station.endTime - now);
          station.endTime = now + Math.max(0, remainingMs);
          station.pausedRemainingMs = null;
        } else {
          const elapsedMs = (station.pausedElapsedMs != null && station.pausedElapsedMs >= 0)
            ? station.pausedElapsedMs
            : (now - station.startTime);
          station.startTime = now - elapsedMs;
          station.pausedElapsedMs = null;
        }
      }
    });
    saveStations();
    renderStations();
    evaluateStations();
    showToast(`▶️ Seluruh meja aktif (${activeStations.length} meja) DILANJUTKAN kembali!`, 'success');
  }

  updateToggleAllPauseButton();
}

function updateToggleAllPauseButton() {
  const btn = document.getElementById('btnToggleAllPause');
  if (!btn) return;

  const activeStations = appState.stations.filter(s => s.status !== 'available');
  if (activeStations.length === 0) {
    btn.style.display = 'none';
    return;
  }
  btn.style.display = 'inline-flex';

  const anyNotPaused = activeStations.some(s => !s.isPaused);
  if (anyNotPaused) {
    btn.innerHTML = '⏸️ Jeda Semua (Mati Listrik)';
    btn.style.borderColor = '#f59e0b';
    btn.style.color = '#fbbf24';
  } else {
    btn.innerHTML = '▶️ Lanjutkan Semua (Listrik Nyala)';
    btn.style.borderColor = '#22c55e';
    btn.style.color = '#4ade80';
  }
}
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isUnlocked = false;
    this.alarmInterval = null;
    this.isAlarmPlaying = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.isUnlocked = true;
    const banner = document.getElementById('audioAlertBanner');
    if (banner) banner.classList.add('unlocked');
  }

  playTone(freq, type = 'sine', duration = 0.2, gain = 0.5) {
    if (!this.ctx) this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const vol = (appState.settings.alarmVolume || 0.8) * gain;
      gainNode.gain.setValueAtTime(vol, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio playback error', e);
    }
  }

  playChime() {
    const notes = [
      { f: 523.25, d: 0.6 }, // C5
      { f: 659.25, d: 0.6 }, // E5
      { f: 783.99, d: 0.7 }, // G5
      { f: 1046.50, d: 1.0 } // C6
    ];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        this.playTone(n.f, 'sine', n.d, 0.45);
        this.playTone(n.f * 2, 'triangle', n.d * 0.7, 0.2);
      }, idx * 160);
    });
  }

  playDigitalBeep() {
    const beeps = [0, 80, 240, 320];
    beeps.forEach(delay => {
      setTimeout(() => {
        this.playTone(2093, 'square', 0.05, 0.45);
      }, delay);
    });
  }

  playRetroArcade() {
    const freqs = [330, 392, 493, 587, 659, 783, 987, 1174];
    freqs.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'square', 0.07, 0.35);
      }, idx * 50);
    });
  }

  playSiren() {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const vol = (appState.settings.alarmVolume || 0.8) * 0.7;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';

      osc1.frequency.setValueAtTime(520, t);
      osc1.frequency.linearRampToValueAtTime(1020, t + 0.32);
      osc1.frequency.linearRampToValueAtTime(520, t + 0.65);

      osc2.frequency.setValueAtTime(526, t);
      osc2.frequency.linearRampToValueAtTime(1032, t + 0.32);
      osc2.frequency.linearRampToValueAtTime(526, t + 0.65);

      gainNode.gain.setValueAtTime(vol, t);
      gainNode.gain.setValueAtTime(vol, t + 0.6);
      gainNode.gain.exponentialRampToValueAtTime(0.001, t + 0.7);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + 0.7);
      osc2.stop(t + 0.7);
    } catch (e) {
      console.warn('Siren audio error', e);
    }
  }

  playCyberPulse() {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const vol = (appState.settings.alarmVolume || 0.8) * 0.75;

      // Sub Bass Thud
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(180, t);
      subOsc.frequency.exponentialRampToValueAtTime(45, t + 0.25);
      subGain.gain.setValueAtTime(vol * 0.9, t);
      subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      subOsc.connect(subGain);
      subGain.connect(this.ctx.destination);
      subOsc.start(t);
      subOsc.stop(t + 0.3);

      // Sci-Fi resonant sweeps
      const pulses = [0.08, 0.22, 0.36, 0.50];
      const freqs = [740, 880, 1175, 1480];
      pulses.forEach((offset, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freqs[idx], t + offset);
        osc.frequency.exponentialRampToValueAtTime(freqs[idx] * 1.5, t + offset + 0.1);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freqs[idx] * 2, t + offset);
        filter.Q.value = 4;

        gain.gain.setValueAtTime(vol * 0.6, t + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.12);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t + offset);
        osc.stop(t + offset + 0.13);
      });
    } catch (e) {
      console.warn('Cyber pulse error', e);
    }
  }

  playPSTrophy() {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const vol = (appState.settings.alarmVolume || 0.8) * 0.65;

      const notes = [587.33, 739.99, 880.00, 1174.66, 1479.98];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const oscHarmonic = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + i * 0.08);

        oscHarmonic.type = 'triangle';
        oscHarmonic.frequency.setValueAtTime(freq * 2, t + i * 0.08);

        const noteStart = t + i * 0.08;
        const dur = (i === notes.length - 1) ? 0.75 : 0.45;

        gain.gain.setValueAtTime(0, noteStart);
        gain.gain.linearRampToValueAtTime(vol * 0.5, noteStart + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, noteStart + dur);

        osc.connect(gain);
        oscHarmonic.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(noteStart);
        oscHarmonic.start(noteStart);
        osc.stop(noteStart + dur);
        oscHarmonic.stop(noteStart + dur);
      });
    } catch (e) {
      console.warn('PS Trophy audio error', e);
    }
  }

  playGameOver() {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const vol = (appState.settings.alarmVolume || 0.8) * 0.6;

      const seq = [
        { freq: 415.30, dur: 0.12, del: 0.00 },
        { freq: 392.00, dur: 0.12, del: 0.14 },
        { freq: 369.99, dur: 0.12, del: 0.28 },
        { freq: 329.63, dur: 0.40, del: 0.42 },
        { freq: 220.00, dur: 0.50, del: 0.70 }
      ];

      seq.forEach(step => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square';
        const startT = t + step.del;
        osc.frequency.setValueAtTime(step.freq, startT);
        osc.frequency.exponentialRampToValueAtTime(step.freq * 0.94, startT + step.dur);

        gain.gain.setValueAtTime(vol * 0.5, startT);
        gain.gain.exponentialRampToValueAtTime(0.001, startT + step.dur);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startT);
        osc.stop(startT + step.dur);
      });
    } catch (e) {
      console.warn('Game over audio error', e);
    }
  }

  playKlaxonHazard() {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const vol = (appState.settings.alarmVolume || 0.8) * 0.75;

      const bursts = [0.0, 0.22, 0.44];
      bursts.forEach(offset => {
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sawtooth';
        osc2.type = 'square';

        const startT = t + offset;
        osc1.frequency.setValueAtTime(440, startT);
        osc2.frequency.setValueAtTime(554, startT);

        gain.gain.setValueAtTime(vol * 0.6, startT);
        gain.gain.exponentialRampToValueAtTime(0.001, startT + 0.18);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(startT);
        osc2.start(startT);
        osc1.stop(startT + 0.18);
        osc2.stop(startT + 0.18);
      });
    } catch (e) {
      console.warn('Klaxon audio error', e);
    }
  }

  playRacingAlert() {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const vol = (appState.settings.alarmVolume || 0.8) * 0.7;

      [0.0, 0.18, 0.36].forEach(offset => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, t + offset);
        gain.gain.setValueAtTime(vol * 0.5, t + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.10);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + offset);
        osc.stop(t + offset + 0.10);
      });

      const greenStart = t + 0.54;
      const oscG1 = this.ctx.createOscillator();
      const oscG2 = this.ctx.createOscillator();
      const gainG = this.ctx.createGain();

      oscG1.type = 'sawtooth';
      oscG2.type = 'square';
      oscG1.frequency.setValueAtTime(1760, greenStart);
      oscG2.frequency.setValueAtTime(2200, greenStart);

      gainG.gain.setValueAtTime(vol * 0.7, greenStart);
      gainG.gain.exponentialRampToValueAtTime(0.001, greenStart + 0.45);

      oscG1.connect(gainG);
      oscG2.connect(gainG);
      gainG.connect(this.ctx.destination);

      oscG1.start(greenStart);
      oscG2.start(greenStart);
      oscG1.stop(greenStart + 0.45);
      oscG2.stop(greenStart + 0.45);
    } catch (e) {
      console.warn('Racing alert error', e);
    }
  }

  playTekkenKO() {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const vol = (appState.settings.alarmVolume || 0.8) * 0.8;

      const kickOsc = this.ctx.createOscillator();
      const kickGain = this.ctx.createGain();
      kickOsc.type = 'triangle';
      kickOsc.frequency.setValueAtTime(240, t);
      kickOsc.frequency.exponentialRampToValueAtTime(35, t + 0.22);
      kickGain.gain.setValueAtTime(vol, t);
      kickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      kickOsc.connect(kickGain);
      kickGain.connect(this.ctx.destination);
      kickOsc.start(t);
      kickOsc.stop(t + 0.25);

      const chordTimes = [0.12, 0.28];
      chordTimes.forEach((offset, idx) => {
        const chordT = t + offset;
        const dur = (idx === 1) ? 0.55 : 0.14;
        const freqs = (idx === 0) ? [370, 440] : [293.66, 440, 587.33];

        freqs.forEach(f => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, chordT);

          gain.gain.setValueAtTime(vol * 0.45, chordT);
          gain.gain.exponentialRampToValueAtTime(0.001, chordT + dur);

          osc.connect(gain);
          gain.connect(this.ctx.destination);

          osc.start(chordT);
          osc.stop(chordT + dur);
        });
      });
    } catch (e) {
      console.warn('Tekken KO audio error', e);
    }
  }

  triggerVibration() {
    if ('vibrate' in navigator) {
      try {
        navigator.vibrate([400, 200, 400, 200, 800]);
      } catch (e) {}
    }
  }

  playWarning5Min(stationName) {
    this.playTone(880, 'sine', 0.15, 0.5);
    setTimeout(() => this.playTone(1174, 'sine', 0.25, 0.5), 200);
    if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);

    if (appState.settings.speechAlert && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(`Perhatian, ${stationName} tersisa 5 menit.`);
      utterance.lang = 'id-ID';
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  }

  triggerAlarmSound() {
    const tone = appState.settings.alarmTone || 'siren';
    switch (tone) {
      case 'cyber_pulse':
        this.playCyberPulse();
        break;
      case 'ps_trophy':
        this.playPSTrophy();
        break;
      case 'game_over':
        this.playGameOver();
        break;
      case 'klaxon_hazard':
        this.playKlaxonHazard();
        break;
      case 'racing_alert':
        this.playRacingAlert();
        break;
      case 'tekken_ko':
        this.playTekkenKO();
        break;
      case 'digital':
        this.playDigitalBeep();
        break;
      case 'arcade':
        this.playRetroArcade();
        break;
      case 'chime':
        this.playChime();
        break;
      case 'siren':
      default:
        this.playSiren();
        break;
    }
    this.triggerVibration();
  }

  startAlarmLoop() {
    if (this.isAlarmPlaying) return;
    this.isAlarmPlaying = true;
    this.init();

    this.triggerAlarmSound();

    this.alarmInterval = setInterval(() => {
      if (appState.ringingStations.size > 0) {
        this.triggerAlarmSound();
      } else {
        this.stopAlarmLoop();
      }
    }, 1500);
  }

  stopAlarmLoop() {
    if (this.alarmInterval) {
      clearInterval(this.alarmInterval);
      this.alarmInterval = null;
    }
    this.isAlarmPlaying = false;
  }
}

const soundEngine = new SoundEngine();

// ==========================================
// 3. STORAGE & MULTI-DEVICE SERVER SYNC
// ==========================================
async function loadStorage() {
  // 1. Try local storage first for instant render
  try {
    const stations = localStorage.getItem(STORAGE_KEYS.STATIONS);
    appState.stations = stations ? JSON.parse(stations) : DEFAULT_STATIONS;

    const fnb = localStorage.getItem(STORAGE_KEYS.FNB);
    appState.fnb = fnb ? JSON.parse(fnb) : DEFAULT_FNB;

    const history = localStorage.getItem(STORAGE_KEYS.HISTORY);
    appState.history = history ? JSON.parse(history) : [];

    const settings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    appState.settings = settings ? { ...DEFAULT_SETTINGS, ...JSON.parse(settings) } : DEFAULT_SETTINGS;

    const dailyRentals = localStorage.getItem(STORAGE_KEYS.DAILY_RENTALS);
    appState.dailyRentals = dailyRentals ? JSON.parse(dailyRentals) : [];

    const dailyHistory = localStorage.getItem(STORAGE_KEYS.DAILY_RENTAL_HISTORY);
    appState.dailyRentalHistory = dailyHistory ? JSON.parse(dailyHistory) : [];
  } catch (e) {
    appState.stations = DEFAULT_STATIONS;
    appState.fnb = DEFAULT_FNB;
    appState.history = [];
    appState.settings = DEFAULT_SETTINGS;
    appState.dailyRentals = [];
    appState.dailyRentalHistory = [];
  }

  // 2. If running on HTTP server (Python), fetch server database
  if (window.location.protocol.startsWith('http')) {
    await fetchServerData();
  }
}

async function fetchServerData() {
  const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname) || window.location.hostname.startsWith('192.168.') || window.location.protocol === 'file:';
  if (!isLocal && typeof supabaseClient !== 'undefined' && supabaseClient) {
    try {
      const { data: row, error } = await supabaseClient.from('app_store').select('data').eq('id', 'main').single();
      if (!error && row && row.data && row.data.stations && row.data.stations.length > 0) {
        const data = row.data;
        appState.stations = data.stations;
        appState.fnb = data.fnb || appState.fnb;
        appState.history = data.history || appState.history;
        appState.settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
        appState.dailyRentals = data.dailyRentals || appState.dailyRentals || [];
        appState.dailyRentalHistory = data.dailyRentalHistory || appState.dailyRentalHistory || [];
        appState.bookings = data.bookings || appState.bookings || [];
        appState.expenses = data.expenses || appState.expenses || [];
        appState.loyalty = data.loyalty || appState.loyalty || [];
        appState.dailyLoyalty = data.dailyLoyalty || appState.dailyLoyalty || [];
        appState.blackout = data.blackout || null;
        appState.tempClose = data.tempClose || null;
        appState.closedSchedules = data.closedSchedules || [];
        appState.bankBalances = data.bankBalances || { BCA: 0, Mandiri: 0, BRI: 0 };
        appState.bankLogs = data.bankLogs || [];
        appState.disabledInplaceUnits = data.disabledInplaceUnits || [];
        if (data.gamesByUnit) appState.gamesByUnit = data.gamesByUnit;
        if (typeof migrateLoyaltyMembers === 'function') migrateLoyaltyMembers();
        if (typeof updateBlackoutButton === 'function') updateBlackoutButton();
        if (typeof updateTempCloseButton === 'function') updateTempCloseButton();
        if (typeof renderRollingTvButtons === 'function') renderRollingTvButtons();
        appState.serverConnected = true;
        updateConnectionBadge(true);
        saveLocalCopyOnly();
        renderStations();
        updateStatsHeader();
        return;
      }
    } catch (e) {}
  }
  try {
    const res = await fetch('/api/data', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && data.stations && data.stations.length > 0) {
        appState.stations = data.stations;
        appState.fnb = data.fnb || appState.fnb;
        appState.history = data.history || appState.history;
        appState.settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
        appState.dailyRentals = data.dailyRentals || appState.dailyRentals || [];
        appState.dailyRentalHistory = data.dailyRentalHistory || appState.dailyRentalHistory || [];
        appState.bookings = data.bookings || appState.bookings || [];
        appState.expenses = data.expenses || appState.expenses || [];
        appState.loyalty = data.loyalty || appState.loyalty || [];
        appState.dailyLoyalty = data.dailyLoyalty || appState.dailyLoyalty || [];
        appState.blackout = data.blackout || null;
        appState.tempClose = data.tempClose || null;
        appState.closedSchedules = data.closedSchedules || [];
        appState.bankBalances = data.bankBalances || { BCA: 0, Mandiri: 0, BRI: 0 };
        appState.bankLogs = data.bankLogs || [];
        appState.disabledInplaceUnits = data.disabledInplaceUnits || [];
        if (data.gamesByUnit) appState.gamesByUnit = data.gamesByUnit;
        if (typeof migrateLoyaltyMembers === 'function') migrateLoyaltyMembers();
        if (typeof updateBlackoutButton === 'function') updateBlackoutButton();
        if (typeof updateTempCloseButton === 'function') updateTempCloseButton();
        if (typeof renderRollingTvButtons === 'function') renderRollingTvButtons();
        appState.serverConnected = true;
        updateConnectionBadge(true);
        saveLocalCopyOnly();
        renderStations();
        updateStatsHeader();
      } else {
        // If server DB is empty, initialize server with current local data
        syncToServer();
      }
    }
  } catch (e) {
    appState.serverConnected = false;
    updateConnectionBadge(false);
  }
}

function updateConnectionBadge(isConnected) {
  const badge = document.getElementById('deviceSyncBadge');
  if (!badge) return;
  if (isConnected) {
    badge.innerHTML = '🟢 Terhubung ke Server (Sinkronisasi Multi-Device)';
    badge.style.display = 'inline-flex';
  } else {
    badge.style.display = 'none';
  }
}

function saveLocalCopyOnly() {
  try {
    localStorage.setItem(STORAGE_KEYS.STATIONS, JSON.stringify(appState.stations));
    localStorage.setItem(STORAGE_KEYS.FNB, JSON.stringify(appState.fnb));
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(appState.history));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(appState.settings));
    localStorage.setItem(STORAGE_KEYS.DAILY_RENTALS, JSON.stringify(appState.dailyRentals || []));
    localStorage.setItem(STORAGE_KEYS.DAILY_RENTAL_HISTORY, JSON.stringify(appState.dailyRentalHistory || []));
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(appState.bookings || []));
  } catch (e) {}
}

async function syncToServer() {
  saveLocalCopyOnly();
  const payload = {
    updatedAt: Date.now(),
    stations: appState.stations,
    fnb: appState.fnb,
    history: appState.history,
    settings: appState.settings,
    dailyRentals: appState.dailyRentals || [],
    dailyRentalHistory: appState.dailyRentalHistory || [],
    bookings: appState.bookings || [],
    expenses: appState.expenses || [],
    loyalty: appState.loyalty || [],
    dailyLoyalty: appState.dailyLoyalty || [],
    blackout: appState.blackout || null,
    tempClose: appState.tempClose || null,
    closedSchedules: appState.closedSchedules || [],
    bankBalances: appState.bankBalances || { BCA: 0, Mandiri: 0, BRI: 0 },
    bankLogs: appState.bankLogs || [],
    disabledInplaceUnits: appState.disabledInplaceUnits || [],
    gamesByUnit: appState.gamesByUnit || null
  };
  const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname) || window.location.hostname.startsWith('192.168.') || window.location.protocol === 'file:';
  if (!isLocal && typeof supabaseClient !== 'undefined' && supabaseClient) {
    try {
      const { error } = await supabaseClient.from('app_store').upsert({ id: 'main', data: payload, updated_at: new Date().toISOString() });
      if (!error) {
        appState.serverConnected = true;
        updateConnectionBadge(true);
        return;
      }
    } catch (e) {}
  }
  if (window.location.protocol.startsWith('http')) {
    try {
      await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      appState.serverConnected = true;
      updateConnectionBadge(true);
    } catch (e) {
      appState.serverConnected = false;
    }
  }
}

function saveStations() { syncToServer(); }
function saveFnb() { syncToServer(); }
function saveHistory() { syncToServer(); }
function saveSettings() { syncToServer(); }
function saveDailyRentals() { syncToServer(); }

// Periodically sync from server to catch updates made on other devices (e.g. Android phone or PC)
function startServerPolling() {
  if (!window.location.protocol.startsWith('http')) return;
  setInterval(async () => {
    try {
      const res = await fetch('/api/data', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.updatedAt && data.updatedAt > (appState.lastSyncTimestamp || 0)) {
          // If server has newer data, update stations
          appState.lastSyncTimestamp = data.updatedAt;
          appState.stations = data.stations || appState.stations;
          appState.fnb = data.fnb || appState.fnb;
          appState.history = data.history || appState.history;
          saveLocalCopyOnly();
          renderStations();
          updateStatsHeader();
        }
      }
    } catch (e) {}
  }, 2500);
}

// Format Currency Rupiah
function formatRp(num) {
  if (isNaN(num)) return 'Rp 0';
  return 'Rp ' + Math.round(num).toLocaleString('id-ID');
}

// Format Time HH:MM:SS
function formatDuration(ms) {
  if (ms <= 0) return '00:00:00';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatClock(date) {
  const d = new Date(date);
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(date) {
  const d = new Date(date);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ==========================================
// 4. TIMER & REALTIME ENGINE
// ==========================================
function startTimerLoop() {
  setInterval(() => {
    updateClock();
    evaluateStations();
  }, 1000);
}

function updateClock() {
  const clockEl = document.getElementById('liveClock');
  if (clockEl) {
    const now = new Date();
    clockEl.textContent = now.toLocaleDateString('id-ID', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }) + ' ' + now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
}

function evaluateStations() {
  const now = Date.now();
  let hasAlarmRinging = false;
  let stateModified = false;

  appState.stations.forEach(station => {
    // Jika meja sedang di-pause, lewati pemrosesan pengurangan waktu/alarm
    if (station.isPaused) {
      return;
    }

    if (station.status === 'active' || station.status === 'warning' || station.status === 'ended') {
      if (station.mode === 'package') {
        const remaining = station.endTime - now;

        if (remaining <= 0) {
          if (station.status !== 'ended') {
            station.status = 'ended';
            station.warned5Min = true;
            station.alarmStartTime = now; // Catat waktu awal mulai alarm berbunyi
            stateModified = true;

            // SMART TV AUTO-OFF: Matikan TV secara otomatis saat waktu habis
            triggerTvPowerOff(station);

            if (appState.settings.speechAlert && 'speechSynthesis' in window) {
              const utterance = new SpeechSynthesisUtterance(`Waktu ${station.name} telah habis!`);
              utterance.lang = 'id-ID';
              window.speechSynthesis.speak(utterance);
            }
          }

          if (!station.alarmStartTime) {
            station.alarmStartTime = now;
          }

          const alarmDurationMs = (appState.settings.alarmDurationSeconds || 30) * 1000;
          const elapsedAlarm = now - station.alarmStartTime;

          const tvSessionKey = `${station.id}_${station.endTime || 0}`;
          if (station.mode !== 'open' && typeof queuedTvOffSessions !== 'undefined' && !queuedTvOffSessions.has(tvSessionKey)) {
            queuedTvOffSessions.add(tvSessionKey);
            try { localStorage.setItem('phs_queued_tv_off_sessions', JSON.stringify(Array.from(queuedTvOffSessions).slice(-100))); } catch (e) {}
            const slotId = typeof getTvSlotIdForStation === 'function' ? getTvSlotIdForStation(station) : null;
            console.log('[TV-AUTO-OFF]', station.id, station.name, { slotId, remaining: 0, skippedReason: slotId ? null : 'no_slot_match' });
            if (slotId && typeof queueTvPowerOff === 'function') {
              queueTvPowerOff(slotId, station.id);
            }
          }

          if (!station.alarmDismissed) {
            if (elapsedAlarm < alarmDurationMs) {
              // Alarm berbunyi terus selama 30 detik
              appState.ringingStations.add(station.id);
              hasAlarmRinging = true;
              station.alarmRemainingSec = Math.ceil((alarmDurationMs - elapsedAlarm) / 1000);
            } else {
              // Lewat 30 detik: suara otomatis berhenti, status meja tetap ended/merah
              appState.ringingStations.delete(station.id);
              station.alarmRemainingSec = 0;
              station.alarmSoundTimeout = true;
            }
          }
        } else if (remaining <= 5 * 60 * 1000) {
          if (!station.warned5Min) {
            station.warned5Min = true;
            stateModified = true;
            // Kirim notifikasi pengingat ke layar Smart TV
            triggerTvNotification5Min(station);
            if (appState.settings.warning5Min) {
              soundEngine.playWarning5Min(station.name);
              showToast(`Peringatan: ${station.name} sisa waktu < 5 menit!`, 'warning');
            }
          }
          if (station.status !== 'warning') {
            station.status = 'warning';
            stateModified = true;
          }
        } else {
          if (station.status !== 'active') {
            station.status = 'active';
            stateModified = true;
          }
        }
      }
    }
  });

  if (hasAlarmRinging) {
    soundEngine.startAlarmLoop();
    updateMasterAlarmBanner();
  } else {
    soundEngine.stopAlarmLoop();
    updateMasterAlarmBanner();
  }

  if (stateModified) {
    saveStations();
  }

  renderActiveTimers();
  updateStatsHeader();
}

function updateMasterAlarmBanner() {
  const banner = document.getElementById('masterAlarmBanner');
  const countEl = document.getElementById('alarmCountText');
  if (!banner || !countEl) return;

  if (appState.ringingStations.size > 0) {
    banner.style.display = 'flex';
    const names = [];
    let maxSec = 30;
    appState.ringingStations.forEach(id => {
      const st = appState.stations.find(s => s.id === id);
      if (st) {
        names.push(st.name);
        if (st.alarmRemainingSec) maxSec = Math.max(maxSec, st.alarmRemainingSec);
      }
    });
    countEl.textContent = `WAKTU HABIS (${names.join(', ')}) - Alarm bunyi (${maxSec}s)...`;
  } else {
    banner.style.display = 'none';
  }
}

function dismissAlarm(stationId) {
  const st = appState.stations.find(s => s.id === stationId);
  if (st) {
    st.alarmDismissed = true;
    appState.ringingStations.delete(stationId);
    saveStations();
    renderStations();
    evaluateStations();
    showToast(`Alarm untuk ${st.name} dimatikan.`, 'info');
  }
}

function dismissAllAlarms() {
  appState.ringingStations.forEach(id => {
    const st = appState.stations.find(s => s.id === id);
    if (st) st.alarmDismissed = true;
  });
  appState.ringingStations.clear();
  soundEngine.stopAlarmLoop();
  saveStations();
  renderStations();
  evaluateStations();
  showToast('Semua alarm telah dimatikan.', 'info');
}

// ==========================================
// 5. RENDERING FUNCTIONS
// ==========================================
function getActiveDailyRentalForStation(station) {
  if (!station) return null;
  const activeRentals = (appState.dailyRentals || []).filter(r => r.status === 'active');
  const unitLabel = typeof getBookingUnitLabel === 'function' ? getBookingUnitLabel(station) : '';
  const stNameLower = (station.name || '').toLowerCase();
  return activeRentals.find(r => {
    const rUnit = (r.unitName || '').toLowerCase();
    if (unitLabel && rUnit === unitLabel.toLowerCase()) return true;
    if (station.id === 'st-1' && rUnit.includes('digital')) return true;
    if (station.id === 'st-ps5-disc' && rUnit.includes('disc')) return true;
    if (stNameLower && rUnit.includes(stNameLower)) return true;
    return false;
  }) || null;
}

function renderStations() {
  const container = document.getElementById('stationsContainer');
  if (!container) return;

  let filtered = appState.stations.filter(station => {
    if (appState.activeFilter === 'available') return station.status === 'available';
    if (appState.activeFilter === 'active') return station.status === 'active' || station.status === 'warning' || station.status === 'ended';
    if (appState.activeFilter === 'ps3') return station.console.toUpperCase().includes('PS3');
    if (appState.activeFilter === 'ps4') return station.console.toUpperCase().includes('PS4');
    if (appState.activeFilter === 'ps5') return station.console.toUpperCase().includes('PS5');
    if (appState.activeFilter === 'vip') return station.console.toUpperCase().includes('VIP');
    return true;
  });

  if (appState.searchQuery.trim()) {
    const q = appState.searchQuery.toLowerCase();
    filtered = filtered.filter(s => s.name.toLowerCase().includes(q) || (s.customerName && s.customerName.toLowerCase().includes(q)));
  }

  if (filtered.length === 0) {
    const isPS5 = String(item.console || '').toUpperCase().includes('PS5');
  const extRate = item.extendRate || (isPS5 ? 13000 : 9000);
  let extHours = Number(item.extendHours || 0);
  let extFee = Number(item.extendFee || 0);
  if (!extHours && item.notes) {
    const m = String(item.notes).match(/Overtime\s*\+(\d+)\s*jam/i);
    if (m) {
      extHours = parseInt(m[1], 10) || 0;
      extFee = extHours * extRate;
    }
  }
  const baseFee = Math.max(0, Number(item.rentalFee || 0) - extFee);

  container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background: var(--bg-card); border-radius: 12px; border: 1px dashed var(--border-color);">
        <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 0.5rem;">Tidak ada meja yang sesuai kriteria.</p>
        <button class="btn btn-outline btn-sm" onclick="resetFilters()">Reset Filter</button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(station => {
    const isAvailable = station.status === 'available';
    const isActive = station.status === 'active';
    const isWarning = station.status === 'warning';
    const isEnded = station.status === 'ended';
    const isRinging = appState.ringingStations.has(station.id);
    const activeDaily = isAvailable ? getActiveDailyRentalForStation(station) : null;

    let badgeClass = 'console-ps4';
    const cUpper = (station.console || '').toUpperCase();
    if (cUpper.includes('PS3')) badgeClass = 'console-ps3';
    else if (cUpper.includes('PS5')) badgeClass = 'console-ps5';
    else if (cUpper.includes('VIP')) badgeClass = 'console-vip';
    else if (!cUpper.includes('PS4')) badgeClass = 'console-other';

    let statusBadge = '<span class="station-status-badge badge-available">🟢 KOSONG</span>';
    let cardStatusClass = 'status-available';

    if (activeDaily) {
      statusBadge = '<span class="station-status-badge badge-ended" style="background:rgba(239,68,68,0.2); color:#f87171;">🛵 DIBAWA PULANG</span>';
      cardStatusClass = 'status-ended';
    } else if (station.isPaused) {
      statusBadge = '<span class="station-status-badge badge-warning" style="background:#f59e0b; color:#000; font-weight:700;">⏸️ DIJEDA (PAUSE)</span>';
      cardStatusClass = 'status-warning';
    } else if (isActive) {
      statusBadge = '<span class="station-status-badge badge-active">🔵 MAIN</span>';
      cardStatusClass = 'status-active';
    } else if (isWarning) {
      statusBadge = '<span class="station-status-badge badge-warning">🟡 SISA &lt; 5 MENIT</span>';
      cardStatusClass = 'status-warning';
    } else if (isEnded) {
      statusBadge = '<span class="station-status-badge badge-ended">🔴 WAKTU HABIS</span>';
      cardStatusClass = 'status-ended';
    }

    const fnbCount = (station.orders || []).reduce((sum, item) => sum + item.qty, 0);
    const fnbTotal = (station.orders || []).reduce((sum, item) => sum + (item.price * item.qty), 0);

    return `
      <div class="station-card ${cardStatusClass}" id="card-${station.id}">
        <div class="station-header">
          <div class="station-identity">
            <span class="station-badge-console ${badgeClass}">${station.console}</span>
            <span class="station-name">${station.name}</span>
          </div>
          <div>${statusBadge}</div>
        </div>

        <div class="station-body">
          <div class="rate-info">
            <span>Tarif Rental:</span>
            <span class="rate-amount">${formatRp(station.hourlyRate)} / jam</span>
          </div>

          ${isRinging ? `
            <div class="card-alarm-banner">
              <span>🔔 WAKTU HABIS (${station.alarmRemainingSec || 30}s)</span>
              <button class="btn btn-sm btn-secondary" onclick="dismissAlarm('${station.id}')" title="Hentikan bunyi alarm">Mute</button>
            </div>
          ` : (isEnded ? `
            <div class="card-alarm-banner" style="background: #991b1b; animation: none;">
              <span>⚠️ WAKTU HABIS (Alarm Selesai)</span>
              <button class="btn btn-sm btn-secondary" onclick="openCheckoutModal('${station.id}')">Bayar</button>
            </div>
          ` : '')}

          <div class="timer-container">
            <div class="timer-label" id="timer-label-${station.id}">
              ${isAvailable ? 'STATUS' : (station.mode === 'open' ? 'DURASI BERJALAN (OPEN PLAY)' : 'SISA WAKTU')}
            </div>
            <div class="timer-clock" id="timer-${station.id}">
              ${isAvailable ? 'READY' : '--:--:--'}
            </div>
            <div class="timer-progress-wrap">
              <div class="timer-progress-bar" id="progress-${station.id}"></div>
            </div>
          </div>

          ${!isAvailable ? `
            <div class="session-meta">
              <div class="session-meta-item" style="cursor:pointer;" onclick="editActiveCustomerName('${station.id}')" title="Klik untuk edit nama pelanggan">
                <span>Pelanggan:</span>
                <strong style="color:#38bdf8; text-decoration:underline dotted;">${escapeHtml(station.customerName || 'Tamu Umum')} ✏️</strong>
              </div>
              <div class="session-meta-item">
                <span>Mulai:</span>
                <strong>${formatClock(station.startTime)}</strong>
              </div>
              <div class="session-meta-item">
                <span>Mode:</span>
                <strong>${station.mode === 'open' ? 'Bebas (Open)' : (station.packageName ? `<span style="color:#fbbf24;">⭐️ ${station.packageName}</span>` : (station.durationMinutes + ' Menit'))}</strong>
              </div>
              <div class="session-meta-item">
                <span>Selesai:</span>
                <strong>${station.mode === 'open' ? 'Menunggu Stop' : formatClock(station.endTime)}</strong>
              </div>
            </div>

            ${fnbCount > 0 ? `
              <div class="fnb-badge">
                <span>🍿 ${fnbCount} Pesanan (${formatRp(fnbTotal)})</span>
              </div>
            ` : ''}
          ` : ''}

          ${station.tvIp ? `
            <div style="margin-top: 6px; padding: 4px 8px; background: rgba(56, 189, 248, 0.08); border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 6px; display: flex; align-items: center; justify-content: space-between; font-size: 0.75rem;">
              <span style="color: #38bdf8; display:flex; align-items:center; gap:4px;">
                📺 <b>TV:</b> ${escapeHtml(station.tvIp)} <small style="color:var(--text-muted);">(${station.tvType === 'vidaa' ? 'Toshiba' : (station.tvType === 'android' ? 'Xiaomi' : 'Auto')})</small>
              </span>
              <button class="btn btn-outline btn-sm" style="font-size: 10px; padding: 2px 6px; line-height: 1.2; border-color: rgba(56,189,248,0.4); color: #38bdf8;" onclick="triggerTvPowerOffDirect('${station.id}')" title="Kirim sinyal matikan TV sekarang">
                Matikan TV
              </button>
            </div>
          ` : ''}

          <div class="station-actions">
            ${activeDaily ? `
              <div style="width:100%; font-size:0.78rem; color:#fca5a5; margin-bottom:4px; text-align:center;">
                Disewa oleh <b>${escapeHtml(activeDaily.customerName)}</b> (s/d ${formatDate(activeDaily.dueDate)})
              </div>
              <button class="btn btn-secondary" disabled style="opacity:0.55; cursor:not-allowed; width:100%;">
                🔒 Sedang Disewa Harian
              </button>
            ` : (isAvailable ? (isStationDisabledInplace(station) ? `
              <button class="btn btn-outline" disabled style="opacity:0.55; cursor:not-allowed; color:#f87171; border-color:rgba(239,68,68,0.4);" title="Unit dinonaktifkan sementara (TV penuh)">
                📺 TV Penuh (Nonaktif)
              </button>
            ` : `
              <button class="btn btn-primary" onclick="openStartModal('${station.id}')">
                🎮 Mulai Rental
              </button>
            `) : `
              <button class="btn btn-sm ${station.isPaused ? 'btn-success' : 'btn-warning'}" onclick="toggleStationPause('${station.id}')" title="${station.isPaused ? 'Lanjutkan billing (Listrik nyala)' : 'Jeda billing sementara (Mati listrik)'}" style="${station.isPaused ? 'background:#16a34a; font-weight:700;' : 'background:#d97706; font-weight:700;'}">
                ${station.isPaused ? '▶️ Lanjut' : '⏸️ Jeda'}
              </button>
              ${station.mode === 'package' ? `
                <button class="btn btn-warning btn-sm" onclick="openTimeAdjustModal('${station.id}', 'add')" title="Tambah Waktu Bermain">
                  ⏱️ + Waktu
                </button>
                <button class="btn btn-secondary btn-sm" onclick="openTimeAdjustModal('${station.id}', 'reduce')" title="Kurangi Waktu Bermain" style="background: #334155; color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.4);">
                  ➖ Kurang
                </button>
              ` : ''}
              <button class="btn btn-secondary btn-sm" onclick="openOrderModal('${station.id}')" title="Pesan Snack/Stik">
                🍿 Pesan
              </button>
              <button class="btn btn-outline btn-sm" onclick="openTransferModal('${station.id}')" title="Pindah Meja">
                🔄 Pindah
              </button>
              <button class="btn btn-danger btn-sm" onclick="openCheckoutModal('${station.id}')" title="Selesai & Bayar">
                💵 Selesai
              </button>
              ${station.mode !== 'open' ? `<button class="btn btn-outline btn-sm" style="color:#fbbf24; border-color:rgba(251,191,36,0.4);" onclick="saveBlackoutRemaining('${station.id}')" title="Simpan sisa waktu ke Booking & Jadwal (Mati Lampu)">⚡ Sisa</button>` : ''}
              ${(() => { const _tvSlot = typeof getTvSlotIdForStation === 'function' ? getTvSlotIdForStation(station) : null; return _tvSlot ? `<button class="btn btn-outline btn-sm" style="color:#38bdf8; border-color:rgba(56,189,248,0.4);" onclick="manualTurnOffTv('${station.id}')" title="Matikan TV Slot ${_tvSlot}">📺 TV ${_tvSlot}</button>` : ''; })()}
            `)}
          </div>
        </div>
      </div>
    `;
  }).join('');

  renderActiveTimers();
}

function renderActiveTimers() {
  const now = Date.now();
  appState.stations.forEach(station => {
    const timerEl = document.getElementById(`timer-${station.id}`);
    const progressEl = document.getElementById(`progress-${station.id}`);
    if (!timerEl) return;

    if (station.status === 'available') {
      timerEl.textContent = 'READY';
      if (progressEl) progressEl.style.width = '0%';
      return;
    }

    if (station.isPaused) {
      if (station.mode === 'open') {
        const elapsed = (station.pausedElapsedMs != null) ? station.pausedElapsedMs : Math.max(0, now - station.startTime);
        timerEl.textContent = `⏸ ${formatDuration(elapsed)}`;
        if (progressEl) progressEl.style.width = '100%';
      } else {
        const remaining = (station.pausedRemainingMs != null) ? station.pausedRemainingMs : Math.max(0, station.endTime - now);
        timerEl.textContent = `⏸ ${formatDuration(remaining)}`;
        if (progressEl) {
          const totalDurationMs = station.durationMinutes * 60 * 1000;
          const elapsed = totalDurationMs - remaining;
          const pct = Math.min(100, Math.max(0, (elapsed / totalDurationMs) * 100));
          progressEl.style.width = `${pct}%`;
        }
      }
      return;
    }

    if (station.mode === 'open') {
      const elapsed = Math.max(0, now - station.startTime);
      timerEl.textContent = formatDuration(elapsed);
      if (progressEl) progressEl.style.width = '100%';
      return;
    }

    const totalDurationMs = station.durationMinutes * 60 * 1000;
    const remaining = station.endTime - now;

    if (remaining <= 0) {
      timerEl.textContent = '00:00:00';
      if (progressEl) progressEl.style.width = '100%';
    } else {
      timerEl.textContent = formatDuration(remaining);
      if (progressEl) {
        const elapsed = totalDurationMs - remaining;
        const pct = Math.min(100, Math.max(0, (elapsed / totalDurationMs) * 100));
        progressEl.style.width = `${pct}%`;
      }
    }
  });
}

function updateStatsHeader() {
  const activeCount = appState.stations.filter(s => s.status !== 'available').length;
  const availableCount = appState.stations.filter(s => s.status === 'available').length;

  const todayStr = new Date().toDateString();
  const todayTx = appState.history.filter(h => new Date(h.date).toDateString() === todayStr);
  const todayRevenue = todayTx.reduce((sum, h) => sum + (h.totalAmount || 0), 0);

  const elActive = document.getElementById('statActiveUnits');
  const elAvail = document.getElementById('statAvailUnits');
  const elRev = document.getElementById('statTodayRevenue');
  const elTx = document.getElementById('statTotalTx');

  if (elActive) elActive.textContent = activeCount;
  if (elAvail) elAvail.textContent = availableCount;
  if (elRev) elRev.textContent = formatRp(todayRevenue);
  if (elTx) elTx.textContent = todayTx.length;
}

// ==========================================
// 6. MODALS LOGIC
// ==========================================
function openModal(modalId) {
  soundEngine.init();
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

// ------------------------------------------
// MODAL: START RENTAL
// ------------------------------------------
let startModalStationId = null;
let selectedDurationMinutes = 60;
let selectedRentalMode = 'package';
let selectedSpecialPackage = null;

function openStartModal(stationId) {
  startModalStationId = stationId;
  const station = appState.stations.find(s => s.id === stationId);
  if (!station) return;

  document.getElementById('startStationTitle').textContent = `Mulai Rental - ${station.name} (${station.console || 'PS'})`;
  document.getElementById('startCustomerName').value = '';
  document.getElementById('startCustomMinutes').value = '';
  const acList = document.getElementById('loyaltyAutocompleteList');
  if (acList) acList.style.display = 'none';
  const claimBox = document.getElementById('loyaltyClaimBox');
  if (claimBox) claimBox.style.display = 'none';

  selectedSpecialPackage = null;
  window.selectedLoyaltyReward = null;

  // Cek konsol PS4 atau PS5 untuk menampilkan promo paket khusus
  const consoleStr = (station.console || station.name || '').toUpperCase();
  const pkgContainer = document.getElementById('specialPackageContainer');
  const pkgList = document.getElementById('specialPackageList');
  const pkgHeading = document.getElementById('specialPackageHeading');

  let pkgs = null;
  if (consoleStr.includes('PS4')) {
    pkgs = SPECIAL_PACKAGES.PS4;
    if (pkgHeading) pkgHeading.textContent = '🎁 Paket Hemat Khusus PS4';
  } else if (consoleStr.includes('PS5')) {
    pkgs = SPECIAL_PACKAGES.PS5;
    if (pkgHeading) pkgHeading.textContent = '🎁 Paket Hemat Khusus PS5';
  }

  if (pkgs && pkgs.length > 0 && pkgContainer && pkgList) {
    pkgList.innerHTML = pkgs.map((p, idx) => `
      <div class="special-pkg-card" id="specialPkgCard_${idx}" onclick="selectSpecialPackage(${p.minutes}, ${p.price}, '${p.name}', ${idx})">
        <span class="special-pkg-badge">${p.badge}</span>
        <div class="special-pkg-title">${p.name}</div>
        <div class="special-pkg-price">${formatRp(p.price)}</div>
        <div class="special-pkg-saving">${p.saving}</div>
      </div>
    `).join('');
    pkgContainer.style.display = 'block';
  } else if (pkgContainer) {
    pkgContainer.style.display = 'none';
  }

  setRentalMode('package');
  selectDurationPreset(60);

  updateStartRentalSummary();
  openModal('modalStartRental');
}

function selectSpecialPackage(minutes, price, name, idx) {
  selectedDurationMinutes = minutes;
  selectedSpecialPackage = { minutes, price, name };

  document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.special-pkg-card').forEach((c, i) => {
    c.classList.toggle('selected', i === idx);
  });
  document.getElementById('startCustomMinutes').value = '';

  updateStartRentalSummary();
}

function setRentalMode(mode) {
  selectedRentalMode = mode;
  document.querySelectorAll('.mode-card').forEach(el => {
    el.classList.toggle('selected', el.dataset.mode === mode);
  });

  const durationBlock = document.getElementById('packageDurationGroup');
  if (durationBlock) {
    durationBlock.style.display = mode === 'package' ? 'block' : 'none';
  }
  updateStartRentalSummary();
}

function selectDurationPreset(minutes) {
  selectedDurationMinutes = minutes;
  selectedSpecialPackage = null;
  window.selectedLoyaltyReward = null;
  document.querySelectorAll('.special-pkg-card').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.min, 10) === minutes);
  });
  document.getElementById('startCustomMinutes').value = '';
  updateStartRentalSummary();
}

function handleCustomDurationInput(val) {
  const num = parseInt(val, 10);
  if (!isNaN(num) && num > 0) {
    selectedDurationMinutes = num;
    selectedSpecialPackage = null;
  window.selectedLoyaltyReward = null;
    document.querySelectorAll('.special-pkg-card').forEach(c => c.classList.remove('selected'));
    document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
    updateStartRentalSummary();
  }
}

function updateStartRentalSummary() {
  const station = appState.stations.find(s => s.id === startModalStationId);
  if (!station) return;

  const summaryEl = document.getElementById('startRentalSummary');
  if (!summaryEl) return;

  const loy = window.selectedLoyaltyReward;
  const bonusMin = loy ? (Number(loy.hours || 1) * 60) : 0;
  const paidMin = selectedDurationMinutes || 0;
  const totalMin = paidMin + bonusMin;

  if (selectedRentalMode === 'open') {
    summaryEl.innerHTML = `
      <div style="background: rgba(15, 23, 42, 0.4); padding: 0.75rem; border-radius: 8px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;">
          <span>Mode:</span> <strong>Main Bebas (Open Play)</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span>Tarif per jam:</span> <strong>${formatRp(station.hourlyRate)}</strong>
        </div>
        <small style="color: var(--text-muted); display: block; margin-top: 0.25rem;">Biaya akan dihitung otomatis sesuai durasi pemakaian saat selesai.</small>
      </div>
    `;
  } else {
    const hours = (totalMin / 60).toFixed(1);
    const estCost = selectedSpecialPackage ? selectedSpecialPackage.price : Math.round((paidMin / 60) * station.hourlyRate);
    const now = Date.now();
    const estEnd = new Date(now + totalMin * 60 * 1000);

    const packageNotice = selectedSpecialPackage 
      ? `<span class="badge" style="background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.4); margin-left: 0.4rem;">⭐️ ${selectedSpecialPackage.name}</span>`
      : '';
    const loyaltyNotice = loy
      ? `<span class="badge" style="background: rgba(34, 197, 94, 0.2); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.4); margin-left: 0.4rem;">🎁 +1 Jam Gratis (${loy.consoleType}, -${loy.cost} Stempel)</span>`
      : '';

    summaryEl.innerHTML = `
      <div style="background: rgba(15, 23, 42, 0.4); padding: 0.75rem; border-radius: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem;">
          <span>Durasi:</span> <strong>${selectedDurationMinutes} Menit (${hours} Jam) ${packageNotice}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;">
          <span>Perkiraan Selesai:</span> <strong>${formatClock(estEnd)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; color: #38bdf8; font-weight: 700;">
          <span>Biaya Rental:</span> <strong>${formatRp(estCost)}</strong>
        </div>
      </div>
    `;
  }
}

function confirmStartRental() {
  const station = appState.stations.find(s => s.id === startModalStationId);
  if (!station) return;

  const rawName = document.getElementById('startCustomerName').value.trim();
  const customerName = rawName || 'Tamu';
  const now = Date.now();

  // Loyalty: otomatis simpan nama baru atau kurangi stempel jika klaim reward
  const loy = window.selectedLoyaltyReward;
  let loyaltyBonusMinutes = 0;
  if (rawName) {
    const cust = ensureLoyaltyCustomer(rawName);
    if (selectedRentalMode === 'package' && loy) {
      const cost = Number(loy.cost || 0);
      const sType = loy.stampType === 'PS5' ? 'PS5' : 'PS4';
      const avail = sType === 'PS5' ? Number(cust.stampsPs5 || 0) : Number(cust.stampsPs4 || 0);
      if (avail >= cost && cost > 0) {
        if (sType === 'PS5') cust.stampsPs5 -= cost;
        else cust.stampsPs4 -= cost;
        cust.stamps = Number(cust.stampsPs4 || 0) + Number(cust.stampsPs5 || 0);
        cust.updatedAt = now;
        const hrs = Number(loy.hours || 1);
        loyaltyBonusMinutes = hrs * 60;
        addMemberStampLog(cust, -cost, `Klaim ${hrs} Jam Gratis ${loy.consoleType} (pakai Stamp ${sType})`);
        showToast(`🎁 Klaim +${hrs} Jam Gratis ${loy.consoleType} berhasil! Sisa Stamp ${sType}: ${sType === 'PS5' ? cust.stampsPs5 : cust.stampsPs4}`, 'success');
      }
    }
  }

  station.customerName = customerName;
  station.mode = selectedRentalMode;
  station.startTime = now;
  station.status = 'active';
  station.orders = [];
  station.alarmDismissed = false;
  station.warned5Min = false;
  station.isPaused = false;
  station.pauseTime = null;
  station.pausedRemainingMs = null;
  station.pausedElapsedMs = null;
  station.tvTurnedOff = false; // Reset status TV agar bisa mati otomatis lagi saat sesi baru habis

  if (selectedRentalMode === 'package') {
    const paidMinutes = selectedDurationMinutes || 0;
    station.durationMinutes = paidMinutes + loyaltyBonusMinutes;
    station.loyaltyBonusMinutes = loyaltyBonusMinutes;
    station.endTime = now + (station.durationMinutes * 60 * 1000);
    if (selectedSpecialPackage) {
      station.packageName = loyaltyBonusMinutes > 0
        ? `${selectedSpecialPackage.name} + Loyalty ${loy.consoleType}`
        : selectedSpecialPackage.name;
      station.lockedRentalFee = selectedSpecialPackage.price;
    } else if (loyaltyBonusMinutes > 0) {
      station.packageName = paidMinutes > 0
        ? `Reguler ${paidMinutes}m + Loyalty ${loy.consoleType} (+1 Jam Gratis)`
        : `Loyalty Reward ${loy.consoleType}`;
      station.lockedRentalFee = Math.round((paidMinutes / 60) * station.hourlyRate);
    } else {
      station.packageName = null;
      station.lockedRentalFee = null;
    station.bankAlreadyRecorded = false;
    station.prepaidAmount = 0;
    station.prepaidMethod = null;
    station.stampAlreadyAwarded = false;
  station.bankAlreadyRecorded = false;
  station.prepaidAmount = 0;
  station.prepaidMethod = null;
  station.stampAlreadyAwarded = false;
    }
  } else {
    station.durationMinutes = 0;
    station.loyaltyBonusMinutes = 0;
    station.endTime = null;
    station.packageName = null;
    station.lockedRentalFee = null;
    station.bankAlreadyRecorded = false;
    station.prepaidAmount = 0;
    station.prepaidMethod = null;
    station.stampAlreadyAwarded = false;
  station.bankAlreadyRecorded = false;
  station.prepaidAmount = 0;
  station.prepaidMethod = null;
  station.stampAlreadyAwarded = false;
  }

  saveStations();
  closeModal('modalStartRental');
  renderStations();
  showToast(`Rental ${station.name} dimulai: ${selectedSpecialPackage ? selectedSpecialPackage.name : (selectedDurationMinutes + 'm')} (${customerName})!`, 'success');
}

// ------------------------------------------
// MODAL: ATUR WAKTU (TAMBAH & KURANGI WAKTU)
// ------------------------------------------
let timeAdjustStationId = null;
let currentTimeAdjustMode = 'add'; // 'add' or 'reduce'

function openTimeAdjustModal(stationId, mode = 'add') {
  timeAdjustStationId = stationId;
  const station = appState.stations.find(s => s.id === stationId);
  if (!station) return;

  document.getElementById('timeAdjustTitle').textContent = `Atur Waktu - ${station.name}`;
  document.getElementById('addTimeCustomMinutes').value = '';
  document.getElementById('reduceTimeCustomMinutes').value = '';

  switchTimeAdjustMode(mode);
  openModal('modalTimeAdjust');
}

// Backward compatibility alias
function openAddTimeModal(stationId) {
  openTimeAdjustModal(stationId, 'add');
}

function switchTimeAdjustMode(mode) {
  currentTimeAdjustMode = mode;
  const btnAdd = document.getElementById('btnTabAddTime');
  const btnReduce = document.getElementById('btnTabReduceTime');
  const secAdd = document.getElementById('sectionAddTime');
  const secReduce = document.getElementById('sectionReduceTime');

  if (mode === 'add') {
    btnAdd.className = 'btn btn-sm btn-primary';
    btnReduce.className = 'btn btn-sm btn-outline';
    secAdd.style.display = 'flex';
    secReduce.style.display = 'none';
  } else {
    btnAdd.className = 'btn btn-sm btn-outline';
    btnReduce.className = 'btn btn-sm btn-danger';
    secAdd.style.display = 'none';
    secReduce.style.display = 'flex';
  }
}

// addTimeToStation: tambah waktu + tambah biaya (untuk tombol preset)
function addTimeToStation(minutes, skipFeeUpdate) {
  const station = appState.stations.find(s => s.id === timeAdjustStationId);
  if (!station) return;

  const now = Date.now();
  if (station.endTime < now) {
    station.endTime = now + (minutes * 60 * 1000);
  } else {
    station.endTime += (minutes * 60 * 1000);
  }

  station.durationMinutes += minutes;
  station.status = 'active';
  station.alarmDismissed = false;
  station.warned5Min = false;
  station.alarmStartTime = null;
  station.tvTurnedOff = false; // Reset status TV agar bisa mati lagi saat waktu baru habis
  if (station.isPaused) {
    station.pausedRemainingMs = (station.pausedRemainingMs || 0) + (minutes * 60 * 1000);
  }
  appState.ringingStations.delete(station.id);

  // Jika skipFeeUpdate = true (custom menit), kunci biaya agar tidak berubah saat checkout
  if (skipFeeUpdate) {
    if (station.lockedRentalFee == null) {
      // Belum pernah dikunci — kunci sekarang pakai biaya SEBELUM menit ini ditambah
      const minutesBeforeAdd = station.durationMinutes - minutes;
      station.lockedRentalFee = Math.round((minutesBeforeAdd / 60) * station.hourlyRate);
    }
    // Sudah dikunci sebelumnya → pertahankan (tidak timpa)
  } else {
    // Tombol preset → jika sebelumnya pakai paket/lockedRentalFee, tambahkan biaya waktu tambahannya saja
    if (station.lockedRentalFee != null) {
      station.lockedRentalFee += Math.round((minutes / 60) * station.hourlyRate);
    }
  }

  saveStations();
  closeModal('modalTimeAdjust');
  renderStations();
  evaluateStations();
  showToast(`+${minutes} menit untuk ${station.name}${skipFeeUpdate ? ' (biaya tidak berubah)' : ''}!`, 'success');
}

// reduceTimeFromStation: kurang waktu + boleh tanpa ubah biaya (skipFeeUpdate)
function reduceTimeFromStation(minutes, skipFeeUpdate) {
  const station = appState.stations.find(s => s.id === timeAdjustStationId);
  if (!station) return;

  if (station.mode !== 'package') {
    alert('Pengurangan waktu hanya dapat dilakukan pada Mode Paket.');
    return;
  }

  const now = Date.now();
  const currentRemainingMs = station.endTime - now;
  const reduceMs = minutes * 60 * 1000;

  // Sebelum kurangi, simpan biaya saat ini jika skipFeeUpdate
  if (skipFeeUpdate) {
    if (station.lockedRentalFee == null) {
      // Belum pernah dikunci — kunci sekarang pakai biaya sebelum pengurangan
      station.lockedRentalFee = Math.round((station.durationMinutes / 60) * station.hourlyRate);
    }
    // Sudah dikunci sebelumnya → pertahankan (tidak timpa)
  } else {
    // Tombol preset → jika sebelumnya pakai paket/lockedRentalFee, tambahkan biaya waktu tambahannya saja
    if (station.lockedRentalFee != null) {
      station.lockedRentalFee += Math.round((minutes / 60) * station.hourlyRate);
    }
  }

  if (currentRemainingMs <= reduceMs) {
    station.endTime = now;
    station.durationMinutes = Math.max(1, station.durationMinutes - Math.ceil(currentRemainingMs / 60000));
    station.status = 'ended';
    station.alarmStartTime = now;
    station.alarmDismissed = false;
    station.warned5Min = true;
    appState.ringingStations.add(station.id);
    showToast(`Waktu ${station.name} dikurangi ${minutes} menit dan telah HABIS!`, 'warning');
  } else {
    station.endTime -= reduceMs;
    station.durationMinutes = Math.max(1, station.durationMinutes - minutes);
    showToast(`-${minutes} menit untuk ${station.name}${skipFeeUpdate ? ' (biaya tidak berubah)' : ''}.`, 'info');
  }

  saveStations();
  closeModal('modalTimeAdjust');
  renderStations();
  evaluateStations();
}

// Custom menit: HANYA ubah waktu, biaya TIDAK berubah
function handleAddCustomTime() {
  const val = parseInt(document.getElementById('addTimeCustomMinutes').value, 10);
  if (val && val > 0) {
    addTimeToStation(val, true); // skipFeeUpdate = true
  } else {
    alert('Masukkan jumlah menit penambahan yang valid.');
  }
}

function handleReduceCustomTime() {
  const val = parseInt(document.getElementById('reduceTimeCustomMinutes').value, 10);
  if (val && val > 0) {
    reduceTimeFromStation(val, true); // skipFeeUpdate = true
  } else {
    alert('Masukkan jumlah menit pengurangan yang valid.');
  }
}

// ------------------------------------------
// MODAL: ORDER F&B / EXTRAS
// ------------------------------------------
let orderStationId = null;

function openOrderModal(stationId) {
  orderStationId = stationId;
  const station = appState.stations.find(s => s.id === stationId);
  if (!station) return;

  document.getElementById('orderTitle').textContent = `Pesan Makanan & Stik - ${station.name}`;
  renderOrderFnbCatalog();
  renderCurrentStationOrders();
  openModal('modalOrder');
}

function renderOrderFnbCatalog() {
  const grid = document.getElementById('orderFnbPickerGrid');
  if (!grid) return;

  grid.innerHTML = appState.fnb.map(item => `
    <div class="fnb-item-btn" onclick="addOrderItemToStation('${item.id}')">
      <div class="fnb-item-icon">${item.icon || '🎮'}</div>
      <div class="fnb-item-name">${item.name}</div>
      <div class="fnb-item-price">${formatRp(item.price)}</div>
      <span style="font-size: 0.7rem; color: #10b981; font-weight: 700;">+ Tambah</span>
    </div>
  `).join('');
}

function renderCurrentStationOrders() {
  const station = appState.stations.find(s => s.id === orderStationId);
  const container = document.getElementById('currentOrderList');
  if (!container || !station) return;

  if (!station.orders || station.orders.length === 0) {
    container.innerHTML = '<p style="color: var(--text-muted); font-size: 0.85rem; text-align: center; padding: 1rem;">Belum ada pesanan F&B/Stik.</p>';
    document.getElementById('orderSubtotalDisplay').textContent = 'Rp 0';
    return;
  }

  let subtotal = 0;
  container.innerHTML = station.orders.map((ord, idx) => {
    const itemTotal = ord.price * ord.qty;
    subtotal += itemTotal;
    return `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0; border-bottom: 1px solid rgba(255, 255, 255, 0.05); font-size: 0.85rem;">
        <div>
          <strong>${ord.name}</strong>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${formatRp(ord.price)} x ${ord.qty} = ${formatRp(itemTotal)}</div>
        </div>
        <div style="display: flex; align-items: center; gap: 0.4rem;">
          <button class="btn btn-sm btn-secondary" onclick="modifyOrderQty(${idx}, -1)" style="padding: 0.2rem 0.5rem;">-</button>
          <span>${ord.qty}</span>
          <button class="btn btn-sm btn-secondary" onclick="modifyOrderQty(${idx}, 1)" style="padding: 0.2rem 0.5rem;">+</button>
          <button class="btn btn-sm btn-danger" onclick="deleteOrderItem(${idx})" style="padding: 0.2rem 0.5rem; margin-left: 0.25rem;">✕</button>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('orderSubtotalDisplay').textContent = formatRp(subtotal);
}

function addOrderItemToStation(fnbId) {
  const station = appState.stations.find(s => s.id === orderStationId);
  const item = appState.fnb.find(f => f.id === fnbId);
  if (!station || !item) return;

  if (!station.orders) station.orders = [];
  const existing = station.orders.find(o => o.id === fnbId);

  if (existing) {
    existing.qty += 1;
  } else {
    station.orders.push({
      id: item.id,
      name: item.name,
      price: item.price,
      qty: 1
    });
  }

  saveStations();
  renderCurrentStationOrders();
  renderStations();
  showToast(`Ditambahkan: ${item.name}`, 'info');
}

function modifyOrderQty(idx, change) {
  const station = appState.stations.find(s => s.id === orderStationId);
  if (!station || !station.orders[idx]) return;

  station.orders[idx].qty += change;
  if (station.orders[idx].qty <= 0) {
    station.orders.splice(idx, 1);
  }

  saveStations();
  renderCurrentStationOrders();
  renderStations();
}

function deleteOrderItem(idx) {
  const station = appState.stations.find(s => s.id === orderStationId);
  if (!station || !station.orders[idx]) return;

  station.orders.splice(idx, 1);
  saveStations();
  renderCurrentStationOrders();
  renderStations();
}

// ------------------------------------------
// MODAL: TRANSFER STATION (PINDAH MEJA)
// ------------------------------------------
let transferFromStationId = null;

function openTransferModal(stationId) {
  transferFromStationId = stationId;
  const fromStation = appState.stations.find(s => s.id === stationId);
  if (!fromStation) return;

  document.getElementById('transferTitle').textContent = `Pindah Meja - dari ${fromStation.name}`;

  const select = document.getElementById('transferTargetSelect');
  const availableStations = appState.stations.filter(s => s.status === 'available');

  if (availableStations.length === 0) {
    select.innerHTML = '<option value="">Semua meja lain sedang penuh!</option>';
    document.getElementById('btnConfirmTransfer').disabled = true;
  } else {
    select.innerHTML = availableStations.map(s => `
      <option value="${s.id}">${s.name} (${s.console} - ${formatRp(s.hourlyRate)}/jam)</option>
    `).join('');
    document.getElementById('btnConfirmTransfer').disabled = false;
  }

  openModal('modalTransfer');
}

function confirmTransfer() {
  const targetId = document.getElementById('transferTargetSelect').value;
  if (!targetId) return;

  const fromStation = appState.stations.find(s => s.id === transferFromStationId);
  const targetStation = appState.stations.find(s => s.id === targetId);

  if (!fromStation || !targetStation) return;

  targetStation.customerName = fromStation.customerName;
  targetStation.mode = fromStation.mode;
  targetStation.startTime = fromStation.startTime;
  targetStation.durationMinutes = fromStation.durationMinutes;
  targetStation.endTime = fromStation.endTime;
  targetStation.orders = fromStation.orders || [];
  targetStation.status = fromStation.status;
  targetStation.alarmDismissed = fromStation.alarmDismissed;
  targetStation.warned5Min = fromStation.warned5Min;

  fromStation.status = 'available';
  fromStation.customerName = null;
  fromStation.mode = null;
  fromStation.startTime = null;
  fromStation.endTime = null;
  fromStation.orders = [];
  fromStation.durationMinutes = 0;
  fromStation.alarmDismissed = false;
  fromStation.warned5Min = false;
  appState.ringingStations.delete(fromStation.id);

  saveStations();
  closeModal('modalTransfer');
  renderStations();
  evaluateStations();
  showToast(`Berhasil dipindah ke ${targetStation.name}!`, 'success');
}

// ------------------------------------------
// MODAL: CHECKOUT & PAYMENT
// ------------------------------------------
let checkoutStationId = null;
const ROLLING_TV_UNITS = ['PS4 Pro 2', 'PS4 Pro 3', 'PS4 Pro 4', 'PS5 Slim Digital', 'PS5 Slim Disc'];

function isStationDisabledInplace(station) {
  const disabled = appState.disabledInplaceUnits || [];
  if (disabled.length === 0 || !station) return false;
  const sName = String(station.name || '').toLowerCase();
  return disabled.some(u => {
    const uLow = u.toLowerCase();
    if (sName === uLow || sName.includes(uLow)) return true;
    if (uLow.startsWith('ps4 pro ') && sName.includes(uLow.replace('ps4 ', ''))) return true;
  if (uLow.includes('slim disc') || uLow.includes('ps5 slim 2')) {
    if (sName.includes('slim disc') || sName.includes('ps5 slim 2')) return true;
  }
  if (uLow.includes('slim digital') || uLow.includes('ps5 slim 1')) {
    if (sName.includes('slim digital') || sName.includes('ps5 slim 1')) return true;
  }
    if (uLow.includes('ps5') && uLow.includes('disc') && sName.includes('ps5') && sName.includes('disc')) return true;
    if (uLow.includes('ps5') && uLow.includes('digital') && sName.includes('ps5') && (sName.includes('digital') || (sName.includes('slim') && !sName.includes('disc')))) return true;
    return false;
  });
}

function renderRollingTvButtons() {
  const wrap = document.getElementById('rollingTvButtons');
  if (!wrap) return;
  const disabled = appState.disabledInplaceUnits || [];
  wrap.innerHTML = ROLLING_TV_UNITS.map(u => {
    const isOff = disabled.includes(u);
    return `<button type="button" class="btn btn-sm" onclick="toggleInplaceUnitAvailability('${u}')" style="padding:3px 9px; font-size:0.74rem; border-radius:6px; border:1px solid ${isOff ? 'rgba(239,68,68,0.5)' : 'rgba(34,197,94,0.45)'}; background:${isOff ? 'rgba(239,68,68,0.16)' : 'rgba(34,197,94,0.14)'}; color:${isOff ? '#f87171' : '#4ade80'};" title="${isOff ? 'Klik untuk aktifkan kembali di Main di Tempat' : 'Klik untuk nonaktifkan sementara (TV penuh)'}">${isOff ? '🚫' : '✅'} ${u}</button>`;
  }).join('');
}

function toggleInplaceUnitAvailability(unitName) {
  if (!appState.disabledInplaceUnits) appState.disabledInplaceUnits = [];
  const idx = appState.disabledInplaceUnits.indexOf(unitName);
  if (idx === -1) {
    appState.disabledInplaceUnits.push(unitName);
    showToast(`🚫 ${unitName} dinonaktifkan sementara untuk Main di Tempat (TV penuh).`, 'warning');
  } else {
    appState.disabledInplaceUnits.splice(idx, 1);
    showToast(`✅ ${unitName} diaktifkan kembali untuk Main di Tempat.`, 'success');
  }
  renderRollingTvButtons();
  renderStations();
  syncToServer();
}

function toggleTempCloseMode() {
  const modal = document.getElementById('modalTempClose');
  if (!modal) return;
  const isActive = appState.tempClose && appState.tempClose.active && appState.tempClose.untilMs > Date.now();
  const statusEl = document.getElementById('tempCloseNowStatus');
  const btnDeact = document.getElementById('btnDeactivateTempClose');
  if (statusEl) {
    statusEl.innerHTML = isActive
      ? `<span style="color:#fb923c;font-weight:700;">Sedang Tutup s/d pukul ${appState.tempClose.untilLabel}</span>`
      : '<span style="color:#4ade80;">Saat ini Buka Normal</span>';
  }
  if (btnDeact) btnDeact.style.display = isActive ? 'inline-flex' : 'none';
  const dateEl = document.getElementById('schedCloseDate');
  if (dateEl && !dateEl.value) {
    const d = new Date();
    dateEl.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  renderClosedSchedulesList();
  modal.classList.add('active');
}

function activateTempCloseNow() {
  const val = document.getElementById('tempCloseUntilInput')?.value || '17:00';
  const m = String(val).trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m) { showToast('Format jam tidak valid.', 'error'); return; }
  const hh = Math.min(23, Math.max(0, parseInt(m[1], 10)));
  const mm = Math.min(59, Math.max(0, parseInt(m[2], 10)));
  const d = new Date();
  d.setHours(hh, mm, 0, 0);
  if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
  const label = `${String(hh).padStart(2, '0')}.${String(mm).padStart(2, '0')}`;
  appState.tempClose = { active: true, untilMs: d.getTime(), untilLabel: label };
  updateTempCloseButton();
  syncToServer();
  closeModal('modalTempClose');
  showToast(`🚪 Tutup Sementara: ON — Main di Tempat ditutup hingga pukul ${label}.`, 'warning');
}

function deactivateTempCloseNow() {
  appState.tempClose = null;
  updateTempCloseButton();
  syncToServer();
  closeModal('modalTempClose');
  showToast('🚪 Tutup Sementara: OFF — Main di Tempat buka kembali.', 'success');
}

function addClosedSchedule() {
  const dateStr = document.getElementById('schedCloseDate')?.value;
  const startTime = document.getElementById('schedCloseStart')?.value || '11:00';
  const endTime = document.getElementById('schedCloseEnd')?.value || '23:59';
  const note = (document.getElementById('schedCloseNote')?.value || '').trim();
  if (!dateStr) { showToast('Pilih tanggal terlebih dahulu.', 'error'); return; }
  const startMs = new Date(`${dateStr}T${startTime}:00`).getTime();
  const endMs = new Date(`${dateStr}T${endTime}:00`).getTime();
  if (isNaN(startMs) || isNaN(endMs) || endMs <= startMs) {
    showToast('Jam selesai harus lebih besar dari jam mulai.', 'error');
    return;
  }
  if (!appState.closedSchedules) appState.closedSchedules = [];
  appState.closedSchedules.push({
    id: 'CLS-' + Date.now().toString(36).toUpperCase(),
    date: dateStr,
    startTime,
    endTime,
    startMs,
    endMs,
    note
  });
  document.getElementById('schedCloseNote').value = '';
  renderClosedSchedulesList();
  syncToServer();
  showToast('📅 Jadwal tutup terjadwal ditambahkan.', 'success');
}

function removeClosedSchedule(id) {
  appState.closedSchedules = (appState.closedSchedules || []).filter(s => s.id !== id);
  renderClosedSchedulesList();
  syncToServer();
  showToast('✅ Jadwal tutup dihapus / dibuka kembali.', 'success');
}

function renderClosedSchedulesList() {
  const wrap = document.getElementById('closedSchedulesList');
  if (!wrap) return;
  const now = Date.now();
  const list = (appState.closedSchedules || []).filter(s => s.endMs >= now).sort((a, b) => a.startMs - b.startMs);
  if (list.length === 0) {
    wrap.innerHTML = '<div style="color:#64748b; font-size:0.78rem; text-align:center; padding:0.5rem;">Belum ada jadwal tutup terjadwal.</div>';
    return;
  }
  wrap.innerHTML = list.map(s => {
    const tgl = new Date(s.date + 'T00:00:00').toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    return `<div style="display:flex; justify-content:space-between; align-items:center; background:rgba(15,23,42,0.6); padding:0.45rem 0.65rem; border-radius:6px; border:1px solid var(--border-color); font-size:0.78rem;">
      <div>
        <strong style="color:#f8fafc;">${tgl}</strong> <span style="color:#38bdf8;">(${s.startTime} – ${s.endTime})</span>
        ${s.note ? `<div style="color:#94a3b8; font-size:0.72rem;">📝 ${escapeHtml(s.note)}</div>` : ''}
      </div>
      <button class="btn btn-sm btn-outline" style="color:#4ade80; border-color:rgba(34,197,94,0.4); padding:2px 8px; font-size:0.72rem;" onclick="removeClosedSchedule('${s.id}')">🔓 Buka</button>
    </div>`;
  }).join('');
}

function updateTempCloseButton() {
  const btn = document.getElementById('btnTempCloseToggle');
  if (!btn) return;
  const isActive = appState.tempClose && appState.tempClose.active && appState.tempClose.untilMs > Date.now();
  if (isActive) {
    btn.innerHTML = `🚪 Tutup s/d ${appState.tempClose.untilLabel}`;
    btn.style.background = 'rgba(249,115,22,0.22)';
    btn.style.color = '#fb923c';
    btn.style.borderColor = 'rgba(249,115,22,0.6)';
  } else {
    btn.innerHTML = '🚪 Tutup Sementara: OFF';
    btn.style.background = '';
    btn.style.color = '#cbd5e1';
    btn.style.borderColor = 'rgba(148,163,184,0.5)';
  }
}

function toggleBlackoutMode() {
  const isActive = appState.blackout && appState.blackout.active;
  if (isActive) {
    appState.blackout = null;
    showToast('⚡ Mode Mati Lampu: OFF — Semua slot booking terbuka kembali.', 'success');
  } else {
    appState.blackout = { active: true, since: Date.now() };
    showToast('⚡ Mode Mati Lampu: ON — Slot Main di Tempat 2 jam ke depan diblokir.', 'warning');
  }
  updateBlackoutButton();
  updateTempCloseButton();
  renderRollingTvButtons();
  renderStations();
  syncToServer();
}

function updateBlackoutButton() {
  const btn = document.getElementById('btnBlackoutToggle');
  if (!btn) return;
  const isActive = appState.blackout && appState.blackout.active;
  if (isActive) {
    btn.innerHTML = '⚡ Mati Lampu: ON';
    btn.style.background = 'rgba(239,68,68,0.25)';
    btn.style.color = '#f87171';
    btn.style.borderColor = 'rgba(239,68,68,0.6)';
  } else {
    btn.innerHTML = '⚡ Mati Lampu: OFF';
    btn.style.background = '';
    btn.style.color = '#fbbf24';
    btn.style.borderColor = 'rgba(251,191,36,0.5)';
  }
}

function editActiveCustomerName(stationId) {
  const station = (appState.stations || []).find(s => s.id === stationId);
  if (!station || station.status === 'available') return;
  const newName = prompt(`Edit Nama Pelanggan (${station.name}):`, station.customerName || '');
  if (newName === null) return;
  const clean = newName.trim() || 'Tamu';
  station.customerName = clean;
  renderStations();
  syncToServer();
  showToast(`👤 Nama pelanggan di ${station.name} diubah menjadi "${clean}".`, 'success');
}

function saveBlackoutRemaining(stationId) {
  const station = (appState.stations || []).find(s => s.id === stationId);
  if (!station || station.status !== 'active') return;
  const now = Date.now();
  const remMs = (station.isPaused && station.pausedRemainingMs != null)
    ? station.pausedRemainingMs
    : Math.max(0, (station.endTime || 0) - now);
  const remMinutes = Math.ceil(remMs / 60000);
  if (remMinutes <= 0) {
    showToast('Tidak ada sisa waktu tersisa untuk disimpan.', 'warning');
    return;
  }
  const cust = station.customerName || 'Tamu';
  if (!confirm(`Simpan sisa waktu ${remMinutes} menit untuk ${cust} ke Booking & Jadwal (Mati Lampu) dan kosongkan ${station.name}?`)) return;

  if (!appState.bookings) appState.bookings = [];
  const nextDayStart = now + 24 * 3600000;
  appState.bookings.unshift({
    id: 'BLK-' + now.toString(36).toUpperCase(),
    customerName: cust,
    customerPhone: '',
    stationId: station.id,
    stationName: station.name,
    type: 'inplace',
    startTime: nextDayStart,
    endTime: nextDayStart + remMinutes * 60000,
    dpAmount: 0,
    totalPrice: 0,
    payStatus: 'paid',
    status: 'confirmed',
    notes: `⚡ Sisa waktu mati lampu (${remMinutes} menit) dari ${station.name}`
  });

  station.status = 'available';
  station.customerName = null;
  station.mode = null;
  station.packageName = null;
  station.lockedRentalFee = null;
  station.bankAlreadyRecorded = false;
  station.prepaidAmount = 0;
  station.prepaidMethod = null;
  station.stampAlreadyAwarded = false;
  station.startTime = null;
  station.endTime = null;
  station.durationMinutes = 0;
  station.orders = [];
  station.isPaused = false;
  station.pausedRemainingMs = null;
  station.alarmDismissed = false;
  station.warned5Min = false;

  syncToServer();
  renderStations();
  if (typeof renderBookingsTable === 'function') renderBookingsTable();
  showToast(`⚡ Sisa waktu ${remMinutes} menit untuk ${cust} disimpan ke Booking & Jadwal!`, 'success');
}

let currentCheckoutData = null;

function openCheckoutModal(stationId) {
  checkoutStationId = stationId;
  const station = appState.stations.find(s => s.id === stationId);
  if (!station) return;

  dismissAlarm(stationId);

  const now = Date.now();
  let durationMinutes = 0;
  let rentalFee = 0;

  if (station.mode === 'open') {
    const elapsedMs = (station.isPaused && station.pausedElapsedMs != null)
      ? station.pausedElapsedMs
      : Math.max(0, now - station.startTime);
    durationMinutes = Math.ceil(elapsedMs / (60 * 1000));
    const hours = durationMinutes / 60;
    // Gunakan lockedRentalFee jika kasir pernah pakai custom menit (agar harga tidak berubah)
    rentalFee = (station.lockedRentalFee != null) ? station.lockedRentalFee : Math.round(hours * station.hourlyRate);
  } else {
    durationMinutes = station.durationMinutes;
    const hours = durationMinutes / 60;
    let lockedFee = station.lockedRentalFee;
    if (lockedFee == null) {
      if (station.customerName) {
        const custLow = String(station.customerName || '').trim().toLowerCase();
        const matchedBk = (appState.bookings || []).find(b =>
          b.type === 'inplace' &&
          String(b.customerName || '').trim().toLowerCase() === custLow
        );
        if (matchedBk) {
          lockedFee = matchedBk.totalPrice || matchedBk.total_price || null;
        }
      }
      if (lockedFee == null) {
        if (station.hourlyRate >= 13000) {
          if (durationMinutes === 300) lockedFee = 70000;
          else if (durationMinutes === 180) lockedFee = 42000;
          else if (durationMinutes === 480) lockedFee = 112000;
          else if (durationMinutes === 540) lockedFee = 127000;
          else if (durationMinutes === 600) lockedFee = 140000;
        } else if (station.hourlyRate <= 10000) {
          if (durationMinutes === 300) lockedFee = 45000;
          else if (durationMinutes === 180) lockedFee = 27000;
          else if (durationMinutes === 480) lockedFee = 72000;
          else if (durationMinutes === 540) lockedFee = 82000;
          else if (durationMinutes === 600) lockedFee = 90000;
        }
      }
    }
    rentalFee = (lockedFee != null) ? lockedFee : Math.round(hours * station.hourlyRate);
  }

  const fnbOrders = station.orders || [];
  const fnbFee = fnbOrders.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const totalAmount = rentalFee + fnbFee;
  const prepaidAmount = Number(station.prepaidAmount || (station.bankAlreadyRecorded ? rentalFee : 0));
  const remainingDue = Math.max(0, totalAmount - prepaidAmount);

  const paySelect = document.getElementById('checkoutPaymentMethod');
  if (paySelect) {
    paySelect.value = station.paymentMethod || 'cash';
    onCheckoutPaymentMethodChange();
  }

  currentCheckoutData = {
    stationId: station.id,
    stationName: station.name,
    console: station.console,
    customerName: station.customerName || 'Tamu',
    mode: station.mode,
    packageName: station.packageName || null,
    startTime: station.startTime,
    endTime: now,
    durationMinutes,
    loyaltyBonusMinutes: station.loyaltyBonusMinutes || 0,
    hourlyRate: station.hourlyRate,
    rentalFee,
    orders: fnbOrders,
    fnbFee,
    totalAmount,
    prepaidAmount,
    remainingDue
  };

  document.getElementById('checkoutTitle').textContent = `Kasir & Pembayaran - ${station.name}`;
  document.getElementById('checkoutCustomer').textContent = currentCheckoutData.customerName;
  document.getElementById('checkoutDuration').textContent = station.packageName 
    ? `${station.packageName} (${durationMinutes} Mnt)` 
    : `${durationMinutes} Menit (${(durationMinutes / 60).toFixed(1)} Jam)`;
  document.getElementById('checkoutRentalFee').textContent = formatRp(rentalFee);
  document.getElementById('checkoutFnbFee').textContent = formatRp(fnbFee);
  document.getElementById('checkoutTotal').innerHTML = prepaidAmount > 0
    ? `${formatRp(totalAmount)} <div style="font-size:0.78rem; font-weight:600; margin-top:4px;"><span style="color:#4ade80;">✅ Sudah Bayar: ${formatRp(prepaidAmount)}</span> • <span style="color:#fbbf24;">⏳ Sisa Tagihan: ${formatRp(remainingDue)}</span></div>`
    : formatRp(totalAmount);

  const cashInput = document.getElementById('checkoutCash');
  cashInput.value = totalAmount;
  calculateChange();

  openModal('modalCheckout');
}

function calculateChange() {
  if (!currentCheckoutData) return;
  const cash = parseFloat(document.getElementById('checkoutCash').value) || 0;
  const change = cash - currentCheckoutData.totalAmount;
  const changeEl = document.getElementById('checkoutChange');

  if (change < 0) {
    changeEl.textContent = 'Kurang: ' + formatRp(Math.abs(change));
    changeEl.style.color = '#ef4444';
  } else {
    changeEl.textContent = formatRp(change);
    changeEl.style.color = '#10b981';
  }
}

function setQuickCash(amount) {
  if (!currentCheckoutData) return;
  let cashVal = 0;
  if (amount === 'exact') {
    cashVal = currentCheckoutData.totalAmount;
  } else {
    cashVal = amount;
  }
  document.getElementById('checkoutCash').value = cashVal;
  calculateChange();
}

function completeCheckout(andPrint = false) {
  if (!currentCheckoutData) return;

  const cash = parseFloat(document.getElementById('checkoutCash').value) || 0;
  if (cash < currentCheckoutData.totalAmount) {
    if (!confirm('Uang yang dibayarkan masih kurang! Lanjutkan tetap simpan?')) {
      return;
    }
  }

  const stObj = (appState.stations || []).find(s => s.id === currentCheckoutData.stationId);
  const prepaidAmt = Number(currentCheckoutData.prepaidAmount || 0);
  const remDue = Number(currentCheckoutData.remainingDue != null ? currentCheckoutData.remainingDue : currentCheckoutData.totalAmount);
  const payMethod = document.getElementById('checkoutPaymentMethod')?.value || 'cash';
  const rSplitMethod = document.getElementById('checkoutSplitRentalMethod')?.value || 'cash';
  const fSplitMethod = document.getElementById('checkoutSplitFnbMethod')?.value || 'transfer';
  const hasTransferInSplit = payMethod === 'split' && (rSplitMethod === 'transfer' || fSplitMethod === 'transfer');
  const bankChoice = (payMethod === 'transfer' || hasTransferInSplit) ? (document.getElementById('checkoutBankSelect')?.value || 'BCA') : '';

  let splitObj = {};
  if (payMethod === 'split' && prepaidAmt === 0) {
    splitObj = {
      dpAmount: currentCheckoutData.rentalFee,
      dpMethod: rSplitMethod,
      remainingAmount: currentCheckoutData.fnbFee,
      remainingMethod: fSplitMethod
    };
  } else if (prepaidAmt > 0) {
    splitObj = {
      dpAmount: prepaidAmt,
      dpMethod: (stObj && stObj.prepaidMethod) || 'transfer',
      remainingAmount: remDue,
      remainingMethod: payMethod
    };
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const sessionRefTime = (stObj && stObj.endTime) ? stObj.endTime : ((stObj && stObj.startTime) ? stObj.startTime : Date.now());
  const txDateIso = (sessionRefTime < startOfToday.getTime()) ? new Date(sessionRefTime).toISOString() : new Date().toISOString();

  const txRecord = {
    id: 'TX-' + Date.now().toString(36).toUpperCase(),
    date: txDateIso,
    ...currentCheckoutData,
    paymentMethod: payMethod,
    bankName: bankChoice,
    ...splitObj,
    cashReceived: cash,
    changeAmount: Math.max(0, cash - remDue)
  };
  if (payMethod === 'transfer') {
    if (stObj && stObj.bankAlreadyRecorded && remDue > 0) {
      recordBankDeposit(bankChoice || 'BCA', remDue, `Sisa Tambahan ${currentCheckoutData.customerName}`);
    } else if (!stObj || !stObj.bankAlreadyRecorded) {
      recordBankDeposit(bankChoice || 'BCA', currentCheckoutData.totalAmount, `Walk-in ${currentCheckoutData.customerName}`);
    }
  } else if (hasTransferInSplit) {
    const splitTransferAmt = (rSplitMethod === 'transfer' ? Number(currentCheckoutData.rentalFee || 0) : 0) +
                             (fSplitMethod === 'transfer' ? Number(currentCheckoutData.fnbFee || 0) : 0);
    if (splitTransferAmt > 0) {
      recordBankDeposit(bankChoice || 'BCA', splitTransferAmt, `Split ${currentCheckoutData.customerName}`);
    }
  }

  appState.history.unshift(txRecord);
  saveHistory();

  // Loyalty: tambah stempel otomatis (1 jam penuh = +1 stempel) hanya dari jam berbayar
  const cName = (currentCheckoutData.customerName || '').trim();
  const isPureReward = (currentCheckoutData.packageName || '').startsWith('Loyalty Reward');
  if (cName && cName.toLowerCase() !== 'tamu' && !isPureReward && Number(currentCheckoutData.rentalFee || 0) > 0 && (!stObj || !stObj.stampAlreadyAwarded)) {
    const bonusMin = Number(currentCheckoutData.loyaltyBonusMinutes || 0);
    const paidMinutes = Math.max(0, (Number(currentCheckoutData.durationMinutes) || 0) - bonusMin);
    const fullHours = Math.floor(paidMinutes / 60);
    if (fullHours > 0) {
      const cLow = cName.trim().toLowerCase();
      const matchedBk = (appState.bookings || []).find(b => (b.customerName || '').trim().toLowerCase() === cLow && b.customerPhone);
      const cPhone = currentCheckoutData.customerPhone || (matchedBk && matchedBk.customerPhone) || '';
      const cust = ensureLoyaltyCustomer(cName, cPhone);
      const isPs5 = String(currentCheckoutData.console || currentCheckoutData.stationName || '').toUpperCase().includes('PS5');
      if (isPs5) cust.stampsPs5 = (Number(cust.stampsPs5) || 0) + fullHours;
      else cust.stampsPs4 = (Number(cust.stampsPs4) || 0) + fullHours;
      cust.stamps = (Number(cust.stampsPs4) || 0) + (Number(cust.stampsPs5) || 0);
      cust.updatedAt = Date.now();
      addMemberStampLog(cust, fullHours, `Main ${isPs5 ? 'PS5' : 'PS4'} (${fullHours} jam berbayar)`);
      syncToServer();
      showToast(`⭐ +${fullHours} Stamp ${isPs5 ? 'PS5' : 'PS4'} untuk ${cust.name} (PS4: ${cust.stampsPs4} | PS5: ${cust.stampsPs5})`, 'success');
    }
  }

  const station = appState.stations.find(s => s.id === currentCheckoutData.stationId);
  if (station) {
    station.status = 'available';
    station.customerName = null;
    station.mode = null;
    station.packageName = null;
    station.lockedRentalFee = null;
    station.bankAlreadyRecorded = false;
    station.prepaidAmount = 0;
    station.prepaidMethod = null;
    station.stampAlreadyAwarded = false;
  station.bankAlreadyRecorded = false;
  station.prepaidAmount = 0;
  station.prepaidMethod = null;
  station.stampAlreadyAwarded = false;
    station.startTime = null;
    station.endTime = null;
    station.durationMinutes = 0;
    station.loyaltyBonusMinutes = 0;
    station.orders = [];
    station.alarmDismissed = false;
    station.warned5Min = false;
    station.isPaused = false;
    station.pauseTime = null;
    station.pausedRemainingMs = null;
    station.pausedElapsedMs = null;
    station.tvTurnedOff = false;
    appState.ringingStations.delete(station.id);
    saveStations();
  }

  closeModal('modalCheckout');
  renderStations();
  evaluateStations();
  renderHistoryTable();
  updateStatsHeader();

  showToast(`Transaksi ${txRecord.id} berhasil diselesaikan!`, 'success');

  if (andPrint) {
    showReceiptModal(txRecord);
  }
}

// ------------------------------------------
// MODAL: THERMAL RECEIPT PREVIEW & PRINT
// ------------------------------------------
function showReceiptModal(tx) {
  const container = document.getElementById('receiptPreview');
  if (!container) return;

  let fnbRows = '';
  if (tx.orders && tx.orders.length > 0) {
    fnbRows = `
      <div class="receipt-divider"></div>
      <div style="font-weight: 700; margin-bottom: 0.25rem;">Pesanan Makanan / Minuman:</div>
      ${tx.orders.map(o => `
        <div class="receipt-row">
          <span>${o.name} x${o.qty}</span>
          <span>${formatRp(o.price * o.qty)}</span>
        </div>
      `).join('')}
    `;
  }

  const isPS5 = String(item.console || '').toUpperCase().includes('PS5');
  const extRate = item.extendRate || (isPS5 ? 13000 : 9000);
  let extHours = Number(item.extendHours || 0);
  let extFee = Number(item.extendFee || 0);
  if (!extHours && item.notes) {
    const m = String(item.notes).match(/Overtime\s*\+(\d+)\s*jam/i);
    if (m) {
      extHours = parseInt(m[1], 10) || 0;
      extFee = extHours * extRate;
    }
  }
  const baseFee = Math.max(0, Number(item.rentalFee || 0) - extFee);

  container.innerHTML = `
    <div class="receipt-box" id="print-area">
      <div class="receipt-header">
        <h2>${appState.settings.shopName}</h2>
        <p style="font-size: 0.75rem;">${appState.settings.shopAddress}</p>
        <p style="font-size: 0.75rem;">Telp: ${appState.settings.shopPhone}</p>
      </div>

      <div class="receipt-row">
        <span>No. Struk:</span>
        <strong>${tx.id}</strong>
      </div>
      <div class="receipt-row">
        <span>Waktu:</span>
        <span>${formatDate(tx.date)} ${formatClock(tx.date)}</span>
      </div>
      <div class="receipt-row">
        <span>Pelanggan:</span>
        <span>${tx.customerName}</span>
      </div>
      <div class="receipt-row">
        <span>Unit Meja:</span>
        <strong>${tx.stationName}</strong>
      </div>

      <div class="receipt-divider"></div>

      <div class="receipt-row">
        <span>${tx.packageName ? `Sewa (${tx.packageName})` : `Rental (${tx.durationMinutes} mnt @ ${formatRp(tx.hourlyRate)}/j)`}</span>
        <span>${formatRp(tx.rentalFee)}</span>
      </div>

      ${fnbRows}

      <div class="receipt-divider"></div>

      <div class="receipt-row receipt-total">
        <span>TOTAL BAYAR:</span>
        <span>${formatRp(tx.totalAmount)}</span>
      </div>
      <div class="receipt-row">
        <span>Tunai:</span>
        <span>${formatRp(tx.cashReceived)}</span>
      </div>
      <div class="receipt-row">
        <span>Kembalian:</span>
        <span>${formatRp(tx.changeAmount)}</span>
      </div>

      <div class="receipt-footer">
        <p>${appState.settings.receiptFooter}</p>
        <p style="margin-top: 0.35rem; font-size: 0.65rem;">Sistem Billing PS by Antigravity</p>
      </div>
    </div>
  `;

  openModal('modalReceipt');
}

function printReceipt() {
  window.print();
}

// ------------------------------------------
// MODAL: ANDROID / MOBILE CONNECT
// ------------------------------------------
async function openMobileConnectModal() {
  const urlBox = document.getElementById('mobileIpUrl');
  let currentIp = window.location.hostname || '192.168.1.9';
  let port = window.location.port || '5000';

  if (window.location.protocol.startsWith('http')) {
    try {
      const res = await fetch('/api/ip');
      if (res.ok) {
        const d = await res.json();
        currentIp = d.ip;
        port = d.port;
      }
    } catch (e) {}
  }

  const fullUrl = `http://${currentIp}:${port}`;
  if (urlBox) {
    urlBox.textContent = fullUrl;
    urlBox.href = fullUrl;
  }
  openModal('modalMobileConnect');
}

// ==========================================
// 7. RIWAYAT & LAPORAN TRANSAKSI
// ==========================================

/**
 * Gabungkan daily rental history ke dalam tampilan tabel riwayat.
 * Daily rental yang statusnya 'returned' (sudah kembali) ikut ditampilkan.
 * Daily rental yang masih aktif tidak ditampilkan di sini.
 */
function getMergedHistory() {
  const regularHistory = (appState.history || []).map(r => ({ ...r, _isDailyRent: false }));
  // Ambil sewa harian yang sudah selesai (returned)
  const dailyHistory = (appState.dailyRentalHistory || []).map(r => ({
    ...r,
    _isDailyRent: true,
    type: 'daily_rent',
    // Normalize fields agar kompatibel dengan kolom tabel regular
    date: r.returnDate || r.startDate,
    stationName: `${r.console} - ${r.unitName || 'Harian'}`,
    durationMinutes: (r.durationDays || 1) * 24 * 60, // convert hari ke menit
    fnbFee: 0,
    paymentMethod: r.paymentMethod || 'cash',
    totalAmount: (r.rentalFee || 0) + (r.fineAmount || 0)
  }));
  // Merge dan sort by date descending
  return [...regularHistory, ...dailyHistory].sort((a, b) => new Date(b.date) - new Date(a.date));
}

function renderHistoryTable() {
  const tbody = document.getElementById('historyTableBody');
  if (!tbody) return;

  const masterEl = document.getElementById('checkAllHistory');
  if (masterEl) masterEl.checked = false;
  updateSelectedHistoryCount();

  const dateFilter = document.getElementById('historyDateFilter')?.value;
  let list = getMergedHistory();

  if (dateFilter) {
    list = list.filter(item => {
      const itemDate = new Date(item.date).toISOString().split('T')[0];
      return itemDate === dateFilter;
    });
  }

  if (list.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="10" style="text-align: center; padding: 2rem; color: var(--text-muted);">
          Belum ada data transaksi yang tercatat.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = list.map(item => {
    const isDailyRent = item.type === 'daily_rent';
    const badgeHtml = isDailyRent
      ? `<span style="font-size:0.7rem; background:rgba(234,179,8,0.2); color:#fbbf24; border-radius:4px; padding:1px 5px; margin-left:4px;">🛵 Harian</span>`
      : '';
    const durationLabel = isDailyRent
      ? `${item.durationDays || Math.round(item.durationMinutes / 1440)} Hari`
      : `${item.durationMinutes} Mnt`;
    const fnbLabel = isDailyRent
      ? (item.fineAmount ? `<span style="color:#f87171;font-size:0.78rem;">Denda: ${formatRp(item.fineAmount)}</span>` : '-')
      : formatRp(item.fnbFee || 0);

    // Tombol aksi
    const actionBtns = isDailyRent
      ? `<div style="display:flex;gap:0.3rem;align-items:center;flex-wrap:wrap;">
           <button class="btn btn-sm btn-outline" onclick="showDailyRentalReceipt('${item.id}', true)" title="Cetak Ulang Nota">🖨️ Nota</button>
           <button class="btn btn-sm btn-outline" onclick="sendDailyReceiptWA('${item.id}', true)" title="Kirim Nota ke WA" style="color:#22c55e;border-color:rgba(34,197,94,0.4);">📱 WA</button>
           <button class="btn btn-sm btn-danger" onclick="deleteSingleHistory('${item.id}')" title="Hapus" style="padding:0.3rem 0.6rem;">🗑️</button>
         </div>`
      : `<div style="display:flex;gap:0.35rem;align-items:center;">
           <button class="btn btn-sm btn-outline" onclick='showReceiptModal(${JSON.stringify(item)})' title="Cetak Ulang Struk">🖨️ Struk</button>
           <button class="btn btn-sm btn-danger" onclick="deleteSingleHistory('${item.id}')" title="Hapus transaksi ini" style="padding:0.3rem 0.6rem;">🗑️</button>
         </div>`;

    return `
    <tr>
      <td style="text-align:center;">
        <input type="checkbox" class="history-checkbox" value="${item.id}" onchange="updateSelectedHistoryCount()" style="width:16px;height:16px;cursor:pointer;">
      </td>
      <td><strong>${item.id}</strong>${badgeHtml}</td>
      <td>${formatDate(item.date)} ${formatClock(item.date)}</td>
      <td>${item.stationName}</td>
      <td>${item.customerName || '-'}</td>
      <td>${durationLabel}</td>
      <td>${formatRp(item.rentalFee)}</td>
      <td>${fnbLabel}</td>
      <td><strong style="color:#38bdf8;">${formatRp(item.totalAmount)}</strong>
        <button class="btn btn-sm pay-toggle-btn" data-id="${item.id}" data-daily="${isDailyRent}" style="margin-left:6px;padding:2px 7px;font-size:0.72rem;background:${String(item.paymentMethod || 'cash').toLowerCase() === 'transfer' ? 'rgba(167,139,250,0.2)' : 'rgba(56,189,248,0.15)'};color:${String(item.paymentMethod || 'cash').toLowerCase() === 'transfer' ? '#a78bfa' : '#38bdf8'};border:1px solid currentColor;border-radius:6px;cursor:pointer;" title="Klik untuk ubah Tunai / Transfer">${String(item.paymentMethod || 'cash').toLowerCase() === 'transfer' ? '🏦 Transfer' : '💵 Tunai'}</button>
      </td>
      <td>${actionBtns} <button class="btn btn-outline btn-sm hist-edit-btn" data-id="${item.id}" data-daily="${isDailyRent}" style="padding:2px 7px;font-size:0.74rem;margin-left:3px;" title="Edit Nominal / Nama">✏️</button></td>
    </tr>`;
  }).join('');

  // Event delegation untuk tombol Tunai/Transfer (hindari inline onclick dengan nested quotes)
  tbody.querySelectorAll('.pay-toggle-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      toggleHistoryPaymentMethod(btn.dataset.id, btn.dataset.daily === 'true');
    });
  });
  tbody.querySelectorAll('.hist-edit-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      editHistoryItem(btn.dataset.id, btn.dataset.daily === 'true');
    });
  });
}

function editHistoryItem(txId, isDailyRent) {
  const list = isDailyRent ? (appState.dailyRentalHistory || []) : (appState.history || []);
  const item = list.find(h => h.id === txId);
  if (!item) return;

  const newName = prompt('Nama Pelanggan:', item.customerName || '');
  if (newName === null) return;
  const newRentalRaw = prompt('Biaya Sewa (Rp):', String(item.rentalFee || 0));
  if (newRentalRaw === null) return;
  const newRental = parseInt(String(newRentalRaw).replace(/\D/g, ''), 10) || 0;

  const extraLabel = isDailyRent ? 'Denda / Tambahan (Rp):' : 'Biaya F&B (Rp):';
  const curExtra = isDailyRent ? (item.fineAmount || 0) : (item.fnbFee || 0);
  const newExtraRaw = prompt(extraLabel, String(curExtra));
  if (newExtraRaw === null) return;
  const newExtra = parseInt(String(newExtraRaw).replace(/\D/g, ''), 10) || 0;

  const curD = item.date ? new Date(item.date) : new Date();
  const pad = n => String(n).padStart(2, '0');
  const curDateStr = `${curD.getFullYear()}-${pad(curD.getMonth() + 1)}-${pad(curD.getDate())} ${pad(curD.getHours())}:${pad(curD.getMinutes())}`;
  const newDateRaw = prompt('Tanggal & Jam (YYYY-MM-DD HH:mm):', curDateStr);
  if (newDateRaw === null) return;
  const parsedDate = new Date(newDateRaw.trim().replace(' ', 'T'));
  if (!isNaN(parsedDate.getTime())) {
    item.date = parsedDate.toISOString();
  }

  item.customerName = newName.trim() || item.customerName;
  item.rentalFee = newRental;
  if (isDailyRent) item.fineAmount = newExtra;
  else item.fnbFee = newExtra;
  item.totalAmount = newRental + newExtra;

  saveLocalCopyOnly();
  syncToServer();
  renderHistoryTable();
  renderMonthlyFinancialReport();
  showToast(`✏️ Riwayat ${txId} diperbarui (Total: ${formatRp(item.totalAmount)})`, 'success');
}

function toggleHistoryPaymentMethod(txId, isDailyRent) {
  const list = isDailyRent ? (appState.dailyRentalHistory || []) : (appState.history || []);
  const item = list.find(h => h.id === txId);
  if (!item) return;
  const cur = String(item.paymentMethod || 'cash').toLowerCase();
  item.paymentMethod = cur === 'transfer' ? 'cash' : 'transfer';
  if (item.remainingAmount != null) item.remainingMethod = item.paymentMethod;
  if (item.paymentMethod === 'transfer') {
    const amtToRecord = item.remainingAmount != null ? Number(item.remainingAmount) : Number(item.totalAmount || item.rentalFee || 0);
    if (amtToRecord > 0) {
      const bank = pickBankPrompt(`Catat Transfer ${item.customerName || txId} (${formatRp(amtToRecord)})`);
      recordBankDeposit(bank, amtToRecord, `Transfer ${item.customerName || txId}`);
    }
  }
  saveLocalCopyOnly();
  syncToServer();
  renderHistoryTable();
  renderMonthlyFinancialReport();
  showToast(`Metode bayar ${txId} → ${item.paymentMethod === 'transfer' ? '🏦 Transfer' : '💵 Tunai'}`, 'success');
}

function toggleSelectAllHistory(masterEl) {
  const checkboxes = document.querySelectorAll('.history-checkbox');
  checkboxes.forEach(cb => { cb.checked = masterEl.checked; });
  updateSelectedHistoryCount();
}

function updateSelectedHistoryCount() {
  const checked = document.querySelectorAll('.history-checkbox:checked');
  const count = checked.length;
  const btn = document.getElementById('btnDeleteSelectedHistory');
  const masterEl = document.getElementById('checkAllHistory');

  if (btn) {
    if (count > 0) {
      btn.style.display = 'inline-flex';
      btn.textContent = `🗑️ Hapus yang Dipilih (${count})`;
    } else {
      btn.style.display = 'none';
    }
  }

  const all = document.querySelectorAll('.history-checkbox');
  if (masterEl && all.length > 0) {
    masterEl.checked = (checked.length === all.length);
  }
}

function deleteSingleHistory(txId) {
  // Cek apakah ID ini dari daily rental history atau regular history
  const isDailyRent = txId.startsWith('RNT-');
  if (isDailyRent) {
    const item = (appState.dailyRentalHistory || []).find(h => h.id === txId);
    const label = item ? `${item.id} (Sewa Harian - ${item.customerName || '-'})` : txId;
    if (confirm(`Hapus riwayat sewa harian ${label} dari laporan?`)) {
      appState.dailyRentalHistory = (appState.dailyRentalHistory || []).filter(h => h.id !== txId);
      saveDailyRentals();
      renderHistoryTable();
      renderDailyRentals();
      updateStatsHeader();
      showToast(`Riwayat sewa ${txId} berhasil dihapus.`, 'info');
    }
  } else {
    const item = appState.history.find(h => h.id === txId);
    const itemLabel = item ? `${item.id} (${item.stationName} - ${item.customerName || 'Tamu'})` : txId;
    if (confirm(`Hapus transaksi ${itemLabel} dari riwayat?`)) {
      appState.history = appState.history.filter(h => h.id !== txId);
      saveHistory();
      renderHistoryTable();
      updateStatsHeader();
      showToast(`Transaksi ${txId} berhasil dihapus.`, 'info');
    }
  }
}

function deleteSelectedHistory() {
  const checked = document.querySelectorAll('.history-checkbox:checked');
  const selectedIds = Array.from(checked).map(cb => cb.value);

  if (selectedIds.length === 0) {
    alert('Pilih setidaknya satu transaksi yang ingin dihapus.');
    return;
  }

  if (confirm(`Yakin ingin menghapus ${selectedIds.length} transaksi yang dipilih dari riwayat?`)) {
    const idSet = new Set(selectedIds);
    const dailyIds = [...idSet].filter(id => id.startsWith('RNT-'));
    const regularIds = [...idSet].filter(id => !id.startsWith('RNT-'));
    if (regularIds.length > 0) {
      appState.history = appState.history.filter(h => !regularIds.includes(h.id));
      saveHistory();
    }
    if (dailyIds.length > 0) {
      appState.dailyRentalHistory = (appState.dailyRentalHistory || []).filter(h => !dailyIds.includes(h.id));
      saveDailyRentals();
    }
    renderHistoryTable();
    renderDailyRentals();
    updateStatsHeader();

    const masterEl = document.getElementById('checkAllHistory');
    if (masterEl) masterEl.checked = false;
    updateSelectedHistoryCount();

    showToast(`${selectedIds.length} transaksi berhasil dihapus dari riwayat.`, 'info');
  }
}

function exportHistoryCSV() {
  const mergedList = getMergedHistory();
  if (mergedList.length === 0) {
    alert('Belum ada transaksi untuk diexport.');
    return;
  }

  const headers = ['ID Transaksi', 'Tipe', 'Tanggal', 'Jam', 'Meja / Unit', 'Pelanggan', 'Durasi', 'Biaya Rental', 'Biaya F&B / Denda', 'Total', 'Tunai', 'Kembalian'];
  const rows = mergedList.map(h => {
    const isDailyRent = h.type === 'daily_rent';
    return [
      h.id,
      isDailyRent ? 'Sewa Harian' : 'Rental Biasa',
      new Date(h.date).toLocaleDateString('id-ID'),
      new Date(h.date).toLocaleTimeString('id-ID'),
      `"${h.stationName}"`,
      `"${h.customerName || ''}"`,
      isDailyRent ? `${h.durationDays || 1} Hari` : `${h.durationMinutes} Menit`,
      h.rentalFee,
      isDailyRent ? (h.fineAmount || 0) : (h.fnbFee || 0),
      h.totalAmount,
      h.cashReceived || 0,
      h.changeAmount || 0
    ];
  });

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Laporan_Rental_PS_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function clearHistory() {
  if (confirm('Yakin ingin menghapus seluruh riwayat transaksi (rental biasa)? Tindakan ini tidak dapat dibatalkan.')) {
    appState.history = [];
    saveHistory();
    renderHistoryTable();
    updateStatsHeader();
    showToast('Seluruh riwayat rental biasa berhasil dihapus.', 'info');
  }
}

// ==========================================
// 7b. KALENDER LAPORAN KEUANGAN
// ==========================================
let calendarDate = new Date(); // tracks currently-viewed month
let calSelectedDateStr = null; // 'YYYY-MM-DD' of clicked cell

/** Switch between Tabel Transaksi and Kalender Pendapatan sub-views */
function switchHistoryView(view) {
  const tableView = document.getElementById('historyTableView');
  const calView   = document.getElementById('historyCalendarView');
  const btnTable  = document.getElementById('btnViewTable');
  const btnCal    = document.getElementById('btnViewCalendar');

  if (view === 'calendar') {
    if (tableView) tableView.style.display = 'none';
    if (calView)   calView.style.display   = 'block';
    if (btnTable)  btnTable.classList.remove('active');
    if (btnCal)    btnCal.classList.add('active');
    renderCalendar();
  } else {
    if (tableView) tableView.style.display = 'block';
    if (calView)   calView.style.display   = 'none';
    if (btnTable)  btnTable.classList.add('active');
    if (btnCal)    btnCal.classList.remove('active');
  }
}

/** Advance/retreat the viewed month by `offset` (+1 or -1) */
function navigateCalendar(offset) {
  calendarDate.setMonth(calendarDate.getMonth() + offset);
  calSelectedDateStr = null;
  renderCalendar();
}

/**
 * Returns an object keyed by 'YYYY-MM-DD' with
 * { total: number, count: number } for the given year/month.
 * Includes both regular history AND returned daily rentals.
 */
function getDailyRevenue(year, month) {
  const map = {};

  // Regular rental transactions
  (appState.history || []).forEach(tx => {
    const d = new Date(tx.date);
    if (d.getFullYear() !== year || d.getMonth() !== month) return;
    const key = `${year}-${String(month + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    if (!map[key]) map[key] = { total: 0, count: 0 };
    map[key].total += (tx.totalAmount || 0);
    map[key].count += 1;
  });

  // Daily rental transactions (returned) - berdasarkan tanggal pengembalian
  (appState.dailyRentalHistory || []).forEach(r => {
    const d = new Date(r.returnDate || r.startDate);
    if (d.getFullYear() !== year || d.getMonth() !== month) return;
    const key = `${year}-${String(month + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    if (!map[key]) map[key] = { total: 0, count: 0 };
    map[key].total += ((r.rentalFee || 0) + (r.fineAmount || 0));
    map[key].count += 1;
  });

  return map;
}

/** Build & render the calendar grid for calendarDate's month */
function renderCalendar() {
  const grid     = document.getElementById('calGrid');
  const label    = document.getElementById('calMonthLabel');
  const summary  = document.getElementById('calMonthSummary');
  if (!grid) return;

  const year  = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  // Month label
  const monthNames = ['Januari','Februari','Maret','April','Mei','Juni',
                      'Juli','Agustus','September','Oktober','November','Desember'];
  if (label) label.textContent = `${monthNames[month]} ${year}`;

  // Revenue data
  const revenueMap = getDailyRevenue(year, month);
  const totalMonth = Object.values(revenueMap).reduce((s, v) => s + v.total, 0);
  const txCount    = Object.values(revenueMap).reduce((s, v) => s + v.count, 0);
  if (summary) {
    summary.textContent = txCount > 0
      ? `Total bulan ini: ${formatRp(totalMonth)} dari ${txCount} transaksi`
      : 'Belum ada transaksi bulan ini';
  }

  // Build calendar cells
  const firstDay  = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const todayStr = new Date().toISOString().split('T')[0];

  let cells = '';

  // Leading empty cells
  for (let i = 0; i < firstDay; i++) {
    cells += `<div class="cal-day empty"></div>`;
  }

  // Date cells
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const data    = revenueMap[dateStr];
    const isToday = dateStr === todayStr;
    const isSelected = dateStr === calSelectedDateStr;

    let classes = 'cal-day';
    if (data)       classes += ' has-revenue';
    if (isToday)    classes += ' today';
    if (isSelected) classes += ' selected';

    const revenueHtml = data
      ? `<div class="cal-day-revenue">${formatRp(data.total)}</div>
         <div class="cal-day-txcount">${data.count} transaksi</div>`
      : '';

    const clickAttr = data
      ? `onclick="selectCalDay('${dateStr}')"`
      : '';

    cells += `
      <div class="${classes}" ${clickAttr} title="${dateStr}">
        <div class="cal-day-num">${d}</div>
        ${revenueHtml}
      </div>`;
  }

  grid.innerHTML = cells;

  // Re-render day detail if a date is already selected
  if (calSelectedDateStr) renderCalDayDetail(calSelectedDateStr);
}

/** Called when a revenue day cell is clicked */
function selectCalDay(dateStr) {
  calSelectedDateStr = dateStr;
  renderCalendar();        // re-render to update .selected class
  renderCalDayDetail(dateStr);
}

/** Render the detail table below the calendar for a specific date */
function renderCalDayDetail(dateStr) {
  const detailDiv  = document.getElementById('calDayDetail');
  const titleEl    = document.getElementById('calDayDetailTitle');
  const tbody      = document.getElementById('calDayTableBody');
  if (!detailDiv || !titleEl || !tbody) return;

  // Filter regular history
  const regularList = (appState.history || []).filter(tx => {
    const d = new Date(tx.date);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    return key === dateStr;
  });

  // Filter daily rental history (by returnDate)
  const dailyList = (appState.dailyRentalHistory || []).filter(r => {
    const d = new Date(r.returnDate || r.startDate);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    return key === dateStr;
  });

  const allList = [...regularList, ...dailyList];

  if (allList.length === 0) {
    detailDiv.style.display = 'none';
    return;
  }

  // Format date for title
  const [y, m, day] = dateStr.split('-');
  const monthNames = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const totalDay = allList.reduce((s, tx) => {
    if (tx.type === 'daily_rent' || tx.id?.startsWith('RNT-')) {
      return s + (tx.rentalFee || 0) + (tx.fineAmount || 0);
    }
    return s + (tx.totalAmount || 0);
  }, 0);
  titleEl.textContent = `Transaksi ${day} ${monthNames[parseInt(m)-1]} ${y}  —  Total: ${formatRp(totalDay)}`;

  tbody.innerHTML = allList.map(item => {
    const isDailyRent = item.id?.startsWith('RNT-');
    if (isDailyRent) {
      const total = (item.rentalFee || 0) + (item.fineAmount || 0);
      return `
      <tr>
        <td><strong>${item.id}</strong> <span style="font-size:0.7rem;background:rgba(234,179,8,0.2);color:#fbbf24;border-radius:4px;padding:1px 5px;">🛵 Harian</span></td>
        <td>${formatDate(item.returnDate || item.startDate)} ${formatClock(item.returnDate || item.startDate)}</td>
        <td>${item.console} - ${item.unitName || '-'}</td>
        <td>${item.customerName || '-'}</td>
        <td>${item.durationDays || 1} Hari</td>
        <td>${formatRp(item.rentalFee)}</td>
        <td>${item.fineAmount ? `<span style="color:#f87171;">Denda: ${formatRp(item.fineAmount)}</span>` : '-'}</td>
        <td><strong style="color: #38bdf8;">${formatRp(total)}</strong></td>
      </tr>`;
    }
    return `
    <tr>
      <td><strong>${item.id}</strong></td>
      <td>${formatDate(item.date)} ${formatClock(item.date)}</td>
      <td>${item.stationName}</td>
      <td>${item.customerName || '-'}</td>
      <td>${item.durationMinutes} Mnt</td>
      <td>${formatRp(item.rentalFee)}</td>
      <td>${formatRp(item.fnbFee || 0)}</td>
      <td><strong style="color: #38bdf8;">${formatRp(item.totalAmount)}</strong></td>
    </tr>`;
  }).join('');

  detailDiv.style.display = 'block';
  detailDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/** Close the day detail panel */
function closeCalDayDetail() {
  calSelectedDateStr = null;
  const detailDiv = document.getElementById('calDayDetail');
  if (detailDiv) detailDiv.style.display = 'none';
  renderCalendar(); // remove selected highlight
}

// ==========================================
// 8. MANAJEMEN MEJA & F&B
// ==========================================
function renderManageStationsTable() {
  const tbody = document.getElementById('manageStationsTableBody');
  if (!tbody) return;

  tbody.innerHTML = appState.stations.map((st, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td>
        <strong>${st.name}</strong>
        ${st.tvIp ? `<br><small style="color:#38bdf8;">📺 TV: ${escapeHtml(st.tvIp)} (${st.tvType || 'auto'})</small>` : ''}
      </td>
      <td><span class="station-badge-console">${st.console}</span></td>
      <td>${formatRp(st.hourlyRate)} / jam</td>
      <td>${st.isPaused ? '<span style="color:#f59e0b; font-weight:700;">⏸️ Dijeda</span>' : (st.status === 'available' ? '🟢 Tersedia' : '🔵 Digunakan')}</td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="openEditStationModal('${st.id}')">✏️ Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteStation('${st.id}')" ${st.status !== 'available' ? 'disabled title="Meja sedang aktif"' : ''}>🗑️ Hapus</button>
      </td>
    </tr>
  `).join('');
}

function openAddStationModal() {
  document.getElementById('editStationId').value = '';
  document.getElementById('editStationName').value = `Meja ${String(appState.stations.length + 1).padStart(2, '0')} - PS4`;
  document.getElementById('editStationConsole').value = 'PS4';
  document.getElementById('editStationRate').value = '8000';
  document.getElementById('stationModalTitle').textContent = 'Tambah Meja Rental Baru';

  const tvTypeEl = document.getElementById('editStationTvType');
  const tvIpEl = document.getElementById('editStationTvIp');
  const tvAutoOffEl = document.getElementById('editStationTvAutoOff');
  const tvStatusEl = document.getElementById('modalTvTestStatus');
  const tvScanEl = document.getElementById('modalTvScanResults');
  if (tvTypeEl) tvTypeEl.value = 'auto';
  if (tvIpEl) tvIpEl.value = '';
  if (tvAutoOffEl) tvAutoOffEl.checked = true;
  if (tvStatusEl) { tvStatusEl.style.display = 'none'; tvStatusEl.innerHTML = ''; }
  if (tvScanEl) { tvScanEl.style.display = 'none'; tvScanEl.innerHTML = ''; }

  openModal('modalEditStation');
}

function openEditStationModal(id) {
  const st = appState.stations.find(s => s.id === id);
  if (!st) return;

  document.getElementById('editStationId').value = st.id;
  document.getElementById('editStationName').value = st.name;
  document.getElementById('editStationConsole').value = st.console;
  document.getElementById('editStationRate').value = st.hourlyRate;
  document.getElementById('stationModalTitle').textContent = 'Edit Data Meja';

  const tvTypeEl = document.getElementById('editStationTvType');
  const tvIpEl = document.getElementById('editStationTvIp');
  const tvAutoOffEl = document.getElementById('editStationTvAutoOff');
  const tvStatusEl = document.getElementById('modalTvTestStatus');
  const tvScanEl = document.getElementById('modalTvScanResults');
  if (tvTypeEl) tvTypeEl.value = st.tvType || 'auto';
  if (tvIpEl) tvIpEl.value = st.tvIp || '';
  if (tvAutoOffEl) tvAutoOffEl.checked = st.tvAutoOff !== false;
  if (tvStatusEl) { tvStatusEl.style.display = 'none'; tvStatusEl.innerHTML = ''; }
  if (tvScanEl) { tvScanEl.style.display = 'none'; tvScanEl.innerHTML = ''; }

  openModal('modalEditStation');
}

function saveStationFromModal() {
  const id = document.getElementById('editStationId').value;
  const name = document.getElementById('editStationName').value.trim();
  const consoleType = document.getElementById('editStationConsole').value;
  const rate = parseInt(document.getElementById('editStationRate').value, 10);

  const tvType = document.getElementById('editStationTvType') ? document.getElementById('editStationTvType')?.value : 'auto';
  const tvIp = document.getElementById('editStationTvIp') ? document.getElementById('editStationTvIp')?.value.trim() : '';
  const tvAutoOff = document.getElementById('editStationTvAutoOff') ? document.getElementById('editStationTvAutoOff')?.checked : true;

  if (!name || isNaN(rate) || rate <= 0) {
    alert('Harap isi nama meja dan tarif per jam dengan benar.');
    return;
  }

  if (id) {
    const st = appState.stations.find(s => s.id === id);
    if (st) {
      st.name = name;
      st.console = consoleType;
      st.hourlyRate = rate;
      st.tvType = tvType;
      st.tvIp = tvIp;
      st.tvAutoOff = tvAutoOff;
    }
  } else {
    const newStation = {
      id: 'st-' + Date.now().toString(36),
      name,
      console: consoleType,
      hourlyRate: rate,
      status: 'available',
      tvType,
      tvIp,
      tvAutoOff
    };
    appState.stations.push(newStation);
  }

  saveStations();
  closeModal('modalEditStation');
  renderStations();
  renderManageStationsTable();
  showToast('Data meja & pengaturan Smart TV berhasil disimpan!', 'success');
}

function deleteStation(id) {
  const st = appState.stations.find(s => s.id === id);
  if (!st) return;
  if (st.status !== 'available') {
    alert('Meja ini sedang digunakan bermain dan tidak dapat dihapus!');
    return;
  }

  if (confirm(`Yakin ingin menghapus ${st.name}?`)) {
    appState.stations = appState.stations.filter(s => s.id !== id);
    saveStations();
    renderStations();
    renderManageStationsTable();
    showToast(`${st.name} dihapus.`, 'info');
  }
}

// F&B Management
function renderManageFnbTable() {
  const tbody = document.getElementById('manageFnbTableBody');
  if (!tbody) return;

  if (appState.fnb.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">
          Belum ada data menu makanan/minuman yang tersimpan.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = appState.fnb.map(f => `
    <tr>
      <td style="font-size: 1.25rem; text-align: center;">${f.icon || '🍿'}</td>
      <td><strong>${f.name}</strong></td>
      <td><span class="badge" style="background: rgba(56,189,248,0.15); color: #38bdf8; font-size: 0.78rem; padding: 0.2rem 0.5rem; border-radius: 4px;">${f.category}</span></td>
      <td><strong style="color: #4ade80;">${formatRp(f.price)}</strong></td>
      <td>
        <div style="display: flex; gap: 0.4rem; align-items: center;">
          <button class="btn btn-sm btn-outline" onclick="openEditFnbModal('${f.id}')" title="Edit Menu & Harga">
            ✏️ Edit
          </button>
          <button class="btn btn-sm btn-danger" onclick="deleteFnbItem('${f.id}')" title="Hapus Menu" style="padding: 0.35rem 0.6rem;">
            🗑️ Hapus
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openAddFnbModal() {
  const titleEl = document.getElementById('modalFnbTitle');
  const btnSave = document.getElementById('btnSaveFnb');
  const editIdEl = document.getElementById('editFnbId');

  if (titleEl) titleEl.textContent = '➕ Tambah Menu Makanan / Minuman / Stik';
  if (btnSave) btnSave.textContent = 'Simpan Menu';
  if (editIdEl) editIdEl.value = '';

  document.getElementById('newFnbName').value = '';
  document.getElementById('newFnbPrice').value = '';
  document.getElementById('newFnbCategory').value = 'Makanan';
  document.getElementById('newFnbIcon').value = '🍜';
  openModal('modalAddFnb');
}

function openEditFnbModal(id) {
  const item = appState.fnb.find(f => f.id === id);
  if (!item) return;

  const titleEl = document.getElementById('modalFnbTitle');
  const btnSave = document.getElementById('btnSaveFnb');
  const editIdEl = document.getElementById('editFnbId');

  if (titleEl) titleEl.textContent = `✏️ Edit Menu: ${item.name}`;
  if (btnSave) btnSave.textContent = '💾 Simpan Perubahan';
  if (editIdEl) editIdEl.value = id;

  document.getElementById('newFnbName').value = item.name || '';
  document.getElementById('newFnbPrice').value = item.price || '';
  document.getElementById('newFnbCategory').value = item.category || 'Makanan';
  document.getElementById('newFnbIcon').value = item.icon || '🍿';

  openModal('modalAddFnb');
}

function saveFnbItem() {
  const editId = document.getElementById('editFnbId')?.value;
  const name = document.getElementById('newFnbName').value.trim();
  const price = parseInt(document.getElementById('newFnbPrice').value, 10);
  const category = document.getElementById('newFnbCategory').value;
  const icon = document.getElementById('newFnbIcon').value.trim() || '🍿';

  if (!name || isNaN(price) || price < 0) {
    alert('Harap isi nama menu dan harga yang valid.');
    return;
  }

  if (editId) {
    const item = appState.fnb.find(f => f.id === editId);
    if (item) {
      item.name = name;
      item.price = price;
      item.category = category;
      item.icon = icon;
      showToast(`Menu "${name}" berhasil diperbarui!`, 'success');
    }
  } else {
    appState.fnb.push({
      id: 'fnb-' + Date.now().toString(36),
      name,
      price,
      category,
      icon
    });
    showToast(`Menu "${name}" berhasil ditambahkan!`, 'success');
  }

  saveFnb();
  closeModal('modalAddFnb');
  renderManageFnbTable();
}

function saveNewFnbItem() {
  saveFnbItem();
}

function deleteFnbItem(id) {
  const item = appState.fnb.find(f => f.id === id);
  const itemName = item ? item.name : 'ini';
  if (confirm(`Yakin ingin menghapus menu "${itemName}"?`)) {
    appState.fnb = appState.fnb.filter(f => f.id !== id);
    saveFnb();
    renderManageFnbTable();
    showToast('Menu berhasil dihapus.', 'info');
  }
}

// ==========================================
// 9. SETTINGS & BACKUP
// ==========================================
function loadSettingsToForm() {
  const s = appState.settings;
  document.getElementById('settingShopName').value = s.shopName || '';
  document.getElementById('settingShopAddress').value = s.shopAddress || '';
  document.getElementById('settingShopPhone').value = s.shopPhone || '';
  document.getElementById('settingReceiptFooter').value = s.receiptFooter || '';
  document.getElementById('settingAlarmTone').value = s.alarmTone || 'siren';
  document.getElementById('settingAlarmVolume').value = s.alarmVolume || 0.85;
  const durEl = document.getElementById('settingAlarmDurationSeconds');
  if (durEl) durEl.value = s.alarmDurationSeconds || 30;
  document.getElementById('settingSpeechAlert').checked = s.speechAlert !== false;
  document.getElementById('settingWarning5Min').checked = s.warning5Min !== false;
  const waEl = document.getElementById('settingOwnerWhatsApp');
  if (waEl) waEl.value = s.ownerWhatsApp || '';
}

function saveSettingsFromForm() {
  const durVal = parseInt(document.getElementById('settingAlarmDurationSeconds')?.value, 10);
  appState.settings = {
    shopName: document.getElementById('settingShopName').value.trim() || DEFAULT_SETTINGS.shopName,
    shopAddress: document.getElementById('settingShopAddress').value.trim() || DEFAULT_SETTINGS.shopAddress,
    shopPhone: document.getElementById('settingShopPhone').value.trim() || DEFAULT_SETTINGS.shopPhone,
    receiptFooter: document.getElementById('settingReceiptFooter').value.trim() || DEFAULT_SETTINGS.receiptFooter,
    alarmTone: document.getElementById('settingAlarmTone').value,
    alarmVolume: parseFloat(document.getElementById('settingAlarmVolume').value),
    alarmDurationSeconds: (!isNaN(durVal) && durVal > 0) ? durVal : 30,
    speechAlert: document.getElementById('settingSpeechAlert').checked,
    warning5Min: document.getElementById('settingWarning5Min').checked,
    ownerWhatsApp: (document.getElementById('settingOwnerWhatsApp')?.value || '').replace(/\D/g, '')
  };

  saveSettings();
  showToast('Pengaturan berhasil disimpan!', 'success');
}

function testCurrentAlarm() {
  soundEngine.init();
  const tone = document.getElementById('settingAlarmTone')?.value || appState.settings.alarmTone;
  const volEl = document.getElementById('settingAlarmVolume');
  const oldTone = appState.settings.alarmTone;
  const oldVol = appState.settings.alarmVolume;

  if (volEl) appState.settings.alarmVolume = parseFloat(volEl.value) || oldVol;
  appState.settings.alarmTone = tone;

  soundEngine.triggerAlarmSound();

  appState.settings.alarmTone = oldTone;
  appState.settings.alarmVolume = oldVol;

  if (document.getElementById('settingSpeechAlert')?.checked && 'speechSynthesis' in window) {
    setTimeout(() => {
      const u = new SpeechSynthesisUtterance('Tes suara alarm billing rental PS.');
      u.lang = 'id-ID';
      window.speechSynthesis.speak(u);
    }, 800);
  }
}

function exportBackupJSON() {
  const backup = {
    exportDate: new Date().toISOString(),
    stations: appState.stations,
    fnb: appState.fnb,
    history: appState.history,
    settings: appState.settings
  };

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup, null, 2));
  const dl = document.createElement('a');
  dl.setAttribute('href', dataStr);
  dl.setAttribute('download', `PlayHouseStation_Backup_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(dl);
  dl.click();
  document.body.removeChild(dl);
}

function importBackupJSON(fileInput) {
  const file = fileInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      if (data.stations && data.settings) {
        if (confirm('Import data ini akan menimpa data yang ada saat ini. Lanjutkan?')) {
          appState.stations = data.stations;
          appState.fnb = data.fnb || DEFAULT_FNB;
          appState.history = data.history || [];
          appState.settings = data.settings || DEFAULT_SETTINGS;

          saveStations();
          saveFnb();
          saveHistory();
          saveSettings();

          renderStations();
          renderHistoryTable();
          renderManageStationsTable();
          renderManageFnbTable();
          loadSettingsToForm();
          updateStatsHeader();

          showToast('Data berhasil dipulihkan dari file backup!', 'success');
        }
      } else {
        alert('Format file JSON tidak sesuai.');
      }
    } catch (err) {
      alert('Gagal membaca file JSON backup.');
    }
  };
  reader.readAsText(file);
}

// ==========================================
// 10. NAVIGATION, TOAST & FILTERS
// ==========================================
function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tabId);
  });

  document.querySelectorAll('.tab-content').forEach(c => {
    c.style.display = (c.id === tabId) ? 'block' : 'none';
  });

  if (tabId === 'tabHistory') {
    renderHistoryTable();
    renderLaporanKeuangan();
    // If calendar view is currently shown, re-render it too
    const calView = document.getElementById('historyCalendarView');
    if (calView && calView.style.display !== 'none') renderCalendar();
  } else if (tabId === 'tabDailyRent') {
    renderDailyRentals();
  } else if (tabId === 'tabBooking') {
    renderBookingTab();
  } else if (tabId === 'tabManage') {
    renderManageStationsTable();
    renderManageFnbTable();
  } else if (tabId === 'tabSettings') {
    loadSettingsToForm();
  }
}

function setStationFilter(filterType) {
  appState.activeFilter = filterType;
  document.querySelectorAll('.filter-pill').forEach(pill => {
    pill.classList.toggle('active', pill.dataset.filter === filterType);
  });
  renderStations();
}

function resetFilters() {
  appState.activeFilter = 'all';
  appState.searchQuery = '';
  const searchInput = document.getElementById('searchStationInput');
  if (searchInput) searchInput.value = '';
  document.querySelectorAll('.filter-pill').forEach(p => p.classList.toggle('active', p.dataset.filter === 'all'));
  renderStations();
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ==========================================
// 10b. SEWA PS HARIAN (RENTAL BAWA PULANG)
// ==========================================
let currentDailyView = 'active'; // 'active' or 'history'
let currentDailyConsole = 'PS4'; // 'PS4' or 'PS5'
let selectedDailyDays = 1;
let selectedDailyPackage = null;

function switchDailyRentSubView(view) {
  currentDailyView = view;
  const activeView = document.getElementById('dailyRentActiveView');
  const historyView = document.getElementById('dailyRentHistoryView');
  const btnActive = document.getElementById('btnDailyViewActive');
  const btnHistory = document.getElementById('btnDailyViewHistory');

  if (view === 'active') {
    if (activeView) activeView.style.display = 'block';
    if (historyView) historyView.style.display = 'none';
    if (btnActive) { btnActive.classList.add('btn-primary'); btnActive.classList.remove('btn-secondary'); }
    if (btnHistory) { btnHistory.classList.add('btn-secondary'); btnHistory.classList.remove('btn-primary'); }
  } else {
    if (activeView) activeView.style.display = 'none';
    if (historyView) historyView.style.display = 'block';
    if (btnActive) { btnActive.classList.add('btn-secondary'); btnActive.classList.remove('btn-primary'); }
    if (btnHistory) { btnHistory.classList.add('btn-primary'); btnHistory.classList.remove('btn-secondary'); }
  }
  renderDailyRentals();
}

const DAILY_PS5_UNITS = [
  'PS5 Slim Digital CFI-2018 (E4560110T10533971)',
  'PS5 Slim Disc CFI-2118 (F55801GNH10251046)'
];

function populateDailyPs5UnitSelector() {
  const wrap = document.getElementById('dailyPs5UnitSelector');
  const sel = document.getElementById('dailyPs5UnitSelect');
  const unitInput = document.getElementById('dailyUnitName');
  if (!wrap || !sel) return;

  const activeRentals = (appState.dailyRentals || []).filter(r => r.status === 'active');
  let firstAvailable = null;

  sel.innerHTML = DAILY_PS5_UNITS.map(unit => {
    const rented = activeRentals.find(r => r.unitName === unit);
    const label = rented ? `${unit} — [Sedang Disewa: ${rented.customerName}]` : `${unit} — [Tersedia]`;
    if (!rented && !firstAvailable) firstAvailable = unit;
    return `<option value="${escapeHtml(unit)}">${escapeHtml(label)}</option>`;
  }).join('');

  if (firstAvailable && unitInput && (!unitInput.value || DAILY_PS5_UNITS.includes(unitInput.value))) {
    sel.value = firstAvailable;
    unitInput.value = firstAvailable;
  } else if (unitInput && DAILY_PS5_UNITS.includes(unitInput.value)) {
    sel.value = unitInput.value;
  }
}

function onSelectDailyPs5Unit() {
  const sel = document.getElementById('dailyPs5UnitSelect');
  const unitInput = document.getElementById('dailyUnitName');
  if (sel && unitInput) {
    unitInput.value = sel.value;
  }
}

function selectDailyConsole(consoleType) {
  currentDailyConsole = consoleType;
  const btnPS4 = document.getElementById('btnConsolePS4');
  const btnPS5 = document.getElementById('btnConsolePS5');
  const ps5Wrap = document.getElementById('dailyPs5UnitSelector');

  if (consoleType === 'PS4') {
    if (btnPS4) { btnPS4.className = 'btn btn-primary'; }
    if (btnPS5) { btnPS5.className = 'btn btn-outline'; }
    if (ps5Wrap) { ps5Wrap.style.display = 'none'; }
  } else {
    if (btnPS4) { btnPS4.className = 'btn btn-outline'; }
    if (btnPS5) { btnPS5.className = 'btn btn-primary'; }
    if (ps5Wrap) {
      ps5Wrap.style.display = 'block';
      populateDailyPs5UnitSelector();
    }
  }

  // Render paket tarif sesuai konsol
  renderDailyPackageButtons();
}

function renderDailyPackageButtons() {
  const container = document.getElementById('dailyPackageButtons');
  if (!container) return;

  const tariff = DAILY_TARIFFS[currentDailyConsole] || DAILY_TARIFFS.PS4;
  container.innerHTML = tariff.packages.map((pkg, idx) => `
    <div class="daily-pkg-btn ${selectedDailyDays === pkg.days ? 'active' : ''}" 
         id="dailyPkgBtn_${idx}" 
         onclick="selectDailyPackage(${pkg.days}, ${pkg.price}, ${idx})">
      <span class="daily-pkg-btn-title">${pkg.title}</span>
      <span class="daily-pkg-btn-price">${formatRp(pkg.price)}</span>
      <span class="daily-pkg-btn-saving">${pkg.saving}</span>
    </div>
  `).join('');

  // Default select 1 Hari if not chosen
  if (!selectedDailyPackage) {
    selectDailyPackage(tariff.packages[0].days, tariff.packages[0].price, 0);
  }
}

function selectDailyPackage(days, price, idx) {
  selectedDailyDays = days;
  selectedDailyPackage = { days, price };

  document.querySelectorAll('.daily-pkg-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === idx);
  });

  const customInput = document.getElementById('dailyCustomDays');
  if (customInput) customInput.value = '';

  const feeInput = document.getElementById('dailyRentalFee');
  if (feeInput) feeInput.value = price;

  recalculateDailyDueDate();
}

function handleDailyCustomDays(val) {
  const num = parseInt(val, 10);
  if (!isNaN(num) && num > 0) {
    selectedDailyDays = num;
    selectedDailyPackage = null;
    document.querySelectorAll('.daily-pkg-btn').forEach(btn => btn.classList.remove('active'));

    const tariff = DAILY_TARIFFS[currentDailyConsole] || DAILY_TARIFFS.PS4;
    let fee = num * tariff.dailyRate;
    const match = tariff.packages.find(p => p.days === num);
    if (match) fee = match.price;

    const feeInput = document.getElementById('dailyRentalFee');
    if (feeInput) feeInput.value = fee;

    recalculateDailyDueDate();
  }
}

function recalculateDailyDueDate() {
  const startInput = document.getElementById('dailyStartDate');
  const dueInput = document.getElementById('dailyDueDate');
  if (!startInput || !dueInput) return;

  const startVal = startInput.value ? new Date(startInput.value).getTime() : Date.now();
  const dueTime = startVal + (selectedDailyDays * 24 * 60 * 60 * 1000);

  const d = new Date(dueTime);
  const pad = n => String(n).padStart(2, '0');
  dueInput.value = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDaysHours(ms) {
  if (ms <= 0) return '0 Jam';
  const totalHours = Math.floor(ms / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days > 0) {
    return `${days} Hari ${hours} Jam`;
  }
  return `${hours} Jam`;
}

function openNewDailyRentModal() {
  document.getElementById('dailyRentEditId').value = '';
  document.getElementById('modalDailyRentTitle').textContent = '🛵 Form Sewa PS Harian (Bawa Pulang)';
  document.getElementById('dailyUnitName').value = '';
  document.getElementById('dailyCustomerName').value = '';
  document.getElementById('dailyCustomerPhone').value = '';
  document.getElementById('dailyCustomerAddress').value = '';
  if (document.getElementById('dailyGuaranteeNumber1')) document.getElementById('dailyGuaranteeNumber1').value = '';
  if (document.getElementById('dailyGuaranteeType2')) document.getElementById('dailyGuaranteeType2').value = 'SIM A / C Aktif';
  if (document.getElementById('dailyGuaranteeNumber2')) document.getElementById('dailyGuaranteeNumber2').value = '';
  document.getElementById('dailyPaymentStatus').value = 'Lunas';
  const dpmNew = document.getElementById('dailyPaymentMethod');
  if (dpmNew) dpmNew.value = 'cash';
  document.getElementById('dailyNotes').value = '';

  document.getElementById('itemConsole').checked = true;
  document.getElementById('itemController').checked = true;
  document.getElementById('itemHdmi').checked = true;
  document.getElementById('itemPower').checked = true;
  document.getElementById('itemCharge').checked = true;
  document.getElementById('itemBag').checked = true;

  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const nowStr = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  document.getElementById('dailyStartDate').value = nowStr;

  selectedDailyPackage = null;
  selectDailyConsole('PS4');
  selectDailyPackage(1, 100000, 0);

  openModal('modalDailyRentForm');
}

function openEditDailyRentModal(id) {
  const item = (appState.dailyRentals || []).find(r => r.id === id);
  if (!item) return;

  document.getElementById('dailyRentEditId').value = item.id;
  document.getElementById('modalDailyRentTitle').textContent = `✏️ Edit Sewa PS Harian - ${item.id}`;
  document.getElementById('dailyUnitName').value = item.unitName || '';
  document.getElementById('dailyCustomerName').value = item.customerName || '';
  document.getElementById('dailyCustomerPhone').value = item.customerPhone || '';
  document.getElementById('dailyCustomerAddress').value = item.customerAddress || '';
  if (document.getElementById('dailyGuaranteeNumber1')) document.getElementById('dailyGuaranteeNumber1').value = item.guaranteeNumber1 || item.guaranteeNumber || '';
  if (document.getElementById('dailyGuaranteeType2')) document.getElementById('dailyGuaranteeType2').value = item.guaranteeType2 || 'SIM A / C Aktif';
  if (document.getElementById('dailyGuaranteeNumber2')) document.getElementById('dailyGuaranteeNumber2').value = item.guaranteeNumber2 || '';
  selectDailyConsole(item.console || 'PS4');
  selectedDailyDays = item.durationDays || 1;

  document.getElementById('dailyPaymentStatus').value = item.paymentStatus || 'Lunas';
  const dpmEdit = document.getElementById('dailyPaymentMethod');
  if (dpmEdit) dpmEdit.value = item.paymentMethod || 'cash';
  document.getElementById('dailyRentalFee').value = item.rentalFee || 0;
  document.getElementById('dailyNotes').value = item.notes || '';

  const pad = n => String(n).padStart(2, '0');
  if (item.startDate) {
    const s = new Date(item.startDate);
    document.getElementById('dailyStartDate').value = `${s.getFullYear()}-${pad(s.getMonth()+1)}-${pad(s.getDate())}T${pad(s.getHours())}:${pad(s.getMinutes())}`;
  }
  if (item.dueDate) {
    const d = new Date(item.dueDate);
    document.getElementById('dailyDueDate').value = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  const eq = item.equipment || {};
  document.getElementById('itemConsole').checked = eq.console !== false;
  document.getElementById('itemController').checked = eq.controllers !== false;
  document.getElementById('itemHdmi').checked = eq.hdmi !== false;
  document.getElementById('itemPower').checked = eq.power !== false;
  document.getElementById('itemCharge').checked = eq.charge !== false;
  document.getElementById('itemBag').checked = eq.bag !== false;

  openModal('modalDailyRentForm');
}

function saveDailyRental() {
  const editId = document.getElementById('dailyRentEditId').value;
  const customerName = document.getElementById('dailyCustomerName').value.trim();
  const customerPhone = document.getElementById('dailyCustomerPhone').value.trim();
  const customerAddress = document.getElementById('dailyCustomerAddress').value.trim();
  const unitName = document.getElementById('dailyUnitName').value.trim() || `${currentDailyConsole} Harian`;

  // Ambil data jaminan ganda (baru) atau fallback ke lama
  const guaranteeNumber1 = (document.getElementById('dailyGuaranteeNumber1') || {}).value?.trim() || '';
  const guaranteeType2 = (document.getElementById('dailyGuaranteeType2') || {}).value || 'SIM A / C Aktif';
  const guaranteeNumber2 = (document.getElementById('dailyGuaranteeNumber2') || {}).value?.trim() || '';
  // Combined label for display
  const guaranteeType = `KTP Asli + ${guaranteeType2}`;
  const guaranteeNumber = guaranteeNumber1;

  const startDateVal = document.getElementById('dailyStartDate').value;
  const dueDateVal = document.getElementById('dailyDueDate').value;
  const fee = parseInt(document.getElementById('dailyRentalFee').value, 10);
  const paymentStatus = document.getElementById('dailyPaymentStatus').value;
  const paymentMethod = document.getElementById('dailyPaymentMethod')?.value || 'cash';
  const notes = document.getElementById('dailyNotes').value.trim();

  if (!customerName || !customerPhone) {
    alert('Harap isi Nama Lengkap dan No. WhatsApp/HP penyewa!');
    return;
  }
  if (!guaranteeNumber1) {
    alert('Harap isi Nomor NIK KTP penyewa (Jaminan 1 wajib diisi)!');
    return;
  }
  if (!guaranteeNumber2) {
    alert('Harap isi Nomor SIM/STNK/BPKB penyewa (Jaminan 2 wajib diisi)!');
    return;
  }
  if (isNaN(fee) || fee <= 0) {
    alert('Harap masukkan total biaya sewa yang valid!');
    return;
  }

  const equipment = {
    console: document.getElementById('itemConsole').checked,
    controllers: document.getElementById('itemController').checked,
    hdmi: document.getElementById('itemHdmi').checked,
    power: document.getElementById('itemPower').checked,
    charge: document.getElementById('itemCharge').checked,
    bag: document.getElementById('itemBag').checked
  };

  const startDate = startDateVal ? new Date(startDateVal).toISOString() : new Date().toISOString();
  const dueDate = dueDateVal ? new Date(dueDateVal).toISOString() : new Date(Date.now() + selectedDailyDays * 86400000).toISOString();

  if (!appState.dailyRentals) appState.dailyRentals = [];

  if (editId) {
    const idx = appState.dailyRentals.findIndex(r => r.id === editId);
    if (idx !== -1) {
      appState.dailyRentals[idx] = {
        ...appState.dailyRentals[idx],
        console: currentDailyConsole,
        unitName,
        paymentMethod,
        customerName,
        customerPhone,
        customerAddress,
        guaranteeType,
        guaranteeNumber,
        guaranteeNumber1,
        guaranteeType2,
        guaranteeNumber2,
        startDate,
        dueDate,
        durationDays: selectedDailyDays,
        rentalFee: fee,
        paymentStatus,
        equipment,
        notes
      };
      showToast(`Data sewa ${editId} berhasil diperbarui!`, 'success');
    }
  } else {
    const newRent = {
      id: 'RNT-' + Date.now().toString(36).toUpperCase(),
      paymentMethod,
      console: currentDailyConsole,
      unitName,
      customerName,
      customerPhone,
      customerAddress,
      guaranteeType,
      guaranteeNumber,
      guaranteeNumber1,
      guaranteeType2,
      guaranteeNumber2,
      startDate,
      dueDate,
      durationDays: selectedDailyDays,
      rentalFee: fee,
      paymentStatus,
      equipment,
      notes,
      createdAt: Date.now(),
      status: 'active'
    };
    const chkDaily = document.getElementById('useDailyStampClaimCheck');
    if (chkDaily && chkDaily.checked) {
      const custLoy = findDailyLoyalty(customerName, customerPhone);
      if (custLoy) {
        const isPs5Unit = String(newRent.console || newRent.unitName || '').toUpperCase().includes('PS5');
        const sType = document.getElementById('dailyClaimStampType')?.value || (isPs5Unit ? 'PS5' : 'PS4');
        const cost = (sType === 'PS4' && isPs5Unit) ? 15 : 10;
        const avail = sType === 'PS5' ? Number(custLoy.stampsPs5 || 0) : Number(custLoy.stampsPs4 || 0);
        if (avail >= cost) {
          if (sType === 'PS5') custLoy.stampsPs5 -= cost;
          else custLoy.stampsPs4 -= cost;
          custLoy.stamps = Number(custLoy.stampsPs4 || 0) + Number(custLoy.stampsPs5 || 0);
          custLoy.updatedAt = Date.now();
          addMemberStampLog(custLoy, -cost, `Klaim Gratis 1 Hari ${isPs5Unit ? 'PS5' : 'PS4'} (pakai Stamp Harian ${sType})`);
          const claimMode = document.getElementById('dailyClaimModeSelect')?.value || 'free_only';
          if (claimMode === 'free_only') {
            newRent.durationDays = 1;
            newRent.rentalFee = 0;
            newRent.paymentStatus = 'Lunas';
            newRent.stampAwarded = true;
            newRent.dueDate = new Date(new Date(newRent.startDate).getTime() + 86400000).toISOString();
          } else {
            newRent.durationDays = (Number(newRent.durationDays) || 1) + 1;
            newRent.dueDate = new Date(new Date(newRent.dueDate).getTime() + 86400000).toISOString();
          }
          showToast(`🎁 Klaim Gratis 1 Hari (-${cost} Stamp Harian ${sType}) diterapkan!`, 'success');
        }
      }
    }
    appState.dailyRentals.unshift(newRent);
    showToast(`Sewa harian baru untuk ${customerName} berhasil disimpan!`, 'success');
  }

  saveDailyRentals();
  closeModal('modalDailyRentForm');
  renderDailyRentals();
}

function getDailyExtendInfo(item) {
  const isPS5 = String(item?.console || '').toUpperCase().includes('PS5');
  const extRate = Number(item?.extendRate || (isPS5 ? 13000 : 9000));
  let extHours = Number(item?.extendHours || 0);
  let extFee = Number(item?.extendFee || 0);
  if (!extHours && item?.notes) {
    const m = String(item.notes).match(/Overtime\s*\+(\d+)\s*jam/i);
    if (m) {
      extHours = parseInt(m[1], 10) || 0;
      extFee = extHours * extRate;
    }
  }
  const baseFee = Math.max(0, Number(item?.rentalFee || 0) - extFee);
  return { extHours, extRate, extFee, baseFee };
}

function renderDailyRentals() {
  const activeTbody = document.getElementById('dailyRentActiveTableBody');
  const historyTbody = document.getElementById('dailyRentHistoryTableBody');
  if (!activeTbody && !historyTbody) return;

  const q = (document.getElementById('dailyRentSearchInput')?.value || '').toLowerCase().trim();
  const now = Date.now();

  const activeList = appState.dailyRentals || [];
  const historyList = appState.dailyRentalHistory || [];

  // Update Stats
  const activeCount = activeList.length;
  let dueCount = 0;
  activeList.forEach(r => {
    const due = new Date(r.dueDate).getTime();
    if (due - now <= 24 * 3600 * 1000) dueCount++;
  });

  const totalIncome = [...activeList, ...historyList].reduce((sum, r) => sum + (r.rentalFee || 0) + (r.fineAmount || 0), 0);

  const statActiveEl = document.getElementById('statDailyActiveCount');
  const statDueEl = document.getElementById('statDailyDueCount');
  const statIncomeEl = document.getElementById('statDailyTotalIncome');
  const badgeActiveEl = document.getElementById('dailyActiveBadgeCount');
  const badgeHistoryEl = document.getElementById('dailyHistoryBadgeCount');

  if (statActiveEl) statActiveEl.textContent = `${activeCount} Unit`;
  if (statDueEl) statDueEl.textContent = `${dueCount} Unit`;
  if (statIncomeEl) statIncomeEl.textContent = formatRp(totalIncome);
  if (badgeActiveEl) badgeActiveEl.textContent = activeCount;
  if (badgeHistoryEl) badgeHistoryEl.textContent = historyList.length;

  const filteredActive = activeList.filter(r => {
    if (!q) return true;
    return (r.customerName || '').toLowerCase().includes(q) ||
           (r.customerPhone || '').toLowerCase().includes(q) ||
           (r.unitName || '').toLowerCase().includes(q) ||
           (r.id || '').toLowerCase().includes(q);
  });

  const filteredHistory = historyList.filter(r => {
    if (!q) return true;
    return (r.customerName || '').toLowerCase().includes(q) ||
           (r.customerPhone || '').toLowerCase().includes(q) ||
           (r.unitName || '').toLowerCase().includes(q) ||
           (r.id || '').toLowerCase().includes(q);
  });

  // Render Active Table
  if (activeTbody) {
    if (filteredActive.length === 0) {
      activeTbody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
            Belum ada unit yang sedang disewa harian saat ini.<br>
            <button class="btn btn-primary btn-sm" onclick="openNewDailyRentModal()" style="margin-top: 0.75rem;">
              ➕ Buat Sewa Unit Baru
            </button>
          </td>
        </tr>
      `;
    } else {
      activeTbody.innerHTML = filteredActive.map(item => {
        const dueTime = new Date(item.dueDate).getTime();
        const diffMs = dueTime - now;

        let statusBadge = '';
        if (diffMs < 0) {
          statusBadge = `<span class="daily-status-badge daily-status-overdue">🔴 Terlambat ${formatDaysHours(Math.abs(diffMs))}</span>`;
        } else if (diffMs <= 24 * 3600 * 1000) {
          statusBadge = `<span class="daily-status-badge daily-status-due-today">🟡 Sisa ${formatDaysHours(diffMs)} (Jatuh Tempo!)</span>`;
        } else {
          statusBadge = `<span class="daily-status-badge daily-status-active">🟢 Sisa ${formatDaysHours(diffMs)}</span>`;
        }

        let payBadge = '';
        if (item.paymentStatus === 'Lunas') {
          payBadge = `<span class="badge" style="background: rgba(74, 222, 128, 0.15); color: #4ade80;">Lunas</span>`;
        } else if (item.paymentStatus === 'DP') {
          payBadge = `<span class="badge" style="background: rgba(245, 158, 11, 0.2); color: #fbbf24;">DP</span>`;
        } else {
          payBadge = `<span class="badge" style="background: rgba(239, 68, 68, 0.2); color: #f87171;">Belum Bayar</span>`;
        }

        const consoleColor = item.console === 'PS5' ? '#38bdf8' : '#60a5fa';

        return `
          <tr>
            <td><strong>${item.id}</strong></td>
            <td>
              <span class="badge" style="background: rgba(56, 189, 248, 0.15); color: ${consoleColor}; font-weight: 700;">${item.console}</span>
              <div style="font-size: 0.82rem; color: #cbd5e1; margin-top: 0.15rem;">${item.unitName || '-'}</div>
            </td>
            <td>
              <strong>${item.customerName}</strong>
              <div style="font-size: 0.8rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.35rem; margin-top: 0.15rem;">
                <span>📞 ${item.customerPhone}</span>
              </div>
            </td>
            <td>
              <span style="font-size: 0.85rem; color: #cbd5e1;">${item.guaranteeType || '-'}</span>
              ${item.guaranteeNumber ? `<div style="font-size: 0.75rem; color: var(--text-muted);">${item.guaranteeNumber}</div>` : ''}
            </td>
            <td>
              <strong>${item.durationDays} Hari${getDailyExtendInfo(item).extHours > 0 ? ` + ${getDailyExtendInfo(item).extHours} Jam` : ''}</strong>
              <div style="font-size: 0.8rem; color: #38bdf8; font-weight: 700;">${formatRp(item.rentalFee)}</div>
            </td>
            <td>
              <div style="font-size: 0.82rem;">${formatDate(item.startDate)} ${formatClock(item.startDate)}</div>
            </td>
            <td>
              <div style="font-size: 0.82rem; margin-bottom: 0.25rem;">${formatDate(item.dueDate)} ${formatClock(item.dueDate)}</div>
              ${statusBadge}
            </td>
            <td>
              <div>${payBadge}</div>
            </td>
            <td>
              <div style="display: flex; gap: 0.35rem; align-items: center; flex-wrap: wrap;">
                <button class="btn btn-sm btn-warning" onclick="extendDailyRental('${item.id}')" title="Tambah Durasi Sewa (Otomatis Tambah Biaya)" style="padding: 0.3rem 0.6rem; font-weight: 700;">
                  ⏱️ + Hari
                </button>
                <button class="btn btn-sm btn-success" onclick="openReturnDailyRentModal('${item.id}')" title="Selesai & Kembalikan Unit" style="padding: 0.3rem 0.6rem;">
                  ✅ Selesai
                </button>
                <button class="btn btn-sm btn-outline" onclick="openWhatsAppReminder('${item.id}')" title="Kirim Pengingat WhatsApp" style="color: #22c55e; border-color: rgba(34,197,94,0.4); padding: 0.3rem 0.5rem;">
                  💬 WA
                </button>
                <button class="btn btn-sm btn-outline" onclick="showDailyRentalReceipt('${item.id}')" title="Cetak Surat Perjanjian & Bukti Sewa" style="padding: 0.3rem 0.5rem;">
                  📄 Surat
                </button>
                <button class="btn btn-sm btn-outline" onclick="extendDailyRentalHours('${item.id}')" title="Tambah Overtime / Per Jam" style="padding: 0.3rem 0.5rem; color: #38bdf8; border-color: rgba(56,189,248,0.4);">
                  ⏱️ + Jam
                </button>
                <button class="btn btn-sm btn-secondary" onclick="openEditDailyRentModal('${item.id}')" title="Edit Data" style="padding: 0.3rem 0.5rem;">
                  ✏️
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteDailyRental('${item.id}', false)" title="Hapus" style="padding: 0.3rem 0.5rem;">
                  🗑️
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  // Render History Table
  if (historyTbody) {
    if (filteredHistory.length === 0) {
      historyTbody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align: center; padding: 2rem; color: var(--text-muted);">
            Belum ada data riwayat pengembalian sewa harian.
          </td>
        </tr>
      `;
    } else {
      historyTbody.innerHTML = filteredHistory.map(item => `
        <tr>
          <td><strong>${item.id}</strong></td>
          <td>
            <span class="badge" style="background: rgba(56, 189, 248, 0.15); color: #38bdf8;">${item.console}</span>
            <div style="font-size: 0.8rem; color: #cbd5e1;">${item.unitName || '-'}</div>
          </td>
          <td>
            <strong>${item.customerName}</strong>
            <div style="font-size: 0.78rem; color: var(--text-muted);">${item.customerPhone}</div>
          </td>
          <td>${item.durationDays} Hari</td>
          <td>${formatDate(item.startDate)}</td>
          <td>${formatDate(item.returnDate || item.dueDate)}</td>
          <td>
            <strong style="color: #4ade80;">${formatRp((item.rentalFee || 0) + (item.fineAmount || 0))}</strong>
            ${item.fineAmount ? `<div style="font-size: 0.72rem; color: #f87171;">(Denda: ${formatRp(item.fineAmount)})</div>` : ''}
          </td>
          <td>
            <span style="font-size: 0.8rem; color: #94a3b8;">${item.returnNotes || 'Kondisi baik & lengkap'}</span>
          </td>
          <td>
            <div style="display: flex; gap: 0.35rem; align-items: center;">
              <button class="btn btn-sm btn-outline" onclick="showDailyRentalReceipt('${item.id}', true)" title="Cetak / Buka Bukti Sewa">
                📄 Surat
              </button>
              <button class="btn btn-sm btn-danger" onclick="deleteDailyRental('${item.id}', true)" title="Hapus dari riwayat" style="padding: 0.3rem 0.5rem;">
                🗑️
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }
  }
}

/**
 * Hitung denda keterlambatan sewa harian secara otomatis:
 * - PS4: Rp 10.000 / jam
 * - PS5: Rp 13.000 / jam
 * - Dihitung flat dan dibulatkan ke atas per jam berjalan:
 *   Contoh: telat 50 menit -> denda 1 jam (PS4: 10.000, PS5: 13.000)
 *   Contoh: telat 1 jam 20 menit -> denda 2 jam (PS4: 20.000, PS5: 26.000)
 * - Jika keterlambatan melewati 24 jam, dihitung sebagai tambahan 1 hari sewa (atau kelipatannya).
 */
function calculateDailyRentPenalty(item) {
  if (!item || !item.dueDate) {
    return { isLate: false, inTolerance: true, totalMinutes: 0, lateHours: 0, hourlyRate: 10000, dailyRate: 100000, fine: 0, breakdownText: 'Tepat waktu', timeDesc: '0 menit' };
  }

  const now = Date.now();
  const dueTime = new Date(item.dueDate).getTime();
  const diffMs = now - dueTime;

  const isPS5 = (item.console || '').toUpperCase().includes('PS5');
  const hourlyRate = isPS5 ? 13000 : 10000;
  const tariff = DAILY_TARIFFS[isPS5 ? 'PS5' : 'PS4'] || DAILY_TARIFFS.PS4;
  const dailyRate = tariff.dailyRate || (isPS5 ? 200000 : 100000);

  if (diffMs <= 0) {
    return {
      isLate: false,
      inTolerance: true,
      totalMinutes: 0,
      lateHours: 0,
      hourlyRate,
      dailyRate,
      fine: 0,
      breakdownText: 'Unit belum jatuh tempo (Tepat waktu)',
      timeDesc: '0 menit'
    };
  }

  const totalMinutes = Math.floor(diffMs / 60000);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const timeDesc = h > 0 ? `${h} jam ${m} menit` : `${m} menit`;

  let lateHours = 0;
  let fine = 0;
  let breakdownText = '';
  const inTolerance = totalMinutes <= 20;

  if (inTolerance) {
    lateHours = 0;
    fine = 0;
    breakdownText = `Terlambat ${timeDesc} (Masih dalam batas toleransi 20 menit, Denda: Rp 0)`;
  } else {
    // Lewat dari 20 menit: pembulatan ke atas per jam
    const lateMinutesBeyondTolerance = totalMinutes - 20;
    lateHours = Math.ceil(lateMinutesBeyondTolerance / 60);

    if (lateHours <= 24) {
      fine = lateHours * hourlyRate;
      breakdownText = `Terlambat ${timeDesc} (Melewati toleransi 20 menit, terhitung denda ${lateHours} jam x ${formatRp(hourlyRate)}/jam = ${formatRp(fine)})`;
    } else {
      const extraDays = Math.ceil(lateHours / 24);
      fine = extraDays * dailyRate;
      breakdownText = `Terlambat ${timeDesc} (${lateHours} jam denda / lewat 24 jam, dihitung tambahan ${extraDays} hari sewa x ${formatRp(dailyRate)} = ${formatRp(fine)})`;
    }
  }

  return {
    isLate: true,
    inTolerance,
    totalMinutes,
    timeDesc,
    lateHours,
    hourlyRate,
    dailyRate,
    fine,
    breakdownText
  };
}

function openReturnDailyRentModal(id) {
  const item = (appState.dailyRentals || []).find(r => r.id === id);
  if (!item) return;

  document.getElementById('returnRentId').value = item.id;
  const penalty = calculateDailyRentPenalty(item);

  let lateHtml = '';
  if (penalty.isLate) {
    if (penalty.fine === 0) {
      lateHtml = `
        <div style="background: rgba(234, 179, 8, 0.15); border: 1px solid rgba(234, 179, 8, 0.4); border-radius: 6px; padding: 0.6rem 0.8rem; margin-top: 0.5rem; color: #facc15;">
          <div style="font-weight: 700; font-size: 0.92rem;">⏱️ Lewat Jadwal: ${penalty.timeDesc} (Dalam Toleransi 20 Menit)</div>
          <div style="font-size: 0.82rem; color: #fef08a; margin-top: 0.2rem;">
            Unit melewati jam pengembalian tetapi masih dalam batas toleransi 20 menit (Denda: Rp 0).
          </div>
        </div>
      `;
    } else {
      lateHtml = `
        <div style="background: rgba(239, 68, 68, 0.15); border: 1px solid rgba(239, 68, 68, 0.4); border-radius: 6px; padding: 0.6rem 0.8rem; margin-top: 0.5rem; color: #f87171;">
          <div style="font-weight: 700; font-size: 0.92rem;">⚠️ Terlambat: ${penalty.timeDesc} (${penalty.lateHours} Jam Denda)!</div>
          <div style="font-size: 0.82rem; color: #fca5a5; margin-top: 0.2rem;">
            ${penalty.breakdownText}
          </div>
        </div>
      `;
    }
  } else {
    lateHtml = `
      <div style="background: rgba(34, 197, 94, 0.12); border: 1px solid rgba(34, 197, 94, 0.3); border-radius: 6px; padding: 0.45rem 0.75rem; margin-top: 0.5rem; color: #4ade80; font-size: 0.85rem; font-weight: 600;">
        ✅ Pengembalian tepat waktu (Tidak ada denda keterlambatan).
      </div>
    `;
  }

  document.getElementById('returnRentSummary').innerHTML = `
    <div style="background: rgba(15, 23, 42, 0.4); padding: 0.85rem; border-radius: 8px; font-size: 0.88rem;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.3rem;">
        <span>Penyewa:</span> <strong>${item.customerName} (${item.customerPhone})</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.3rem;">
        <span>Konsol & Unit:</span> <strong>${item.console} - ${item.unitName}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.3rem;">
        <span>Jatuh Tempo:</span> <span>${formatDate(item.dueDate)} ${formatClock(item.dueDate)}</span>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span>Biaya Sewa Awal:</span> <strong style="color: #38bdf8;">${formatRp(item.rentalFee)}</strong>
      </div>
      ${lateHtml}
    </div>
  `;

  document.getElementById('chkReturnConsole').checked = true;
  document.getElementById('chkReturnControllers').checked = true;
  document.getElementById('chkReturnCables').checked = true;
  document.getElementById('chkReturnGuarantee').checked = true;

  // Set nilai denda awal otomatis (namun bebas diedit manual oleh kasir)
  const fineInput = document.getElementById('returnFineAmount');
  if (fineInput) {
    fineInput.value = penalty.fine;
  }

  // Tampilkan hint di bawah input denda manual
  const hintEl = document.getElementById('returnFineCalculationHint');
  if (hintEl) {
    if (!penalty.isLate) {
      hintEl.innerHTML = `💡 <em>Unit tepat waktu (denda Rp 0). Anda dapat mengetik nominal denda manual di atas jika ada kerusakan/kehilangan kelengkapan.</em>`;
    } else if (penalty.fine === 0) {
      hintEl.innerHTML = `💡 <em>Unit terlambat ${penalty.timeDesc} tetapi masih dalam batas toleransi 20 menit (denda Rp 0). Anda tetap dapat mengubah nominal secara manual di atas jika diperlukan.</em>`;
    } else {
      hintEl.innerHTML = `💡 <em>Denda terhitung otomatis: ${formatRp(penalty.fine)} (${penalty.breakdownText}). Anda dapat mengubah nominal ini secara manual di atas jika ada penyesuaian/diskon.</em>`;
    }
  }

  document.getElementById('returnNotes').value = !penalty.isLate
    ? 'Unit kembali tepat waktu dalam kondisi lengkap & normal.'
    : (penalty.fine === 0
        ? `Unit kembali lewat ${penalty.timeDesc} (masih dalam toleransi 20 menit, denda Rp 0).`
        : `Unit kembali terlambat ${penalty.timeDesc}. Denda: ${formatRp(penalty.fine)}.`);

  const remGroup = document.getElementById('returnRemainingPayGroup');
  if (remGroup) {
    const pStatus = String(item.paymentStatus || '').toLowerCase();
    if (pStatus === 'dp' || pStatus === 'belum bayar') {
      const defaultDp = pStatus === 'dp' ? (String(item.console || '').includes('PS4') ? 50000 : 100000) : 0;
      const dpAmt = item.dpAmount != null ? Number(item.dpAmount) : Math.min(defaultDp, item.rentalFee || 0);
      const sisa = Math.max(0, (item.rentalFee || 0) - dpAmt);
      const txtEl = document.getElementById('returnRemainingAmountText');
      if (txtEl) txtEl.textContent = formatRp(sisa);
      const selEl = document.getElementById('returnRemainingMethod');
      if (selEl) selEl.value = 'cash';
      remGroup.style.display = 'block';
    } else {
      remGroup.style.display = 'none';
    }
  }

  openModal('modalDailyRentReturn');
}

function extendDailyRental(id) {
  const item = (appState.dailyRentals || []).find(r => r.id === id);
  if (!item) return;

  const tariff = DAILY_TARIFFS[item.console] || DAILY_TARIFFS.PS4;
  const dailyRate = tariff.dailyRate || 100000;

  const input = prompt(
    `Tambah durasi sewa untuk ${item.customerName} (${item.console}):\n` +
    `Tarif tambahan: ${formatRp(dailyRate)} / hari\n` +
    `Masukkan jumlah hari tambahan:`,
    '1'
  );
  if (input === null) return;

  const extraDays = parseInt(input, 10);
  if (isNaN(extraDays) || extraDays <= 0) {
    showToast('Jumlah hari tambahan harus angka lebih dari 0.', 'error');
    return;
  }

  const extraFee = extraDays * dailyRate;
  item.durationDays = (Number(item.durationDays) || 0) + extraDays;
  item.rentalFee = (Number(item.rentalFee) || 0) + extraFee;
  item.dueDate = new Date(new Date(item.dueDate).getTime() + extraDays * 24 * 60 * 60 * 1000).toISOString();

  syncToServer();
  renderDailyRentals();
  showToast(
    `Durasi ditambah +${extraDays} Hari (+${formatRp(extraFee)}). Total sekarang: ${item.durationDays} Hari (${formatRp(item.rentalFee)}).`,
    'success'
  );
}

function extendDailyRentalHours(id) {
  const item = (appState.dailyRentals || []).find(r => r.id === id);
  if (!item) return;

  const isPS5 = (item.console || '').toUpperCase().includes('PS5');
  const hourlyRate = isPS5 ? 13000 : 9000;

  const input = prompt(
    `Tambah overtime per jam untuk ${item.customerName} (${item.console}):\n` +
    `Tarif overtime: ${formatRp(hourlyRate)} / jam\n` +
    `Masukkan jumlah jam tambahan:`,
    '1'
  );
  if (input === null) return;

  const extraHours = parseInt(input, 10);
  if (isNaN(extraHours) || extraHours <= 0) {
    showToast('Jumlah jam tambahan harus angka lebih dari 0.', 'error');
    return;
  }

  const extraFee = extraHours * hourlyRate;
  item.extendHours = (Number(item.extendHours) || 0) + extraHours;
  item.extendFee = (Number(item.extendFee) || 0) + extraFee;
  item.extendRate = hourlyRate;
  item.rentalFee = (Number(item.rentalFee) || 0) + extraFee;
  item.dueDate = new Date(new Date(item.dueDate).getTime() + extraHours * 3600000).toISOString();
  const otNote = `Overtime +${extraHours} jam (${formatRp(extraFee)})`;
  item.notes = item.notes ? `${item.notes} | ${otNote}` : otNote;

  syncToServer();
  renderDailyRentals();
  showToast(
    `Overtime +${extraHours} Jam (+${formatRp(extraFee)}) ditambahkan! Total biaya sekarang: ${formatRp(item.rentalFee)}.`,
    'success'
  );
}

function confirmReturnDailyRental() {
  const id = document.getElementById('returnRentId').value;
  const item = (appState.dailyRentals || []).find(r => r.id === id);
  if (!item) return;

  // Baca nominal denda (mendukung input manual kasir)
  const fineVal = document.getElementById('returnFineAmount').value;
  const fine = parseInt(fineVal, 10);
  const finalFine = isNaN(fine) || fine < 0 ? 0 : fine;
  const returnNotes = document.getElementById('returnNotes').value.trim();

  let splitPayment = {};
  const pStatus = String(item.paymentStatus || '').toLowerCase();
  if (pStatus === 'dp' || pStatus === 'belum bayar') {
    const defaultDp = pStatus === 'dp' ? (String(item.console || '').includes('PS4') ? 50000 : 100000) : 0;
    const dpAmount = item.dpAmount != null ? Number(item.dpAmount) : Math.min(defaultDp, item.rentalFee || 0);
    const remainingAmount = Math.max(0, (item.rentalFee || 0) - dpAmount);
    const dpMethod = String(item.paymentMethod || (item.fromOnlineBooking ? 'transfer' : 'cash')).toLowerCase();
    const remainingMethod = document.getElementById('returnRemainingMethod')?.value || 'cash';
    splitPayment = {
      paymentStatus: 'Lunas',
      dpAmount,
      dpMethod,
      remainingAmount,
      remainingMethod,
      paymentMethod: remainingMethod
    };
  }

  const completedRecord = {
    ...item,
    ...splitPayment,
    status: 'returned',
    returnDate: new Date().toISOString(),
    fineAmount: finalFine,
    returnNotes
  };

  if (!appState.dailyRentalHistory) appState.dailyRentalHistory = [];
  appState.dailyRentalHistory.unshift(completedRecord);
  if (typeof awardDailyRentalStamps === 'function') awardDailyRentalStamps(completedRecord);

  appState.dailyRentals = appState.dailyRentals.filter(r => r.id !== id);

  saveDailyRentals();
  closeModal('modalDailyRentReturn');
  renderDailyRentals();
  renderHistoryTable();
  updateStatsHeader();

  showToast(`Unit sewa ${item.unitName} milik ${item.customerName} berhasil dikembalikan! Total: ${formatRp((item.rentalFee || 0) + finalFine)}`, 'success');
}

function deleteDailyRental(id, isHistory = false) {
  if (confirm(`Yakin ingin menghapus data sewa ${id}? Tindakan ini tidak dapat dibatalkan.`)) {
    if (isHistory) {
      appState.dailyRentalHistory = (appState.dailyRentalHistory || []).filter(r => r.id !== id);
    } else {
      appState.dailyRentals = (appState.dailyRentals || []).filter(r => r.id !== id);
    }
    saveDailyRentals();
    renderDailyRentals();
    renderHistoryTable();
    updateStatsHeader();
    showToast(`Data sewa ${id} berhasil dihapus.`, 'info');
  }
}

function openWhatsAppReminder(id) {
  const item = (appState.dailyRentals || []).find(r => r.id === id);
  if (!item) return;

  let phone = (item.customerPhone || '').replace(/[^0-9]/g, '');
  if (phone.startsWith('0')) {
    phone = '62' + phone.slice(1);
  }
  if (!phone) {
    alert('Nomor WhatsApp penyewa belum diisi atau tidak valid!');
    return;
  }

  const shopName = appState.settings.shopName || 'PlayHouseStation Billing';
  const dueDateStr = `${formatDate(item.dueDate)} pukul ${formatClock(item.dueDate)}`;
  const penalty = calculateDailyRentPenalty(item);

  const consoleName = item.console || 'PlayStation';
  const unitName = item.unitName || 'Unit';

  let msg = '';
  if (penalty.isLate) {
    if (penalty.fine === 0) {
      // Telat tetapi masih dalam batas toleransi 20 menit
      msg =
        `Halo Kak *${item.customerName}*, kami dari *${shopName}* 🎮\n\n` +
        `⚠️ *PEMBERITAHUAN WAKTU PENGEMBALIAN UNIT*\n` +
        `Masa sewa konsol *${consoleName} (${unitName})* telah melewati waktu pengembalian pada *${dueDateStr}* (lewat *${penalty.timeDesc}*).\n\n` +
        `Saat ini unit masih dalam *masa batas toleransi 20 menit* (Denda: *Rp 0*).\n` +
        `Mohon segera mengembalikan unit konsol beserta seluruh kelengkapannya sebelum batas waktu toleransi 20 menit berakhir agar tidak dikenakan denda keterlambatan.\n\n` +
        `📌 *Ketentuan Denda Keterlambatan:*\n` +
        `• Toleransi keterlambatan maksimal 20 menit dari jam pengembalian yang disepakati.\n` +
        `• Keterlambatan pengembalian dikenakan denda *Rp 10.000/jam (PS4)* dan *Rp 13.000/jam (PS5)* dengan sistem pembulatan ke atas setiap melewati batas 20 menit.\n` +
        `• Jika melewati 24 jam, dihitung sebagai *tambahan 1 hari sewa*.\n\n` +
        `Jaminan Anda (KTP Asli Wajib + Dokumen Pendukung) akan kami kembalikan utuh setelah unit dicek dalam kondisi lengkap & normal. Terima kasih! 🙏`;
    } else {
      // Telat melewati batas toleransi 20 menit
      msg =
        `Halo Kak *${item.customerName}*, kami dari *${shopName}* 🎮\n\n` +
        `⚠️ *PEMBERITAHUAN KETERLAMBATAN PENGEMBALIAN UNIT*\n` +
        `Masa sewa konsol *${consoleName} (${unitName})* telah *LEWAT JATUH TEMPO* sejak *${dueDateStr}*.\n\n` +
        `📊 *Status Keterlambatan Saat Ini:*\n` +
        `• Durasi Keterlambatan : *${penalty.timeDesc}* (terhitung denda *${penalty.lateHours} jam*)\n` +
        `• Tarif Denda : *${formatRp(penalty.hourlyRate)} / jam*\n` +
        `• *TOTAL ESTIMASI DENDA SAAT INI : ${formatRp(penalty.fine)}*\n` +
        `  (${penalty.breakdownText})\n\n` +
        `📌 *Ketentuan Denda Keterlambatan:*\n` +
        `• Toleransi keterlambatan maksimal 20 menit dari jam pengembalian yang disepakati.\n` +
        `• Keterlambatan pengembalian dikenakan denda *Rp 10.000/jam (PS4)* dan *Rp 13.000/jam (PS5)* dengan sistem pembulatan ke atas setiap melewati batas 20 menit.\n` +
        `• Jika melewati 24 jam, dihitung sebagai *tambahan 1 hari sewa*.\n\n` +
        `Mohon untuk segera mengembalikan unit konsol beserta seluruh kelengkapannya (stik controller, kabel HDMI, kabel power, charger, dan tas) ke rental agar denda tidak terus bertambah.\n` +
        `Jaminan Anda (KTP Asli Wajib + Dokumen Pendukung) akan kami kembalikan utuh setelah unit dicek dalam kondisi lengkap & normal. Terima kasih! 🙏`;
    }
  } else {
    // Pesan jika BELUM JATUH TEMPO (Pengingat)
    msg =
      `Halo Kak *${item.customerName}*, kami dari *${shopName}* 🎮\n\n` +
      `Mengingatkan bahwa masa sewa konsol *${consoleName} (${unitName})* akan jatuh tempo pada:\n` +
      `🗓️ *${dueDateStr}*\n\n` +
      `Mohon dipersiapkan unit konsol serta seluruh kelengkapannya (stik controller, kabel HDMI, kabel power, charger, dan tas) untuk pengembalian tepat waktu.\n\n` +
      `📋 *Ketentuan Pengembalian & Denda:*\n` +
      `• Toleransi keterlambatan maksimal 20 menit dari jam pengembalian yang disepakati.\n` +
      `• Keterlambatan pengembalian dikenakan denda *Rp 10.000/jam (PS4)* dan *Rp 13.000/jam (PS5)* dengan sistem pembulatan ke atas setiap melewati batas 20 menit.\n` +
      `• Jika melewati 24 jam, dihitung sebagai *tambahan 1 hari sewa*.\n\n` +
      `Jaminan Anda (KTP Asli Wajib + Dokumen Pendukung) akan kami kembalikan utuh saat unit dicek dalam kondisi lengkap & normal. Terima kasih banyak! 🙏🎮`;
  }

  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

/** Variabel global untuk menyimpan ID sewa yang sedang dibuka di modal receipt */
let _currentDailyReceiptId = null;
let _currentDailyReceiptIsHistory = false;

function showDailyRentalReceipt(id, isHistory = false) {
  _currentDailyReceiptId = id;
  _currentDailyReceiptIsHistory = isHistory;

  const list = isHistory ? (appState.dailyRentalHistory || []) : (appState.dailyRentals || []);
  const item = list.find(r => r.id === id);
  if (!item) return;

  const container = document.getElementById('dailyReceiptPreview');
  if (!container) return;

  const eq = item.equipment || {};
  const eqList = [];
  if (eq.console !== false) eqList.push('1x Unit Konsol PS');
  if (eq.controllers !== false) eqList.push('2x Stik Controller Original');
  if (eq.hdmi !== false) eqList.push('1x Kabel HDMI');
  if (eq.power !== false) eqList.push('1x Kabel Power');
  if (eq.charge !== false) eqList.push('1x Kabel Charger Stik');
  if (eq.bag !== false) eqList.push('1x Box / Tas Pelindung');

  // Tampilkan jaminan (baru 2 dokumen atau lama)
  const jaminan1Label = item.guaranteeNumber1
    ? `KTP Asli (NIK: ${item.guaranteeNumber1})`
    : `${item.guaranteeType || 'KTP Asli'} (${item.guaranteeNumber || '-'})`;
  const jaminan2Html = item.guaranteeType2
    ? `<div style="display:flex;justify-content:space-between;"><span>Jaminan 2:</span> <strong>${item.guaranteeType2} (${item.guaranteeNumber2 || '-'})</strong></div>`
    : '';

  const isPS5 = String(item.console || '').toUpperCase().includes('PS5');
  const extRate = item.extendRate || (isPS5 ? 13000 : 9000);
  let extHours = Number(item.extendHours || 0);
  let extFee = Number(item.extendFee || 0);
  if (!extHours && item.notes) {
    const m = String(item.notes).match(/Overtime\s*\+(\d+)\s*jam/i);
    if (m) {
      extHours = parseInt(m[1], 10) || 0;
      extFee = extHours * extRate;
    }
  }
  const baseFee = Math.max(0, Number(item.rentalFee || 0) - extFee);

  container.innerHTML = `
    <div class="receipt-box" id="print-area" style="font-family: monospace; font-size: 0.85rem; line-height: 1.4;">
      <div class="receipt-header" style="text-align: center; border-bottom: 1px dashed #000; padding-bottom: 0.5rem; margin-bottom: 0.5rem;">
        <h2 style="font-size: 1.15rem; font-weight: 800; margin: 0;">${appState.settings.shopName || 'PlayHouseStation Billing'}</h2>
        <p style="margin: 0.2rem 0; font-size: 0.75rem;">${appState.settings.shopAddress || ''}</p>
        <p style="margin: 0; font-size: 0.75rem;">WhatsApp/Telp: ${appState.settings.shopPhone || ''}</p>
        <div style="font-weight: 800; margin-top: 0.4rem; text-transform: uppercase;">SURAT BUKTI SEWA PS HARIAN</div>
      </div>

      <div style="display: flex; justify-content: space-between; margin-bottom: 0.2rem;">
        <span>No. Transaksi:</span> <strong>${item.id}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.2rem;">
        <span>Tanggal Mulai:</span> <span>${formatDate(item.startDate)} ${formatClock(item.startDate)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.2rem;">
        <span>Jatuh Tempo:</span> <strong>${formatDate(item.dueDate)} ${formatClock(item.dueDate)}</strong>
      </div>

      <div style="border-top: 1px dashed #000; margin: 0.4rem 0;"></div>

      <div style="font-weight: 700; margin-bottom: 0.2rem;">DATA PENYEWA:</div>
      <div style="display: flex; justify-content: space-between;">
        <span>Nama:</span> <strong>${item.customerName}</strong>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span>No. WhatsApp/HP:</span> <span>${item.customerPhone}</span>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span>Alamat:</span> <span>${item.customerAddress || '-'}</span>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span>Jaminan 1 (Wajib):</span> <strong>${jaminan1Label}</strong>
      </div>
      ${jaminan2Html}

      <div style="border-top: 1px dashed #000; margin: 0.4rem 0;"></div>

      <div style="font-weight: 700; margin-bottom: 0.2rem;">UNIT & KELENGKAPAN:</div>
      <div style="display: flex; justify-content: space-between;">
        <span>Tipe Konsol:</span> <strong>${item.console} (${item.unitName})</strong>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span>Durasi Paket:</span> <strong>${item.durationDays} Hari${extHours > 0 ? ` + Extend ${extHours} Jam` : ''}</strong>
      </div>
      <div style="margin-top: 0.25rem; font-size: 0.78rem;">
        Kelengkapan: ${eqList.join(', ')}
      </div>

      <div style="border-top: 1px dashed #000; margin: 0.4rem 0;"></div>

      ${extHours > 0 ? `
        <div style="display: flex; justify-content: space-between; font-size: 0.82rem;">
          <span>Sewa ${item.durationDays} Hari:</span>
          <span>${formatRp(baseFee)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 0.82rem;">
          <span>Extend ${extHours} Jam (x ${formatRp(extRate)}):</span>
          <span>${formatRp(extFee)}</span>
        </div>
      ` : ''}
      <div style="display: flex; justify-content: space-between; font-weight: 800; font-size: 0.95rem;">
        <span>Total Biaya Sewa:</span>
        <span>${formatRp(item.rentalFee)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 0.8rem;">
        <span>Status Bayar:</span>
        <strong>${item.paymentStatus}</strong>
      </div>
      ${item.fineAmount ? `
        <div style="display: flex; justify-content: space-between; color: red;">
          <span>Denda Keterlambatan:</span>
          <span>${formatRp(item.fineAmount)}</span>
        </div>
      ` : ''}

      <div style="border-top: 1px dashed #000; margin: 0.5rem 0;"></div>

      <div style="font-size: 0.73rem; color: #1e293b; line-height: 1.45; margin-bottom: 0.75rem; text-align: left;">
        <div style="font-weight: 800; margin-bottom: 0.35rem; text-transform: uppercase;">ATURAN & KETENTUAN PENGEMBALIAN UNIT PS</div>
        <div style="margin-bottom: 0.25rem;">
          1. <strong>Perpanjangan Waktu (Extend):</strong> Jika ingin menambah durasi sewa, wajib konfirmasi ke admin minimal 1 jam sebelum waktu sewa habis (selama unit tidak ter-booking penyewa lain).
        </div>
        <div style="margin-bottom: 0.25rem;">
          2. <strong>Toleransi Keterlambatan:</strong> Kami memberikan waktu toleransi maksimal 20 menit dari jam pengembalian yang disepakati.
        </div>
        <div>
          3. <strong>Denda Keterlambatan:</strong>
          <div style="padding-left: 0.75rem; margin-top: 0.15rem;">
            • <strong>Rp 10.000/jam (PS4)</strong> | <strong>Rp 13.000/jam (PS5)</strong> dengan sistem pembulatan ke atas setiap melewati batas 20 menit.<br>
            • <em>Contoh:</em> Telat PS4 dibawah 20 menit = 0 rupiah, Telat 21 menit – 1 jam 20 menit = denda Rp 10.000. Telat 1 jam 21 menit – 2 jam 20 menit = denda Rp 20.000, dst.<br>
            • Jika melewati 24 jam, dihitung sebagai <strong>tambahan 1 hari sewa</strong>
          </div>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; text-align: center; margin-top: 1rem; font-size: 0.78rem;">
        <div style="width: 45%;">
          Penyewa,<br><br><br>
          ( ${item.customerName} )
        </div>
        <div style="width: 45%;">
          Petugas Rental,<br><br><br>
          ( ${appState.settings.shopName || 'PlayHouseStation'} )
        </div>
      </div>
    </div>
  `;

  openModal('modalDailyRentReceipt');
}

/** Kirim nota sewa harian yang sedang terbuka di modal ke WhatsApp penyewa */
function sendCurrentDailyReceiptWA() {
  if (!_currentDailyReceiptId) return;
  sendDailyReceiptWA(_currentDailyReceiptId, _currentDailyReceiptIsHistory);
}

/**
 * Membuat canvas gambar nota kertas struk fisik resolusi tinggi (850px)
 * Huruf dibuat besar & tebal agar sangat jelas terbaca di WhatsApp tanpa perlu di-zoom
 */
function generateReceiptCanvas(item) {
  const settings = appState.settings || {};
  const W = 850;

  // Gunakan kanvas temporary untuk mengukur tinggi dinamis
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = W;
  tempCanvas.height = 1800;
  const ctx = tempCanvas.getContext('2d');

  // Background putih bersih
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, 1800);

  let y = 60;

  function center(text, font, color = '#0f172a') {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(text, W / 2, y);
    ctx.textAlign = 'left';
    y += 34;
  }

  function dashed() {
    ctx.beginPath();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.moveTo(35, y);
    ctx.lineTo(W - 35, y);
    ctx.stroke();
    ctx.setLineDash([]);
    y += 30;
  }

  function solidLine() {
    ctx.beginPath();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.moveTo(35, y);
    ctx.lineTo(W - 35, y);
    ctx.stroke();
    y += 30;
  }

  function row(left, right, isBold = false, rightColor = '#0f172a', leftColor = '#334155') {
    ctx.font = isBold ? 'bold 21px "Segoe UI", Arial, sans-serif' : '20px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = leftColor;
    ctx.fillText(left, 35, y);
    ctx.fillStyle = rightColor;
    ctx.font = 'bold 21px "Segoe UI", Arial, sans-serif';
    const rW = ctx.measureText(right).width;
    ctx.fillText(right, W - 35 - rW, y);
    y += 32;
  }

  function sectionHeader(str) {
    ctx.font = 'bold 23px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(str, 35, y);
    y += 32;
  }

  function text(str, isBold = false, indent = 35, color = '#334155') {
    ctx.font = isBold ? 'bold 20px "Segoe UI", Arial, sans-serif' : '20px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(str, indent, y);
    y += 30;
  }

  function wrap(str, indent = 35, maxW = W - 70, font = '19px "Segoe UI", Arial, sans-serif', color = '#334155') {
    ctx.font = font;
    ctx.fillStyle = color;
    const words = str.split(' ');
    let currentLine = '';
    for (let i = 0; i < words.length; i++) {
      const test = currentLine + words[i] + ' ';
      if (ctx.measureText(test).width > maxW && i > 0) {
        ctx.fillText(currentLine, indent, y);
        currentLine = words[i] + ' ';
        y += 28;
      } else {
        currentLine = test;
      }
    }
    ctx.fillText(currentLine, indent, y);
    y += 30;
  }

  // Header toko
  const shopName = settings.shopName || 'PlayHouseStation';
  const shopAddress = settings.shopAddress || '';
  const rawPhone = settings.shopPhone || '-';

  center(shopName.toUpperCase(), 'bold 36px "Segoe UI", Arial, sans-serif', '#0f172a');
  if (shopAddress) {
    center(shopAddress, '20px "Segoe UI", Arial, sans-serif', '#475569');
  }

  // Format Telp & Instagram secara utuh
  let phonePart = rawPhone;
  let igPart = '';
  if (rawPhone.toLowerCase().includes('ig')) {
    const parts = rawPhone.split(/\||\s+ig\s+/i);
    phonePart = (parts[0] || '').trim();
    const igMatch = rawPhone.match(/@[\w\._]+/);
    if (igMatch) igPart = igMatch[0];
  }

  if (igPart) {
    center(`WhatsApp: ${phonePart}   •   Instagram: ${igPart}`, 'bold 21px "Segoe UI", Arial, sans-serif', '#1e293b');
  } else {
    center(`WhatsApp / Telp: ${rawPhone}`, 'bold 21px "Segoe UI", Arial, sans-serif', '#1e293b');
  }

  y += 5;
  // Box title SURAT BUKTI SEWA PS HARIAN
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(35, y - 26, W - 70, 44);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.strokeRect(35, y - 26, W - 70, 44);
  center('SURAT BUKTI SEWA PS HARIAN', 'bold 23px "Segoe UI", Arial, sans-serif', '#0f172a');
  y += 10;
  solidLine();

  row('No. Transaksi :', item.id, true, '#0f172a');
  row('Tgl Mulai     :', `${formatDate(item.startDate)} ${formatClock(item.startDate)}`);
  row('Jatuh Tempo   :', `${formatDate(item.dueDate)} ${formatClock(item.dueDate)}`, true, '#dc2626');
  dashed();

  sectionHeader('DATA PENYEWA:');
  row('  Nama Penyewa :', item.customerName || '-', true);
  row('  No. WhatsApp :', item.customerPhone || '-');
  row('  Alamat       :', item.customerAddress || '-');
  const j1 = item.guaranteeNumber1 ? `KTP (${item.guaranteeNumber1})` : (item.guaranteeType || 'KTP Asli');
  row('  Jaminan 1    :', j1, true, '#0369a1');
  if (item.guaranteeType2) {
    row('  Jaminan 2    :', `${item.guaranteeType2} (${item.guaranteeNumber2 || '-'})`, true, '#0369a1');
  }
  dashed();

  sectionHeader('UNIT & KELENGKAPAN:');
  row('  Konsol & Unit :', `${item.console} (${item.unitName || '-'})`, true, '#0f172a');
  row('  Durasi Sewa   :', `${item.durationDays} Hari`, true);
  text('  Kelengkapan   :', true);
  const eq = item.equipment || {};
  const eqParts = [];
  if (eq.console !== false) eqParts.push('1x Unit PS');
  if (eq.controllers !== false) eqParts.push('2x Stik Original');
  if (eq.hdmi !== false) eqParts.push('1x Kabel HDMI');
  if (eq.power !== false) eqParts.push('1x Kabel Power');
  if (eq.charge !== false) eqParts.push('1x Kabel Charger');
  if (eq.bag !== false) eqParts.push('1x Box/Tas Pelindung');
  wrap(eqParts.join(', '), 55, W - 100, '20px "Segoe UI", Arial, sans-serif', '#1e293b');
  dashed();

  row('TOTAL BIAYA SEWA :', formatRp(item.rentalFee), true, '#0284c7');
  row('STATUS BAYAR     :', (item.paymentStatus || 'LUNAS').toUpperCase(), true, item.paymentStatus === 'Belum Bayar' ? '#dc2626' : '#16a34a');
  if (item.fineAmount) {
    row('DENDA TELAT      :', formatRp(item.fineAmount), true, '#dc2626');
    const tot = (item.rentalFee || 0) + item.fineAmount;
    row('TOTAL AKHIR      :', formatRp(tot), true, '#b91c1c');
  }
  solidLine();

  sectionHeader('ATURAN & KETENTUAN PENGEMBALIAN UNIT PS:');
  wrap('1. Perpanjangan Waktu (Extend): Jika ingin menambah durasi sewa, wajib konfirmasi ke admin minimal 1 jam sebelum waktu sewa habis (selama unit tidak ter-booking penyewa lain).', 35, W - 70, '19px "Segoe UI", Arial, sans-serif');
  wrap('2. Toleransi Keterlambatan: Kami memberikan waktu toleransi maksimal 20 menit dari jam pengembalian yang disepakati.', 35, W - 70, '19px "Segoe UI", Arial, sans-serif');
  wrap('3. Denda Keterlambatan: Rp 10.000/jam (PS4) | Rp 13.000/jam (PS5) dengan sistem pembulatan ke atas setiap melewati batas 20 menit.', 35, W - 70, 'bold 19px "Segoe UI", Arial, sans-serif', '#0f172a');
  wrap('   • Contoh: Telat PS4 dibawah 20 menit = 0 rupiah, Telat 21 menit – 1 jam 20 menit = denda Rp 10.000. Telat 1 jam 21 menit – 2 jam 20 menit = denda Rp 20.000, dst.', 35, W - 70, '18px "Segoe UI", Arial, sans-serif', '#475569');
  wrap('   • Jika melewati 24 jam, dihitung sebagai tambahan 1 hari sewa.', 35, W - 70, 'bold 18px "Segoe UI", Arial, sans-serif', '#dc2626');
  dashed();

  // Tanda Tangan
  y += 10;
  ctx.font = 'bold 22px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText('Penyewa,', 90, y);
  ctx.fillText('Petugas Rental,', W - 250, y);
  y += 85;
  ctx.fillText(`( ${item.customerName} )`, 60, y);
  ctx.fillText(`( ${shopName} )`, W - 280, y);
  y += 35;
  solidLine();

  center('*** TERIMA KASIH TELAH MEMPERCAYAKAN SEWA KE KAMI ***', 'bold 20px "Segoe UI", Arial, sans-serif', '#334155');
  center('Harap simpan bukti nota sewa ini dengan baik.', '17px "Segoe UI", Arial, sans-serif', '#64748b');

  const finalHeight = y + 35;
  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = W;
  finalCanvas.height = finalHeight;
  const fCtx = finalCanvas.getContext('2d');
  fCtx.drawImage(tempCanvas, 0, 0, W, finalHeight, 0, 0, W, finalHeight);

  // Border luar & dalam presisi
  fCtx.strokeStyle = '#0f172a';
  fCtx.lineWidth = 4;
  fCtx.strokeRect(12, 12, W - 24, finalHeight - 24);
  fCtx.strokeStyle = '#cbd5e1';
  fCtx.lineWidth = 1.5;
  fCtx.strokeRect(20, 20, W - 40, finalHeight - 40);

  return finalCanvas;
}

/**
 * Salin gambar nota kertas ke Clipboard dan otomatis buka WhatsApp pelanggan
 */
function copyDailyReceiptImage() {
  if (!_currentDailyReceiptId) return;
  const list = _currentDailyReceiptIsHistory ? (appState.dailyRentalHistory || []) : (appState.dailyRentals || []);
  const item = list.find(r => r.id === _currentDailyReceiptId);
  if (!item) return;

  const canvas = generateReceiptCanvas(item);
  let phone = (item.customerPhone || '').replace(/[^0-9]/g, '');
  if (phone.startsWith('0')) phone = '62' + phone.slice(1);

  if (canvas.toBlob && navigator.clipboard && navigator.clipboard.write) {
    canvas.toBlob(blob => {
      if (!blob) {
        downloadDailyReceiptImage();
        return;
      }
      try {
        const itemClip = new ClipboardItem({ 'image/png': blob });
        navigator.clipboard.write([itemClip]).then(() => {
          showToast('📸 Gambar nota kertas struk berhasil disalin ke Clipboard! Membuka WhatsApp...', 'success');
          setTimeout(() => {
            if (phone) window.open(`https://wa.me/${phone}`, '_blank');
          }, 800);
        }).catch(err => {
          console.warn('Clipboard write error, fallback to download', err);
          downloadDailyReceiptImage();
          if (phone) window.open(`https://wa.me/${phone}`, '_blank');
        });
      } catch (err) {
        downloadDailyReceiptImage();
        if (phone) window.open(`https://wa.me/${phone}`, '_blank');
      }
    }, 'image/png');
  } else {
    downloadDailyReceiptImage();
    if (phone) window.open(`https://wa.me/${phone}`, '_blank');
  }
}

/**
 * Unduh gambar nota kertas fisik sebagai file PNG
 */
function downloadDailyReceiptImage() {
  if (!_currentDailyReceiptId) return;
  const list = _currentDailyReceiptIsHistory ? (appState.dailyRentalHistory || []) : (appState.dailyRentals || []);
  const item = list.find(r => r.id === _currentDailyReceiptId);
  if (!item) return;

  const canvas = generateReceiptCanvas(item);
  const link = document.createElement('a');
  link.download = `Nota_Sewa_${item.id}_${(item.customerName || 'Penyewa').replace(/[^a-zA-Z0-9]/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('💾 Gambar nota kertas berhasil diunduh (PNG)!', 'info');
}

/** Kirim nota sewa harian ke WhatsApp penyewa berdasarkan ID */
function sendDailyReceiptWA(id, isHistory = false) {
  const list = isHistory ? (appState.dailyRentalHistory || []) : (appState.dailyRentals || []);
  const item = list.find(r => r.id === id);
  if (!item) return;

  let phone = (item.customerPhone || '').replace(/[^0-9]/g, '');
  if (phone.startsWith('0')) phone = '62' + phone.slice(1);
  if (!phone) {
    alert('Nomor WhatsApp penyewa tidak valid!');
    return;
  }

  const settings = appState.settings || {};
  const shopName = settings.shopName || 'PlayHouseStation';
  const shopAddress = settings.shopAddress || '';
  const rawPhone = settings.shopPhone || '-';

  // Format phone & IG secara lengkap tanpa terpotong
  let phonePart = rawPhone;
  let igPart = '';
  if (rawPhone.toLowerCase().includes('ig')) {
    const parts = rawPhone.split(/\||\s+ig\s+/i);
    phonePart = (parts[0] || '').trim();
    const igMatch = rawPhone.match(/@[\w\._]+/);
    if (igMatch) igPart = igMatch[0];
  }

  const startStr = `${formatDate(item.startDate)} ${formatClock(item.startDate)}`;
  const dueStr = `${formatDate(item.dueDate)} ${formatClock(item.dueDate)}`;

  const eq = item.equipment || {};
  const eqParts = [];
  if (eq.console !== false) eqParts.push('Unit PS');
  if (eq.controllers !== false) eqParts.push('2x Stik Original');
  if (eq.hdmi !== false) eqParts.push('Kabel HDMI');
  if (eq.power !== false) eqParts.push('Kabel Power');
  if (eq.charge !== false) eqParts.push('Kabel Charger');
  if (eq.bag !== false) eqParts.push('Box/Tas Pelindung');

  const jaminanInfo = item.guaranteeNumber1
    ? `KTP Asli (NIK: ${item.guaranteeNumber1}) + ${item.guaranteeType2 || 'SIM'} (${item.guaranteeNumber2 || '-'})`
    : `${item.guaranteeType || 'KTP Asli'} (${item.guaranteeNumber || '-'})`;

  const totalBayar = (item.rentalFee || 0) + (item.fineAmount || 0);
  const dendaLine = item.fineAmount
    ? `\nDenda Keterlambatan: *${formatRp(item.fineAmount)}*\n*Total Akhir: ${formatRp(totalBayar)}*`
    : '';

  const contactLine = igPart
    ? `Telp/WA: *${phonePart}* | IG: *${igPart}*`
    : `Telp/WA: *${rawPhone}*`;

  const extWa = getDailyExtendInfo(item);
  const msg =
    `🎮 *SURAT BUKTI & NOTA SEWA PS HARIAN*\n` +
    `*${shopName.toUpperCase()}*\n` +
    (shopAddress ? `${shopAddress}\n` : '') +
    `${contactLine}\n` +
    `${'─'.repeat(32)}\n` +
    `No. Transaksi : *${item.id}*\n` +
    `Tgl Mulai     : ${startStr}\n` +
    `Jatuh Tempo   : *${dueStr}*\n` +
    `${'─'.repeat(32)}\n` +
    `📋 *DATA PENYEWA:*\n` +
    `• Nama Penyewa : *${item.customerName}*\n` +
    `• No. WhatsApp : ${item.customerPhone}\n` +
    `• Alamat       : ${item.customerAddress || '-'}\n` +
    `• Jaminan      : ${jaminanInfo}\n` +
    `${'─'.repeat(32)}\n` +
    `🎮 *UNIT & KELENGKAPAN:*\n` +
    `• Tipe Konsol  : *${item.console} (${item.unitName || '-'})*\n` +
    `• Durasi Sewa  : *${item.durationDays} Hari${extWa.extHours > 0 ? ` + Extend ${extWa.extHours} Jam` : ''}*\n` +
    (extWa.extHours > 0
      ? `• Sewa ${item.durationDays} Hari : ${formatRp(extWa.baseFee)}\n` +
        `• Extend ${extWa.extHours} Jam (x ${formatRp(extWa.extRate)}) : ${formatRp(extWa.extFee)}\n`
      : '') +
    `• Kelengkapan  : ${eqParts.join(', ')}\n` +
    `${'─'.repeat(32)}\n` +
    `💰 *RINCIAN BIAYA:*\n` +
    `• Biaya Sewa   : *${formatRp(item.rentalFee)}*\n` +
    `• Status Bayar : *${(item.paymentStatus || 'LUNAS').toUpperCase()}*` +
    dendaLine + `\n` +
    `${'─'.repeat(32)}\n` +
    `📜 *ATURAN & KETENTUAN PENGEMBALIAN UNIT PS:*\n` +
    `1. *Perpanjangan Waktu (Extend):* Jika ingin menambah durasi sewa, wajib konfirmasi ke admin minimal 1 jam sebelum waktu sewa habis (selama unit tidak ter-booking penyewa lain).\n` +
    `2. *Toleransi Keterlambatan:* Kami memberikan waktu toleransi maksimal 20 menit dari jam pengembalian yang disepakati.\n` +
    `3. *Denda Keterlambatan:*\n` +
    `   • *Rp 10.000/jam (PS4)* | *Rp 13.000/jam (PS5)* dengan sistem pembulatan ke atas setiap melewati batas 20 menit.\n` +
    `   • *Contoh:* Telat PS4 dibawah 20 menit = 0 rupiah, Telat 21 menit – 1 jam 20 menit = denda Rp 10.000. Telat 1 jam 21 menit – 2 jam 20 menit = denda Rp 20.000, dst.\n` +
    `   • Jika melewati 24 jam, dihitung sebagai *tambahan 1 hari sewa*\n` +
    `${'─'.repeat(32)}\n` +
    `Jaminan dikembalikan utuh saat unit dicek lengkap & normal. Kerusakan/kehilangan menjadi tanggung jawab penyewa penuh.\n` +
    `${'─'.repeat(32)}\n` +
    `🙏 Terima kasih telah mempercayakan sewa PS ke *${shopName}*! 🎮`;

  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

function printDailyReceipt() {
  window.print();
}

function exportDailyRentalCSV() {
  const activeList = appState.dailyRentals || [];
  const historyList = appState.dailyRentalHistory || [];
  const allList = [...activeList, ...historyList];

  if (allList.length === 0) {
    alert('Belum ada data sewa harian untuk diexport.');
    return;
  }

  const headers = ['ID Sewa', 'Status', 'Konsol', 'Nama Unit', 'Pelanggan', 'No HP', 'Jaminan', 'No ID Jaminan', 'Durasi (Hari)', 'Biaya Sewa', 'Denda', 'Tgl Mulai', 'Jatuh Tempo', 'Tgl Kembali', 'Catatan'];
  const rows = allList.map(r => [
    r.id,
    r.status === 'returned' ? 'Selesai' : 'Aktif',
    r.console,
    `"${r.unitName || ''}"`,
    `"${r.customerName || ''}"`,
    `"${r.customerPhone || ''}"`,
    `"${r.guaranteeType || ''}"`,
    `"${r.guaranteeNumber || ''}"`,
    r.durationDays,
    r.rentalFee || 0,
    r.fineAmount || 0,
    r.startDate ? new Date(r.startDate).toLocaleDateString('id-ID') : '',
    r.dueDate ? new Date(r.dueDate).toLocaleDateString('id-ID') : '',
    r.returnDate ? new Date(r.returnDate).toLocaleDateString('id-ID') : '',
    `"${r.notes || r.returnNotes || ''}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Sewa_PS_Harian_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ==========================================
// 11. INITIALIZATION ON LOAD
// ==========================================
window.addEventListener('DOMContentLoaded', async () => {
  await loadStorage();
  renderStations();
  renderDailyRentals();
  updateStatsHeader();
  startTimerLoop();
  startServerPolling();

  const searchInput = document.getElementById('searchStationInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      appState.searchQuery = e.target.value;
      renderStations();
    });
  }

  const dateFilter = document.getElementById('historyDateFilter');
  if (dateFilter) {
    dateFilter.value = new Date().toISOString().split('T')[0];
  }

  const unlockAudio = () => {
    soundEngine.init();
    document.removeEventListener('click', unlockAudio);
    document.removeEventListener('keydown', unlockAudio);
    document.removeEventListener('touchstart', unlockAudio);
  };
  document.addEventListener('click', unlockAudio);
  document.addEventListener('keydown', unlockAudio);
  document.addEventListener('touchstart', unlockAudio);
});

// ==========================================
// DATA BOOKING & KETERSEDIAAN JADWAL
// ==========================================
function getLocalDateString(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toDatetimeLocalValue(ms) {
  const d = new Date(ms);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatBookingTimeRange(startMs, endMs) {
  const s = new Date(startMs);
  const e = new Date(endMs);
  const optsDate = { day: '2-digit', month: 'short' };
  const optsTime = { hour: '2-digit', minute: '2-digit', hour12: false };
  const sameDay = s.toDateString() === e.toDateString();
  if (sameDay) {
    return `${s.toLocaleDateString('id-ID', optsDate)}, ${s.toLocaleTimeString('id-ID', optsTime)} - ${e.toLocaleTimeString('id-ID', optsTime)}`;
  }
  return `${s.toLocaleDateString('id-ID', optsDate)} ${s.toLocaleTimeString('id-ID', optsTime)} → ${e.toLocaleDateString('id-ID', optsDate)} ${e.toLocaleTimeString('id-ID', optsTime)}`;
}

function renderBookingTab() {
  const dateInput = document.getElementById('bookingAvailDate');
  if (dateInput && !dateInput.value) {
    dateInput.value = getLocalDateString();
  }
  renderBookingAvailability();
  renderBookingsTable();
}

function getBookingUnitLabel(st) {
  if (!st) return '';
  const nameLower = (st.name || '').toLowerCase();
  if (st.id === 'st-1' || (st.console === 'PS5' && nameLower.includes('digital'))) return DAILY_PS5_UNITS[0];
  if (st.id === 'st-ps5-disc' || (st.console === 'PS5' && nameLower.includes('disc'))) return DAILY_PS5_UNITS[1];
  return `${st.name} (${st.console})`;
}

function updateBookingEndTimeFromHours() {
  const hours = parseInt(document.getElementById('bookingDurationHours')?.value, 10);
  const startVal = document.getElementById('bookingStartTime')?.value;
  const endEl = document.getElementById('bookingEndTime');
  const hintEl = document.getElementById('bookingDurationHint');

  if (hintEl) {
    if (!isNaN(hours) && hours >= 24) {
      const d = Math.floor(hours / 24);
      const rem = hours % 24;
      hintEl.textContent = rem > 0 ? `${hours} jam (${d} hari ${rem} jam)` : `${hours} jam (${d} hari)`;
    } else {
      hintEl.textContent = '';
    }
  }

  if (!endEl || !startVal || isNaN(hours) || hours <= 0) return;
  const startMs = new Date(startVal).getTime();
  if (isNaN(startMs)) return;
  endEl.value = toDatetimeLocalValue(startMs + hours * 60 * 60 * 1000);
  refreshBookingStationOptions();
}

function refreshBookingStationOptions(preferredStationId = null) {
  const stationSelect = document.getElementById('bookingStationId');
  const startVal = document.getElementById('bookingStartTime')?.value;
  const endVal = document.getElementById('bookingEndTime')?.value;
  const editId = document.getElementById('bookingEditId')?.value || '';
  if (!stationSelect) return;

  const startTime = startVal ? new Date(startVal).getTime() : NaN;
  const endTime = endVal ? new Date(endVal).getTime() : NaN;
  const hasValidRange = !isNaN(startTime) && !isNaN(endTime) && endTime > startTime;
  const currentVal = preferredStationId || stationSelect.value;

  let firstAvailableId = null;
  let currentStillAvailable = false;

  stationSelect.innerHTML = (appState.stations || []).map(st => {
    const unitLabel = getBookingUnitLabel(st);
    let conflictReason = '';

    if (hasValidRange) {
      const bkConflict = (appState.bookings || []).find(b =>
        b.id !== editId &&
        b.stationId === st.id &&
        (b.status === 'confirmed' || b.status === 'checked_in') &&
        startTime < b.endTime &&
        endTime > b.startTime
      );
      if (bkConflict) {
        conflictReason = `Dibooking: ${bkConflict.customerName}`;
      } else {
        const dailyConflict = (appState.dailyRentals || []).find(r => {
          if (r.status !== 'active') return false;
          const rStart = new Date(r.startDate).getTime();
          const rDue = new Date(r.dueDate).getTime();
          if (!(startTime < rDue && endTime > rStart)) return false;
          if (r.unitName && unitLabel && r.unitName.toLowerCase() === unitLabel.toLowerCase()) return true;
          if (st.id === 'st-1' && (r.unitName || '').toLowerCase().includes('digital')) return true;
          if (st.id === 'st-ps5-disc' && (r.unitName || '').toLowerCase().includes('disc')) return true;
          return false;
        });
        if (dailyConflict) {
          conflictReason = `Disewa: ${dailyConflict.customerName}`;
        }
      }
    }

    const disabledAttr = conflictReason ? 'disabled' : '';
    const text = conflictReason ? `${unitLabel} — [TIDAK TERSEDIA: ${conflictReason}]` : `${unitLabel} — [Tersedia]`;
    if (!conflictReason) {
      if (!firstAvailableId) firstAvailableId = st.id;
      if (st.id === currentVal) currentStillAvailable = true;
    }
    return `<option value="${st.id}" ${disabledAttr}>${escapeHtml(text)}</option>`;
  }).join('');

  if (currentStillAvailable) {
    stationSelect.value = currentVal;
  } else if (firstAvailableId) {
    stationSelect.value = firstAvailableId;
  }
}

function renderBookingAvailability() {
  const grid = document.getElementById('bookingAvailabilityGrid');
  const dateInput = document.getElementById('bookingAvailDate');
  if (!grid || !dateInput) return;

  const selectedDateStr = dateInput.value || getLocalDateString();
  const dayStart = new Date(`${selectedDateStr}T00:00:00`).getTime();
  const dayEnd = new Date(`${selectedDateStr}T23:59:59`).getTime();
  const nextDayEnd = dayEnd + 24 * 60 * 60 * 1000;
  const isToday = selectedDateStr === getLocalDateString();

  const activeBookings = (appState.bookings || []).filter(b => b.status === 'confirmed' || b.status === 'checked_in');
  const activeDailyRentals = (appState.dailyRentals || []).filter(r => r.status === 'active');

  if (!appState.stations || appState.stations.length === 0) {
    grid.innerHTML = '<p style="color:var(--text-muted);">Belum ada data meja/unit.</p>';
    return;
  }

  grid.innerHTML = appState.stations.map(st => {
    const unitLabel = getBookingUnitLabel(st);
    const dayBookings = activeBookings
      .filter(b => b.stationId === st.id && b.startTime <= dayEnd && b.endTime >= dayStart)
      .sort((a, b) => a.startTime - b.startTime);

    const tomorrowBookings = activeBookings
      .filter(b => b.stationId === st.id && b.startTime <= nextDayEnd && b.endTime > dayEnd);

    const matchingDaily = activeDailyRentals.find(r => {
      const rStart = new Date(r.startDate).getTime();
      const rDue = new Date(r.dueDate).getTime();
      const overlaps = rStart <= dayEnd && rDue >= dayStart;
      if (!overlaps) return false;
      if (r.unitName && unitLabel && r.unitName.toLowerCase() === unitLabel.toLowerCase()) return true;
      if (st.id === 'st-1' && (r.unitName || '').toLowerCase().includes('digital')) return true;
      if (st.id === 'st-ps5-disc' && (r.unitName || '').toLowerCase().includes('disc')) return true;
      return false;
    });

    const hasTakeHomeToday = dayBookings.some(b => b.type === 'takehome');
    const isCurrentlyPlaying = isToday && st.status !== 'available';

    let badgeHtml = '';
    let detailText = '';
    let borderColor = 'rgba(34, 197, 94, 0.35)';

    if (matchingDaily) {
      badgeHtml = '<span style="background:rgba(239,68,68,0.18); color:#f87171; padding:3px 8px; border-radius:6px; font-size:0.75rem; font-weight:700;">🔴 Penuh (Sedang Disewa Harian)</span>';
      borderColor = 'rgba(239, 68, 68, 0.35)';
      detailText = `🛵 Disewa oleh <b>${escapeHtml(matchingDaily.customerName)}</b><br>Jatuh tempo: ${formatDate(matchingDaily.dueDate)} ${formatClock(matchingDaily.dueDate)}`;
    } else if (hasTakeHomeToday) {
      badgeHtml = '<span style="background:rgba(239,68,68,0.18); color:#f87171; padding:3px 8px; border-radius:6px; font-size:0.75rem; font-weight:700;">🔴 Penuh (Dibooking Bawa Pulang)</span>';
      borderColor = 'rgba(239, 68, 68, 0.35)';
      detailText = dayBookings.map(b => `📌 ${escapeHtml(b.customerName)} (${formatBookingTimeRange(b.startTime, b.endTime)})`).join('<br>');
    } else if (dayBookings.length === 0 && tomorrowBookings.length === 0 && !isCurrentlyPlaying) {
      badgeHtml = '<span style="background:rgba(34,197,94,0.18); color:#4ade80; padding:3px 8px; border-radius:6px; font-size:0.75rem; font-weight:700;">🟢 Bisa Main di Tempat & Bawa Pulang</span>';
      detailText = 'Jadwal kosong seharian, bebas pilih main di tempat atau sewa bawa pulang.';
    } else {
      borderColor = 'rgba(245, 158, 11, 0.4)';
      badgeHtml = '<span style="background:rgba(245,158,11,0.18); color:#fbbf24; padding:3px 8px; border-radius:6px; font-size:0.75rem; font-weight:700;">🟡 Hanya Bisa Main di Tempat</span>';
      const notes = [];
      if (isCurrentlyPlaying) {
        notes.push(`🎮 Sedang dipakai main (${escapeHtml(st.customerName || 'Tamu')})`);
      }
      dayBookings.forEach(b => {
        const sTime = new Date(b.startTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
        const eTime = new Date(b.endTime).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
        notes.push(`📌 Booking ${sTime}-${eTime} (${escapeHtml(b.customerName)})`);
      });
      if (tomorrowBookings.length > 0 && dayBookings.length === 0) {
        notes.push('⏳ Besok sudah ada jadwal booking, tidak cukup waktu untuk bawa pulang.');
      }
      detailText = notes.join('<br>');
    }

    return `
      <div style="background:rgba(15,23,42,0.55); border:1px solid ${borderColor}; border-radius:10px; padding:0.85rem; display:flex; flex-direction:column; gap:0.45rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
          <strong style="font-size:0.9rem;">${escapeHtml(unitLabel)}</strong>
          <button class="btn btn-outline btn-sm" style="padding:2px 8px; font-size:0.72rem; flex-shrink:0;" onclick="openBookingModal(null, '${st.id}')">+ Booking</button>
        </div>
        <div>${badgeHtml}</div>
        <div style="font-size:0.78rem; color:var(--text-muted); line-height:1.4;">${detailText}</div>
      </div>
    `;
  }).join('');
}

function populateBookingDurationOptions(customHours = null) {
  const typeEl = document.getElementById('bookingType');
  const durEl = document.getElementById('bookingDurationHours');
  if (!typeEl || !durEl) return;
  const bType = typeEl.value || 'inplace';
  const opts = bType === 'takehome'
    ? [
        { hours: 12,  label: '12 Jam (Khusus Langganan - Rp 140.000)' },
        { hours: 24,  label: '1 Hari (24 Jam)' },
        { hours: 48,  label: '2 Hari' },
        { hours: 72,  label: '3 Hari' },
        { hours: 96,  label: '4 Hari' },
        { hours: 120, label: '5 Hari' },
        { hours: 168, label: '6 Hari + Bonus 1 Hari (7 Hari)' }
      ]
    : [
        { hours: 1,  label: '1 Jam' },
        { hours: 2,  label: '2 Jam' },
        { hours: 3,  label: '3 Jam (Paket Hemat)' },
        { hours: 4,  label: '3 Jam + Extend 1 Jam (4 Jam)' },
        { hours: 5,  label: '5 Jam (Paket Hemat)' },
        { hours: 6,  label: '5 Jam + Extend 1 Jam (6 Jam)' },
        { hours: 7,  label: '5 Jam + Extend 2 Jam (7 Jam)' },
        { hours: 8,  label: '5 Jam + Extend 3 Jam (8 Jam)' },
        { hours: 9,  label: '5 Jam + Extend 4 Jam (9 Jam)' },
        { hours: 10, label: '5 Jam + Extend 5 Jam (10 Jam)' }
      ];
  if (customHours && !opts.some(o => o.hours === Number(customHours))) {
    opts.unshift({ hours: Number(customHours), label: `${customHours} Jam (Custom)` });
  }
  durEl.innerHTML = opts.map(o => `<option value="${o.hours}">${o.label}</option>`).join('');
}

function openBookingModal(editId = null, prefillStationId = null) {
  const modal = document.getElementById('modalBooking');
  const titleEl = document.getElementById('modalBookingTitle');
  const stationSelect = document.getElementById('bookingStationId');
  if (!modal || !stationSelect) return;

  stationSelect.innerHTML = (appState.stations || []).map(st =>
    `<option value="${st.id}">${escapeHtml(getBookingUnitLabel(st))}</option>`
  ).join('');

  if (editId) {
    const b = (appState.bookings || []).find(item => item.id === editId);
    if (!b) return;
    titleEl.textContent = '✏️ Edit Data Booking';
    document.getElementById('bookingEditId').value = b.id;
    document.getElementById('bookingCustomerName').value = b.customerName || '';
    document.getElementById('bookingCustomerPhone').value = b.customerPhone || '';
    document.getElementById('bookingType').value = b.type || 'inplace';
    document.getElementById('bookingStartTime').value = toDatetimeLocalValue(b.startTime);
    document.getElementById('bookingEndTime').value = toDatetimeLocalValue(b.endTime);
    const durHours = Math.max(1, Math.round((b.endTime - b.startTime) / 3600000));
    populateBookingDurationOptions(durHours);
    if (document.getElementById('bookingDurationHours')) {
      document.getElementById('bookingDurationHours').value = durHours;
    }
    document.getElementById('bookingDpAmount').value = b.dpAmount || 0;
    document.getElementById('bookingPayStatus').value = b.payStatus || 'unpaid';
    document.getElementById('bookingNotes').value = b.notes || '';
    refreshBookingStationOptions(b.stationId);
  } else {
    titleEl.textContent = '📅 Tambah Booking Fix';
    document.getElementById('bookingEditId').value = '';
    document.getElementById('bookingCustomerName').value = '';
    document.getElementById('bookingCustomerPhone').value = '';
    document.getElementById('bookingType').value = 'inplace';
    populateBookingDurationOptions();
    const now = Date.now();
    document.getElementById('bookingDurationHours').value = 3;
    document.getElementById('bookingStartTime').value = toDatetimeLocalValue(now + 3600000);
    document.getElementById('bookingEndTime').value = toDatetimeLocalValue(now + 3 * 3600000);
    updateBookingEndTimeFromHours();
    document.getElementById('bookingDpAmount').value = 0;
    document.getElementById('bookingPayStatus').value = 'dp';
    document.getElementById('bookingNotes').value = '';
    refreshBookingStationOptions(prefillStationId);
  }

  modal.classList.add('active');
}

function saveBookingFromModal() {
  const editId = document.getElementById('bookingEditId').value;
  const customerName = document.getElementById('bookingCustomerName').value.trim();
  const customerPhone = document.getElementById('bookingCustomerPhone').value.trim();
  const type = document.getElementById('bookingType').value;
  const stationId = document.getElementById('bookingStationId').value;
  const startVal = document.getElementById('bookingStartTime').value;
  const endVal = document.getElementById('bookingEndTime').value;
  const dpAmount = Number(document.getElementById('bookingDpAmount').value) || 0;
  const payStatus = document.getElementById('bookingPayStatus').value;
  const notes = document.getElementById('bookingNotes').value.trim();

  if (!customerName || !stationId || !startVal || !endVal) {
    showToast('Mohon lengkapi nama pelanggan, unit, dan jadwal mulai/selesai.', 'error');
    return;
  }

  const startTime = new Date(startVal).getTime();
  const endTime = new Date(endVal).getTime();
  if (isNaN(startTime) || isNaN(endTime) || endTime <= startTime) {
    showToast('Waktu selesai harus lebih besar dari waktu mulai.', 'error');
    return;
  }

  const conflict = (appState.bookings || []).find(b =>
    b.id !== editId &&
    b.stationId === stationId &&
    (b.status === 'confirmed' || b.status === 'checked_in') &&
    startTime < b.endTime &&
    endTime > b.startTime
  );

  if (conflict) {
    showToast(`Jadwal bentrok dengan booking ${conflict.customerName} (${formatBookingTimeRange(conflict.startTime, conflict.endTime)})!`, 'error');
    return;
  }

  const station = (appState.stations || []).find(s => s.id === stationId);
  const stationName = station ? getBookingUnitLabel(station) : stationId;

  // Hitung totalPrice otomatis sesuai paket (agar 3 jam / 5 jam pakai harga paket hemat)
  const durHours = Math.max(1, Math.round((endTime - startTime) / 3600000));
  const isPs5 = station ? (station.console === 'PS5' || (station.name || '').toUpperCase().includes('PS5')) : stationName.toUpperCase().includes('PS5');
  let calcTotalPrice = 0;
  if (type === 'inplace') {
    const rate = isPs5 ? 13000 : 9000;
    if (durHours === 3) calcTotalPrice = isPs5 ? 37000 : 25000;
    else if (durHours === 4) calcTotalPrice = (isPs5 ? 37000 : 25000) + rate;
    else if (durHours === 5) calcTotalPrice = isPs5 ? 60000 : 40000;
    else if (durHours === 8) calcTotalPrice = (isPs5 ? 60000 : 40000) + (isPs5 ? 37000 : 25000);
    else if (durHours === 9) calcTotalPrice = (isPs5 ? 60000 : 40000) + (isPs5 ? 37000 : 25000) + rate;
    else if (durHours === 10) calcTotalPrice = (isPs5 ? 60000 : 40000) + (isPs5 ? 60000 : 40000);
    else if (durHours > 5) calcTotalPrice = (isPs5 ? 60000 : 40000) + (durHours - 5) * rate;
    else calcTotalPrice = durHours * rate;
  } else {
    if (durHours === 12) {
      calcTotalPrice = 140000;
    } else {
      const days = Math.max(1, Math.round(durHours / 24));
      const tariff = DAILY_TARIFFS[isPs5 ? 'PS5' : 'PS4'] || DAILY_TARIFFS.PS4;
      const pkg = tariff.packages.find(p => p.days === days);
      calcTotalPrice = pkg ? pkg.price : days * tariff.dailyRate;
    }
  }

  if (!appState.bookings) appState.bookings = [];

  if (editId) {
    const idx = appState.bookings.findIndex(b => b.id === editId);
    if (idx !== -1) {
      appState.bookings[idx] = {
        ...appState.bookings[idx],
        customerName, customerPhone, type, stationId, stationName,
        startTime, endTime, dpAmount, payStatus, notes,
        totalPrice: calcTotalPrice, total_price: calcTotalPrice
      };
      if (!appState.bookings[idx].bankRecorded) {
        const paidNow = payStatus === 'paid' ? (dpAmount > 0 ? dpAmount : calcTotalPrice) : dpAmount;
        if (paidNow > 0) {
          const ans = prompt(`Catat pembayaran ${customerName} (${formatRp(paidNow)}) ke rekening bank?\nKetik: BCA / Mandiri / BRI (atau Kosongkan/Batal jika sudah dicatat)`, '');
          if (ans) {
            const low = ans.trim().toLowerCase();
            if (low.includes('bca') || low.includes('mandiri') || low.includes('bri')) {
              const bank = low.includes('mandiri') ? 'Mandiri' : (low.includes('bri') ? 'BRI' : 'BCA');
              recordBankDeposit(bank, paidNow, `Booking ${customerName}`);
              appState.bookings[idx].bankRecorded = true;
            }
          }
        }
      }
      if (appState.bookings[idx].onlineId && typeof supabaseClient !== 'undefined' && supabaseClient) {
        supabaseClient.from('online_bookings')
          .update({ start_time: startTime, end_time: endTime })
          .eq('id', appState.bookings[idx].onlineId)
          .then(() => {});
      }
    }
    showToast('Data booking berhasil diperbarui.', 'success');
  } else {
    appState.bookings.unshift({
      id: 'bk-' + Date.now().toString(36),
      customerName,
      customerPhone,
      type,
      stationId,
      stationName,
      startTime,
      endTime,
      dpAmount,
      totalPrice: calcTotalPrice,
      total_price: calcTotalPrice,
      payStatus,
      notes,
      status: 'confirmed',
      createdAt: Date.now()
    });
    showToast('Booking fix berhasil disimpan!', 'success');
    const paidNow = payStatus === 'paid' ? (dpAmount > 0 ? dpAmount : calcTotalPrice) : dpAmount;
    if (paidNow > 0) {
      const ans = prompt(`Pembayaran ${customerName} (${formatRp(paidNow)}) masuk ke mana?\nKetik: BCA / Mandiri / BRI / Tunai`, 'BCA');
      if (ans) {
        const low = ans.trim().toLowerCase();
        if (low.includes('bca') || low.includes('mandiri') || low.includes('bri')) {
          const bank = low.includes('mandiri') ? 'Mandiri' : (low.includes('bri') ? 'BRI' : 'BCA');
          recordBankDeposit(bank, paidNow, `Booking Manual ${customerName}`);
        }
      }
    }
  }

  closeModal('modalBooking');
  syncToServer();
  renderBookingAvailability();
  renderBookingsTable();
}

function setBookingFilter(filter) {
  appState.bookingFilter = filter;
  document.querySelectorAll('[data-bfilter]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.bfilter === filter);
  });
  renderBookingsTable();
}

function renderBookingsTable() {
  const tbody = document.getElementById('bookingsTableBody');
  if (!tbody) return;

  const q = (document.getElementById('bookingSearchInput')?.value || '').trim().toLowerCase();
  const filter = appState.bookingFilter || 'all';

  let list = [...(appState.bookings || [])].sort((a, b) => a.startTime - b.startTime);
  if (filter !== 'all') {
    list = list.filter(b => b.status === filter);
  }
  if (q) {
    list = list.filter(b =>
      (b.customerName || '').toLowerCase().includes(q) ||
      (b.customerPhone || '').toLowerCase().includes(q) ||
      (b.stationName || '').toLowerCase().includes(q)
    );
  }

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:2rem;">Belum ada data booking yang sesuai.</td></tr>';
    return;
  }

  const statusLabels = {
    confirmed: '<span class="station-status-badge badge-warning">📌 Terjadwal (Fix)</span>',
    checked_in: '<span class="station-status-badge badge-active">🎮 Sedang Main</span>',
    completed: '<span class="station-status-badge badge-available">✅ Selesai</span>',
    cancelled: '<span class="station-status-badge badge-ended">❌ Dibatalkan</span>'
  };

  const payLabels = {
    unpaid: '<span style="color:#f87171;font-weight:600;">Belum Bayar</span>',
    dp: '<span style="color:#fbbf24;font-weight:600;">Belum LUNAS</span>',
    paid: '<span style="color:#4ade80;font-weight:600;">LUNAS</span>'
  };

  tbody.innerHTML = list.map(b => {
    const stObj = (appState.stations || []).find(s => s.id === b.stationId);
    const displayUnitName = stObj ? getBookingUnitLabel(stObj) : (b.stationName || '-');
    let sisaHtml = '';
    if (b.payStatus === 'dp' || b.payStatus === 'unpaid') {
      const cType = stObj ? stObj.console : ((b.stationName || '').toUpperCase().includes('PS5') ? 'PS5' : 'PS4');
      let estTotal = Number(b.totalPrice || b.total_price || 0);
      if (!estTotal) {
        if (b.type === 'takehome') {
          const days = Math.max(1, Math.round(((b.endTime || 0) - (b.startTime || 0)) / 86400000));
          const t = DAILY_TARIFFS[cType] || DAILY_TARIFFS.PS4;
          const pk = t.packages.find(p => p.days === days);
          estTotal = pk ? pk.price : days * t.dailyRate;
        } else {
          const hrs = Math.max(1, Math.round(((b.endTime || 0) - (b.startTime || 0)) / 3600000));
          estTotal = hrs * (cType === 'PS5' ? 13000 : 9000);
        }
      }
      const sisaAmt = Math.max(0, estTotal - Number(b.dpAmount || 0));
      if (sisaAmt > 0) sisaHtml = `<br><small style="color:#f87171;font-weight:600;">Sisa: ${formatRp(sisaAmt)}</small>`;
    }
    return `
    <tr>
      <td>
        <strong>${escapeHtml(b.customerName)}</strong>
        ${b.customerPhone ? `<br><small style="color:var(--text-muted);">📱 ${escapeHtml(b.customerPhone)}</small>` : ''}
        ${b.notes ? `<br><small style="color:#94a3b8;">📝 ${escapeHtml(b.notes)}</small>` : ''}
      </td>
      <td><strong>${escapeHtml(displayUnitName)}</strong></td>
      <td>
        ${b.type === 'takehome' ? '🛵 Bawa Pulang' : '🎮 Main di Tempat'}
        <br><small style="color:#38bdf8;font-weight:600;">📦 ${escapeHtml(b.duration_label || b.packageName || (() => { const h = Math.max(1, Math.round((b.endTime - b.startTime) / 3600000)); return b.type === 'takehome' ? Math.max(1, Math.round(h / 24)) + ' Hari' : (h === 3 ? 'Paket 3 Jam' : (h === 5 ? 'Paket 5 Jam' : h + ' Jam')); })())}</small>
      </td>
      <td style="font-size:0.85rem;">${formatBookingTimeRange(b.startTime, b.endTime)}</td>
      <td>
        ${payLabels[b.payStatus] || b.payStatus}
        ${b.dpAmount > 0 ? `<br><small>${b.payStatus === 'paid' ? formatRp(b.dpAmount) : 'DP: ' + formatRp(b.dpAmount)}</small>` : ''}
        ${sisaHtml}
      </td>
      <td>${statusLabels[b.status] || b.status}</td>
      <td>
        <div style="display:flex; gap:4px; flex-wrap:wrap; align-items:center;">
          ${(b.status === 'confirmed' && b.type === 'takehome' && (b.payStatus === 'dp' || b.payStatus === 'unpaid')) ? `<select id="bkSettleMethod_${b.id}" class="form-select" style="padding:3px 6px;font-size:0.75rem;width:auto;" title="Metode pelunasan sisa"><option value="cash">💵 Sisa Tunai</option><option value="transfer">🏦 Sisa Transfer</option></select>` : ''}
          ${b.status === 'confirmed' ? `<button class="btn btn-primary btn-sm" onclick="checkInBooking('${b.id}')" title="Mulai main / Check-in">▶️ Check-in</button>` : ''}
          ${b.status === 'checked_in' ? `<button class="btn btn-success btn-sm" onclick="completeBooking('${b.id}')">✅ Selesai</button>` : ''}
          ${b.customerPhone ? `<button class="btn btn-outline btn-sm" style="color:#22c55e; border-color:rgba(34,197,94,0.4);" onclick="sendBookingWhatsApp('${b.id}')" title="Kirim Pengingat WA">💬 WA</button>` : ''}
          <button class="btn btn-outline btn-sm" onclick="openBookingModal('${b.id}')">✏️</button>
          ${b.status === 'confirmed' ? `<button class="btn btn-outline btn-sm" style="color:#f87171;" onclick="cancelBooking('${b.id}')" title="Batalkan">❌</button>` : ''}
          ${b.status === 'cancelled' ? `<button class="btn btn-outline btn-sm" style="color:#38bdf8;" onclick="restoreBooking('${b.id}')" title="Pulihkan ke Terjadwal">↩️</button>` : ''}
          <button class="btn btn-outline btn-sm" style="color:#ef4444;" onclick="deleteBooking('${b.id}')" title="Hapus">🗑️</button>
        </div>
      </td>
    </tr>
  `; }).join('');
}

function openCheckInStationModal(b) {
  const avail = (appState.stations || []).filter(s => s.status === 'available');
  if (avail.length === 0) {
    if (typeof showToast === 'function') showToast('Semua meja sedang terpakai! Tidak ada unit yang ready.', 'error');
    else alert('Semua meja sedang terpakai!');
    return;
  }

  let modal = document.getElementById('checkInStationModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'checkInStationModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.72);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';
    document.body.appendChild(modal);
  }

  const targetLow = String(b.stationName || '').toLowerCase();
  const wantPs5 = targetLow.includes('ps5');
  const wantPs4 = targetLow.includes('ps4');

  // Urutkan: meja asli dulu (jika ready), lalu konsol sejenis, lalu lainnya
  const sorted = [...avail].sort((a, c) => {
    if (a.id === b.stationId) return -1;
    if (c.id === b.stationId) return 1;
    const aMatch = (wantPs5 && (a.console || a.name || '').toUpperCase().includes('PS5')) || (wantPs4 && (a.console || a.name || '').toUpperCase().includes('PS4'));
    const cMatch = (wantPs5 && (c.console || c.name || '').toUpperCase().includes('PS5')) || (wantPs4 && (c.console || c.name || '').toUpperCase().includes('PS4'));
    if (aMatch && !cMatch) return -1;
    if (!aMatch && cMatch) return 1;
    return 0;
  });

  const optionsHtml = sorted.map((s, idx) => {
    const isOrig = s.id === b.stationId;
    const label = `${s.name}${isOrig ? ' (Meja Awal)' : ''}`;
    return `<option value="${s.id}" ${idx === 0 ? 'selected' : ''}>${escapeHtml(label)}</option>`;
  }).join('');

  modal.innerHTML = `
    <div style="background:#1e293b;border:1px solid #334155;border-radius:14px;max-width:400px;width:100%;padding:20px;color:#f8fafc;box-shadow:0 20px 40px rgba(0,0,0,0.5);">
      <h3 style="margin:0 0 8px 0;font-size:1.05rem;">🎮 Pilih Meja / Unit Ready</h3>
      <p style="margin:0 0 14px 0;font-size:0.88rem;color:#94a3b8;">
        Pelanggan: <strong style="color:#f8fafc;">${escapeHtml(b.customerName || '-')}</strong>
      </p>
      <label style="display:block;font-size:0.82rem;color:#cbd5e1;margin-bottom:6px;">Pilih Unit yang Tersedia:</label>
      <select id="checkInStationSelect" style="width:100%;padding:10px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#f8fafc;font-size:0.92rem;margin-bottom:16px;">
        ${optionsHtml}
      </select>
      <div style="display:flex;gap:10px;justify-content:flex-end;">
        <button type="button" onclick="document.getElementById('checkInStationModal').style.display='none'" style="padding:8px 14px;border-radius:8px;border:1px solid #475569;background:transparent;color:#cbd5e1;cursor:pointer;">Batal</button>
        <button type="button" onclick="confirmCheckInStation('${b.id}')" style="padding:8px 16px;border-radius:8px;border:none;background:#10b981;color:#fff;font-weight:600;cursor:pointer;">✅ Check-In Sekarang</button>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
}

function confirmCheckInStation(bookingId) {
  const sel = document.getElementById('checkInStationSelect');
  const chosenId = sel ? sel.value : null;
  const modal = document.getElementById('checkInStationModal');
  if (modal) modal.style.display = 'none';
  if (chosenId) checkInBooking(bookingId, chosenId);
}

async function checkInBooking(id, selectedStationId) {
  const b = (appState.bookings || []).find(item => item.id === id);
  if (!b) return;
  if (b.type === 'inplace' && !selectedStationId) {
    openCheckInStationModal(b);
    return;
  }
  if (b.type === 'inplace' && b.customerName && typeof ensureLoyaltyCustomer === 'function') {
    ensureLoyaltyCustomer(b.customerName, b.customerPhone || '');
  }

  // Jika booking online tapi totalPrice belum tersimpan lokal, ambil dari Supabase dulu
  if (b.type === 'inplace' && !b.totalPrice && !b.total_price && b.onlineId && typeof supabaseClient !== 'undefined' && supabaseClient) {
    const { data: row } = await supabaseClient.from('online_bookings').select('total_price, duration_label, package_name, payment_method').eq('id', b.onlineId).single();
    if (row) {
      b.totalPrice   = row.total_price || 0;
      b.total_price  = row.total_price || 0;
      b.duration_label = row.duration_label || row.package_name || null;
      b.packageName  = row.package_name || row.duration_label || null;
      b.paymentMethod = b.paymentMethod || row.payment_method || 'transfer';
    }
  }
  b.status = 'checked_in';

  if (typeof supabaseClient !== 'undefined' && supabaseClient && (b.fromOnlineBooking || b.fromOnline || b.onlineId || String(b.id || '').startsWith('BK-') || String(b.id || '').startsWith('ONL-'))) {
    const sbId = b.onlineBookingId || b.onlineId || String(b.id || '').replace(/^ONL-/, '');
    supabaseClient.from('online_bookings').update({ status: 'CheckedIn' }).eq('id', sbId).then(() => {
      if (typeof loadOnlineBookings === 'function') loadOnlineBookings();
    });
  }

  if (b.type === 'inplace') {
    let st = selectedStationId
      ? (appState.stations || []).find(s => s.id === selectedStationId && s.status === 'available')
      : (appState.stations || []).find(s => s.id === b.stationId && s.status === 'available');
    if (!st && b.stationName) {
      const targetLow = b.stationName.toLowerCase();
      st = (appState.stations || []).find(s => s.status === 'available' && (s.name || '').toLowerCase() === targetLow);
      if (!st) {
        const wantDisc = targetLow.includes('disc') || targetLow.includes('cfi-2118');
        const wantDigital = targetLow.includes('digital') || targetLow.includes('cfi-2018');
        if (wantDisc) {
          st = (appState.stations || []).find(s => s.status === 'available' && (s.name || '').toLowerCase().includes('disc'));
        } else if (wantDigital) {
          st = (appState.stations || []).find(s => s.status === 'available' && ((s.name || '').toLowerCase().includes('digital') || (s.name || '').toLowerCase().includes('slim')));
        }
      }
      if (!st) {
        const wantPs5 = targetLow.includes('ps5');
        const wantPs4 = targetLow.includes('ps4');
        st = (appState.stations || []).find(s => s.status === 'available' && (
          (wantPs5 && (s.console || s.name || '').toUpperCase().includes('PS5')) ||
          (wantPs4 && (s.console || s.name || '').toUpperCase().includes('PS4'))
        ));
      }
    }
    if (st && st.status === 'available') {
      const durationMinutes = Math.max(30, Math.round((b.endTime - b.startTime) / 60000));
      const now = Date.now();
      st.status = 'active';
      st.customerName = b.customerName;
      st.customerPhone = b.customerPhone || '';
      st.mode = 'package';
      st.startTime = now;
      st.durationMinutes = durationMinutes;
      st.endTime = now + durationMinutes * 60000;
      st.orders = [];
      st.alarmDismissed = false;
      st.warned5Min = false;
      st.isPaused = false;
      st.tvTurnedOff = false;
      st.paymentMethod = b.paymentMethod || (b.fromOnlineBooking ? 'transfer' : 'cash');
      st.bankAlreadyRecorded = !!(b.fromOnlineBooking || b.fromOnline);
      st.prepaidAmount = (b.payStatus === 'paid' || b.fromOnlineBooking || b.fromOnline) ? Number(b.totalPrice || b.total_price || b.dpAmount || 0) : Number(b.dpAmount || 0);
      st.prepaidMethod = st.paymentMethod;
      if (b.type === 'inplace' && b.payStatus === 'paid' && !b.stampAwarded && typeof awardBookingStamps === 'function') {
        awardBookingStamps(b);
      }
      st.stampAlreadyAwarded = !!b.stampAwarded;
      // Kunci harga paket dari booking online agar checkout tidak hitung ulang per jam
      st.lockedRentalFee = b.totalPrice || b.total_price || null;
      st.packageName = b.duration_label || b.packageName || null;
      renderStations();
      showToast(`Check-in berhasil! ${st.name} langsung dimulai untuk ${b.customerName}.`, 'success');
    } else {
      showToast('Status booking diubah ke Sedang Main (Meja sedang aktif/tidak ditemukan).', 'info');
    }
  } else {
    if (!appState.dailyRentals) appState.dailyRentals = [];
    const st = (appState.stations || []).find(s => s.id === b.stationId);
    const consoleType = st ? st.console : ((b.stationName || '').toUpperCase().includes('PS5') ? 'PS5' : 'PS4');
    const now = Date.now();
    const rawHours = Math.round(((b.endTime || now) - (b.startTime || now)) / 3600000);
    const is12Hours = rawHours === 12;
    const durationMs = is12Hours ? (12 * 3600000) : Math.max(24 * 60 * 60 * 1000, (b.endTime || now) - (b.startTime || now));
    const durationDays = is12Hours ? 0.5 : Math.max(1, Math.round(durationMs / (24 * 60 * 60 * 1000)));
    const tariff = DAILY_TARIFFS[consoleType] || DAILY_TARIFFS.PS4;
    const pkg = is12Hours ? null : tariff.packages.find(p => p.days === durationDays);
    const rentalFee = is12Hours ? (Number(b.totalPrice) || 140000) : (pkg ? pkg.price : durationDays * tariff.dailyRate);

    const settleEl = document.getElementById('bkSettleMethod_' + b.id);
    const isDpOrUnpaid = (b.payStatus === 'dp' || b.payStatus === 'unpaid');
    let splitFields = {};
    if (isDpOrUnpaid) {
      const dpAmount = b.dpAmount != null ? Number(b.dpAmount) : (b.payStatus === 'dp' ? (consoleType.includes('PS4') ? 50000 : 100000) : 0);
      const remainingAmount = Math.max(0, rentalFee - dpAmount);
      const dpMethod = String(b.paymentMethod || (b.fromOnlineBooking ? 'transfer' : 'cash')).toLowerCase();
      const remainingMethod = settleEl ? settleEl.value : 'cash';
      splitFields = {
        paymentStatus: 'Lunas',
        dpAmount,
        dpMethod,
        remainingAmount,
        remainingMethod,
        paymentMethod: remainingMethod
      };
      if (remainingMethod === 'transfer' && remainingAmount > 0) {
        const bank = pickBankPrompt(`Pelunasan Sisa ${b.customerName} (${formatRp(remainingAmount)})`);
        recordBankDeposit(bank, remainingAmount, `Pelunasan Sewa Harian ${b.customerName}`);
      }
      b.payStatus = 'paid';
    }

    appState.dailyRentals.unshift({
      id: 'RNT-' + now.toString(36).toUpperCase(),
      paymentMethod: b.paymentMethod || (b.fromOnlineBooking ? 'transfer' : 'cash'),
      ...splitFields,
      console: consoleType,
      unitName: b.stationName || getBookingUnitLabel(st),
      customerName: b.customerName,
      customerPhone: b.customerPhone || '',
      customerAddress: '',
      guaranteeType: 'KTP Asli',
      guaranteeNumber: '',
      guaranteeNumber1: '',
      guaranteeType2: '',
      guaranteeNumber2: '',
      startDate: new Date(now).toISOString(),
      dueDate: new Date(now + durationMs).toISOString(),
      durationDays,
      rentalFee,
      paymentStatus: b.payStatus === 'paid' ? 'Lunas' : (b.payStatus === 'dp' ? 'DP' : 'Belum Bayar'),
      equipment: {
        console: true,
        controllers: true,
        hdmi: true,
        power: true,
        charge: true,
        bag: true
      },
      notes: b.notes || '',
      createdAt: Date.now(),
      status: 'active'
    });
    renderDailyRentals();
    showToast(`Check-in berhasil! ${b.customerName} otomatis masuk ke daftar Sedang Disewa (Sewa Harian).`, 'success');
  }

  appState.bookings = (appState.bookings || []).filter(item => item.id !== id);
  syncToServer();
  renderBookingAvailability();
  renderBookingsTable();
}

function completeBooking(id) {
  const b = (appState.bookings || []).find(item => item.id === id);
  if (!b) return;
  b.status = 'completed';
  syncToServer();
  renderBookingAvailability();
  renderBookingsTable();
  showToast('Booking ditandai selesai.', 'success');
}

function cancelBooking(id) {
  const b = (appState.bookings || []).find(item => item.id === id);
  if (!b) return;
  if (!confirm(`Batalkan booking atas nama ${b.customerName}?`)) return;
  b.status = 'cancelled';
  syncToServer();
  renderBookingAvailability();
  renderBookingsTable();
  showToast('Booking dibatalkan.', 'info');
}

function deleteBooking(id) {
  if (!confirm('Hapus data booking ini secara permanen?')) return;
  appState.bookings = (appState.bookings || []).filter(b => b.id !== id);
  syncToServer();
  renderBookingAvailability();
  renderBookingsTable();
  showToast('Data booking dihapus.', 'info');
}

function sendBookingWhatsApp(id) {
  const b = (appState.bookings || []).find(item => item.id === id);
  if (!b || !b.customerPhone) return;
  let phone = b.customerPhone.replace(/\D/g, '');
  if (phone.startsWith('0')) phone = '62' + phone.slice(1);
  const pkgLabel = b.duration_label || b.packageName || (() => {
    const h = Math.max(1, Math.round((b.endTime - b.startTime) / 3600000));
    return b.type === 'takehome'
      ? Math.max(1, Math.round(h / 24)) + ' Hari'
      : (h === 3 ? 'Paket 3 Jam' : (h === 5 ? 'Paket 5 Jam' : h + ' Jam'));
  })();
  const tipe = (b.type === 'takehome' ? 'Sewa Bawa Pulang' : 'Main di Tempat') + ` (${pkgLabel})`;
  const dpInfo = b.dpAmount > 0 ? `DP: ${formatRp(b.dpAmount)}` : 'Belum DP';
  const lateNote = b.type !== 'takehome' ? `\n⏱️ _Catatan: Billing berjalan otomatis sesuai jam booking (keterlambatan tidak menggeser jam selesai)._` : '';
  const msg = `Halo Kak *${b.customerName}*,\nKonfirmasi Booking *PlayHouseStation*:\n- Unit: *${b.stationName}*\n- Tipe: ${tipe}\n- Jadwal: ${formatBookingTimeRange(b.startTime, b.endTime)}\n- Pembayaran: ${dpInfo}${lateNote}\n\nTerima kasih!`;
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

// ==========================================
// SUPABASE ADMIN AUTH & ONLINE BOOKING ALERT
// ==========================================
async function initSupabaseAdminAuth() {
  const overlay = document.getElementById('adminLoginOverlay');
  const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname) || window.location.hostname.startsWith('192.168.') || window.location.protocol === 'file:';
  if (isLocal || !overlay || typeof supabaseClient === 'undefined' || !supabaseClient) {
    if (overlay) overlay.style.display = 'none';
    return;
  }
  const { data } = await supabaseClient.auth.getSession();
  if (data && data.session) {
    overlay.style.display = 'none';
    fetchServerData();
    checkUpcomingOnlineBookings();
  } else {
    overlay.style.display = 'flex';
  }
}

async function loginAdminSupabase() {
  const email = document.getElementById('adminLoginEmail').value.trim();
  const password = document.getElementById('adminLoginPassword').value;
  const errEl = document.getElementById('adminLoginError');
  if (!email || !password) {
    errEl.textContent = 'Email dan password wajib diisi.';
    errEl.style.display = 'block';
    return;
  }
  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    errEl.textContent = 'Login gagal: ' + error.message;
    errEl.style.display = 'block';
    return;
  }
  errEl.style.display = 'none';
  document.getElementById('adminLoginOverlay').style.display = 'none';
  fetchServerData();
  checkUpcomingOnlineBookings();
}

async function logoutAdminSupabase() {
  const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname) || window.location.hostname.startsWith('192.168.') || window.location.protocol === 'file:';
  if (!isLocal && typeof supabaseClient !== 'undefined' && supabaseClient) {
    await supabaseClient.auth.signOut();
  }
  const overlay = document.getElementById('adminLoginOverlay');
  if (overlay) overlay.style.display = 'flex';
}

// ─────────────────────────────────────────────────────────────────
// LOAD ONLINE BOOKINGS INTO TAB BOOKING & JADWAL
// ─────────────────────────────────────────────────────────────────
async function loadOnlineBookingsIntoTab() {
  const container = document.getElementById('obInTabContainer');
  if (!container) return;

  if (typeof supabaseClient === 'undefined' || !supabaseClient) {
    container.innerHTML = '<p style="color:var(--text-muted);font-size:0.82rem;text-align:center;padding:1rem 0;">⚠️ Hanya tersedia saat online (Vercel).</p>';
    return;
  }

  container.innerHTML = '<div style="color:var(--text-muted);font-size:0.82rem;text-align:center;padding:1rem 0;">⏳ Memuat…</div>';

  try {
  const { data, error } = await supabaseClient
    .from('online_bookings')
    .select('*')
    .eq('status', 'Pending')
    .order('start_time', { ascending: true });

  if (error) {
    container.innerHTML = `<p style="color:#f87171;font-size:0.82rem;">❌ Gagal: ${error.message}</p>`;
    return;
  }

  const now = Date.now();
  const expiredIds = [];
  const list = (data || []).filter(b => {
    if (b.status === 'Pending' && b.expires_at && b.expires_at < now) {
      expiredIds.push(b.id);
      return false;
    }
    return true;
  });

  // Auto-cancel di Supabase untuk booking Pending yang lewat 30 menit
  if (expiredIds.length > 0) {
    supabaseClient
      .from('online_bookings')
      .update({ status: 'Cancelled' })
      .in('id', expiredIds)
      .then(() => {});
  }

  if (list.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted);font-size:0.82rem;text-align:center;padding:0.75rem 0;">📭 Tidak ada booking online yang aktif saat ini.</p>';
    return;
  }

  const rows = list.map(b => {
    const startFmt = b.start_time ? new Date(b.start_time).toLocaleString('id-ID', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '-';
    const endFmt   = b.end_time   ? new Date(b.end_time).toLocaleString('id-ID', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' }) : '-';
    const totalFmt = b.total_price ? 'Rp ' + Number(b.total_price).toLocaleString('id-ID') : '-';
    const isConfirmed = b.status === 'Confirmed';
    const isUnpaid = !b.payment_status || b.payment_status === 'BELUM BAYAR';
    const statusColor = isConfirmed ? '#10b981' : '#f59e0b';
    const minsLeft = (!isConfirmed && b.expires_at) ? Math.max(0, Math.ceil((b.expires_at - now) / 60000)) : null;
    const statusLabel = isConfirmed
      ? '📌 Terjadwal (Fix)'
      : (isUnpaid ? `⏳ Pending (Menunggu Bayar${minsLeft !== null ? ` • ${minsLeft} mnt` : ''})` : `⏳ Pending (Konfirmasi Admin${minsLeft !== null ? ` • ${minsLeft} mnt` : ''})`);
    const jaminan = b.guarantee_2 ? `KTP + ${escapeHtml(b.guarantee_2)}` : (b.guarantee_1 ? escapeHtml(b.guarantee_1) : '–');
    const payInfo = [b.payment_method, b.payment_status].filter(Boolean).join(' / ') || '–';
    const nominalFmt = b.payment_nominal ? 'Rp ' + Number(b.payment_nominal).toLocaleString('id-ID') : '–';

    const rawConsole = b.console_type || '–';
    const kasirConsole = rawConsole.toLowerCase().includes('digital')
      ? 'PS5 Slim Digital CFI-2018 (E4560110T10533971)'
      : (rawConsole.toLowerCase().includes('disc') ? 'PS5 Slim Disc CFI-2118 (F55801GNH10251046)' : rawConsole);

    return `
      <tr style="border-bottom:1px solid var(--border-color);">
        <td style="padding:0.6rem 0.65rem;">
          <strong>${escapeHtml(b.customer_name || '–')}</strong>
          ${b.customer_phone ? `<br><small style="color:var(--text-muted);">📱 ${escapeHtml(b.customer_phone)}</small>` : ''}
          ${b.notes ? `<br><small style="color:#94a3b8;">📝 ${escapeHtml(b.notes)}</small>` : ''}
        </td>
        <td style="padding:0.6rem 0.65rem; white-space:nowrap;">
          <div style="font-size:0.82rem;">${escapeHtml(kasirConsole)}</div>
          <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(b.service_type || (b.booking_type === 'takehome' ? 'Bawa Pulang' : 'Main di Tempat'))}</div>
        </td>
        <td style="padding:0.6rem 0.65rem; font-size:0.8rem; white-space:nowrap;">${startFmt}<br><span style="color:var(--text-muted);font-size:0.75rem;">s/d ${endFmt}</span></td>
        <td style="padding:0.6rem 0.65rem; font-size:0.8rem;">
          <div>${escapeHtml(payInfo)}</div>
          <div style="font-size:0.75rem;color:var(--text-muted);">DP: ${nominalFmt}</div>
          <div style="font-weight:700;color:#4ade80;">${totalFmt}</div>
        </td>
        <td style="padding:0.6rem 0.65rem; font-size:0.78rem;">${jaminan}</td>
        <td style="padding:0.6rem 0.65rem;">
          <span style="display:inline-block;padding:0.15rem 0.55rem;border-radius:9999px;font-size:0.72rem;font-weight:700;background:${statusColor}22;color:${statusColor};border:1px solid ${statusColor}55;">${statusLabel}</span>
        </td>
        <td style="padding:0.6rem 0.65rem;">
          <div style="display:flex;flex-direction:column;gap:0.3rem;">
            ${b.status === 'Pending' ? `<button class="btn btn-sm" style="background:#10b981;color:#fff;padding:0.25rem 0.55rem;font-size:0.72rem;" onclick="confirmAndImportBooking('${escapeHtml(b.id)}')">✅ Konfirmasi & Jadwalkan</button>` : ''}
            ${isConfirmed ? `<button class="btn btn-sm btn-primary" style="font-size:0.72rem;padding:0.25rem 0.55rem;" onclick="checkInOnlineBooking('${escapeHtml(b.id)}')">▶️ Check-in Sekarang</button>` : ''}
            <button class="btn btn-sm btn-outline" style="color:#f87171;border-color:rgba(239,68,68,.4);font-size:0.72rem;padding:0.25rem 0.55rem;" onclick="cancelOnlineBookingFromTab('${escapeHtml(b.id)}')">❌ Batalkan</button>
          </div>
        </td>
      </tr>`;
  }).join('');

  container.innerHTML = `
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-size:0.82rem;">
        <thead>
          <tr style="background:var(--bg-secondary);border-bottom:2px solid var(--border-color);">
            <th style="padding:0.5rem 0.65rem;text-align:left;">Pemesan</th>
            <th style="padding:0.5rem 0.65rem;text-align:left;">Unit & Tipe</th>
            <th style="padding:0.5rem 0.65rem;text-align:left;">Jadwal</th>
            <th style="padding:0.5rem 0.65rem;text-align:left;">Bayar</th>
            <th style="padding:0.5rem 0.65rem;text-align:left;">Jaminan</th>
            <th style="padding:0.5rem 0.65rem;text-align:left;">Status</th>
            <th style="padding:0.5rem 0.65rem;text-align:left;">Aksi</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
  } catch (err) {
    console.error('loadOnlineBookingsIntoTab error:', err);
    container.innerHTML = `<p style="color:#f87171;font-size:0.82rem;">❌ Error: ${err.message || err}</p>`;
  }
}

async function confirmAndImportBooking(id) {
  if (!confirm('Konfirmasi booking ini? Booking akan dijadwalkan otomatis di tab Booking & Jadwal.')) return;

  const { data: row, error: fetchErr } = await supabaseClient
    .from('online_bookings').select('*').eq('id', id).single();
  if (fetchErr || !row) { showToast('❌ Gagal ambil data booking: ' + (fetchErr?.message || 'tidak ditemukan'), 'error'); return; }

  const nom = Number(row.payment_nominal || (row.payment_status === 'LUNAS' ? row.total_price : 0) || 0);
  if (nom > 0 && String(row.payment_method || '').toLowerCase().includes('transfer')) {
    const bank = pickBankPrompt(`Transfer Booking Online ${row.customer_name || ''} (${formatRp(nom)})`);
    if (bank) {
      recordBankDeposit(bank, nom, `Booking Online ${row.customer_name || ''}`);
    } else {
      row._overrideCash = true;
    }
  }

  const updatePayload = row._overrideCash
    ? { status: 'Confirmed', payment_method: 'CASH', payment_status: 'BELUM BAYAR', payment_nominal: 0 }
    : { status: 'Confirmed' };
  const { error: upErr } = await supabaseClient
    .from('online_bookings').update(updatePayload).eq('id', id);
  if (upErr) { showToast('❌ Gagal konfirmasi: ' + upErr.message, 'error'); return; }

  if (!appState.bookings) appState.bookings = [];
  const existing = appState.bookings.find(b => b.id === 'ONL-' + id);
  if (!existing) {
    const consoleKey = row.console_type || '';
    const matchSt = (appState.stations || []).find(s => {
      if (consoleKey.includes('PS5') && consoleKey.toLowerCase().includes('digital')) return s.id === 'st-1';
      if (consoleKey.includes('PS5') && consoleKey.toLowerCase().includes('disc')) return s.id === 'st-2';
      return s.console === 'PS4';
    });
    let kasirUnitName = consoleKey || '–';
    if (consoleKey.toLowerCase().includes('digital')) {
      kasirUnitName = 'PS5 Slim Digital CFI-2018 (E4560110T10533971)';
    } else if (consoleKey.toLowerCase().includes('disc')) {
      kasirUnitName = 'PS5 Slim Disc CFI-2118 (F55801GNH10251046)';
    }
    appState.bookings.unshift({
      id          : 'ONL-' + id,
      customerName: row.customer_name || '–',
      customerPhone: row.customer_phone || '',
      stationId   : matchSt ? matchSt.id : '',
      stationName : kasirUnitName,
      type        : row.booking_type || 'inplace',
      startTime   : row.start_time,
      endTime     : row.end_time,
      payStatus   : row._overrideCash ? 'unpaid' : (row.payment_status === 'LUNAS' ? 'paid' : (row.payment_status === 'DP' ? 'dp' : 'unpaid')),
      dpAmount    : row._overrideCash ? 0 : (row.payment_nominal || 0),
      notes       : row.notes || '',
      status      : 'confirmed',
      guarantee_2 : row.guarantee_2 || '',
      fromOnline  : true,
      onlineId    : id,
      totalPrice  : row.total_price || row.total || 0,
      total_price : row.total_price || row.total || 0,
      duration_label: row.duration_label || row.package_name || null,
      packageName : row.package_name || row.duration_label || null,
      paymentMethod: row._overrideCash ? 'cash' : (row.payment_method || 'transfer'),
      fromOnlineBooking: true,
    });
    syncToServer();
    renderBookingAvailability();
    renderBookingsTable();
  }

  showToast('✅ Booking dikonfirmasi & dijadwalkan!', 'success');
  loadOnlineBookingsIntoTab();
}

async function checkInOnlineBooking(id) {
  const local = (appState.bookings || []).find(b => b.onlineId === id);
  if (local) {
    await checkInBooking(local.id);
    return;
  }
  await confirmAndImportBooking(id);
  const local2 = (appState.bookings || []).find(b => b.onlineId === id);
  if (local2) await checkInBooking(local2.id);
}

async function cancelOnlineBookingFromTab(id) {
  if (!confirm('Batalkan booking online ini?')) return;
  const { error } = await supabaseClient.from('online_bookings').update({ status: 'Cancelled' }).eq('id', id);
  if (error) { showToast('❌ Gagal batalkan: ' + error.message, 'error'); return; }
  appState.bookings = (appState.bookings || []).filter(b => b.onlineId !== id);
  syncToServer();
  renderBookingAvailability();
  renderBookingsTable();
  showToast('🗑️ Booking dibatalkan.', 'info');
  loadOnlineBookingsIntoTab();
}

async function checkUpcomingOnlineBookings() {
  if (typeof supabaseClient === 'undefined' || !supabaseClient) return;
  const now = Date.now();
  const oneHourLater = now + 60 * 60 * 1000;
  const { data } = await supabaseClient
    .from('online_bookings')
    .select('*')
    .in('status', ['Pending', 'Confirmed'])
    .lte('start_time', oneHourLater)
    .gte('end_time', now);

  if (data && data.length > 0) {
    data.forEach(b => {
      if (b.status === 'Pending' && new Date(b.expires_at).getTime() < now) return;
      const custLow = String(b.customer_name || '').trim().toLowerCase();
      const inBookings = (appState.bookings || []).some(lb =>
        (lb.onlineBookingId === b.id || lb.onlineId === b.id || lb.id === b.id || lb.id === 'ONL-' + b.id || (String(lb.customerName || '').trim().toLowerCase() === custLow && Math.abs((lb.startTime || 0) - (b.start_time || 0)) < 60000)) &&
        (lb.status === 'checked_in' || lb.status === 'completed' || lb.status === 'cancelled')
      );
      const inStations = (appState.stations || []).some(st =>
        st.status === 'active' && String(st.customerName || '').trim().toLowerCase() === custLow
      );
      const inHistory = (appState.history || []).some(h =>
        String(h.customerName || '').trim().toLowerCase() === custLow &&
        (h.startTime || 0) >= (b.start_time || 0) - 3600000
      );
      if (inBookings || inStations || inHistory) {
        if (b.status === 'Confirmed') {
          supabaseClient.from('online_bookings').update({ status: 'CheckedIn' }).eq('id', b.id);
        }
        return;
      }
      const jam = new Date(b.start_time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
      showToast(`📅 Booking Online Mendekat: ${b.customer_name} (${b.console_type}) jam ${jam} [${b.status}]`, 'warning');
    });
  }
}

// ============================================
// ONLINE BOOKINGS TAB — Render & Filter
// ============================================

let _allOnlineBookings = [];
let _currentObFilter = 'all';

async function renderOnlineBookingsTab() {
  const loadingEl = document.getElementById('obLoadingState');
  const tableWrapper = document.getElementById('obTableWrapper');
  const emptyEl = document.getElementById('obEmptyState');
  const tbody = document.getElementById('obTableBody');

  if (!loadingEl || !tbody) return;

  // Show loading
  loadingEl.style.display = 'block';
  if (tableWrapper) tableWrapper.style.display = 'none';
  if (emptyEl) emptyEl.style.display = 'none';

  if (typeof supabaseClient === 'undefined' || !supabaseClient) {
    loadingEl.textContent = '⚠️ Hanya tersedia saat online. Jalankan via Vercel untuk melihat booking online.';
    return;
  }

  const { data, error } = await supabaseClient
    .from('online_bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    loadingEl.textContent = '❌ Gagal memuat data: ' + error.message;
    return;
  }

  _allOnlineBookings = data || [];
  loadingEl.style.display = 'none';
  _renderObTable(_currentObFilter);
}

function filterOnlineBookings(status) {
  _currentObFilter = status;
  // Update active button styles
  ['all', 'Pending', 'Confirmed', 'Cancelled'].forEach(s => {
    const btn = document.getElementById('obFilter' + (s === 'all' ? 'All' : s));
    if (btn) {
      btn.className = 'btn btn-sm ' + (s === status ? 'btn-primary' : 'btn-outline');
    }
  });
  _renderObTable(status);
}

function _renderObTable(statusFilter) {
  const tableWrapper = document.getElementById('obTableWrapper');
  const emptyEl = document.getElementById('obEmptyState');
  const tbody = document.getElementById('obTableBody');
  if (!tbody) return;

  const now = Date.now();
  let list = _allOnlineBookings;
  if (statusFilter !== 'all') {
    list = list.filter(b => b.status === statusFilter);
  }

  if (list.length === 0) {
    if (tableWrapper) tableWrapper.style.display = 'none';
    if (emptyEl) emptyEl.style.display = 'block';
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';
  if (tableWrapper) tableWrapper.style.display = 'block';

  tbody.innerHTML = list.map((b, idx) => {
    const isExpired = b.status === 'Pending' && b.expires_at && new Date(b.expires_at).getTime() < now;
    const statusColor = (b.status === 'Confirmed' || b.status === 'CheckedIn') ? '#10b981' : (b.status === 'Cancelled' ? '#ef4444' : (isExpired ? '#94a3b8' : '#f59e0b'));
    const statusLabel = (b.status === 'Confirmed' || b.status === 'CheckedIn') ? '✅ Dikonfirmasi' : (b.status === 'Cancelled' ? '❌ Dibatalkan' : (isExpired ? '⌛ Kedaluwarsa' : '⏳ Pending'));
    const isBawaPulang = (b.service_type || '').toLowerCase().includes('bawa') || (b.service_type || '').toLowerCase().includes('harian');

    const startDate = b.start_time ? new Date(b.start_time) : null;
    const jadwalStr = startDate
      ? startDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
        ' ' + startDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      : '-';

    const totalFormatted = b.total_price
      ? 'Rp ' + Number(b.total_price).toLocaleString('id-ID')
      : '-';

    // Detail tambahan (bawa pulang only)
    let detailHtml = '-';
    if (isBawaPulang) {
      const jaminan2 = b.jaminan2 || b.jaminan_2 || b.second_guarantee || '-';
      const alamat = b.address || b.alamat || '-';
      const pickup = b.pickup_option || '-';
      detailHtml = `
        <div style="font-size:0.78rem; line-height:1.6;">
          <div>🏠 <b>Alamat:</b> ${escapeHtml(alamat)}</div>
          <div>🚗 <b>Pengambilan:</b> ${escapeHtml(pickup)}</div>
          <div>🪪 <b>Jaminan:</b> KTP + ${escapeHtml(jaminan2)}</div>
        </div>`;
    }

    // Payment info
    const payMethod = b.payment_method || '-';
    const payStatus = b.payment_status || '-';
    const payColor = payStatus === 'LUNAS' ? '#10b981' : '#f59e0b';

    // Expired check for Pending
    const rowStyle = isExpired ? 'opacity:0.55;' : '';

    // Action buttons
    const stLow = String(b.status || '').toLowerCase();
    let actionBtns = '';
    if (stLow === 'pending') {
      actionBtns = `
        <button class="btn btn-sm" style="background:#10b981;color:#fff;padding:0.3rem 0.6rem;font-size:0.75rem;margin-bottom:0.3rem;" onclick="confirmOnlineBooking('${b.id}')">✅ Konfirmasi</button>
        <button class="btn btn-sm btn-outline" style="color:#ef4444;border-color:rgba(239,68,68,0.4);padding:0.3rem 0.6rem;font-size:0.75rem;" onclick="cancelOnlineBooking('${b.id}')">❌ Batalkan</button>`;
    } else if (stLow === 'confirmed' || stLow === 'checkedin') {
      const inLocal = (appState.bookings || []).some(lb => lb.onlineId === b.id || lb.id === 'ONL-' + b.id);
      actionBtns = `
        ${(stLow === 'confirmed' && !inLocal) ? `<button class="btn btn-sm" style="background:#3b82f6;color:#fff;padding:0.3rem 0.6rem;font-size:0.75rem;margin-bottom:0.3rem;" onclick="importConfirmedOnlineBooking('${b.id}')">📌 Jadwalkan</button>` : ''}
        <button class="btn btn-sm btn-outline" style="color:#ef4444;border-color:rgba(239,68,68,0.4);padding:0.3rem 0.6rem;font-size:0.75rem;margin-bottom:0.3rem;" onclick="cancelOnlineBooking('${b.id}')">❌ Batalkan</button>
        <button class="btn btn-sm btn-outline" style="color:#94a3b8;border-color:rgba(148,163,184,0.4);padding:0.3rem 0.6rem;font-size:0.75rem;" onclick="deleteOnlineBooking('${b.id}')">🗑️ Hapus</button>`;
    } else if (stLow === 'cancelled') {
      actionBtns = `
        <button class="btn btn-sm" style="background:#3b82f6;color:#fff;padding:0.3rem 0.6rem;font-size:0.75rem;margin-bottom:0.3rem;" onclick="restoreOnlineBooking('${b.id}')">↩️ Pulihkan</button>
        <button class="btn btn-sm btn-outline" style="color:#ef4444;border-color:rgba(239,68,68,0.4);padding:0.3rem 0.6rem;font-size:0.75rem;" onclick="deleteOnlineBooking('${b.id}')">🗑️ Hapus</button>`;
    } else {
      actionBtns = `
        <button class="btn btn-sm btn-outline" style="color:#ef4444;border-color:rgba(239,68,68,0.4);padding:0.3rem 0.6rem;font-size:0.75rem;" onclick="deleteOnlineBooking('${b.id}')">🗑️ Hapus</button>`;
    }

    return `
      <tr style="border-bottom: 1px solid var(--border-color); ${rowStyle}">
        <td style="padding:0.65rem 0.75rem; color: var(--text-muted);">${idx + 1}</td>
        <td style="padding:0.65rem 0.75rem; font-family: monospace; font-size:0.78rem; white-space:nowrap;">${escapeHtml(b.booking_code || b.id || '-')}</td>
        <td style="padding:0.65rem 0.75rem; min-width:140px;">
          <div style="font-weight:600;">${escapeHtml(b.customer_name || '-')}</div>
          <div style="font-size:0.75rem; color: var(--text-muted);">${escapeHtml(b.customer_phone || b.phone_number || '-')}</div>
        </td>
        <td style="padding:0.65rem 0.75rem; white-space:nowrap;">
          <div>${escapeHtml(b.service_type || '-')}</div>
          <div style="font-size:0.75rem; color: var(--text-muted);">${escapeHtml(b.console_type || '-')}</div>
        </td>
        <td style="padding:0.65rem 0.75rem; white-space:nowrap; font-size:0.78rem;">${jadwalStr}${isExpired ? '<br><span style="color:#ef4444;font-size:0.7rem;">⏰ Kadaluarsa</span>' : ''}</td>
        <td style="padding:0.65rem 0.75rem; white-space:nowrap;">
          <div>${escapeHtml(String(b.duration_hours || '-'))} jam</div>
          <div style="font-weight:700; color:#3b82f6;">${totalFormatted}</div>
        </td>
        <td style="padding:0.65rem 0.75rem; white-space:nowrap;">
          <div style="font-size:0.78rem;">${escapeHtml(payMethod)}</div>
          <div style="font-size:0.78rem; font-weight:700; color:${payColor};">${escapeHtml(payStatus)}</div>
        </td>
        <td style="padding:0.65rem 0.75rem; min-width:180px;">${detailHtml}</td>
        <td style="padding:0.65rem 0.75rem; white-space:nowrap;">
          <span style="display:inline-block; padding:0.2rem 0.6rem; border-radius:9999px; font-size:0.75rem; font-weight:700; background:${statusColor}22; color:${statusColor}; border:1px solid ${statusColor}55;">${statusLabel}</span>
        </td>
        <td style="padding:0.65rem 0.75rem; white-space:nowrap;">
          <div style="display:flex; flex-direction:column; gap:0.3rem;">${actionBtns || '<span style="color:var(--text-muted);font-size:0.75rem;">-</span>'}</div>
        </td>
      </tr>`;
  }).join('');
}

async function confirmOnlineBooking(id) {
  if (!confirm('Konfirmasi booking ini?')) return;
  const row = (_allOnlineBookings || []).find(b => b.id === id);
  const updateObj = { status: 'Confirmed' };
  if (row) {
    const nom = Number(row.payment_nominal || (row.payment_status === 'LUNAS' ? row.total_price : 0) || 0);
    if (nom > 0 && String(row.payment_method || '').toLowerCase().includes('transfer')) {
      const bank = pickBankPrompt(`Transfer Booking Online ${row.customer_name || ''} (${formatRp(nom)})`);
      if (bank) {
        recordBankDeposit(bank, nom, `Booking Online ${row.customer_name || ''}`);
        syncToServer();
      } else {
        row._overrideCash = true;
        updateObj.payment_method = 'CASH';
        updateObj.payment_status = 'BELUM BAYAR';
        updateObj.payment_nominal = 0;
      }
    }
  }
  const { error } = await supabaseClient
    .from('online_bookings')
    .update(updateObj)
    .eq('id', id);
  if (error) { showToast('❌ Gagal konfirmasi: ' + error.message, 'error'); return; }
  showToast('✅ Booking dikonfirmasi!', 'success');
  importConfirmedOnlineBooking(id, true);
  renderOnlineBookingsTab();
}

async function importConfirmedOnlineBooking(id, silent = false) {
  const row = (_allOnlineBookings || []).find(b => b.id === id);
  if (!row) return;
  if (!appState.bookings) appState.bookings = [];
  if (appState.bookings.some(b => b.id === 'ONL-' + id || b.onlineId === id)) {
    if (!silent) showToast('Booking sudah ada di tab Booking & Jadwal.', 'info');
    return;
  }
  const consoleKey = row.console_type || '';
  const matchSt = (appState.stations || []).find(s => {
    if (consoleKey.includes('PS5') && consoleKey.toLowerCase().includes('digital')) return s.id === 'st-1';
    if (consoleKey.includes('PS5') && consoleKey.toLowerCase().includes('disc')) return s.id === 'st-2';
    return s.console === 'PS4';
  });
  let kasirUnitName = consoleKey || '–';
  if (consoleKey.toLowerCase().includes('digital')) kasirUnitName = 'PS5 Slim Digital CFI-2018 (E4560110T10533971)';
  else if (consoleKey.toLowerCase().includes('disc')) kasirUnitName = 'PS5 Slim Disc CFI-2118 (F55801GNH10251046)';

  appState.bookings.unshift({
    id: 'ONL-' + id,
    customerName: row.customer_name || '–',
    customerPhone: row.customer_phone || '',
    stationId: matchSt ? matchSt.id : '',
    stationName: kasirUnitName,
    type: row.booking_type || 'inplace',
    startTime: row.start_time,
    endTime: row.end_time,
    payStatus: row._overrideCash ? 'unpaid' : (row.payment_status === 'LUNAS' ? 'paid' : (row.payment_status === 'DP' ? 'dp' : 'unpaid')),
    dpAmount: row._overrideCash ? 0 : (row.payment_nominal || 0),
    totalPrice: row.total_price || row.total || 0,
    total_price: row.total_price || row.total || 0,
    duration_label: row.duration_label || row.package_name || null,
    packageName: row.package_name || row.duration_label || null,
    paymentMethod: row._overrideCash ? 'cash' : (row.payment_method || 'transfer'),
    notes: row.notes || '',
    status: 'confirmed',
    guarantee_2: row.guarantee_2 || '',
    fromOnline: true,
    fromOnlineBooking: true,
    onlineId: id,
  });
  if (appState.bookings[0].type === 'inplace' && appState.bookings[0].payStatus === 'paid' && typeof awardBookingStamps === 'function') {
    awardBookingStamps(appState.bookings[0]);
  }
  syncToServer();
  renderBookingAvailability();
  renderBookingsTable();
  if (!silent) {
    renderOnlineBookingsTab();
    showToast(`📌 ${row.customer_name} berhasil dijadwalkan ke Booking & Jadwal!`, 'success');
  }
}

async function cancelOnlineBooking(id) {
  if (!confirm('Batalkan booking ini?')) return;
  const { error } = await supabaseClient
    .from('online_bookings')
    .update({ status: 'Cancelled' })
    .eq('id', id);
  if (error) { showToast('❌ Gagal batalkan: ' + error.message, 'error'); return; }
  showToast('🗑️ Booking dibatalkan.', 'info');
  renderOnlineBookingsTab();
}

async function restoreBooking(id) {
  const b = (appState.bookings || []).find(item => item.id === id);
  if (!b) return;
  b.status = 'confirmed';
  if (b.onlineId && typeof supabaseClient !== 'undefined' && supabaseClient) {
    supabaseClient.from('online_bookings').update({ status: 'Confirmed' }).eq('id', b.onlineId).then(() => {});
  }
  syncToServer();
  renderBookingAvailability();
  renderBookingsTable();
  showToast(`↩️ Booking ${b.customerName} dipulihkan ke Terjadwal (Fix)!`, 'success');
}

async function restoreOnlineBooking(id) {
  if (!confirm('Pulihkan booking ini kembali ke status Pending (tanpa batas waktu)?')) return;
  const { error } = await supabaseClient
    .from('online_bookings')
    .update({ status: 'Pending', expires_at: Date.now() + 24 * 60 * 60 * 1000 })
    .eq('id', id);
  if (error) { showToast('❌ Gagal memulihkan: ' + error.message, 'error'); return; }
  showToast('↩️ Booking dipulihkan ke Pending!', 'success');
  renderOnlineBookingsTab();
  if (typeof loadOnlineBookingsIntoTab === 'function') loadOnlineBookingsIntoTab();
}

async function deleteOnlineBooking(id) {
  if (!confirm('Hapus permanen history booking ini dari database?')) return;
  const { error } = await supabaseClient
    .from('online_bookings')
    .delete()
    .eq('id', id);
  if (error) { showToast('❌ Gagal menghapus: ' + error.message, 'error'); return; }
  showToast('🗑️ History booking dihapus.', 'info');
  renderOnlineBookingsTab();
}

let _notifiedOnlineIds = new Set();
let _onlinePollInitialized = false;
let _unackedOnlineBookings = []; // Daftar booking baru yang belum direspons kasir
let _onlineAlarmInterval = null;

function playOnlineBookingChime() {
  try {
    if (typeof soundEngine !== 'undefined' && soundEngine.init) {
      soundEngine.init();
    }
    const ctx = (typeof soundEngine !== 'undefined' && soundEngine.ctx)
      ? soundEngine.ctx
      : new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    // Nada "Ding-Dong" ceria naik: C6 (1046.50 Hz) -> E6 (1318.51 Hz)
    const notes = [
      { freq: 1046.50, start: 0,    dur: 0.25 },
      { freq: 1318.51, start: 0.22, dur: 0.40 }
    ];
    notes.forEach(n => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(0.35, now + n.start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur);
    });
  } catch (e) {}
}

function speakOnlineBookingAlert(unitName) {
  if (!('speechSynthesis' in window)) return;
  // Anti-bentrok: jika suara alarm billing sedang bicara, tunda 2.5 detik
  if (window.speechSynthesis.speaking) {
    setTimeout(() => speakOnlineBookingAlert(unitName), 2500);
    return;
  }
  const text = unitName
    ? `Perhatian, ada booking online baru masuk untuk unit ${unitName}. Silakan cek WhatsApp.`
    : `Perhatian, ada booking online baru masuk. Silakan cek WhatsApp.`;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'id-ID';
  utter.volume = 1.0;
  utter.rate = 1.0;
  window.speechSynthesis.speak(utter);
}

function triggerOnlineBookingAlarmOnce() {
  if (_unackedOnlineBookings.length === 0) return;
  const latest = _unackedOnlineBookings[_unackedOnlineBookings.length - 1];
  playOnlineBookingChime();
  setTimeout(() => {
    speakOnlineBookingAlert(latest.console_type || '');
  }, 600);
  if (navigator.vibrate) navigator.vibrate([250, 120, 250]);
}

function startOnlineBookingAlarmLoop() {
  const banner = document.getElementById('onlineBookingAlarmBanner');
  const titleEl = document.getElementById('onlineBookingAlarmTitle');
  const descEl = document.getElementById('onlineBookingAlarmDesc');
  if (banner && _unackedOnlineBookings.length > 0) {
    const latest = _unackedOnlineBookings[_unackedOnlineBookings.length - 1];
    if (titleEl) titleEl.textContent = `📅 BOOKING ONLINE BARU (${_unackedOnlineBookings.length})!`;
    if (descEl) descEl.textContent = `${latest.customer_name || 'Pelanggan'} • ${latest.console_type || ''} — Silakan cek WhatsApp & konfirmasi.`;
    banner.style.display = 'flex';
  }

  triggerOnlineBookingAlarmOnce();
  if (!_onlineAlarmInterval) {
    _onlineAlarmInterval = setInterval(() => {
      if (_unackedOnlineBookings.length === 0) {
        clearInterval(_onlineAlarmInterval);
        _onlineAlarmInterval = null;
        return;
      }
      triggerOnlineBookingAlarmOnce();
    }, 12000);
  }
}

function dismissOnlineBookingAlarm() {
  _unackedOnlineBookings = [];
  if (_onlineAlarmInterval) {
    clearInterval(_onlineAlarmInterval);
    _onlineAlarmInterval = null;
  }
  const banner = document.getElementById('onlineBookingAlarmBanner');
  if (banner) banner.style.display = 'none';
  if (typeof switchTab === 'function') {
    switchTab('tabBooking');
    if (typeof loadOnlineBookingsIntoTab === 'function') loadOnlineBookingsIntoTab();
  }
}

async function pollNewOnlineBookings() {
  if (typeof supabaseClient === 'undefined' || !supabaseClient) return;
  const now = new Date();
  const { data } = await supabaseClient
    .from('online_bookings')
    .select('id, customer_name, console_type, service_type, expires_at')
    .eq('status', 'Pending');

  if (!data) return;

  // expires_at dari Supabase adalah ISO string — bandingkan dengan Date bukan ms timestamp
  const activePending = data.filter(b => !b.expires_at || new Date(b.expires_at) > now);

  if (!_onlinePollInitialized) {
    activePending.forEach(b => _notifiedOnlineIds.add(b.id));
    _onlinePollInitialized = true;
    return;
  }

  let hasNew = false;
  activePending.forEach(b => {
    if (!_notifiedOnlineIds.has(b.id)) {
      _notifiedOnlineIds.add(b.id);
      _unackedOnlineBookings.push(b);
      hasNew = true;
      showToast(`📅 BOOKING ONLINE BARU! ${b.customer_name} (${b.console_type})`, 'warning');
    }
  });

  if (hasNew) {
    startOnlineBookingAlarmLoop();
    if (typeof loadOnlineBookingsIntoTab === 'function') loadOnlineBookingsIntoTab();
    if (typeof renderOnlineBookingsTab === 'function') renderOnlineBookingsTab();
  }
}

// ─────────────────────────────────────────────────────────────────
// LAPORAN KEUANGAN BULANAN — FULL FEATURED
// ─────────────────────────────────────────────────────────────────

/** Inisialisasi dropdown tahun saat halaman load */
function initLaporanDropdowns() {
  const selTahun = document.getElementById('laporanTahun');
  const selBulan = document.getElementById('laporanBulan');
  if (!selTahun || !selBulan) return;
  const now = new Date();
  const thisYear = now.getFullYear();
  for (let y = thisYear; y >= thisYear - 4; y--) {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = y;
    selTahun.appendChild(opt);
  }
  selTahun.value = thisYear;
  selBulan.value = now.getMonth() + 1;
}

/** Ambil semua data transaksi yang relevan untuk bulan tertentu */
function getLaporanData(year, month0) {
  const onlineBookings = (appState.bookings || []).filter(b => b.fromOnlineBooking || String(b.id || '').startsWith('BK-') || String(b.paymentMethod || '').toLowerCase() === 'transfer');
  const isOnlineCustomer = (name, d) => {
    const n = String(name || '').trim().toLowerCase();
    if (!n) return false;
    return onlineBookings.some(b => {
      if (String(b.customerName || '').trim().toLowerCase() !== n) return false;
      const bd = new Date(b.startTime || b.createdAt || 0);
      return bd.getFullYear() === d.getFullYear() && bd.getMonth() === d.getMonth() && bd.getDate() === d.getDate();
    });
  };

  // ── Walk-in / Main di Tempat (dari appState.history)
  const walkin = [];
  (appState.history || []).forEach(tx => {
    const d = new Date(tx.date || tx.endTime || tx.startTime);
    if (!d || d.getFullYear() !== year || d.getMonth() !== month0) return;
    const pm = tx.paymentMethod || (isOnlineCustomer(tx.customerName, d) ? 'transfer' : 'cash');
    walkin.push({
      date: d,
      station: tx.stationName || tx.station || '—',
      customer: tx.customerName || 'Tamu',
      durationMin: Number(tx.durationMinutes || 0),
      ...(tx.dpAmount != null && tx.remainingAmount != null ? { dpAmount: tx.dpAmount, dpMethod: tx.dpMethod, remainingAmount: tx.remainingAmount, remainingMethod: tx.remainingMethod } : {}),
      rentalFee: Number(tx.rentalFee || tx.rentalTotal || 0),
      fnbFee: Number(tx.fnbFee || tx.fnbTotal || 0),
      total: Number(tx.totalAmount || tx.grandTotal || 0),
      paymentMethod: String(pm).toLowerCase()
    });
  });

  // ── Sewa Harian / Bawa Pulang (dari dailyRentalHistory + dailyRentals)
  //    Gunakan tanggal mulai sewa (startDate / createdAt) karena pembayaran dilakukan di awal
  const harian = [];
  const allDaily = [...(appState.dailyRentalHistory || []), ...(appState.dailyRentals || [])];
  allDaily.forEach(r => {
    const d = new Date(r.startDate || r.createdAt || r.returnDate || r.returnedAt);
    if (!d || d.getFullYear() !== year || d.getMonth() !== month0) return;
    if (r.status === 'active' && (r.paymentStatus || '').toLowerCase() === 'belum bayar') return;
    const pm = r.paymentMethod || ((r.fromOnlineBooking || String(r.bookingCode || '').startsWith('BK-') || isOnlineCustomer(r.customerName, d)) ? 'transfer' : 'cash');
    harian.push({
      date: d,
      station: r.unitName || r.unit || '—',
      customer: r.customerName || '—',
      durationMin: 0,
      rentalFee: Number(r.rentalFee || 0),
      fnbFee: 0,
      total: Number(r.rentalFee || 0),
      paymentMethod: String(pm).toLowerCase(),
      dpAmount: r.dpAmount != null ? Number(r.dpAmount) : null,
      dpMethod: r.dpMethod ? String(r.dpMethod).toLowerCase() : null,
      remainingAmount: r.remainingAmount != null ? Number(r.remainingAmount) : null,
      remainingMethod: r.remainingMethod ? String(r.remainingMethod).toLowerCase() : null
    });
  });

  // ── Pengeluaran
  if (!appState.expenses) appState.expenses = [];
  const expenses = appState.expenses.filter(ex => {
    const d = new Date(ex.date || ex.createdAt);
    return d && d.getFullYear() === year && d.getMonth() === month0;
  });

  return { walkin, harian, expenses };
}

/** Render seluruh laporan keuangan */
function renderLaporanKeuangan() {
  if (typeof renderBankBalancesPanel === 'function') renderBankBalancesPanel();
  const selBulan = document.getElementById('laporanBulan');
  const selTahun = document.getElementById('laporanTahun');
  if (!selBulan || !selTahun) return;

  const month1 = parseInt(selBulan.value, 10);   // 1-indexed
  const year   = parseInt(selTahun.value, 10);
  const month0 = month1 - 1;                      // 0-indexed untuk Date

  const { walkin, harian, expenses } = getLaporanData(year, month0);

  // ── Totals
  const walkinRental  = walkin.reduce((s, t) => s + t.rentalFee, 0);
  const walkinFnb     = walkin.reduce((s, t) => s + t.fnbFee, 0);
  const harianTotal   = harian.reduce((s, t) => s + t.rentalFee, 0);
  const grossTotal    = walkinRental + walkinFnb + harianTotal;
  const expTotal      = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const netTotal      = grossTotal - expTotal;
  const trxCount      = walkin.length + harian.length;
  let cashTotal = 0;
  let transferTotal = 0;
  [...walkin, ...harian].forEach(t => {
    if (t.dpAmount != null && t.remainingAmount != null) {
      if ((t.dpMethod || '').includes('transfer') || (t.dpMethod || '').includes('qris')) transferTotal += t.dpAmount;
      else cashTotal += t.dpAmount;
      if ((t.remainingMethod || '').includes('transfer') || (t.remainingMethod || '').includes('qris')) transferTotal += t.remainingAmount;
      else cashTotal += t.remainingAmount;
    } else {
      if (t.paymentMethod.includes('transfer') || t.paymentMethod.includes('qris')) transferTotal += t.total;
      else cashTotal += t.total;
    }
  });

  const BULAN_NAMA = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

  // ── Render Kartu Ringkasan
  const grid = document.getElementById('laporanGridRingkasan');
  if (grid) {
    grid.innerHTML = `
      <div style="background:rgba(56,189,248,0.09);border:1px solid rgba(56,189,248,0.3);border-radius:11px;padding:0.9rem;">
        <div style="font-size:0.72rem;color:#94a3b8;margin-bottom:0.3rem;">🎮 Walk-in / Main di Tempat</div>
        <div style="font-size:1.1rem;font-weight:800;color:#38bdf8;">${formatRp(walkinRental)}</div>
        <div style="font-size:0.68rem;color:#64748b;margin-top:0.15rem;">${walkin.length} transaksi</div>
      </div>
      <div style="background:rgba(167,139,250,0.09);border:1px solid rgba(167,139,250,0.3);border-radius:11px;padding:0.9rem;">
        <div style="font-size:0.72rem;color:#94a3b8;margin-bottom:0.3rem;">🛵 Sewa Bawa Pulang</div>
        <div style="font-size:1.1rem;font-weight:800;color:#a78bfa;">${formatRp(harianTotal)}</div>
        <div style="font-size:0.68rem;color:#64748b;margin-top:0.15rem;">${harian.length} transaksi</div>
      </div>
      <div style="background:rgba(251,191,36,0.09);border:1px solid rgba(251,191,36,0.3);border-radius:11px;padding:0.9rem;">
        <div style="font-size:0.72rem;color:#94a3b8;margin-bottom:0.3rem;">🍔 F&B / Tambahan</div>
        <div style="font-size:1.1rem;font-weight:800;color:#fbbf24;">${formatRp(walkinFnb)}</div>
        <div style="font-size:0.68rem;color:#64748b;margin-top:0.15rem;">dari ${walkin.filter(t=>t.fnbFee>0).length} sesi</div>
      </div>
      <div style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.35);border-radius:11px;padding:0.9rem;">
        <div style="font-size:0.72rem;color:#fca5a5;margin-bottom:0.3rem;">💸 Total Pengeluaran</div>
        <div style="font-size:1.1rem;font-weight:800;color:#f87171;">- ${formatRp(expTotal)}</div>
        <div style="font-size:0.68rem;color:#64748b;margin-top:0.15rem;">${expenses.length} item</div>
      </div>
      <div style="background:rgba(34,197,94,0.14);border:1px solid rgba(34,197,94,0.45);border-radius:11px;padding:0.9rem;">
        <div style="font-size:0.72rem;color:#cbd5e1;margin-bottom:0.3rem;">💰 Laba Bersih</div>
        <div style="font-size:1.2rem;font-weight:800;color:${netTotal>=0?'#4ade80':'#f87171'};">${formatRp(netTotal)}</div>
        <div style="font-size:0.68rem;color:#64748b;margin-top:0.15rem;">${trxCount} trx • Kotor: ${formatRp(grossTotal)}</div>
      </div>
      <div style="background:rgba(15,23,42,0.5);border:1px solid var(--border-color);border-radius:11px;padding:0.9rem;">
        <div style="font-size:0.72rem;color:#94a3b8;margin-bottom:0.3rem;">💳 Metode Bayar</div>
        <div style="font-size:0.78rem;color:#38bdf8;margin-bottom:0.1rem;">💵 Tunai: ${formatRp(cashTotal)}</div>
        <div style="font-size:0.78rem;color:#a78bfa;">🏦 Transfer: ${formatRp(transferTotal)}</div>
      </div>`;
  }

  // ── 1, 2, 3: Margin Keuntungan, Dana Cadangan 15%, & Evaluasi Singkat
  const analisisWrap = document.getElementById('laporanAnalisisWrap');
  if (analisisWrap) {
    const marginPct = grossTotal > 0 ? ((netTotal / grossTotal) * 100) : 0;
    const marginStr = marginPct.toFixed(1);
    const danaCadangan = netTotal > 0 ? Math.round(netTotal * 0.15) : 0;
    const labaSetelahCadangan = netTotal - danaCadangan;

    const evalPoints = [];
    if (grossTotal === 0) {
      evalPoints.push('Belum ada transaksi tercatat pada bulan ini.');
    } else {
      if (marginPct >= 70) {
        evalPoints.push(`Margin keuntungan bersih sangat sehat (${marginStr}%). Pengeluaran operasional terkendali dengan baik.`);
      } else if (marginPct >= 45) {
        evalPoints.push(`Margin keuntungan bersih cukup baik (${marginStr}%), namun masih ada ruang efisiensi biaya operasional.`);
      } else if (marginPct >= 0) {
        evalPoints.push(`Margin keuntungan bersih tipis (${marginStr}%). Periksa kembali pos pengeluaran terbesar bulan ini untuk penghematan.`);
      } else {
        evalPoints.push(`Bulan ini mengalami defisit (${marginStr}%). Pengeluaran lebih besar dari omzet kotor — segera evaluasi biaya.`);
      }

      if (walkinFnb < walkinRental * 0.1 && walkin.length > 0) {
        evalPoints.push('Pendapatan F&B masih di bawah 10% dari omzet main di tempat. Tawarkan paket bundling snack/minum ke pelanggan saat check-in untuk menaikkan omzet.');
      }
      if (harianTotal === 0) {
        evalPoints.push('Belum ada omzet Sewa Bawa Pulang bulan ini. Promosikan paket sewa harian/weekend di WA & Instagram untuk tambahan pemasukan.');
      }
      if (netTotal > 0) {
        evalPoints.push(`Sisihkan ${formatRp(danaCadangan)} (15%) ke kas cadangan alat (servis stik, pasta thermal, atau tabungan upgrade unit).`);
      }
    }

    analisisWrap.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:0.75rem; margin-bottom:0.75rem;">
        <div style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.3); border-radius:11px; padding:0.9rem;">
          <div style="font-size:0.74rem; color:#94a3b8; margin-bottom:0.25rem;">📈 Margin Keuntungan Bersih</div>
          <div style="font-size:1.25rem; font-weight:800; color:${marginPct>=50?'#34d399':(marginPct>=0?'#fbbf24':'#f87171')};">${marginStr}%</div>
          <div style="font-size:0.7rem; color:#64748b; margin-top:0.15rem;">Laba Bersih / Omzet Kotor</div>
        </div>
        <div style="background:rgba(245,158,11,0.09); border:1px solid rgba(245,158,11,0.35); border-radius:11px; padding:0.9rem;">
          <div style="font-size:0.74rem; color:#fde68a; margin-bottom:0.25rem;">🛠️ Dana Cadangan Alat (15% Laba)</div>
          <div style="font-size:1.25rem; font-weight:800; color:#fbbf24;">${formatRp(danaCadangan)}</div>
          <div style="font-size:0.7rem; color:#94a3b8; margin-top:0.15rem;">Sisa bersih siap pakai: <strong style="color:#e2e8f0;">${formatRp(labaSetelahCadangan)}</strong></div>
        </div>
      </div>
      <div style="background:rgba(15,23,42,0.55); border:1px solid var(--border-color); border-radius:10px; padding:0.85rem 1rem;">
        <div style="font-size:0.82rem; font-weight:700; color:#e2e8f0; margin-bottom:0.4rem;">💡 Evaluasi &amp; Saran Operasional</div>
        <ul style="margin:0; padding-left:1.15rem; font-size:0.78rem; color:#cbd5e1; line-height:1.55;">
          ${evalPoints.map(p => `<li>${p}</li>`).join('')}
        </ul>
      </div>`;
  }

  // ── 4: Tabel Rekapitulasi 12 Bulan (Laporan Tahunan)
  const thnLabel = document.getElementById('laporanTahunanLabel');
  if (thnLabel) thnLabel.textContent = year;
  const thnBody = document.getElementById('laporanTabelTahunanBody');
  if (thnBody) {
    let sumGross = 0, sumExp = 0, sumNet = 0, sumCadangan = 0;
    const rowsHtml = BULAN_NAMA.map((namaBulan, idx) => {
      const d = getLaporanData(year, idx);
      const g = d.walkin.reduce((s, t) => s + t.rentalFee + t.fnbFee, 0) + d.harian.reduce((s, t) => s + t.rentalFee, 0);
      const ex = d.expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
      const n = g - ex;
      const mPct = g > 0 ? ((n / g) * 100).toFixed(1) : '0.0';
      const cad = n > 0 ? Math.round(n * 0.15) : 0;
      sumGross += g;
      sumExp += ex;
      sumNet += n;
      sumCadangan += cad;
      const isCurrentMonth = (idx === month0);
      return `<tr style="${isCurrentMonth ? 'background:rgba(56,189,248,0.08);font-weight:700;' : ''} border-bottom:1px solid rgba(255,255,255,0.05);">
        <td style="padding:0.45rem 0.6rem; color:${isCurrentMonth ? '#38bdf8' : '#e2e8f0'};">${namaBulan}</td>
        <td style="padding:0.45rem 0.6rem; text-align:right; color:#cbd5e1;">${formatRp(g)}</td>
        <td style="padding:0.45rem 0.6rem; text-align:right; color:#f87171;">${ex > 0 ? '- ' + formatRp(ex) : 'Rp 0'}</td>
        <td style="padding:0.45rem 0.6rem; text-align:right; color:${n >= 0 ? '#4ade80' : '#f87171'}; font-weight:600;">${formatRp(n)}</td>
        <td style="padding:0.45rem 0.6rem; text-align:center; color:#94a3b8;">${mPct}%</td>
        <td style="padding:0.45rem 0.6rem; text-align:right; color:#fbbf24;">${formatRp(cad)}</td>
      </tr>`;
    }).join('');
    const totalMargin = sumGross > 0 ? ((sumNet / sumGross) * 100).toFixed(1) : '0.0';
    thnBody.innerHTML = rowsHtml + `
      <tr style="background:rgba(15,23,42,0.85); font-weight:800; border-top:2px solid var(--border-color);">
        <td style="padding:0.55rem 0.6rem; color:#f8fafc;">TOTAL ${year}</td>
        <td style="padding:0.55rem 0.6rem; text-align:right; color:#38bdf8;">${formatRp(sumGross)}</td>
        <td style="padding:0.55rem 0.6rem; text-align:right; color:#f87171;">- ${formatRp(sumExp)}</td>
        <td style="padding:0.55rem 0.6rem; text-align:right; color:${sumNet >= 0 ? '#4ade80' : '#f87171'};">${formatRp(sumNet)}</td>
        <td style="padding:0.55rem 0.6rem; text-align:center; color:#e2e8f0;">${totalMargin}%</td>
        <td style="padding:0.55rem 0.6rem; text-align:right; color:#fbbf24;">${formatRp(sumCadangan)}</td>
      </tr>`;
  }

  // ── Render Pengeluaran
  const expWrap = document.getElementById('laporanExpenseWrap');
  const expList = document.getElementById('laporanExpenseList');
  if (expWrap && expList) {
    if (expenses.length === 0) {
      expWrap.style.display = 'none';
    } else {
      expWrap.style.display = 'block';
      expList.innerHTML = expenses.map(ex => {
        const tgl = new Date(ex.date || ex.createdAt).toLocaleDateString('id-ID', { day:'2-digit', month:'short' });
        return `<div style="display:flex;justify-content:space-between;align-items:center;background:rgba(15,23,42,0.6);padding:0.4rem 0.65rem;border-radius:6px;border:1px solid var(--border-color);">
          <span><strong style="color:#94a3b8;">${tgl}</strong> — ${escapeHtml(ex.title||'Pengeluaran')}</span>
          <span style="display:flex;align-items:center;gap:0.5rem;">
            <strong style="color:#f87171;">- ${formatRp(ex.amount)}</strong>
            <button class="btn btn-sm" style="padding:0.1rem 0.4rem;font-size:0.68rem;color:#94a3b8;background:transparent;border:1px solid #334155;" onclick="deleteMonthlyExpense('${ex.id}')">🗑️</button>
          </span>
        </div>`;
      }).join('');
    }
  }

  // ── Render Performa Per Unit (pisahkan Main di Tempat vs Sewa Harian, satukan variasi nama unit yang sama)
  const unitMap = {};
  const normUnit = (s, mode) => {
    const clean = String(s || '').trim().replace(/\s+/g, ' ');
    const low = clean.toLowerCase();
    const isDisc = low.includes('cfi-2118') || low.includes('f55801gnh10251046') || low.includes('slim disc');
    const isDigital = low.includes('cfi-2018') || low.includes('e4560110t10533971') || low.includes('slim digital') || (low.includes('ps5') && low.includes('slim') && !low.includes('disc')) || low === 'slim';
    if (mode === 'walkin') {
      if (isDisc) return 'PS5 Slim Disc';
      if (isDigital) return 'PS5 Slim Digital';
      return clean;
    }
    if (isDisc) return 'PS5 Slim Disc CFI-2118 (F55801GNH10251046)';
    if (isDigital) return 'PS5 Slim Digital CFI-2018 (E4560110T10533971)';
    return clean;
  };
  walkin.forEach(t => {
    const uName = normUnit(t.station, 'walkin');
    if (!uName || uName === '—') return;
    const key = `${uName}__walkin`;
    if (!unitMap[key]) unitMap[key] = { name: uName, mode: 'Main di Tempat', omzet: 0, menit: 0, trx: 0 };
    unitMap[key].omzet += t.rentalFee + t.fnbFee;
    unitMap[key].menit += t.durationMin;
    unitMap[key].trx++;
  });
  harian.forEach(t => {
    const uName = normUnit(t.station, 'harian');
    if (!uName || uName === '—') return;
    const key = `${uName}__harian`;
    if (!unitMap[key]) unitMap[key] = { name: uName, mode: 'Sewa Harian', omzet: 0, menit: 0, trx: 0 };
    unitMap[key].omzet += t.rentalFee;
    unitMap[key].trx++;
  });

  const unitGrid = document.getElementById('laporanUnitGrid');
  if (unitGrid) {
    const units = Object.values(unitMap).sort((a, b) => b.omzet - a.omzet);
    if (units.length === 0) {
      unitGrid.innerHTML = `<div style="color:var(--text-muted);font-size:0.82rem;">Tidak ada data unit untuk bulan ini.</div>`;
    } else {
      const maxOmzet = units[0].omzet || 1;
      unitGrid.innerHTML = units.map((d, i) => {
        const pct = Math.round((d.omzet / maxOmzet) * 100);
        const jam = d.menit > 0 ? `${Math.floor(d.menit/60)}j ${d.menit%60}m` : `${d.trx} sewa`;
        const badge = i === 0 ? ' 🏆' : '';
        const isHarian = d.mode === 'Sewa Harian';
        const modeBadge = isHarian
          ? `<span style="display:inline-block;font-size:0.65rem;padding:0.1rem 0.4rem;border-radius:4px;background:rgba(167,139,250,0.18);color:#c4b5fd;border:1px solid rgba(167,139,250,0.35);margin-bottom:0.35rem;">🛵 Sewa Harian (Bawa Pulang)</span>`
          : `<span style="display:inline-block;font-size:0.65rem;padding:0.1rem 0.4rem;border-radius:4px;background:rgba(56,189,248,0.15);color:#7dd3fc;border:1px solid rgba(56,189,248,0.35);margin-bottom:0.35rem;">🎮 Main di Tempat</span>`;
        const barColor = isHarian ? '#a78bfa' : '#38bdf8';
        return `<div style="background:rgba(15,23,42,0.5);border:1px solid var(--border-color);border-radius:10px;padding:0.75rem;">
          <div style="font-size:0.78rem;font-weight:700;color:#e2e8f0;margin-bottom:0.25rem;">${escapeHtml(d.name)}${badge}</div>
          <div>${modeBadge}</div>
          <div style="font-size:1rem;font-weight:800;color:${barColor};">${formatRp(d.omzet)}</div>
          <div style="font-size:0.68rem;color:#64748b;margin:0.2rem 0 0.5rem;">⏱ ${jam} · ${d.trx} trx</div>
          <div style="background:rgba(255,255,255,0.07);border-radius:4px;height:5px;overflow:hidden;">
            <div style="background:${barColor};width:${pct}%;height:100%;border-radius:4px;"></div>
          </div>
        </div>`;
      }).join('');
    }
  }

  // ── Render Rekap Harian
  const daysInMonth = new Date(year, month0 + 1, 0).getDate();
  const dayMap = {};
  for (let d = 1; d <= daysInMonth; d++) dayMap[d] = { walkinFee: 0, walkinFnb: 0, harian: 0, trx: 0 };

  walkin.forEach(t => {
    const day = t.date.getDate();
    if (dayMap[day]) { dayMap[day].walkinFee += t.rentalFee; dayMap[day].walkinFnb += t.fnbFee; dayMap[day].trx++; }
  });
  harian.forEach(t => {
    const day = t.date.getDate();
    if (dayMap[day]) { dayMap[day].harian += t.rentalFee; dayMap[day].trx++; }
  });

  const tbody = document.getElementById('laporanTabelHarianBody');
  if (tbody) {
    const rows = [];
    let grandW = 0, grandWF = 0, grandH = 0, grandTrx = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const row = dayMap[d];
      const total = row.walkinFee + row.walkinFnb + row.harian;
      if (row.trx === 0) continue; // skip hari tanpa transaksi
      grandW += row.walkinFee; grandWF += row.walkinFnb; grandH += row.harian; grandTrx += row.trx;
      const tgl = new Date(year, month0, d).toLocaleDateString('id-ID', { weekday:'short', day:'2-digit', month:'short' });
      rows.push(`<tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
        <td style="padding:0.4rem 0.6rem;color:#cbd5e1;">${tgl}</td>
        <td style="padding:0.4rem 0.6rem;text-align:center;color:#64748b;">${row.trx}</td>
        <td style="padding:0.4rem 0.6rem;text-align:right;color:#38bdf8;">${row.walkinFee>0?formatRp(row.walkinFee):'—'}</td>
        <td style="padding:0.4rem 0.6rem;text-align:right;color:#a78bfa;">${row.harian>0?formatRp(row.harian):'—'}</td>
        <td style="padding:0.4rem 0.6rem;text-align:right;color:#fbbf24;">${row.walkinFnb>0?formatRp(row.walkinFnb):'—'}</td>
        <td style="padding:0.4rem 0.6rem;text-align:right;font-weight:700;color:#4ade80;">${formatRp(total)}</td>
      </tr>`);
    }
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:var(--text-muted);">Tidak ada transaksi di ${BULAN_NAMA[month0]} ${year}.</td></tr>`;
    } else {
      tbody.innerHTML = rows.join('') + `
        <tr style="background:rgba(34,197,94,0.07);font-weight:700;border-top:2px solid rgba(34,197,94,0.3);">
          <td style="padding:0.5rem 0.6rem;color:#4ade80;">TOTAL</td>
          <td style="padding:0.5rem 0.6rem;text-align:center;color:#4ade80;">${grandTrx}</td>
          <td style="padding:0.5rem 0.6rem;text-align:right;color:#38bdf8;">${formatRp(grandW)}</td>
          <td style="padding:0.5rem 0.6rem;text-align:right;color:#a78bfa;">${formatRp(grandH)}</td>
          <td style="padding:0.5rem 0.6rem;text-align:right;color:#fbbf24;">${formatRp(grandWF)}</td>
          <td style="padding:0.5rem 0.6rem;text-align:right;color:#4ade80;">${formatRp(grandW+grandWF+grandH)}</td>
        </tr>`;
    }
  }

  // Simpan state untuk export
  window._laporanState = { year, month0, month1, walkin, harian, expenses,
    walkinRental, walkinFnb, harianTotal, grossTotal, expTotal, netTotal, trxCount,
    cashTotal, transferTotal, unitMap, dayMap, bulanNama: BULAN_NAMA[month0] };
}

// ── Kompat: alias fungsi lama agar tidak error jika ada referensi lain
function renderMonthlyFinancialReport() { renderLaporanKeuangan(); }

/** Prompt tambah pengeluaran */
function addMonthlyExpensePrompt() {
  const title = prompt('Keterangan pengeluaran (contoh: Beli Stik PS5 / Game / Listrik):');
  if (!title || !title.trim()) return;
  const amountStr = prompt(`Nominal pengeluaran untuk "${title.trim()}" (Rp):`, '0');
  if (amountStr === null) return;
  const amount = parseInt(amountStr.replace(/[^0-9]/g, ''), 10);
  if (isNaN(amount) || amount <= 0) { showToast('Nominal harus lebih dari 0.', 'error'); return; }
  if (!appState.expenses) appState.expenses = [];
  appState.expenses.unshift({
    id: 'EXP-' + Date.now().toString(36).toUpperCase(),
    title: title.trim(), amount,
    date: new Date().toISOString(),
    createdAt: Date.now()
  });
  syncToServer();
  renderLaporanKeuangan();
  showToast(`💸 Pengeluaran "${title.trim()}" (${formatRp(amount)}) dicatat!`, 'success');
}

/** Hapus pengeluaran */
function deleteMonthlyExpense(id) {
  if (!confirm('Hapus catatan pengeluaran ini?')) return;
  appState.expenses = (appState.expenses || []).filter(e => e.id !== id);
  syncToServer();
  renderLaporanKeuangan();
  showToast('Catatan pengeluaran dihapus.', 'info');
}

/** Export PDF menggunakan window.print() dengan print-only section */
function exportLaporanPDF() {
  const s = window._laporanState;
  if (!s) { showToast('Render laporan dulu sebelum export.', 'warning'); return; }

  const shopName = appState.settings.shopName || 'PlayHouseStation';
  const shopAddr = appState.settings.shopAddress || '';
  const periode  = `${s.bulanNama} ${s.year}`;

  // Unit rows
  const unitRows = Object.values(s.unitMap).sort((a,b)=>b.omzet-a.omzet).map((d,i)=>{
    const jam = d.menit > 0 ? `${Math.floor(d.menit/60)}j ${d.menit%60}m` : `${d.trx} sewa`;
    return `<tr><td>${i+1}</td><td>${d.name}${i===0?' 🏆':''} <small style="color:#555;">(${d.mode})</small></td><td>${jam}</td><td>${d.trx}</td><td style="font-weight:700;">${formatRp(d.omzet)}</td></tr>`;
  }).join('');

  // Daily rows
  const daysInMonth = new Date(s.year, s.month0+1, 0).getDate();
  let dailyRows = '';
  for (let d = 1; d <= daysInMonth; d++) {
    const row = s.dayMap[d];
    if (!row || row.trx === 0) continue;
    const tgl = new Date(s.year, s.month0, d).toLocaleDateString('id-ID',{weekday:'short',day:'2-digit',month:'short'});
    const tot = row.walkinFee + row.walkinFnb + row.harian;
    dailyRows += `<tr><td>${tgl}</td><td style="text-align:center;">${row.trx}</td><td>${row.walkinFee>0?formatRp(row.walkinFee):'—'}</td><td>${row.harian>0?formatRp(row.harian):'—'}</td><td>${row.walkinFnb>0?formatRp(row.walkinFnb):'—'}</td><td style="font-weight:700;">${formatRp(tot)}</td></tr>`;
  }

  // Expense rows
  const expRows = s.expenses.map(ex => {
    const tgl = new Date(ex.date||ex.createdAt).toLocaleDateString('id-ID',{day:'2-digit',month:'short'});
    return `<tr><td>${tgl}</td><td>${ex.title||'—'}</td><td style="color:#c0392b;font-weight:700;">- ${formatRp(ex.amount)}</td></tr>`;
  }).join('') || '<tr><td colspan="3" style="text-align:center;color:#888;">Tidak ada pengeluaran tercatat.</td></tr>';

  const printWin = window.open('', '_blank', 'width=900,height=700');
  printWin.document.write(`<!DOCTYPE html><html lang="id"><head>
    <meta charset="UTF-8"><title>Laporan ${periode} — ${shopName}</title>
    <style>
      body{font-family:'Segoe UI',Arial,sans-serif;color:#1a1a2e;margin:0;padding:24px;font-size:13px;}
      h1{font-size:1.4rem;margin:0;color:#1a1a2e;}
      h2{font-size:1rem;margin:1.1rem 0 0.5rem;color:#1e3a8a;border-bottom:2px solid #1e3a8a;padding-bottom:0.3rem;}
      .header{text-align:center;border-bottom:2px solid #1e3a8a;padding-bottom:12px;margin-bottom:16px;}
      .header p{margin:3px 0;color:#555;font-size:0.85rem;}
      .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px;}
      .card{border:1px solid #dde;border-radius:8px;padding:10px 14px;}
      .card .label{font-size:0.72rem;color:#666;margin-bottom:4px;}
      .card .value{font-size:1.1rem;font-weight:800;}
      table{width:100%;border-collapse:collapse;font-size:0.82rem;margin-bottom:16px;}
      th{background:#1e3a8a;color:#fff;padding:7px 9px;text-align:left;}
      td{padding:6px 9px;border-bottom:1px solid #eee;}
      tr:nth-child(even) td{background:#f8f9ff;}
      .total-row td{background:#e8f4fd!important;font-weight:700;}
      .net{font-size:1.1rem;font-weight:800;color:#155724;}
      .footer{text-align:center;font-size:0.75rem;color:#888;margin-top:20px;padding-top:12px;border-top:1px solid #dde;}
      @media print{body{padding:0;}}
    </style></head><body>
    <div class="header">
      <h1>${shopName}</h1>
      <p>${shopAddr}</p>
      <p><strong>Laporan Keuangan Bulanan — ${periode}</strong></p>
      <p>Dicetak: ${new Date().toLocaleString('id-ID')}</p>
    </div>

    <h2>📊 Ringkasan Keuangan</h2>
    <div class="cards">
      <div class="card"><div class="label">🎮 Walk-in</div><div class="value" style="color:#1565c0;">${formatRp(s.walkinRental)}</div><div style="font-size:0.7rem;color:#666;">${s.walkin.length} trx</div></div>
      <div class="card"><div class="label">🛵 Sewa Harian</div><div class="value" style="color:#6a1b9a;">${formatRp(s.harianTotal)}</div><div style="font-size:0.7rem;color:#666;">${s.harian.length} trx</div></div>
      <div class="card"><div class="label">🍔 F&B</div><div class="value" style="color:#e65100;">${formatRp(s.walkinFnb)}</div></div>
      <div class="card"><div class="label">💰 Total Kotor</div><div class="value" style="color:#1b5e20;">${formatRp(s.grossTotal)}</div><div style="font-size:0.7rem;color:#666;">${s.trxCount} transaksi</div></div>
      <div class="card"><div class="label">💸 Total Pengeluaran</div><div class="value" style="color:#c62828;">- ${formatRp(s.expTotal)}</div></div>
      <div class="card"><div class="label">✅ Laba Bersih</div><div class="value net">${formatRp(s.netTotal)}</div><div style="font-size:0.7rem;color:#666;">💵 ${formatRp(s.cashTotal)} • 🏦 ${formatRp(s.transferTotal)}</div></div>
    </div>

    <h2>🎮 Performa Unit PS</h2>
    <table>
      <tr><th>#</th><th>Unit</th><th>Jam Terpakai</th><th>Trx</th><th>Omzet</th></tr>
      ${unitRows || '<tr><td colspan="5" style="text-align:center;color:#888;">Tidak ada data.</td></tr>'}
    </table>

    <h2>📅 Rekap Harian</h2>
    <table>
      <tr><th>Tanggal</th><th style="text-align:center;">Trx</th><th>Walk-in</th><th>Sewa Harian</th><th>F&B</th><th>Total</th></tr>
      ${dailyRows || '<tr><td colspan="6" style="text-align:center;color:#888;">Tidak ada transaksi.</td></tr>'}
    </table>

    <h2>💸 Rincian Pengeluaran</h2>
    <table>
      <tr><th>Tanggal</th><th>Keterangan</th><th>Nominal</th></tr>
      ${expRows}
    </table>

    <div class="footer">
      ${shopName} · Laporan otomatis dari sistem kasir PlayHouseStation Billing
    </div>
    <script>window.onload=()=>{setTimeout(()=>{window.print();},400);}<\/script>
  </body></html>`);
  printWin.document.close();
}

/** Kirim ringkasan laporan ke WA Owner */
async function kirimLaporanGambarWA() {
  const panel = document.getElementById('laporanKeuanganPanel');
  if (!panel) return;
  if (typeof html2canvas === 'undefined') {
    showToast('Library gambar masih dimuat, coba beberapa detik lagi.', 'warning');
    return;
  }

  const s = window._laporanState;
  const bulanNama = s ? s.bulanNama : (document.getElementById('laporanBulan')?.selectedOptions[0]?.text || 'Bulan');
  const tahun = s ? s.year : (document.getElementById('laporanTahun')?.value || new Date().getFullYear());
  const waNum = (appState.settings.ownerWhatsApp || '').replace(/\D/g, '');

  showToast('📸 Membuat gambar laporan...', 'info');
  try {
    const canvas = await html2canvas(panel, {
      backgroundColor: '#0f172a',
      scale: 2,
      useCORS: true
    });

    const fileName = `Laporan-Keuangan-${bulanNama}-${tahun}.png`;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName;
    a.click();

    let copied = false;
    if (navigator.clipboard && window.ClipboardItem) {
      try {
        const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
        if (blob) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          copied = true;
        }
      } catch (e) { /* ignore clipboard permission error */ }
    }

    showToast(
      copied
        ? '✅ Gambar laporan tersimpan & disalin! Tinggal Ctrl+V di WhatsApp.'
        : '✅ Gambar laporan tersimpan! Lampirkan file PNG di WhatsApp.',
      'success'
    );

    if (waNum) {
      const caption = encodeURIComponent(`📊 Laporan Keuangan ${appState.settings.shopName || 'PlayHouseStation'} - ${bulanNama} ${tahun}`);
      window.open(`https://wa.me/${waNum}?text=${caption}`, '_blank');
    }
  } catch (err) {
    console.error(err);
    showToast('❌ Gagal membuat gambar laporan.', 'error');
  }
}

function kirimLaporanWA() {
  const s = window._laporanState;
  if (!s) { showToast('Render laporan dulu sebelum kirim WA.', 'warning'); return; }

  const waNum = (appState.settings.ownerWhatsApp || '').replace(/\D/g, '');
  if (!waNum) {
    showToast('Nomor WhatsApp Owner belum diisi. Isi dulu di tab Pengaturan.', 'error');
    return;
  }

  const shopName = appState.settings.shopName || 'PlayHouseStation';

  // Unit paling laris
  const topUnit = Object.values(s.unitMap).sort((a,b)=>b.omzet-a.omzet)[0];
  const topUnitText = topUnit ? `${topUnit.name} [${topUnit.mode}] (${formatRp(topUnit.omzet)})` : '—';

  const msg =
`📊 *LAPORAN KEUANGAN BULANAN*
*${shopName}*
*Periode: ${s.bulanNama} ${s.year}*

💰 *RINGKASAN PEMASUKAN*
• Walk-in / Main di Tempat : ${formatRp(s.walkinRental)}
• Sewa Bawa Pulang         : ${formatRp(s.harianTotal)}
• F&B / Tambahan           : ${formatRp(s.walkinFnb)}
• *Total Kotor             : ${formatRp(s.grossTotal)}*

💸 *PENGELUARAN*
• Total Pengeluaran        : - ${formatRp(s.expTotal)}
• *Laba Bersih             : ${formatRp(s.netTotal)}*

💳 *METODE PEMBAYARAN*
• Tunai    : ${formatRp(s.cashTotal)}
• Transfer : ${formatRp(s.transferTotal)}

🎮 *UNIT PALING LARIS*
• ${topUnitText}

📈 *Total Transaksi: ${s.trxCount} transaksi*

_Dikirim otomatis dari sistem kasir PlayHouseStation Billing ${new Date().toLocaleString('id-ID')}_`;

  const url = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}


window.addEventListener('DOMContentLoaded', () => {
  initSupabaseAdminAuth();
  initLaporanDropdowns();
  migrateLoyaltyMembers();
  updateBlackoutButton();
  updateTempCloseButton();
  renderRollingTvButtons();
  setInterval(checkUpcomingOnlineBookings, 60000);
  setInterval(autoStartDueInplaceBookings, 20000);
  pollNewOnlineBookings();
  setInterval(pollNewOnlineBookings, 15000);
});

function autoStartDueInplaceBookings() {
  const now = Date.now();
  const due = (appState.bookings || []).filter(b =>
    b.type === 'inplace' &&
    b.status === 'confirmed' &&
    Number(b.startTime) <= now &&
    Number(b.endTime) > now
  );
  due.forEach(b => {
    checkInBooking(b.id);
  });
}

// ─────────────────────────────────────────────────────────────────
// SISTEM LOYALTY STEMPEL OTOMATIS
// ─────────────────────────────────────────────────────────────────
function normalizeWaPhone(p) {
  let s = String(p || '').replace(/\D/g, '');
  if (s.startsWith('0')) s = '62' + s.slice(1);
  return s;
}

function migrateLoyaltyMembers() {
  if (!appState.loyalty) appState.loyalty = [];
  let maxNum = 0;
  appState.loyalty.forEach(c => {
    const m = String(c.memberId || '').match(/^(?:MBR|PHS)-(\d+)$/i);
    if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
  });
  let changed = false;
  appState.loyalty.forEach(c => {
    if (c.memberId && /^MBR-/i.test(c.memberId)) {
      c.memberId = c.memberId.replace(/^MBR-/i, 'PHS-');
      changed = true;
    } else if (!c.memberId) {
      maxNum++;
      c.memberId = 'PHS-' + String(maxNum).padStart(3, '0');
      changed = true;
    }
    if (c.phone === undefined) c.phone = '';
    if (!c.phone && c.name) {
      const cLow = c.name.trim().toLowerCase();
      const bk = (appState.bookings || []).find(b => (b.customerName || '').trim().toLowerCase() === cLow && b.customerPhone);
      const dr = !bk ? (appState.dailyRentals || []).find(r => (r.customerName || '').trim().toLowerCase() === cLow && r.customerPhone) : null;
      const foundPhone = (bk && bk.customerPhone) || (dr && dr.customerPhone) || '';
      if (foundPhone) { c.phone = foundPhone; changed = true; }
    }
    if (c.notes === undefined) c.notes = '';
    if (c.stampsPs4 === undefined || c.stampsPs5 === undefined) {
      const oldStamps = Number(c.stamps || 0);
      const cLow = (c.name || '').trim().toLowerCase();
      const hasPs5Hist = (appState.history || []).some(h => (h.customerName || '').trim().toLowerCase() === cLow && String(h.console || '').toUpperCase().includes('PS5'));
      const hasPs4Hist = (appState.history || []).some(h => (h.customerName || '').trim().toLowerCase() === cLow && String(h.console || '').toUpperCase().includes('PS4'));
      if (hasPs5Hist && !hasPs4Hist) {
        c.stampsPs5 = oldStamps;
        c.stampsPs4 = 0;
      } else {
        c.stampsPs4 = oldStamps;
        c.stampsPs5 = 0;
      }
      c.stamps = c.stampsPs4 + c.stampsPs5;
      changed = true;
    }
    if (!Array.isArray(c.logs)) c.logs = [];
  });
  if (changed) saveLocalCopyOnly();
}

function addMemberStampLog(cust, delta, reason) {
  if (!cust) return;
  if (!Array.isArray(cust.logs)) cust.logs = [];
  cust.logs.unshift({
    ts: Date.now(),
    delta: Number(delta || 0),
    balance: Number(cust.stamps || 0),
    reason: reason || ''
  });
  if (cust.logs.length > 50) cust.logs = cust.logs.slice(0, 50);
}

function findLoyaltyByName(name, phone = '') {
  if (!appState.loyalty) appState.loyalty = [];
  const normPhone = normalizeWaPhone(phone);
  if (normPhone.length >= 8) {
    const byPhone = appState.loyalty.find(c => normalizeWaPhone(c.phone) === normPhone);
    if (byPhone) return byPhone;
  }
  const key = String(name || '').trim().toLowerCase();
  if (!key) return null;
  return appState.loyalty.find(c => (c.name || '').trim().toLowerCase() === key) || null;
}

function ensureLoyaltyCustomer(name, phone = '') {
  const clean = String(name || '').trim();
  if (!appState.loyalty) appState.loyalty = [];
  migrateLoyaltyMembers();
  let cust = findLoyaltyByName(clean, phone);
  if (!cust) {
    let maxNum = 0;
    appState.loyalty.forEach(c => {
      const m = String(c.memberId || '').match(/^(?:MBR|PHS)-(\d+)$/i);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    cust = {
      id: 'LOY-' + Date.now().toString(36).toUpperCase(),
      memberId: 'PHS-' + String(maxNum + 1).padStart(3, '0'),
      name: clean,
      phone: String(phone || '').trim(),
      notes: '',
      stamps: 0,
      stampsPs4: 0,
      stampsPs5: 0,
      logs: [],
      updatedAt: Date.now()
    };
    appState.loyalty.push(cust);
  } else if (phone && !cust.phone) {
    cust.phone = String(phone).trim();
  }
  return cust;
}

function handleStartCustomerNameInput(val) {
  const acList = document.getElementById('loyaltyAutocompleteList');
  const query = String(val || '').trim().toLowerCase();
  if (!appState.loyalty) appState.loyalty = [];
  migrateLoyaltyMembers();

  if (acList) {
    const matches = query
      ? appState.loyalty.filter(c =>
          (c.name || '').toLowerCase().includes(query) ||
          (c.memberId || '').toLowerCase().includes(query) ||
          (c.phone || '').toLowerCase().includes(query) ||
          (c.notes || '').toLowerCase().includes(query)
        )
      : appState.loyalty.slice(0, 8);
    if (matches.length > 0 && query.length > 0) {
      acList.innerHTML = matches.slice(0, 8).map(c => `
        <div onclick="selectLoyaltyAutocomplete('${escapeHtml(c.name)}')" style="padding:0.5rem 0.75rem; cursor:pointer; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.06); font-size:0.85rem;" onmouseover="this.style.background='rgba(56,189,248,0.15)'" onmouseout="this.style.background='transparent'">
          <div>
            <span style="color:#38bdf8; font-size:0.72rem; font-weight:700; margin-right:4px;">${escapeHtml(c.memberId || '')}</span>
            <span style="color:#f8fafc; font-weight:600;">${escapeHtml(c.name)}</span>
            ${c.notes ? `<div style="font-size:0.72rem; color:#94a3b8;">📝 ${escapeHtml(c.notes)}</div>` : ''}
          </div>
          <span style="color:#fbbf24; font-size:0.76rem; font-weight:700;">PS4: ${c.stampsPs4 || 0} | PS5: ${c.stampsPs5 || 0}</span>
        </div>
      `).join('');
      acList.style.display = 'block';
    } else {
      acList.style.display = 'none';
    }
  }

  updateLoyaltyClaimBox(val);
}

function selectLoyaltyAutocomplete(name) {
  const input = document.getElementById('startCustomerName');
  if (input) input.value = name;
  const acList = document.getElementById('loyaltyAutocompleteList');
  if (acList) acList.style.display = 'none';
  updateLoyaltyClaimBox(name);
}

function updateLoyaltyClaimBox(name) {
  const box = document.getElementById('loyaltyClaimBox');
  if (!box) return;
  const cust = findLoyaltyByName(name);
  if (!cust) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }
  const st = (appState.stations || []).find(s => s.id === startModalStationId);
  const isPs5Unit = st && String(st.console || '').toUpperCase().includes('PS5');
  const p4 = Number(cust.stampsPs4 || 0);
  const p5 = Number(cust.stampsPs5 || 0);
  const ratePs4 = isPs5Unit ? 15 : 10;
  const ratePs5 = 10;
  const maxPs4 = Math.floor(p4 / ratePs4);
  const maxPs5 = Math.floor(p5 / ratePs5);

  if (maxPs4 <= 0 && maxPs5 <= 0) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }

  const cur = window.selectedLoyaltyReward;
  const isChecked = !!(cur && cur.hours > 0);
  const defaultStampType = (cur && cur.stampType) || (isPs5Unit ? (maxPs5 > 0 ? 'PS5' : 'PS4') : (maxPs4 > 0 ? 'PS4' : 'PS5'));
  const activeMax = defaultStampType === 'PS5' ? maxPs5 : maxPs4;
  const activeRate = defaultStampType === 'PS5' ? ratePs5 : ratePs4;
  const curHours = (cur && cur.hours && cur.hours <= activeMax) ? cur.hours : 1;

  let hourOpts = '';
  for (let h = 1; h <= activeMax; h++) {
    hourOpts += `<option value="${h}" ${h === curHours ? 'selected' : ''}>${h} Jam (-${h * activeRate} Stamp)</option>`;
  }

  box.innerHTML = `
    <div style="font-size:0.78rem; color:#fde68a; font-weight:700; margin-bottom:0.4rem;">
      ⭐ ${escapeHtml(cust.name)} • Stamp PS4: <span style="color:#38bdf8;">${p4}</span> | Stamp PS5: <span style="color:#c084fc;">${p5}</span>
    </div>
    <label style="display:flex; align-items:center; gap:0.45rem; font-size:0.82rem; color:#f8fafc; cursor:pointer; margin-bottom:0.45rem;">
      <input type="checkbox" id="useStampClaimCheck" ${isChecked ? 'checked' : ''} onchange="applyStampClaimFromBox()">
      <span>🎁 <strong>Gunakan Klaim Stamp (Gratis)</strong></span>
    </label>
    <div id="stampClaimControls" style="display:${isChecked ? 'grid' : 'none'}; grid-template-columns:1fr 1fr; gap:0.5rem;">
      <select id="claimStampTypeSelect" class="form-select" style="font-size:0.8rem; padding:0.35rem 0.5rem;" onchange="applyStampClaimFromBox()">
        ${maxPs4 > 0 ? `<option value="PS4" ${defaultStampType === 'PS4' ? 'selected' : ''}>Stamp PS4 (${ratePs4}/jam)</option>` : ''}
        ${maxPs5 > 0 ? `<option value="PS5" ${defaultStampType === 'PS5' ? 'selected' : ''}>Stamp PS5 (${ratePs5}/jam)</option>` : ''}
      </select>
      <select id="claimHoursSelect" class="form-select" style="font-size:0.8rem; padding:0.35rem 0.5rem;" onchange="applyStampClaimFromBox()">
        ${hourOpts}
      </select>
    </div>
  `;
  box.style.display = 'block';
}

function applyStampClaimFromBox() {
  const chk = document.getElementById('useStampClaimCheck');
  const ctrl = document.getElementById('stampClaimControls');
  const inputName = document.getElementById('startCustomerName')?.value || '';
  if (!chk || !chk.checked) {
    window.selectedLoyaltyReward = null;
    if (ctrl) ctrl.style.display = 'none';
    updateStartRentalSummary();
    return;
  }
  setRentalMode('package');
  if (!window.selectedLoyaltyReward && !selectedSpecialPackage && selectedDurationMinutes === 60) {
    selectedDurationMinutes = 0;
    document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
  }
  if (ctrl) ctrl.style.display = 'grid';
  const st = (appState.stations || []).find(s => s.id === startModalStationId);
  const isPs5Unit = st && String(st.console || '').toUpperCase().includes('PS5');
  const stampType = document.getElementById('claimStampTypeSelect')?.value || (isPs5Unit ? 'PS5' : 'PS4');
  const rate = (stampType === 'PS4' && isPs5Unit) ? 15 : 10;
  const hours = Math.max(1, parseInt(document.getElementById('claimHoursSelect')?.value || '1', 10));
  window.selectedLoyaltyReward = {
    consoleType: isPs5Unit ? 'PS5' : 'PS4',
    stampType,
    hours,
    cost: hours * rate
  };
  updateLoyaltyClaimBox(inputName);
  updateStartRentalSummary();
}

function openLoyaltyModal() {
  const searchEl = document.getElementById('loyaltySearchInput');
  if (searchEl) searchEl.value = '';
  renderLoyaltyModalList();
  openModal('modalLoyaltyList');
}

function renderLoyaltyModalList() {
  const container = document.getElementById('loyaltyModalListContainer');
  if (!container) return;
  if (!appState.loyalty) appState.loyalty = [];
  const q = (document.getElementById('loyaltySearchInput')?.value || '').trim().toLowerCase();
  const list = appState.loyalty
    .filter(c => !q || (c.name || '').toLowerCase().includes(q))
    .sort((a, b) => (b.stamps || 0) - (a.stamps || 0));

  if (list.length === 0) {
    const isPS5 = String(item.console || '').toUpperCase().includes('PS5');
  const extRate = item.extendRate || (isPS5 ? 13000 : 9000);
  let extHours = Number(item.extendHours || 0);
  let extFee = Number(item.extendFee || 0);
  if (!extHours && item.notes) {
    const m = String(item.notes).match(/Overtime\s*\+(\d+)\s*jam/i);
    if (m) {
      extHours = parseInt(m[1], 10) || 0;
      extFee = extHours * extRate;
    }
  }
  const baseFee = Math.max(0, Number(item.rentalFee || 0) - extFee);

  container.innerHTML = `<div style="text-align:center; padding:1.5rem; color:var(--text-muted); font-size:0.85rem;">Belum ada data stempel pelanggan.</div>`;
    return;
  }

  container.innerHTML = list.map(c => `
    <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(15,23,42,0.55); border:1px solid var(--border-color); border-radius:8px; padding:0.55rem 0.75rem; gap:0.5rem;">
      <div>
        <div style="font-weight:700; color:#f8fafc; font-size:0.9rem;">${escapeHtml(c.name)}</div>
        <div style="font-size:0.75rem; color:#fbbf24;">⭐ ${c.stamps || 0} stempel</div>
      </div>
      <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" onclick="editLoyaltyNamePrompt('${c.id}')" style="font-size:0.72rem;" title="Edit Nama">👤 Nama</button>
        <button class="btn btn-outline btn-sm" onclick="editLoyaltyStampsPrompt('${c.id}')" style="font-size:0.72rem;" title="Edit Stempel">✏️ Stempel</button>
        <button class="btn btn-sm" onclick="deleteLoyaltyCustomer('${c.id}')" style="font-size:0.72rem; background:rgba(239,68,68,0.18); color:#f87171; border:1px solid rgba(239,68,68,0.4);" title="Hapus Pelanggan">🗑️</button>
      </div>
    </div>
  `).join('');
}

function editLoyaltyNamePrompt(id) {
  const cust = (appState.loyalty || []).find(c => c.id === id);
  if (!cust) return;
  const newName = prompt('Ubah nama pelanggan:', cust.name || '');
  if (!newName || !newName.trim()) return;
  const clean = newName.trim();
  const dup = (appState.loyalty || []).find(c => c.id !== id && (c.name || '').trim().toLowerCase() === clean.toLowerCase());
  if (dup) {
    showToast(`Nama "${clean}" sudah ada di daftar loyalty.`, 'error');
    return;
  }
  cust.name = clean;
  cust.updatedAt = Date.now();
  syncToServer();
  renderLoyaltyModalList();
  showToast(`Nama pelanggan diubah menjadi "${clean}".`, 'success');
}

function deleteLoyaltyCustomer(id) {
  const cust = (appState.loyalty || []).find(c => c.id === id);
  if (!cust) return;
  if (!confirm(`Hapus pelanggan "${cust.name}" (${cust.stamps || 0} stempel) dari daftar loyalty?`)) return;
  appState.loyalty = (appState.loyalty || []).filter(c => c.id !== id);
  syncToServer();
  renderLoyaltyModalList();
  renderMemberTab();
  showToast(`Pelanggan "${cust.name}" dihapus dari member.`, 'info');
}

let _memberPhoneBackfillRunning = false;
async function backfillMemberPhonesFromSupabase() {
  if (_memberPhoneBackfillRunning || typeof supabaseClient === 'undefined' || !supabaseClient) return;
  const needPhone = (appState.loyalty || []).filter(c => !c.phone && c.name);
  if (needPhone.length === 0) return;
  _memberPhoneBackfillRunning = true;
  try {
    const { data } = await supabaseClient.from('online_bookings').select('customer_name, customer_phone').not('customer_phone', 'is', null);
    if (!data || data.length === 0) return;
    let updated = false;
    needPhone.forEach(c => {
      const cLow = c.name.trim().toLowerCase().replace(/\s+/g, ' ');
      let match = data.find(r => (r.customer_name || '').trim().toLowerCase().replace(/\s+/g, ' ') === cLow && r.customer_phone);
      if (!match && cLow.length >= 5) {
        match = data.find(r => (r.customer_name || '').trim().toLowerCase().includes(cLow) && r.customer_phone);
      }
      if (match) {
        c.phone = match.customer_phone;
        updated = true;
      }
    });
    if (updated) {
      syncToServer();
      renderMemberTab();
    }
  } catch (e) {
  } finally {
    _memberPhoneBackfillRunning = false;
  }
}

function renderMemberTab() {
  const tbody = document.getElementById('memberTableBody');
  if (!tbody) return;
  migrateLoyaltyMembers();
  backfillMemberPhonesFromSupabase();
  const q = (document.getElementById('memberSearchInput')?.value || '').trim().toLowerCase();
  const list = [...(appState.loyalty || [])]
    .filter(c => !q ||
      (c.name || '').toLowerCase().includes(q) ||
      (c.memberId || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.notes || '').toLowerCase().includes(q)
    )
    .sort((a, b) => (b.stamps || 0) - (a.stamps || 0));

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:1.5rem; color:var(--text-muted);">Belum ada data member yang sesuai.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(c => {
    const p4 = Number(c.stampsPs4 || 0);
    const p5 = Number(c.stampsPs5 || 0);
    const readyPs4 = (p4 >= 10 || p5 >= 10);
    const readyPs5 = (p5 >= 10 || p4 >= 15);
    return `
    <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
      <td style="padding:0.55rem 0.65rem;"><span style="color:#38bdf8; font-weight:700;">${escapeHtml(c.memberId || '-')}</span></td>
      <td style="padding:0.55rem 0.65rem;">
        <strong style="color:#f8fafc;">${escapeHtml(c.name)}</strong>
        ${c.notes ? `<div style="font-size:0.74rem; color:#94a3b8;">📝 ${escapeHtml(c.notes)}</div>` : ''}
        <div style="display:flex; gap:4px; flex-wrap:wrap; margin-top:3px;">
          ${readyPs4 ? '<span style="background:rgba(56,189,248,0.16);color:#38bdf8;padding:1px 6px;border-radius:999px;font-size:0.68rem;font-weight:700;">✅ Siap Klaim PS4</span>' : ''}
          ${readyPs5 ? '<span style="background:rgba(168,85,247,0.18);color:#c084fc;padding:1px 6px;border-radius:999px;font-size:0.68rem;font-weight:700;">✅ Siap Klaim PS5</span>' : ''}
        </div>
      </td>
      <td style="padding:0.55rem 0.65rem; color:#cbd5e1;">${c.phone ? escapeHtml(c.phone) : '<span style="color:#64748b;">—</span>'}</td>
      <td style="padding:0.55rem 0.65rem; text-align:center;">
        <div style="display:inline-flex; gap:6px; align-items:center;">
          <span style="background:rgba(56,189,248,0.14); color:#38bdf8; padding:3px 8px; border-radius:999px; font-weight:800; font-size:0.78rem;">PS4: ${p4}</span>
          <span style="background:rgba(168,85,247,0.16); color:#c084fc; padding:3px 8px; border-radius:999px; font-weight:800; font-size:0.78rem;">PS5: ${p5}</span>
        </div>
      </td>
      <td style="padding:0.55rem 0.65rem; text-align:right;">
        <div style="display:inline-flex; gap:4px; flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" onclick="openMemberLogModal('${c.id}')" title="Log Riwayat">📜 Log</button>
          <button class="btn btn-outline btn-sm" onclick="openMemberFormModal('${c.id}')" title="Edit / Sesuaikan Stamp">✏️ Edit Stamp</button>
          <button class="btn btn-outline btn-sm" style="color:#f87171;" onclick="deleteLoyaltyCustomer('${c.id}')" title="Hapus">🗑️</button>
        </div>
      </td>
    </tr>
  `; }).join('');
}

function openMemberFormModal(id = null) {
  window._memberFormTarget = 'inplace';
  const modal = document.getElementById('modalMemberForm');
  if (!modal) return;
  const cust = id ? (appState.loyalty || []).find(c => c.id === id) : null;
  document.getElementById('memberFormTitle').textContent = cust ? `✏️ Edit Member (${cust.memberId || ''})` : '👑 Tambah Member Baru';
  document.getElementById('memberEditId').value = cust ? cust.id : '';
  document.getElementById('memberFormName').value = cust ? (cust.name || '') : '';
  document.getElementById('memberFormPhone').value = cust ? (cust.phone || '') : '';
  document.getElementById('memberFormNotes').value = cust ? (cust.notes || '') : '';
  document.getElementById('memberFormStampsPs4').value = cust ? (cust.stampsPs4 || 0) : 0;
  document.getElementById('memberFormStampsPs5').value = cust ? (cust.stampsPs5 || 0) : 0;
  modal.classList.add('active');
}

function saveMemberFromModal() {
  if (window._memberFormTarget === 'daily') {
    saveDailyMemberFromModal();
    return;
  }
  const editId = document.getElementById('memberEditId').value;
  const name = (document.getElementById('memberFormName').value || '').trim();
  const phone = (document.getElementById('memberFormPhone').value || '').trim();
  const notes = (document.getElementById('memberFormNotes').value || '').trim();
  const p4 = Math.max(0, parseInt(document.getElementById('memberFormStampsPs4').value, 10) || 0);
  const p5 = Math.max(0, parseInt(document.getElementById('memberFormStampsPs5').value, 10) || 0);
  if (!name) { showToast('Nama pelanggan wajib diisi.', 'error'); return; }

  if (editId) {
    const cust = (appState.loyalty || []).find(c => c.id === editId);
    if (cust) {
      const diff4 = p4 - Number(cust.stampsPs4 || 0);
      const diff5 = p5 - Number(cust.stampsPs5 || 0);
      cust.name = name;
      cust.phone = phone;
      cust.notes = notes;
      cust.stampsPs4 = p4;
      cust.stampsPs5 = p5;
      cust.stamps = p4 + p5;
      cust.updatedAt = Date.now();
      if (diff4 !== 0) addMemberStampLog(cust, diff4, 'Edit manual kasir [Stamp PS4]');
      if (diff5 !== 0) addMemberStampLog(cust, diff5, 'Edit manual kasir [Stamp PS5]');
    }
    showToast('Data member diperbarui.', 'success');
  } else {
    const cust = ensureLoyaltyCustomer(name, phone);
    cust.notes = notes;
    cust.stampsPs4 = p4;
    cust.stampsPs5 = p5;
    cust.stamps = p4 + p5;
    if (p4 > 0) addMemberStampLog(cust, p4, 'Saldo awal [Stamp PS4]');
    if (p5 > 0) addMemberStampLog(cust, p5, 'Saldo awal [Stamp PS5]');
    showToast(`Member baru ${cust.memberId} (${cust.name}) ditambahkan!`, 'success');
  }
  closeModal('modalMemberForm');
  syncToServer();
  renderMemberTab();
}

function openMemberLogModal(id) {
  const cust = (appState.loyalty || []).find(c => c.id === id);
  if (!cust) return;
  document.getElementById('memberLogTitle').textContent = `📜 Riwayat Stamp — ${cust.name} (${cust.memberId || ''})`;
  const body = document.getElementById('memberLogBody');
  const logs = cust.logs || [];
  if (logs.length === 0) {
    body.innerHTML = '<p style="color:var(--text-muted); text-align:center; padding:1rem;">Belum ada riwayat perubahan stamp.</p>';
  } else {
    body.innerHTML = logs.map(l => {
      const tgl = new Date(l.ts).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
      const sign = l.delta >= 0 ? `+${l.delta}` : `${l.delta}`;
      const col = l.delta >= 0 ? '#4ade80' : '#f87171';
      return `<div style="display:flex; justify-content:space-between; align-items:center; padding:0.45rem 0; border-bottom:1px solid rgba(255,255,255,0.06); font-size:0.82rem;">
        <div>
          <div style="color:#e2e8f0; font-weight:600;">${escapeHtml(l.reason || 'Aktivitas')}</div>
          <div style="color:#64748b; font-size:0.72rem;">${tgl} • Sisa: ⭐ ${l.balance}</div>
        </div>
        <span style="color:${col}; font-weight:800;">${sign}</span>
      </div>`;
    }).join('');
  }
  document.getElementById('modalMemberLog').classList.add('active');
}

function editLoyaltyStampsPrompt(id) {
  const cust = (appState.loyalty || []).find(c => c.id === id);
  if (!cust) return;
  const valStr = prompt(`Ubah jumlah stempel untuk "${cust.name}":`, String(cust.stamps || 0));
  if (valStr === null) return;
  const val = parseInt(valStr.replace(/[^0-9]/g, ''), 10);
  if (isNaN(val) || val < 0) {
    showToast('Jumlah stempel tidak valid.', 'error');
    return;
  }
  cust.stamps = val;
  cust.updatedAt = Date.now();
  syncToServer();
  renderLoyaltyModalList();
  showToast(`Stempel ${cust.name} diperbarui menjadi ${val}.`, 'success');
}

function addManualLoyaltyPrompt() {
  const name = prompt('Nama pelanggan (untuk migrasi kartu fisik):');
  if (!name || !name.trim()) return;
  const valStr = prompt(`Jumlah stempel awal untuk "${name.trim()}":`, '0');
  if (valStr === null) return;
  const val = parseInt(valStr.replace(/[^0-9]/g, ''), 10);
  if (isNaN(val) || val < 0) {
    showToast('Jumlah stempel tidak valid.', 'error');
    return;
  }
  const cust = ensureLoyaltyCustomer(name.trim());
  cust.stamps = val;
  cust.updatedAt = Date.now();
  syncToServer();
  renderLoyaltyModalList();
  showToast(`⭐ ${cust.name} (${val} stempel) berhasil disimpan.`, 'success');
}


// ─────────────────────────────────────────────────────────────────
// SALDO REKENING TRANSFER (BCA, MANDIRI, BRI)
// ─────────────────────────────────────────────────────────────────
function pickBankPrompt(label) {
  const ans = prompt(`${label}\nMasuk ke rekening bank mana?\nKetik: BCA / Mandiri / BRI (atau ketik Tunai / klik Batal jika bayar tunai di tempat)`, 'BCA');
  if (!ans) return null;
  const low = ans.trim().toLowerCase();
  if (low.includes('tunai') || low.includes('cash')) return null;
  if (low.includes('mandiri')) return 'Mandiri';
  if (low.includes('bri')) return 'BRI';
  return 'BCA';
}

function ensureBankBalances() {
  if (!appState.bankBalances) appState.bankBalances = { BCA: 0, Mandiri: 0, BRI: 0 };
  ['BCA', 'Mandiri', 'BRI'].forEach(b => {
    if (appState.bankBalances[b] == null) appState.bankBalances[b] = 0;
  });
  if (!Array.isArray(appState.bankLogs)) appState.bankLogs = [];
}

function recordBankDeposit(bank, amount, note) {
  ensureBankBalances();
  const amt = Number(amount || 0);
  if (amt <= 0) return;
  const bKey = ['BCA', 'Mandiri', 'BRI'].includes(bank) ? bank : 'BCA';
  appState.bankBalances[bKey] = Number(appState.bankBalances[bKey] || 0) + amt;
  appState.bankLogs.unshift({
    ts: Date.now(),
    bank: bKey,
    type: 'in',
    amount: amt,
    balance: appState.bankBalances[bKey],
    note: note || 'Transfer Masuk'
  });
  if (appState.bankLogs.length > 100) appState.bankLogs = appState.bankLogs.slice(0, 100);
}

function withdrawBankBalance(bank) {
  ensureBankBalances();
  const cur = Number(appState.bankBalances[bank] || 0);
  if (cur <= 0) { showToast(`Saldo Bank ${bank} sudah Rp 0.`, 'info'); return; }
  const raw = prompt(`Tarik tunai saldo Bank ${bank} (Tersedia: ${formatRp(cur)}).\nMasukkan nominal yang ditarik:`, String(cur));
  if (raw === null) return;
  const amt = parseInt(String(raw).replace(/\D/g, ''), 10) || 0;
  if (amt <= 0 || amt > cur) { showToast('Nominal penarikan tidak valid.', 'error'); return; }
  appState.bankBalances[bank] = cur - amt;
  appState.bankLogs.unshift({
    ts: Date.now(),
    bank,
    type: 'out',
    amount: amt,
    balance: appState.bankBalances[bank],
    note: 'Tarik Tunai / Disimpan'
  });
  if (appState.bankLogs.length > 100) appState.bankLogs = appState.bankLogs.slice(0, 100);
  syncToServer();
  renderBankBalancesPanel();
  showToast(`💸 Berhasil tarik ${formatRp(amt)} dari Bank ${bank}. Sisa: ${formatRp(appState.bankBalances[bank])}`, 'success');
}

function addManualBankDeposit(bank) {
  ensureBankBalances();
  const raw = prompt(`Tambah saldo masuk manual ke Bank ${bank} (misal dari Sewa Harian / DP):`, '');
  if (raw === null) return;
  const amt = parseInt(String(raw).replace(/\D/g, ''), 10) || 0;
  if (amt <= 0) { showToast('Nominal tidak valid.', 'error'); return; }
  const note = prompt('Keterangan (opsional):', 'Transfer Masuk') || 'Transfer Masuk';
  recordBankDeposit(bank, amt, note);
  syncToServer();
  renderBankBalancesPanel();
  showToast(`✅ +${formatRp(amt)} masuk ke Bank ${bank}.`, 'success');
}

function renderBankBalancesPanel() {
  const grid = document.getElementById('bankBalancesGrid');
  if (!grid) return;
  ensureBankBalances();
  const banks = [
    { key: 'BCA', color: '#38bdf8', bg: 'rgba(56,189,248,0.09)', border: 'rgba(56,189,248,0.3)' },
    { key: 'Mandiri', color: '#fbbf24', bg: 'rgba(251,191,36,0.09)', border: 'rgba(251,191,36,0.3)' },
    { key: 'BRI', color: '#34d399', bg: 'rgba(16,185,129,0.09)', border: 'rgba(16,185,129,0.3)' }
  ];
  grid.innerHTML = banks.map(b => {
    const bal = Number(appState.bankBalances[b.key] || 0);
    return `
      <div style="background:${b.bg}; border:1px solid ${b.border}; border-radius:11px; padding:0.9rem;">
        <div style="font-size:0.78rem; color:#94a3b8; font-weight:700; margin-bottom:0.25rem; cursor:pointer; text-decoration:underline dotted;" onclick="openBankLogModal('${b.key}')" title="Klik untuk lihat riwayat mutasi Bank ${b.key}">🏦 Bank ${b.key} 📜</div>
        <div style="font-size:1.2rem; font-weight:800; color:${b.color}; margin-bottom:0.6rem;">${formatRp(bal)}</div>
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
          <button class="btn btn-sm" style="background:rgba(239,68,68,0.18); color:#f87171; border:1px solid rgba(239,68,68,0.4); font-size:0.72rem; padding:3px 8px;" onclick="withdrawBankBalance('${b.key}')">💸 Tarik Saldo</button>
          <button class="btn btn-sm btn-outline" style="font-size:0.72rem; padding:3px 8px;" onclick="addManualBankDeposit('${b.key}')">+ Masuk</button>
        </div>
      </div>
    `;
  }).join('');
}

function openBankLogModal(bankFilter = null) {
  ensureBankBalances();
  window._currentBankLogFilter = bankFilter;
  document.getElementById('memberLogTitle').textContent = bankFilter ? `📜 Riwayat Mutasi Bank ${bankFilter}` : '📜 Riwayat Mutasi Rekening Transfer';
  const body = document.getElementById('memberLogBody');
  const logs = (appState.bankLogs || []).map((l, idx) => ({ l, idx })).filter(x => !bankFilter || x.l.bank === bankFilter);
  if (logs.length === 0) {
    body.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding:1rem;">Belum ada mutasi untuk ${bankFilter ? 'Bank ' + bankFilter : 'rekening ini'}.</p>`;
  } else {
    body.innerHTML = logs.map(({ l, idx }) => {
      const tgl = new Date(l.ts).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
      const isIn = l.type === 'in';
      return `<div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; padding:0.45rem 0; border-bottom:1px solid rgba(255,255,255,0.06); font-size:0.82rem;">
        <div style="flex:1;">
          <div style="color:#e2e8f0; font-weight:600;">[Bank ${l.bank}] ${escapeHtml(l.note || '')}</div>
          <div style="color:#64748b; font-size:0.72rem;">${tgl} • Sisa: ${formatRp(l.balance)}</div>
        </div>
        <span style="color:${isIn ? '#4ade80' : '#f87171'}; font-weight:800;">${isIn ? '+' : '-'}${formatRp(l.amount)}</span>
        <div style="display:inline-flex; gap:3px;">
          <button class="btn btn-outline btn-sm" style="padding:2px 6px; font-size:0.7rem;" onclick="editBankLogEntry(${idx})" title="Edit Mutasi">✏️</button>
          <button class="btn btn-outline btn-sm" style="padding:2px 6px; font-size:0.7rem; color:#f87171;" onclick="deleteBankLogEntry(${idx})" title="Hapus Mutasi">🗑️</button>
        </div>
      </div>`;
    }).join('');
  }
  document.getElementById('modalMemberLog').classList.add('active');
}

function editBankLogEntry(idx) {
  ensureBankBalances();
  const l = appState.bankLogs[idx];
  if (!l) return;
  const newBankRaw = prompt('Nama Bank (BCA / Mandiri / BRI):', l.bank);
  if (newBankRaw === null) return;
  const newBank = ['BCA', 'Mandiri', 'BRI'].find(b => b.toLowerCase() === newBankRaw.trim().toLowerCase()) || l.bank;
  const newAmtRaw = prompt('Nominal (Rp):', String(l.amount));
  if (newAmtRaw === null) return;
  const newAmt = parseInt(String(newAmtRaw).replace(/\D/g, ''), 10) || 0;
  if (newAmt <= 0) { showToast('Nominal tidak valid.', 'error'); return; }
  const newNote = prompt('Keterangan:', l.note || '') || l.note || '';

  // Kembalikan efek mutasi lama ke saldo, lalu terapkan mutasi baru
  const oldSign = l.type === 'in' ? 1 : -1;
  appState.bankBalances[l.bank] = Math.max(0, Number(appState.bankBalances[l.bank] || 0) - oldSign * Number(l.amount || 0));
  appState.bankBalances[newBank] = Math.max(0, Number(appState.bankBalances[newBank] || 0) + oldSign * newAmt);

  l.bank = newBank;
  l.amount = newAmt;
  l.note = newNote;
  l.balance = appState.bankBalances[newBank];

  syncToServer();
  renderBankBalancesPanel();
  openBankLogModal(window._currentBankLogFilter || null);
  showToast('✏️ Riwayat mutasi diperbarui.', 'success');
}

function deleteBankLogEntry(idx) {
  ensureBankBalances();
  const l = appState.bankLogs[idx];
  if (!l) return;
  if (!confirm(`Hapus mutasi [Bank ${l.bank}] ${formatRp(l.amount)}? Saldo bank akan disesuaikan otomatis.`)) return;
  const sign = l.type === 'in' ? 1 : -1;
  appState.bankBalances[l.bank] = Math.max(0, Number(appState.bankBalances[l.bank] || 0) - sign * Number(l.amount || 0));
  appState.bankLogs.splice(idx, 1);
  syncToServer();
  renderBankBalancesPanel();
  openBankLogModal(window._currentBankLogFilter || null);
  showToast('🗑️ Mutasi dihapus & saldo disesuaikan.', 'info');
}


function awardBookingStamps(b) {
  if (!b || b.type !== 'inplace' || b.payStatus !== 'paid' || b.stampAwarded || !b.customerName) return;
  const hrs = Math.floor((Number(b.endTime) - Number(b.startTime)) / 3600000);
  if (hrs <= 0) return;
  const cust = ensureLoyaltyCustomer(b.customerName, b.customerPhone || '');
  const isPs5 = String(b.stationName || '').toUpperCase().includes('PS5');
  if (isPs5) cust.stampsPs5 = (Number(cust.stampsPs5) || 0) + hrs;
  else cust.stampsPs4 = (Number(cust.stampsPs4) || 0) + hrs;
  cust.stamps = (Number(cust.stampsPs4) || 0) + (Number(cust.stampsPs5) || 0);
  cust.updatedAt = Date.now();
  b.stampAwarded = true;
  b.stampAwardedCount = hrs;
  b.stampAwardedConsole = isPs5 ? 'PS5' : 'PS4';
  addMemberStampLog(cust, hrs, `Booking Lunas ${isPs5 ? 'PS5' : 'PS4'} (${hrs} jam)`);
}

function redeemStampOnActiveStation() {
  const station = (appState.stations || []).find(s => s.id === timeAdjustStationId);
  if (!station || station.status !== 'active') return;
  const cust = findLoyaltyByName(station.customerName, station.customerPhone || '');
  if (!cust) {
    showToast(`Member "${station.customerName || 'Tamu'}" tidak ditemukan di daftar Member.`, 'error');
    return;
  }
  const isPs5 = String(station.console || station.name || '').toUpperCase().includes('PS5');
  const p4 = Number(cust.stampsPs4 || 0);
  const p5 = Number(cust.stampsPs5 || 0);
  let useType = '';
  let cost = 0;
  if (isPs5) {
    if (p5 >= 10) { useType = 'PS5'; cost = 10; }
    else if (p4 >= 15) { useType = 'PS4'; cost = 15; }
  } else {
    if (p4 >= 10) { useType = 'PS4'; cost = 10; }
    else if (p5 >= 10) { useType = 'PS5'; cost = 10; }
  }
  if (!useType) {
    showToast(`Stamp ${cust.name} belum cukup (PS4: ${p4}, PS5: ${p5}).`, 'warning');
    return;
  }
  if (!confirm(`Tukar ${cost} Stamp ${useType} milik ${cust.name} untuk +1 Jam Gratis di ${station.name}?`)) return;

  if (useType === 'PS5') cust.stampsPs5 -= cost;
  else cust.stampsPs4 -= cost;
  cust.stamps = Number(cust.stampsPs4 || 0) + Number(cust.stampsPs5 || 0);
  cust.updatedAt = Date.now();
  addMemberStampLog(cust, -cost, `Klaim +1 Jam Gratis di Meja ${station.name} (pakai Stamp ${useType})`);

  if (station.lockedRentalFee == null) {
    station.lockedRentalFee = Math.round(((station.durationMinutes || 0) / 60) * station.hourlyRate);
  }
  station.durationMinutes = (station.durationMinutes || 0) + 60;
  if (station.endTime) station.endTime += 3600000;
  if (station.isPaused && station.pausedRemainingMs != null) station.pausedRemainingMs += 3600000;
  station.loyaltyBonusMinutes = (station.loyaltyBonusMinutes || 0) + 60;

  closeModal('modalTimeAdjust');
  renderStations();
  evaluateStations();
  syncToServer();
  showToast(`🎁 +1 Jam Gratis ditambahkan ke ${station.name} (-${cost} Stamp ${useType})!`, 'success');
}

function onCheckoutPaymentMethodChange() {
  const val = document.getElementById('checkoutPaymentMethod')?.value || 'cash';
  const splitGrp = document.getElementById('checkoutSplitGroup');
  const bankGrp = document.getElementById('checkoutBankGroup');
  if (splitGrp) splitGrp.style.display = val === 'split' ? 'grid' : 'none';
  const rM = document.getElementById('checkoutSplitRentalMethod')?.value || 'cash';
  const fM = document.getElementById('checkoutSplitFnbMethod')?.value || 'transfer';
  const needBank = val === 'transfer' || (val === 'split' && (rM === 'transfer' || fM === 'transfer'));
  if (bankGrp) bankGrp.style.display = needBank ? 'block' : 'none';
}


// ─────────────────────────────────────────────────────────────────
// MEMBER & STAMP SEWA HARIAN (BAWA PULANG)
// ─────────────────────────────────────────────────────────────────
function switchMemberSubTab(mode) {
  const inpSec = document.getElementById('memberInplaceSection');
  const daySec = document.getElementById('memberDailySection');
  const btnInp = document.getElementById('btnSubMemberInplace');
  const btnDay = document.getElementById('btnSubMemberDaily');
  if (mode === 'daily') {
    if (inpSec) inpSec.style.display = 'none';
    if (daySec) daySec.style.display = 'block';
    if (btnInp) btnInp.className = 'btn btn-outline btn-sm';
    if (btnDay) btnDay.className = 'btn btn-primary btn-sm';
    renderDailyMemberTab();
  } else {
    if (inpSec) inpSec.style.display = 'block';
    if (daySec) daySec.style.display = 'none';
    if (btnInp) btnInp.className = 'btn btn-primary btn-sm';
    if (btnDay) btnDay.className = 'btn btn-outline btn-sm';
    renderMemberTab();
  }
}

function findDailyLoyalty(name, phone = '') {
  if (!appState.dailyLoyalty) appState.dailyLoyalty = [];
  const normPhone = normalizeWaPhone(phone);
  if (normPhone.length >= 8) {
    const byPhone = appState.dailyLoyalty.find(c => normalizeWaPhone(c.phone) === normPhone);
    if (byPhone) return byPhone;
  }
  const key = String(name || '').trim().toLowerCase();
  if (!key) return null;
  return appState.dailyLoyalty.find(c => (c.name || '').trim().toLowerCase() === key) || null;
}

function ensureDailyLoyaltyCustomer(name, phone = '') {
  const clean = String(name || '').trim();
  if (!appState.dailyLoyalty) appState.dailyLoyalty = [];
  let cust = findDailyLoyalty(clean, phone);
  if (!cust) {
    let maxNum = 0;
    appState.dailyLoyalty.forEach(c => {
      const m = String(c.memberId || '').match(/^PHS-H(\d+)$/i);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    cust = {
      id: 'DLOY-' + Date.now().toString(36).toUpperCase(),
      memberId: 'PHS-H' + String(maxNum + 1).padStart(3, '0'),
      name: clean,
      phone: String(phone || '').trim(),
      notes: '',
      stampsPs4: 0,
      stampsPs5: 0,
      stamps: 0,
      logs: [],
      updatedAt: Date.now()
    };
    appState.dailyLoyalty.push(cust);
  } else if (phone && !cust.phone) {
    cust.phone = String(phone).trim();
  }
  return cust;
}

function awardDailyRentalStamps(item) {
  if (!item || !item.customerName || item.stampAwarded) return;
  const days = Math.floor(Number(item.durationDays || 0));
  if (days <= 0) return;
  const cust = ensureDailyLoyaltyCustomer(item.customerName, item.customerPhone || '');
  const isPs5 = String(item.console || item.unitName || '').toUpperCase().includes('PS5');
  if (isPs5) cust.stampsPs5 = (Number(cust.stampsPs5) || 0) + days;
  else cust.stampsPs4 = (Number(cust.stampsPs4) || 0) + days;
  cust.stamps = Number(cust.stampsPs4 || 0) + Number(cust.stampsPs5 || 0);
  cust.updatedAt = Date.now();
  item.stampAwarded = true;
  addMemberStampLog(cust, days, `Sewa Harian ${isPs5 ? 'PS5' : 'PS4'} (${days} hari)`);
}

function backfillDailyLoyaltyFromHistory() {
  const hist = appState.dailyRentalHistory || [];
  if (hist.length === 0) return;
  let changed = false;
  [...hist].reverse().forEach(item => {
    if (!item.customerName || Math.floor(Number(item.durationDays || 0)) < 1) return;
    const existingCust = findDailyLoyalty(item.customerName, item.customerPhone || '');
    if (!item.stampAwarded || !existingCust) {
      item.stampAwarded = false;
      awardDailyRentalStamps(item);
      changed = true;
    }
  });
  if (changed) syncToServer();
}

function renderDailyMemberTab() {
  const tbody = document.getElementById('dailyMemberTableBody');
  if (!tbody) return;
  backfillDailyLoyaltyFromHistory();
  if (!appState.dailyLoyalty) appState.dailyLoyalty = [];
  const q = (document.getElementById('dailyMemberSearchInput')?.value || '').trim().toLowerCase();
  const list = [...appState.dailyLoyalty]
    .filter(c => !q ||
      (c.name || '').toLowerCase().includes(q) ||
      (c.memberId || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.notes || '').toLowerCase().includes(q)
    )
    .sort((a, b) => (b.stamps || 0) - (a.stamps || 0));

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:1.5rem; color:var(--text-muted);">Belum ada data member sewa harian.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(c => {
    const p4 = Number(c.stampsPs4 || 0);
    const p5 = Number(c.stampsPs5 || 0);
    const readyPs4 = (p4 >= 10 || p5 >= 10);
    const readyPs5 = (p5 >= 10 || p4 >= 15);
    return `
    <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
      <td style="padding:0.55rem 0.65rem;"><span style="color:#38bdf8; font-weight:700;">${escapeHtml(c.memberId || '-')}</span></td>
      <td style="padding:0.55rem 0.65rem;">
        <strong style="color:#f8fafc;">${escapeHtml(c.name)}</strong>
        ${c.notes ? `<div style="font-size:0.74rem; color:#94a3b8;">📝 ${escapeHtml(c.notes)}</div>` : ''}
        <div style="display:flex; gap:4px; flex-wrap:wrap; margin-top:3px;">
          ${readyPs4 ? '<span style="background:rgba(56,189,248,0.16);color:#38bdf8;padding:1px 6px;border-radius:999px;font-size:0.68rem;font-weight:700;">✅ Gratis 1 Hari PS4</span>' : ''}
          ${readyPs5 ? '<span style="background:rgba(168,85,247,0.18);color:#c084fc;padding:1px 6px;border-radius:999px;font-size:0.68rem;font-weight:700;">✅ Gratis 1 Hari PS5</span>' : ''}
        </div>
      </td>
      <td style="padding:0.55rem 0.65rem; color:#cbd5e1;">${c.phone ? escapeHtml(c.phone) : '<span style="color:#64748b;">—</span>'}</td>
      <td style="padding:0.55rem 0.65rem; text-align:center;">
        <div style="display:inline-flex; gap:6px; align-items:center;">
          <span style="background:rgba(56,189,248,0.14); color:#38bdf8; padding:3px 8px; border-radius:999px; font-weight:800; font-size:0.78rem;">PS4: ${p4}</span>
          <span style="background:rgba(168,85,247,0.16); color:#c084fc; padding:3px 8px; border-radius:999px; font-weight:800; font-size:0.78rem;">PS5: ${p5}</span>
        </div>
      </td>
      <td style="padding:0.55rem 0.65rem; text-align:right;">
        <div style="display:inline-flex; gap:4px; flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" onclick="openDailyMemberLogModal('${c.id}')" title="Log Riwayat">📜 Log</button>
          <button class="btn btn-outline btn-sm" onclick="openDailyMemberFormModal('${c.id}')" title="Edit / Sesuaikan Stamp">✏️ Edit Stamp</button>
          <button class="btn btn-outline btn-sm" style="color:#f87171;" onclick="deleteDailyLoyaltyCustomer('${c.id}')" title="Hapus">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function openDailyMemberFormModal(id = null) {
  window._memberFormTarget = 'daily';
  const modal = document.getElementById('modalMemberForm');
  if (!modal) return;
  const cust = id ? (appState.dailyLoyalty || []).find(c => c.id === id) : null;
  document.getElementById('memberFormTitle').textContent = cust ? `✏️ Edit Member Harian (${cust.memberId || ''})` : '🛵 Tambah Member Sewa Harian';
  document.getElementById('memberEditId').value = cust ? cust.id : '';
  document.getElementById('memberFormName').value = cust ? (cust.name || '') : '';
  document.getElementById('memberFormPhone').value = cust ? (cust.phone || '') : '';
  document.getElementById('memberFormNotes').value = cust ? (cust.notes || '') : '';
  document.getElementById('memberFormStampsPs4').value = cust ? (cust.stampsPs4 || 0) : 0;
  document.getElementById('memberFormStampsPs5').value = cust ? (cust.stampsPs5 || 0) : 0;
  modal.classList.add('active');
}

function saveDailyMemberFromModal() {
  const editId = document.getElementById('memberEditId').value;
  const name = (document.getElementById('memberFormName').value || '').trim();
  const phone = (document.getElementById('memberFormPhone').value || '').trim();
  const notes = (document.getElementById('memberFormNotes').value || '').trim();
  const p4 = Math.max(0, parseInt(document.getElementById('memberFormStampsPs4').value, 10) || 0);
  const p5 = Math.max(0, parseInt(document.getElementById('memberFormStampsPs5').value, 10) || 0);
  if (!name) { showToast('Nama pelanggan wajib diisi.', 'error'); return; }

  if (editId) {
    const cust = (appState.dailyLoyalty || []).find(c => c.id === editId);
    if (cust) {
      const diff4 = p4 - Number(cust.stampsPs4 || 0);
      const diff5 = p5 - Number(cust.stampsPs5 || 0);
      cust.name = name;
      cust.phone = phone;
      cust.notes = notes;
      cust.stampsPs4 = p4;
      cust.stampsPs5 = p5;
      cust.stamps = p4 + p5;
      cust.updatedAt = Date.now();
      if (diff4 !== 0) addMemberStampLog(cust, diff4, 'Edit manual kasir [Stamp Harian PS4]');
      if (diff5 !== 0) addMemberStampLog(cust, diff5, 'Edit manual kasir [Stamp Harian PS5]');
    }
    showToast('Data member harian diperbarui.', 'success');
  } else {
    const cust = ensureDailyLoyaltyCustomer(name, phone);
    cust.notes = notes;
    cust.stampsPs4 = p4;
    cust.stampsPs5 = p5;
    cust.stamps = p4 + p5;
    if (p4 > 0) addMemberStampLog(cust, p4, 'Saldo awal [Stamp Harian PS4]');
    if (p5 > 0) addMemberStampLog(cust, p5, 'Saldo awal [Stamp Harian PS5]');
    showToast(`Member harian ${cust.memberId} (${cust.name}) ditambahkan!`, 'success');
  }
  closeModal('modalMemberForm');
  syncToServer();
  renderDailyMemberTab();
}

function openDailyMemberLogModal(id) {
  const cust = (appState.dailyLoyalty || []).find(c => c.id === id);
  if (!cust) return;
  document.getElementById('memberLogTitle').textContent = `📜 Riwayat Stamp Harian — ${cust.name} (${cust.memberId || ''})`;
  const body = document.getElementById('memberLogBody');
  const logs = cust.logs || [];
  if (logs.length === 0) {
    body.innerHTML = '<p style="color:var(--text-muted); text-align:center; padding:1rem;">Belum ada riwayat stamp harian.</p>';
  } else {
    body.innerHTML = logs.map(l => {
      const tgl = new Date(l.ts).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
      const sign = l.delta >= 0 ? `+${l.delta}` : `${l.delta}`;
      const col = l.delta >= 0 ? '#4ade80' : '#f87171';
      return `<div style="display:flex; justify-content:space-between; align-items:center; padding:0.45rem 0; border-bottom:1px solid rgba(255,255,255,0.06); font-size:0.82rem;">
        <div>
          <div style="color:#e2e8f0; font-weight:600;">${escapeHtml(l.reason || 'Aktivitas')}</div>
          <div style="color:#64748b; font-size:0.72rem;">${tgl} • Sisa: ⭐ ${l.balance}</div>
        </div>
        <span style="color:${col}; font-weight:800;">${sign}</span>
      </div>`;
    }).join('');
  }
  document.getElementById('modalMemberLog').classList.add('active');
}

function deleteDailyLoyaltyCustomer(id) {
  const cust = (appState.dailyLoyalty || []).find(c => c.id === id);
  if (!cust) return;
  if (!confirm(`Hapus member harian "${cust.name}"?`)) return;
  appState.dailyLoyalty = (appState.dailyLoyalty || []).filter(c => c.id !== id);
  syncToServer();
  renderDailyMemberTab();
  showToast(`Member harian "${cust.name}" dihapus.`, 'info');
}

function onDailyCustNameInput(val) {
  const box = document.getElementById('dailyLoyaltyClaimBox');
  if (!box) return;
  const cust = findDailyLoyalty(val);
  if (!cust) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }
  const p4 = Number(cust.stampsPs4 || 0);
  const p5 = Number(cust.stampsPs5 || 0);
  const consEl = document.getElementById('dailyConsoleSelect');
  const isPs5Unit = consEl && String(consEl.value || '').toUpperCase().includes('PS5');
  const canPs4 = isPs5Unit ? (p4 >= 15) : (p4 >= 10);
  const canPs5 = p5 >= 10;
  if (!canPs4 && !canPs5) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }
  const defaultType = isPs5Unit ? (canPs5 ? 'PS5' : 'PS4') : (canPs4 ? 'PS4' : 'PS5');
  box.innerHTML = `
    <div style="font-size:0.76rem; color:#fde68a; font-weight:700; margin-bottom:0.35rem;">
      ⭐ ${escapeHtml(cust.name)} • Stamp Harian PS4: <span style="color:#38bdf8;">${p4}</span> | PS5: <span style="color:#c084fc;">${p5}</span>
    </div>
    <label style="display:flex; align-items:center; gap:0.4rem; font-size:0.8rem; color:#f8fafc; cursor:pointer; margin-bottom:0.4rem;">
      <input type="checkbox" id="useDailyStampClaimCheck" onchange="document.getElementById('dailyClaimControls').style.display = this.checked ? 'grid' : 'none'">
      <span>🎁 <strong>Gunakan Klaim Stamp Harian (Gratis 1 Hari)</strong></span>
    </label>
    <div id="dailyClaimControls" style="display:none; grid-template-columns:1fr 1fr; gap:0.45rem;">
      <select id="dailyClaimStampType" class="form-select" style="font-size:0.78rem; padding:0.3rem;">
        ${canPs4 ? `<option value="PS4" ${defaultType === 'PS4' ? 'selected' : ''}>Stamp PS4 (${isPs5Unit ? 15 : 10} stamp)</option>` : ''}
        ${canPs5 ? `<option value="PS5" ${defaultType === 'PS5' ? 'selected' : ''}>Stamp PS5 (10 stamp)</option>` : ''}
      </select>
      <select id="dailyClaimModeSelect" class="form-select" style="font-size:0.78rem; padding:0.3rem;">
        <option value="free_only">Gratis 1 Hari Saja (Rp 0)</option>
        <option value="combine">Gabung Sewa + 1 Hari Gratis</option>
      </select>
    </div>
  `;
  box.style.display = 'block';
}


// ============================================================
// TV BRIDGE (AUTO POWER-OFF) & DAILY REVENUE CHART (APPEND-ONLY)
// ============================================================

const queuedTvOffSessions = new Set((() => {
  try { return JSON.parse(localStorage.getItem('phs_queued_tv_off_sessions') || '[]'); } catch (e) { return []; }
})());

function getTvSlotIdForStation(station) {
  if (!station) return null;
  const name = String(station.name || '').toLowerCase();
  if (name.includes('slim digital') || name.includes('pro 4')) return 1;
  if (name.includes('pro 1')) return 2;
  if (name.includes('slim disc') || name.includes('pro 2')) return 3;
  if (name.includes('pro 3')) return 4;
  return null;
}

async function queueTvPowerOff(slotId, stationId) {
  if (!slotId || typeof supabaseClient === 'undefined' || !supabaseClient) return;
  try {
    const { error } = await supabaseClient
      .from('tv_commands')
      .insert([{ slot_id: Number(slotId), action: 'power_off', status: 'pending' }]);
    if (error) {
      console.warn('[TV Bridge] Gagal kirim perintah matikan TV:', error.message);
    } else if (typeof showToast === 'function') {
      showToast(`📺 Perintah matikan TV ${slotId} dikirim ke antrean.`, 'info');
    }
  } catch (e) {
    console.warn('[TV Bridge] Error:', e);
  }
}

function manualTurnOffTv(stationId) {
  const station = (appState.stations || []).find(s => s.id === stationId);
  const slotId = getTvSlotIdForStation(station);
  if (!slotId) return;
  if (!confirm(`Matikan TV ${slotId} (${station.name}) sekarang?`)) return;
  queueTvPowerOff(slotId, stationId);
}

let dailyRevenueChartMode = 'daily';

function setDailyRevenueChartMode(mode) {
  dailyRevenueChartMode = mode || 'daily';
  renderDailyRevenueChart();
}

function renderDailyRevenueChart() {
  const wrap = document.getElementById('dailyRevenueChartSection');
  if (!wrap) return;

  const selMonth = parseInt(document.getElementById('laporanBulan')?.value || (new Date().getMonth() + 1), 10);
  const selYear = parseInt(document.getElementById('laporanTahun')?.value || new Date().getFullYear(), 10);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  const isLunas = (item) => {
    const st = String(item.payStatus || item.status || 'paid').toLowerCase();
    return st !== 'unpaid' && st !== 'belum bayar';
  };

  const toWitaParts = (iso) => {
    if (!iso) return null;
    const d = new Date(iso);
    if (isNaN(d.getTime())) return null;
    const wita = new Date(d.getTime() + 8 * 3600000);
    return { y: wita.getUTCFullYear(), m: wita.getUTCMonth() + 1, day: wita.getUTCDate() };
  };

  const bucketMap = {};
  const addFromLaporan = (y, m1) => {
    if (typeof getLaporanData !== 'function') return;
    const { walkin, harian } = getLaporanData(y, m1 - 1);
    [...walkin, ...harian].forEach(t => {
      if (!isLunas(t)) return;
      const amt = Number(t.total != null ? t.total : ((t.rentalFee || 0) + (t.fnbFee || 0)));
      const p = toWitaParts(t.date || t.returnedAt);
      if (dailyRevenueChartMode === 'daily') {
        const day = p ? p.day : 1;
        bucketMap[day] = (bucketMap[day] || 0) + amt;
      } else if (dailyRevenueChartMode === 'monthly') {
        bucketMap[m1] = (bucketMap[m1] || 0) + amt;
      } else {
        bucketMap[y] = (bucketMap[y] || 0) + amt;
      }
    });
  };

  if (dailyRevenueChartMode === 'daily') {
    addFromLaporan(selYear, selMonth);
  } else if (dailyRevenueChartMode === 'monthly') {
    for (let m = 1; m <= 12; m++) addFromLaporan(selYear, m);
  } else {
    const yearsSet = new Set([selYear]);
    (appState.history || []).forEach(h => { const p = toWitaParts(h.date); if (p) yearsSet.add(p.y); });
    (appState.dailyRentalHistory || []).forEach(h => { const p = toWitaParts(h.returnedAt || h.date); if (p) yearsSet.add(p.y); });
    yearsSet.forEach(y => { for (let m = 1; m <= 12; m++) addFromLaporan(y, m); });
  }

  const keys = Object.keys(bucketMap).map(Number).sort((a, b) => a - b);
  const totalPeriod = keys.reduce((s, k) => s + bucketMap[k], 0);

  const btnStyle = (m) => {
    const active = dailyRevenueChartMode === m;
    return `padding:4px 10px; font-size:0.74rem; border-radius:6px; cursor:pointer; font-weight:600; border:1px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.35)'}; background:${active ? 'rgba(56,189,248,0.2)' : 'transparent'}; color:${active ? '#38bdf8' : '#94a3b8'};`;
  };

  const headerHtml = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:0.85rem;">
      <div>
        <h4 style="margin:0; font-size:0.95rem; color:#f8fafc;">📈 Grafik Pendapatan ${dailyRevenueChartMode === 'daily' ? 'Harian' : (dailyRevenueChartMode === 'monthly' ? 'Bulanan' : 'Tahunan')} (Lunas — WITA)</h4>
        <span style="font-size:0.75rem; color:#94a3b8;">Total: <strong style="color:#38bdf8;">${formatRp(totalPeriod)}</strong></span>
      </div>
      <div style="display:flex; gap:6px;">
        <button type="button" style="${btnStyle('daily')}" onclick="setDailyRevenueChartMode('daily')">Harian</button>
        <button type="button" style="${btnStyle('monthly')}" onclick="setDailyRevenueChartMode('monthly')">Bulanan</button>
        <button type="button" style="${btnStyle('yearly')}" onclick="setDailyRevenueChartMode('yearly')">Tahunan</button>
      </div>
    </div>
  `;

  if (keys.length === 0) {
    wrap.innerHTML = `
      <div style="background:rgba(15,23,42,0.55); border:1px solid var(--border-color); border-radius:12px; padding:1rem;">
        ${headerHtml}
        <div style="border:1px dashed var(--border-color); border-radius:10px; padding:1.25rem; text-align:center; color:var(--text-muted); font-size:0.85rem;">
          Belum ada transaksi lunas pada periode/mode ini untuk ditampilkan di grafik (WITA).
        </div>
      </div>
    `;
    return;
  }

  const maxVal = Math.max(...keys.map(k => bucketMap[k]), 1);
  const fmtYAxis = (v) => {
    if (v === 0) return 'Rp 0';
    if (v >= 1000000) return 'Rp ' + (v / 1000000).toFixed(1).replace('.', ',') + 'jt';
    return 'Rp ' + Math.round(v / 1000) + 'rb';
  };

  let chartBodyHtml = '';
  if (dailyRevenueChartMode === 'daily') {
    const W = Math.max(520, keys.length * 36);
    const H = 160;
    const padL = 56, padR = 16, padT = 16, padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const pts = keys.map((k, idx) => {
      const x = keys.length === 1 ? padL + plotW / 2 : padL + (idx / (keys.length - 1)) * plotW;
      const y = padT + plotH - (bucketMap[k] / maxVal) * plotH;
      return { x, y, k, val: bucketMap[k] };
    });

    let linePath = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const cx = ((p0.x + p1.x) / 2).toFixed(1);
      linePath += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const gridLines = [0, 0.5, 1].map(frac => {
      const gy = (padT + plotH - frac * plotH).toFixed(1);
      const gVal = Math.round(maxVal * frac);
      return `
        <line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="rgba(148,163,184,0.2)" stroke-dasharray="4 4" stroke-width="1" />
        <text x="${padL - 6}" y="${Number(gy) + 3}" text-anchor="end" fill="#94a3b8" font-size="10">${fmtYAxis(gVal)}</text>
      `;
    }).join('');

    const dots = pts.map(p => `
      <g class="chart-pt" style="cursor:pointer;">
        <title>Tgl ${p.k}: ${formatRp(p.val)}</title>
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#38bdf8" stroke="#0f172a" stroke-width="1.5" style="transition:r 0.15s;" onmouseover="this.setAttribute('r','6.5')" onmouseout="this.setAttribute('r','4')" ontouchstart="this.setAttribute('r','6.5')" ontouchend="this.setAttribute('r','4')" />
        <text x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#cbd5e1" font-size="10">${p.k}</text>
      </g>
    `).join('');

    chartBodyHtml = `
      <div style="overflow-x:auto; -webkit-overflow-scrolling:touch;">
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; min-width:${Math.min(W, 480)}px; height:170px; display:block;">
          <defs>
            <linearGradient id="dailyAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.35" />
              <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.02" />
            </linearGradient>
          </defs>
          ${gridLines}
          <path d="${areaPath}" fill="url(#dailyAreaGrad)" />
          <path d="${linePath}" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" />
          ${dots}
        </svg>
      </div>
    `;
  } else {
    const barsHtml = keys.map(k => {
      const val = bucketMap[k];
      const pct = Math.max(6, Math.round((val / maxVal) * 100));
      const labelRp = val.toLocaleString('id-ID');
      const xLabel = dailyRevenueChartMode === 'monthly' ? (monthNames[k - 1] || k) : String(k);
      const tipPrefix = dailyRevenueChartMode === 'monthly' ? `${monthNames[k - 1]} ${selYear}` : `Tahun ${k}`;
      return `
        <div style="flex:1; min-width:34px; display:flex; flex-direction:column; align-items:center; gap:5px;" title="${tipPrefix}: ${formatRp(val)}">
          <span style="font-size:0.65rem; color:#94a3b8; white-space:nowrap;">${labelRp}</span>
          <div style="width:18px; height:115px; display:flex; align-items:flex-end; justify-content:center; background:rgba(30,41,59,0.45); border-radius:6px; overflow:hidden;">
            <div style="width:100%; height:${pct}%; background:linear-gradient(180deg, #38bdf8, #0284c7); border-radius:6px 6px 0 0;"></div>
          </div>
          <span style="font-size:0.72rem; color:#cbd5e1; font-weight:600;">${xLabel}</span>
        </div>
      `;
    }).join('');
    chartBodyHtml = `
      <div style="display:flex; gap:12px; align-items:flex-end; overflow-x:auto; padding-bottom:4px;">
        ${barsHtml}
      </div>
    `;
  }

  wrap.innerHTML = `
    <div style="background:rgba(15,23,42,0.55); border:1px solid var(--border-color); border-radius:12px; padding:1rem;">
      ${headerHtml}
      ${chartBodyHtml}
    </div>
  `;
}

if (typeof renderLaporanKeuangan === 'function') {
  const _origRenderLaporanKeuangan = renderLaporanKeuangan;
  renderLaporanKeuangan = function() {
    _origRenderLaporanKeuangan.apply(this, arguments);
    renderDailyRevenueChart();
  };
}


// ============================================================
// TV BRIDGE HEARTBEAT INDICATOR (READ-ONLY)
// ============================================================

async function refreshTvBridgeStatus() {
  const badge = document.getElementById('tvBridgeStatusBadge');
  if (!badge || typeof supabaseClient === 'undefined' || !supabaseClient) return;
  try {
    const { data, error } = await supabaseClient
      .from('tv_bridge_heartbeat')
      .select('last_seen_at')
      .eq('id', 1)
      .maybeSingle();
    if (error || !data || !data.last_seen_at) {
      badge.style.background = 'rgba(239,68,68,0.14)';
      badge.style.borderColor = 'rgba(239,68,68,0.35)';
      badge.style.color = '#f87171';
      badge.textContent = '🔴 TV Bridge Offline';
      badge.title = 'Belum ada data heartbeat TV Bridge';
      return;
    }
    const lastMs = new Date(data.last_seen_at).getTime();
    const ageSec = (Date.now() - lastMs) / 1000;
    const witaStr = new Date(lastMs).toLocaleString('id-ID', { timeZone: 'Asia/Makassar', hour12: false });
    if (ageSec <= 90) {
      badge.style.background = 'rgba(34,197,94,0.14)';
      badge.style.borderColor = 'rgba(34,197,94,0.35)';
      badge.style.color = '#4ade80';
      badge.textContent = '🟢 TV Bridge Aktif';
      badge.title = `Terakhir aktif: ${witaStr} WITA`;
    } else {
      badge.style.background = 'rgba(239,68,68,0.14)';
      badge.style.borderColor = 'rgba(239,68,68,0.35)';
      badge.style.color = '#f87171';
      badge.textContent = '🔴 TV Bridge Offline';
      badge.title = `Terakhir aktif: ${witaStr} WITA`;
    }
  } catch (e) {
    // Abaikan jika tabel belum tersedia
  }
}

setTimeout(() => {
  refreshTvBridgeStatus();
  setInterval(refreshTvBridgeStatus, 30000);
}, 2000);


// ============================================================
// EVALUASI JAM RAMAI & SEPI (APPEND-ONLY, READ-ONLY)
// ============================================================

function appendPeakHoursEvalPoint() {
  const ul = document.querySelector('#laporanAnalisisWrap ul');
  if (!ul || typeof getLaporanData !== 'function') return;

  const selMonth = parseInt(document.getElementById('laporanBulan')?.value || (new Date().getMonth() + 1), 10);
  const selYear = parseInt(document.getElementById('laporanTahun')?.value || new Date().getFullYear(), 10);
  const { walkin } = getLaporanData(selYear, selMonth - 1);

  const isLunas = (item) => {
    const st = String(item.payStatus || item.status || 'paid').toLowerCase();
    return st !== 'unpaid' && st !== 'belum bayar';
  };

  const baseSlots = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 0];
  const counts = {};
  baseSlots.forEach(h => { counts[h] = 0; });

  let totalWalkin = 0;
  walkin.forEach(t => {
    if (!isLunas(t)) return;
    let startMs = t.startTime ? new Date(t.startTime).getTime() : NaN;
    if (isNaN(startMs) && t.date) {
      const endMs = new Date(t.date).getTime();
      if (!isNaN(endMs)) startMs = endMs - (Number(t.durationMinutes || 0) * 60000);
    }
    if (isNaN(startMs)) return;
    const wita = new Date(startMs + 8 * 3600000);
    const hr = wita.getUTCHours();
    counts[hr] = (counts[hr] || 0) + 1;
    totalWalkin++;
  });

  if (totalWalkin === 0) return;

  let peakHr = baseSlots[0], quietHr = baseSlots[0];
  baseSlots.forEach(h => {
    if (counts[h] > counts[peakHr]) peakHr = h;
    if (counts[h] < counts[quietHr]) quietHr = h;
  });

  const pad2 = h => String(h).padStart(2, '0');
  const li = document.createElement('li');
  li.textContent = `Jam paling ramai mulai pukul ${pad2(peakHr)}:00 WITA (${counts[peakHr]} sesi); jam paling sepi pukul ${pad2(quietHr)}:00 WITA (${counts[quietHr]} sesi) — cocok untuk lempar promo dadakan.`;
  ul.appendChild(li);
}

if (typeof renderLaporanKeuangan === 'function') {
  const _origRenderLapForPeak = renderLaporanKeuangan;
  renderLaporanKeuangan = function() {
    _origRenderLapForPeak.apply(this, arguments);
    appendPeakHoursEvalPoint();
  };
}


// ============================================================
// MANAJEMEN DAFTAR GAME PER UNIT (SINKRON KE WEB BOOKING)
// ============================================================

const DEFAULT_GAMES_BY_UNIT = {
  'PS4 Pro 1': [
    'EA FC 26 (PS4)', 'eFootball 2026', 'PES 2021 Update', 'GTA V',
    'Naruto X Boruto Storm Connections', 'Mortal Kombat 11', 'Tekken 7', 'It Takes Two',
    'Call of Duty: Modern Warfare', 'God of War Ragnarok', 'Spider-Man: Miles Morales', 'Red Dead Redemption 2'
  ],
  'PS4 Pro 2': [
    'EA FC 26 (PS4)', 'eFootball 2026', 'PES 2021 Update', 'GTA V',
    'Naruto X Boruto Storm Connections', 'Mortal Kombat 11', 'Tekken 7', 'It Takes Two',
    'Call of Duty: Modern Warfare', 'God of War Ragnarok', 'Spider-Man: Miles Morales', 'Red Dead Redemption 2'
  ],
  'PS4 Pro 3': [
    'EA FC 26 (PS4)', 'eFootball 2026', 'PES 2021 Update', 'GTA V',
    'Naruto X Boruto Storm Connections', 'Mortal Kombat 11', 'Tekken 7', 'It Takes Two',
    'Call of Duty: Modern Warfare', 'God of War Ragnarok', 'Spider-Man: Miles Morales', 'Red Dead Redemption 2'
  ],
  'PS4 Pro 4': [
    'EA FC 26 (PS4)', 'eFootball 2026', 'PES 2021 Update', 'GTA V',
    'Naruto X Boruto Storm Connections', 'Mortal Kombat 11', 'Tekken 7', 'It Takes Two',
    'Call of Duty: Modern Warfare', 'God of War Ragnarok', 'Spider-Man: Miles Morales', 'Red Dead Redemption 2'
  ],
  'PS5 Slim Digital': [
    'EA FC 26 (PS5)', 'eFootball 2026', 'GTA V (PS5)', 'Tekken 8', 'Mortal Kombat 1',
    'Marvel Spider-Man 2', 'God of War Ragnarok', 'Astro Bot', 'It Takes Two', 'NBA 2K25'
  ],
  'PS5 Slim Disc': [
    'EA FC 26 (PS5)', 'eFootball 2026', 'GTA V (PS5)', 'Tekken 8', 'Mortal Kombat 1',
    'Marvel Spider-Man 2', 'God of War Ragnarok', 'Astro Bot', 'It Takes Two', 'NBA 2K25'
  ]
};

function loadUnitGamesToEditor() {
  const sel = document.getElementById('gamesUnitSelect');
  const ta = document.getElementById('gamesUnitTextarea');
  if (!sel || !ta) return;
  const unit = sel.value;
  const map = (appState.gamesByUnit && typeof appState.gamesByUnit === 'object') ? appState.gamesByUnit : {};
  const list = Array.isArray(map[unit]) ? map[unit] : (DEFAULT_GAMES_BY_UNIT[unit] || []);
  ta.value = list.join('\n');
}

function saveUnitGamesFromEditor() {
  const sel = document.getElementById('gamesUnitSelect');
  const ta = document.getElementById('gamesUnitTextarea');
  if (!sel || !ta) return;
  const unit = sel.value;
  const lines = ta.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (!appState.gamesByUnit || typeof appState.gamesByUnit !== 'object') {
    appState.gamesByUnit = { ...DEFAULT_GAMES_BY_UNIT };
  }
  appState.gamesByUnit[unit] = lines;
  saveLocalCopyOnly();
  syncToServer();
  if (typeof showToast === 'function') {
    showToast(`🎮 Daftar game ${unit} (${lines.length} game) disimpan & disinkronkan ke Web Booking!`, 'success');
  }
}

setTimeout(loadUnitGamesToEditor, 1200);
