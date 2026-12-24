const STORAGE_KEY = 'diyetim_v1';
const API_KEY_STORAGE = 'diyetim_gemini_key';
const BG_STORAGE = 'diyetim_bg_img';
const GLASS_STORAGE = 'diyetim_glass_lvl';
const ICON_STORAGE = 'diyetim_icon_cfg';
const CLOUD_STORAGE = 'diyetim_cloud_cfg';

const ICON_PALETTES = [
  ['#10b981', '#0284c7'],
  ['#0f172a', '#1e293b'],
  ['#38bdf8', '#2563eb'],
  ['#fb7185', '#f97316'],
  ['#a855f7', '#ec4899'],
  ['#f59e0b', '#ea580c'],
  ['#f8fafc', '#cbd5e1']
];

const FOOD_DB = [
  { name: "Haşlanmış Yumurta (1 adet)", cal: 78, p: 6, c: 1, f: 5 },
  { name: "Omlet / Menemen (1 porsiyon)", cal: 220, p: 13, c: 6, f: 16 },
  { name: "Beyaz Peynir (1 dilim / 30g)", cal: 85, p: 5, c: 1, f: 7 },
  { name: "Kaşar Peyniri (1 dilim / 25g)", cal: 90, p: 6, c: 1, f: 7 },
  { name: "Zeytin (5 adet)", cal: 45, p: 0, c: 1, f: 5 },
  { name: "Tam Buğday Ekmeği (1 dilim)", cal: 70, p: 3, c: 13, f: 1 },
  { name: "Beyaz Ekmek (1 dilim)", cal: 80, p: 2, c: 16, f: 1 },
  { name: "Simit (1 adet)", cal: 290, p: 9, c: 52, f: 5 },
  { name: "Yulaf Ezmesi (40g / 4 kaşık)", cal: 150, p: 5, c: 27, f: 3 },
  { name: "Süt Yarım Yağlı (1 bardak)", cal: 95, p: 6, c: 10, f: 3 },
  { name: "Yoğurt (1 kase / 150g)", cal: 95, p: 6, c: 7, f: 5 },
  { name: "Süzme Yoğurt (2 kaşık / 100g)", cal: 115, p: 9, c: 4, f: 7 },
  { name: "Tavuk Göğsü Izgara (100g)", cal: 165, p: 31, c: 0, f: 4 },
  { name: "Tavuk Göğsü Izgara (150g)", cal: 248, p: 46, c: 0, f: 6 },
  { name: "Köfte Izgara (4 adet / 120g)", cal: 280, p: 22, c: 6, f: 18 },
  { name: "Kırmızı Et / Biftek (150g)", cal: 310, p: 36, c: 0, f: 18 },
  { name: "Somon / Balık Izgara (150g)", cal: 290, p: 30, c: 0, f: 18 },
  { name: "Ton Balığı Light (1 kutu / 80g)", cal: 95, p: 21, c: 0, f: 1 },
  { name: "Pirinç Pilavı (1 porsiyon)", cal: 240, p: 4, c: 42, f: 6 },
  { name: "Bulgur Pilavı (1 porsiyon)", cal: 195, p: 5, c: 34, f: 4 },
  { name: "Makarna Haşlanmış (1 tabak)", cal: 250, p: 8, c: 48, f: 3 },
  { name: "Mercimek Çorbası (1 kase)", cal: 140, p: 7, c: 20, f: 3 },
  { name: "Kuru Fasulye / Nohut (1 porsiyon)", cal: 260, p: 13, c: 36, f: 7 },
  { name: "Zeytinyağlı Sebze Yemeği (1 porsiyon)", cal: 170, p: 4, c: 14, f: 11 },
  { name: "Mevsim Salata (1 kase, yağsız)", cal: 45, p: 2, c: 8, f: 0 },
  { name: "Zeytinyağı (1 tatlı kaşığı)", cal: 45, p: 0, c: 0, f: 5 },
  { name: "Avokado (yarım adet)", cal: 120, p: 2, c: 6, f: 11 },
  { name: "Muz (1 orta boy)", cal: 105, p: 1, c: 27, f: 0 },
  { name: "Elma (1 orta boy)", cal: 80, p: 0, c: 21, f: 0 },
  { name: "Badem / Fındık (10 adet)", cal: 75, p: 3, c: 2, f: 7 },
  { name: "Ceviz (3 tam adet)", cal: 80, p: 2, c: 2, f: 8 },
  { name: "Bitter Çikolata (2 kare / 20g)", cal: 110, p: 2, c: 9, f: 7 },
  { name: "Türk Kahvesi / Sade Filtre Kahve", cal: 5, p: 0, c: 1, f: 0 },
  { name: "Sütlü Latte (1 orta bardak)", cal: 135, p: 7, c: 11, f: 7 }
];

let state = loadState();
let iconCfg = loadIconCfg();
let currentDate = getTodayStr();
let currentSearchMatches = [];
let selectedBaseFood = null;
let pendingMealThumb = null;
let historyMode = 'list';

function loadState() {
  let base = {
    goals: { calories: 2000, protein: 120, carbs: 200, fat: 65, water: 2500 },
    days: {},
    favorites: [],
    fasting: { active: false, startTime: null, targetHours: 16 }
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      base = {
        ...base,
        ...parsed,
        goals: { ...base.goals, ...(parsed.goals || {}) },
        fasting: { ...base.fasting, ...(parsed.fasting || {}) }
      };
      if (!Array.isArray(base.favorites)) base.favorites = [];
    }
  } catch (e) {}
  return base;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    showToast('Depolama dolu — fotoğraf önbelleği temizlendi');
  }
}

function loadIconCfg() {
  try {
    const raw = localStorage.getItem(ICON_STORAGE);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { style: 'emerald', emoji: '🥗', paletteIdx: 0 };
}

function drawIconCanvas(cfg) {
  const canvas = document.getElementById('iconPreviewCanvas');
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const W = 180;
  ctx.clearRect(0, 0, W, W);

  const g = ctx.createLinearGradient(0, 0, W, W);
  if (cfg.style === 'emerald') {
    g.addColorStop(0, '#059669'); g.addColorStop(0.55, '#10b981'); g.addColorStop(1, '#0ea5e9');
  } else if (cfg.style === 'dark') {
    g.addColorStop(0, '#0f172a'); g.addColorStop(1, '#1e293b');
  } else if (cfg.style === 'aqua') {
    g.addColorStop(0, '#38bdf8'); g.addColorStop(1, '#0369a1');
  } else if (cfg.style === 'coral') {
    g.addColorStop(0, '#fb7185'); g.addColorStop(1, '#f97316');
  } else if (cfg.style === 'minimal') {
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e2e8f0');
  } else {
    const pal = ICON_PALETTES[cfg.paletteIdx || 0] || ICON_PALETTES[0];
    g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, W);

  const shine = ctx.createRadialGradient(50, 38, 8, 70, 60, 130);
  shine.addColorStop(0, 'rgba(255,255,255,0.34)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, W, W);

  ctx.save();
  if (cfg.style === 'emerald') {
    ctx.beginPath(); ctx.arc(90, 92, 54, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 11; ctx.stroke();
    ctx.beginPath(); ctx.arc(90, 92, 54, -Math.PI / 2, Math.PI * 1.15);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(90, 58);
    ctx.bezierCurveTo(112, 84, 114, 108, 90, 116);
    ctx.bezierCurveTo(66, 108, 68, 84, 90, 58);
    ctx.fillStyle = '#ffffff'; ctx.fill();
  } else if (cfg.style === 'dark') {
    ctx.beginPath(); ctx.arc(90, 90, 56, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(16,185,129,0.22)'; ctx.lineWidth = 12; ctx.stroke();
    ctx.beginPath(); ctx.arc(90, 90, 56, -Math.PI / 2, Math.PI * 1.1);
    ctx.strokeStyle = '#34d399'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.shadowColor = '#10b981'; ctx.shadowBlur = 16; ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('D', 90, 93);
  } else if (cfg.style === 'aqua') {
    ctx.beginPath(); ctx.moveTo(0, 126);
    ctx.quadraticCurveTo(45, 110, 90, 126); ctx.quadraticCurveTo(135, 142, 180, 126);
    ctx.lineTo(180, 180); ctx.lineTo(0, 180); ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(90, 38);
    ctx.bezierCurveTo(126, 82, 130, 124, 90, 136);
    ctx.bezierCurveTo(50, 124, 54, 82, 90, 38);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.beginPath(); ctx.arc(79, 98, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8'; ctx.fill();
  } else if (cfg.style === 'coral') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(76, 98, 32, 0, Math.PI * 2); ctx.arc(104, 98, 32, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(52, 112); ctx.quadraticCurveTo(90, 152, 128, 112); ctx.fill();
    ctx.beginPath(); ctx.ellipse(102, 52, 14, 7, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = '#d1fae5'; ctx.fill();
  } else if (cfg.style === 'minimal') {
    ctx.beginPath(); ctx.arc(90, 90, 52, 0, Math.PI * 2);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 12; ctx.stroke();
    ctx.beginPath(); ctx.arc(90, 90, 52, -Math.PI / 2, Math.PI * 0.95);
    ctx.strokeStyle = '#10b981'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 48px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('D', 90, 93);
  } else {
    ctx.font = '86px -apple-system, BlinkMacSystemFont, "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(cfg.emoji || '🥗', 90, 95);
  }
  ctx.restore();
  return canvas.toDataURL('image/png');
}

function updateAppleTouchIconTag(dataUrl) {
  if (!dataUrl) return;
  const head = document.head;
  const old = document.getElementById('appleTouchIcon');
  if (old) head.removeChild(old);
  const link = document.createElement('link');
  link.id = 'appleTouchIcon';
  link.rel = 'apple-touch-icon';
  link.sizes = '180x180';
  link.href = dataUrl;
  head.appendChild(link);
}

function renderIconStudio() {
  document.querySelectorAll('#iconStyleChips .chip').forEach(b => {
    b.classList.toggle('active', b.dataset.style === iconCfg.style);
  });
  document.getElementById('customEmojiBox').style.display = iconCfg.style === 'custom' ? 'block' : 'none';
  document.getElementById('customEmojiInput').value = iconCfg.emoji || '🥗';
  document.getElementById('iconColorDots').innerHTML = ICON_PALETTES.map((p, i) => `
    <button type="button" class="color-dot ${i === (iconCfg.paletteIdx || 0) ? 'active' : ''}"
      style="background: linear-gradient(135deg, ${p[0]}, ${p[1]});"
      onclick="setIconPalette(${i})"></button>
  `).join('');
  drawIconCanvas(iconCfg);
}

function selectIconStyle(style) { iconCfg.style = style; renderIconStudio(); }
function setCustomEmoji(em) { iconCfg.emoji = em; document.getElementById('customEmojiInput').value = em; drawIconCanvas(iconCfg); }
function onCustomEmojiInput(val) { iconCfg.emoji = val.trim() || '🥗'; drawIconCanvas(iconCfg); }
function setIconPalette(idx) { iconCfg.paletteIdx = idx; renderIconStudio(); }

function applyAndSaveIcon() {
  localStorage.setItem(ICON_STORAGE, JSON.stringify(iconCfg));
  updateAppleTouchIconTag(drawIconCanvas(iconCfg));
  showToast('🎨 Simge güncellendi! Safari’den Ana Ekrana ekleyebilirsiniz');
}

function downloadAppIcon() {
  const dataUrl = drawIconCanvas(iconCfg);
  if (!dataUrl) return;
  const a = document.createElement('a');
  a.href = dataUrl; a.download = 'apple-touch-icon.png'; a.click();
  showToast('⬇️ apple-touch-icon.png indirildi');
}

function initIcon() {
  renderIconStudio();
  updateAppleTouchIconTag(drawIconCanvas(iconCfg));
}

function openSettingsSub(view) {
  document.getElementById('settingsMainView').style.display = view === 'main' ? 'block' : 'none';
  document.getElementById('settingsSubUi').style.display = view === 'ui' ? 'block' : 'none';
  document.getElementById('settingsSubGoals').style.display = view === 'goals' ? 'block' : 'none';
  document.getElementById('settingsSubPro').style.display = view === 'pro' ? 'block' : 'none';
  if (view === 'ui') renderIconStudio();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function applyGlass(rawVal, save = true) {
  const val = Math.max(20, Math.min(92, Number(rawVal) || 20));
  const a = val / 100;
  const root = document.documentElement.style;

  root.setProperty('--card-top', `rgba(255, 255, 255, ${Math.min(0.96, a + 0.14).toFixed(2)})`);
  root.setProperty('--card-bot', `rgba(255, 255, 255, ${Math.max(0.14, a - 0.12).toFixed(2)})`);
  root.setProperty('--dock-top', `rgba(255, 255, 255, ${Math.min(0.94, a + 0.08).toFixed(2)})`);
  root.setProperty('--dock-bot', `rgba(255, 255, 255, ${Math.max(0.12, a - 0.18).toFixed(2)})`);
  root.setProperty('--header-c1', `rgba(16, 185, 129, ${Math.min(0.94, Math.max(0.28, a + 0.06)).toFixed(2)})`);
  root.setProperty('--header-c2', `rgba(14, 165, 233, ${Math.min(0.90, Math.max(0.22, a - 0.04)).toFixed(2)})`);
  root.setProperty('--modal-top', `rgba(255, 255, 255, ${Math.min(0.96, Math.max(0.58, a + 0.24)).toFixed(2)})`);
  root.setProperty('--modal-bot', `rgba(255, 255, 255, ${Math.min(0.92, Math.max(0.42, a + 0.12)).toFixed(2)})`);
  root.setProperty('--input-bg', `rgba(255, 255, 255, ${Math.min(0.92, Math.max(0.36, a + 0.12)).toFixed(2)})`);
  root.setProperty('--blur-amt', `${Math.round(10 + a * 18)}px`);

  const slider = document.getElementById('glassRange');
  if (slider) slider.value = val;
  const label = document.getElementById('glassLabel');
  if (label) {
    let txt = 'Dengeli';
    if (val <= 34) txt = 'Çok Şeffaf';
    else if (val <= 54) txt = 'Orta Şeffaf';
    else if (val >= 78) txt = 'Az Şeffaf';
    label.textContent = `${txt} (%${val})`;
  }
  document.querySelectorAll('#glassPresets .chip').forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.val) === val);
  });
  if (save) localStorage.setItem(GLASS_STORAGE, String(val));
}

function initGlass() {
  const saved = localStorage.getItem(GLASS_STORAGE);
  applyGlass(saved !== null ? Number(saved) : 20, false);
}

function applyBg() {
  const bg = localStorage.getItem(BG_STORAGE);
  const layer = document.getElementById('bgLayer');
  if (bg) {
    layer.style.backgroundImage = `url(${bg})`;
    document.body.classList.add('has-bg');
  } else {
    layer.style.backgroundImage = '';
    document.body.classList.remove('has-bg');
  }
}

async function handleBgUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const { dataUrl } = await compressImage(file, 1200, 0.75);
    localStorage.setItem(BG_STORAGE, dataUrl);
    applyBg();
    showToast('🖼️ Arka plan güncellendi');
  } catch {
    showToast('❌ Resim yüklenemedi');
  }
  e.target.value = '';
}

function clearBg() {
  localStorage.removeItem(BG_STORAGE);
  applyBg();
  showToast('Arka plan varsayılana döndü');
}

function getApiKey() { return (localStorage.getItem(API_KEY_STORAGE) || '').trim(); }
function saveApiKey() {
  const val = document.getElementById('apiKeyInput').value.trim();
  localStorage.setItem(API_KEY_STORAGE, val);
  showToast(val ? '🤖 API anahtarı kaydedildi' : 'API anahtarı temizlendi');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function getTodayStr(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDayData(dateStr) {
  if (!state.days[dateStr]) state.days[dateStr] = { meals: [], water: 0, weight: null };
  return state.days[dateStr];
}

function changeDay(offset) {
  const parts = currentDate.split('-').map(Number);
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  dt.setDate(dt.getDate() + offset);
  currentDate = getTodayStr(dt);
  render();
}

function formatDateLabel(dateStr) {
  if (dateStr === getTodayStr()) return 'Bugün';
  const parts = dateStr.split('-');
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function suggestMealTypeByHour() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'Kahvaltı';
  if (h >= 11 && h < 16) return 'Öğle';
  if (h >= 16 && h < 22) return 'Akşam';
  return 'Ara Öğün';
}

function changeFastPlan(h) {
  state.fasting.targetHours = Number(h) || 16;
  saveState();
  renderFasting();
}

function toggleFasting() {
  if (state.fasting.active) {
    const hrs = ((Date.now() - state.fasting.startTime) / 3600000).toFixed(1);
    state.fasting.active = false;
    state.fasting.startTime = null;
    saveState();
    renderFasting();
    showToast(`⏱️ Oruç tamamlandı (${hrs} saat)`);
  } else {
    state.fasting.active = true;
    state.fasting.startTime = Date.now();
    saveState();
    renderFasting();
    showToast(`⏱️ ${state.fasting.targetHours} saatlik oruç başladı`);
  }
}

function renderFasting() {
  const f = state.fasting || { active: false, startTime: null, targetHours: 16 };
  document.getElementById('fastPlanSelect').value = String(f.targetHours || 16);
  const statusEl = document.getElementById('fastingStatusText');
  const btnEl = document.getElementById('fastToggleBtn');
  const barWrap = document.getElementById('fastProgressWrap');
  const barEl = document.getElementById('fastProgressBar');

  if (!f.active || !f.startTime) {
    statusEl.textContent = `Plan: ${f.targetHours}:${24 - f.targetHours} (Başlatmaya hazır)`;
    btnEl.textContent = 'Başlat';
    btnEl.className = 'btn btn-amber btn-sm';
    barWrap.style.display = 'none';
    return;
  }

  const elapsedMs = Math.max(0, Date.now() - f.startTime);
  const targetMs = (f.targetHours || 16) * 3600000;
  const eH = Math.floor(elapsedMs / 3600000);
  const eM = Math.floor((elapsedMs % 3600000) / 60000);
  const remMs = Math.max(0, targetMs - elapsedMs);
  const rH = Math.floor(remMs / 3600000);
  const rM = Math.floor((remMs % 3600000) / 60000);

  statusEl.textContent = remMs === 0
    ? `🎉 Hedef tamamlandı! (${eH}s ${eM}dk)`
    : `Geçen: ${eH}s ${eM}dk • Kalan: ${rH}s ${rM}dk`;

  btnEl.textContent = 'Bitir';
  btnEl.className = 'btn btn-danger btn-sm';
  barWrap.style.display = 'block';
  barEl.style.width = Math.min(100, Math.round((elapsedMs / targetMs) * 100)) + '%';
}

function render() {
  const day = getDayData(currentDate);
  const g = state.goals;

  document.getElementById('selectedDateText').textContent = formatDateLabel(currentDate);

  let totalCal = 0, totalP = 0, totalC = 0, totalF = 0;
  day.meals.forEach(m => {
    totalCal += Number(m.cal || 0);
    totalP += Number(m.p || 0);
    totalC += Number(m.c || 0);
    totalF += Number(m.f || 0);
  });

  document.getElementById('caloriesVal').textContent = totalCal;
  document.getElementById('caloriesGoalText').textContent = `/ ${g.calories} kcal`;

  const rem = g.calories - totalCal;
  document.getElementById('remainingCalText').textContent =
    rem >= 0 ? `${rem} kcal kaldı` : `${Math.abs(rem)} kcal aşıldı`;

  const calPct = Math.min(100, Math.round((totalCal / (g.calories || 1)) * 100));
  const calBar = document.getElementById('calProgressBar');
  calBar.style.width = calPct + '%';
  calBar.classList.toggle('over', totalCal > g.calories);

  document.getElementById('proteinText').textContent = `${totalP} / ${g.protein}g`;
  document.getElementById('carbsText').textContent = `${totalC} / ${g.carbs}g`;
  document.getElementById('fatText').textContent = `${totalF} / ${g.fat}g`;

  document.getElementById('waterText').textContent = `${day.water} ml`;
  document.getElementById('waterGoalText').textContent = `Hedef: ${g.water} ml`;
  document.getElementById('waterProgressBar').style.width = Math.min(100, Math.round((day.water / (g.water || 1)) * 100)) + '%';
  document.getElementById('weightInput').value = day.weight ?? '';

  const mealList = document.getElementById('mealList');
  if (day.meals.length === 0) {
    mealList.innerHTML = `<div class="empty-text">Bugün henüz öğün eklenmedi.</div>`;
  } else {
    mealList.innerHTML = day.meals.map(m => `
      <div class="meal-item">
        <div class="meal-left">
          ${m.thumb ? `<img class="meal-thumb" src="${m.thumb}" alt="" onclick="openMealPhoto(${m.id})" />` : ''}
          <div class="meal-info">
            <strong>${escapeHtml(m.name)}</strong>
            <small>${escapeHtml(m.type)} • P:${m.p}g K:${m.c}g Y:${m.f}g</small>
          </div>
        </div>
        <div class="meal-right">
          <span class="meal-cal">${m.cal} kcal</span>
          <button class="del-btn" onclick="deleteMeal(${m.id})">Sil</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('setCal').value = g.calories;
  document.getElementById('setWater').value = g.water;
  document.getElementById('setP').value = g.protein;
  document.getElementById('setC').value = g.carbs;
  document.getElementById('setF').value = g.fat;
  document.getElementById('apiKeyInput').value = getApiKey();

  loadCloudInputs();
  renderFasting();
  renderStats();
  renderWeightChart();
  renderHistory();
}

function openMealPhoto(mealId) {
  const day = getDayData(currentDate);
  const m = day.meals.find(x => x.id === mealId);
  if (m && m.thumb) openLightbox(m.thumb, `${m.name} (${m.cal} kcal)`);
}

function openLightbox(src, caption) {
  document.getElementById('lightboxImg').src = src;
  document.getElementById('lightboxCaption').textContent = caption;
  document.getElementById('photoLightbox').classList.add('open');
}

function renderStats() {
  let streak = 0;
  const dt = new Date();
  for (let i = 0; i < 365; i++) {
    const dStr = getTodayStr(dt);
    const d = state.days[dStr];
    const hasLog = d && (d.meals.length > 0 || d.water > 0);
    if (hasLog) { streak++; }
    else if (i > 0) { break; }
    dt.setDate(dt.getDate() - 1);
  }

  let calSum = 0, calDays = 0, waterSum = 0, waterDays = 0;
  const dt2 = new Date();
  for (let i = 0; i < 7; i++) {
    const dStr = getTodayStr(dt2);
    const d = state.days[dStr];
    if (d) {
      const c = d.meals.reduce((s, m) => s + Number(m.cal || 0), 0);
      if (c > 0) { calSum += c; calDays++; }
      if (d.water > 0) { waterSum += d.water; waterDays++; }
    }
    dt2.setDate(dt2.getDate() - 1);
  }

  document.getElementById('statStreak').textContent = `${streak} gün`;
  document.getElementById('statAvgCal').textContent = calDays ? Math.round(calSum / calDays) : 0;
  document.getElementById('statAvgWater').textContent = waterDays ? `${(waterSum / waterDays / 1000).toFixed(1)} L` : '0 L';
}

function renderWeightChart() {
  const box = document.getElementById('weightChartBox');
  const diffEl = document.getElementById('weightDiffText');
  const points = Object.keys(state.days)
    .sort()
    .filter(k => state.days[k].weight !== null && state.days[k].weight !== undefined)
    .map(k => ({ date: k, w: Number(state.days[k].weight) }))
    .slice(-14);

  if (points.length < 2) {
    diffEl.textContent = '';
    box.innerHTML = `<div class="empty-text">Grafik için en az 2 farklı gün kilo kaydedin.</div>`;
    return;
  }

  const diff = (points[points.length - 1].w - points[0].w).toFixed(1);
  diffEl.textContent = (diff > 0 ? `+${diff}` : diff) + ' kg';

  const minW = Math.min(...points.map(p => p.w));
  const maxW = Math.max(...points.map(p => p.w));
  const span = maxW - minW || 1;
  const W = 320, H = 100, padX = 16, padY = 16;

  const coords = points.map((p, i) => ({
    x: padX + (i / (points.length - 1)) * (W - padX * 2),
    y: H - padY - ((p.w - minW) / span) * (H - padY * 2)
  }));

  const poly = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const circles = coords.map(c => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4" fill="#10b981" />`).join('');

  box.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:110px; display:block;">
      <polyline fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${poly}" />
      ${circles}
    </svg>
    <div style="display:flex; justify-content:space-between; font-size:12px; color:var(--muted);">
      <span>İlk: ${points[0].w} kg</span>
      <span>Min: ${minW} / Maks: ${maxW} kg</span>
      <span>Son: ${points[points.length - 1].w} kg</span>
    </div>
  `;
}

function setHistoryMode(mode) {
  historyMode = mode;
  document.getElementById('histBtnList').classList.toggle('active', mode === 'list');
  document.getElementById('histBtnPhotos').classList.toggle('active', mode === 'photos');
  document.getElementById('historyList').style.display = mode === 'list' ? 'block' : 'none';
  document.getElementById('historyPhotos').style.display = mode === 'photos' ? 'block' : 'none';
}

function renderHistory() {
  const container = document.getElementById('historyList');
  const photoBox = document.getElementById('historyPhotos');
  const keys = Object.keys(state.days).sort().reverse();
  const nonEmpty = keys.filter(k => {
    const d = state.days[k];
    return d.meals.length > 0 || d.water > 0 || d.weight !== null;
  });

  if (nonEmpty.length === 0) {
    container.innerHTML = `<div class="empty-text">Henüz geçmiş kaydı yok.</div>`;
  } else {
    container.innerHTML = nonEmpty.map(k => {
      const d = state.days[k];
      const cal = d.meals.reduce((s, m) => s + Number(m.cal || 0), 0);
      const w = d.weight ? ` • ⚖️ ${d.weight} kg` : '';
      return `
        <div class="meal-item" style="cursor:pointer;" onclick="jumpToDate('${k}')">
          <div class="meal-info">
            <strong>${formatDateLabel(k)}</strong>
            <small>💧 ${d.water} ml${w}</small>
          </div>
          <div class="meal-cal">${cal} kcal</div>
        </div>
      `;
    }).join('');
  }

  const photoMeals = [];
  keys.forEach(k => {
    state.days[k].meals.forEach(m => {
      if (m.thumb) photoMeals.push({ date: k, meal: m });
    });
  });

  if (photoMeals.length === 0) {
    photoBox.innerHTML = `<div class="empty-text">Henüz fotoğraf ile öğün eklenmedi.</div>`;
  } else {
    window._photoGallery = photoMeals;
    photoBox.innerHTML = `<div class="photo-grid">${photoMeals.map((item, idx) => `
      <div class="photo-tile" onclick="openGalleryPhoto(${idx})">
        <img src="${item.meal.thumb}" alt="" />
        <span>${item.meal.cal} kcal</span>
      </div>
    `).join('')}</div>`;
  }
}

function openGalleryPhoto(idx) {
  const item = window._photoGallery && window._photoGallery[idx];
  if (!item) return;
  openLightbox(item.meal.thumb, `${formatDateLabel(item.date)} • ${item.meal.name} (${item.meal.cal} kcal)`);
}

function jumpToDate(dateStr) {
  currentDate = dateStr;
  showTab('today', document.querySelector('.nav-btn'));
  render();
}

function addWater(amount) {
  const day = getDayData(currentDate);
  day.water = Math.max(0, day.water + amount);
  saveState();
  render();
  if (amount > 0) showToast(`💧 +${amount} ml su eklendi`);
}

function saveWeight() {
  const val = parseFloat(document.getElementById('weightInput').value);
  const day = getDayData(currentDate);
  day.weight = isNaN(val) ? null : val;
  saveState();
  render();
  showToast('⚖️ Kilo kaydedildi');
}

function openMealModal(keepAiBox = false) {
  document.getElementById('foodSearch').value = '';
  document.getElementById('searchResults').classList.remove('show');
  document.getElementById('barcodePanel').classList.remove('show');
  document.getElementById('saveFavCheck').checked = false;
  document.getElementById('mealType').value = suggestMealTypeByHour();
  if (!keepAiBox) {
    document.getElementById('aiPreviewBox').classList.remove('show');
    document.getElementById('portionRow').style.display = 'none';
    selectedBaseFood = null;
    pendingMealThumb = null;
  }
  renderFavorites();
  document.getElementById('mealModal').classList.add('open');
}

function closeMealModal() { document.getElementById('mealModal').classList.remove('open'); }
function toggleBarcodePanel() { document.getElementById('barcodePanel').classList.toggle('show'); }

function copyYesterdayMeals() {
  const parts = currentDate.split('-').map(Number);
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  dt.setDate(dt.getDate() - 1);
  const yestDay = state.days[getTodayStr(dt)];

  if (!yestDay || !yestDay.meals || yestDay.meals.length === 0) {
    showToast('Dün kaydedilmiş öğün bulunamadı');
    return;
  }

  const todayDay = getDayData(currentDate);
  yestDay.meals.forEach((m, idx) => todayDay.meals.push({ ...m, id: Date.now() + idx }));
  saveState();
  closeMealModal();
  render();
  showToast(`📋 Dünkü ${yestDay.meals.length} öğün kopyalandı`);
}

async function fetchOpenFoodFacts(code) {
  const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_tr,nutriments,serving_size`);
  if (!res.ok) throw new Error('Ürün bulunamadı');
  const data = await res.json();
  if (data.status !== 1 || !data.product) throw new Error('Veritabanında ürün bulunamadı');
  const p = data.product, n = p.nutriments || {};
  return {
    name: p.product_name_tr || p.product_name || `Ürün (${code})`,
    cal: Math.round(n['energy-kcal_serving'] || n['energy-kcal_100g'] || 0),
    p: Math.round(n['proteins_serving'] || n['proteins_100g'] || 0),
    c: Math.round(n['carbohydrates_serving'] || n['carbohydrates_100g'] || 0),
    f: Math.round(n['fat_serving'] || n['fat_100g'] || 0),
    note: `Open Food Facts • ${n['energy-kcal_serving'] ? `1 porsiyon (${p.serving_size || 'paket'})` : '100g/ml değeridir'}`
  };
}

async function lookupBarcode() {
  const code = document.getElementById('barcodeInput').value.trim();
  if (!code) { showToast('Barkod numarasını yazın'); return; }
  const loader = document.getElementById('aiLoading');
  document.getElementById('aiLoadingTitle').textContent = 'Barkod sorgulanıyor...';
  document.getElementById('aiLoadingSub').textContent = 'Open Food Facts veritabanı taranıyor';
  loader.classList.add('show');

  try {
    const food = await fetchOpenFoodFacts(code);
    document.getElementById('aiPreviewImg').style.display = 'none';
    document.getElementById('aiNoteText').textContent = food.note;
    document.getElementById('aiPreviewBox').classList.add('show');
    document.getElementById('barcodePanel').classList.remove('show');
    fillFoodFields(food);
    showToast('📦 Ürün bulundu!');
  } catch (err) {
    showToast('❌ ' + (err.message || 'Ürün bulunamadı — etiket fotosu çekebilirsiniz'));
  } finally {
    loader.classList.remove('show');
  }
}

function triggerBarcodePhoto() {
  if (!getApiKey()) { showToast('Fotoğrafla barkod/etiket okumak için Ayarlar → Gemini API anahtarı girin'); return; }
  const inp = document.getElementById('barcodePhotoInput');
  inp.value = '';
  inp.click();
}

async function handleBarcodePhoto(e) {
  const file = e.target.files[0];
  if (!file) return;
  const apiKey = getApiKey();
  const loader = document.getElementById('aiLoading');
  document.getElementById('aiLoadingTitle').textContent = 'Barkod / Etiket okunuyor...';
  document.getElementById('aiLoadingSub').textContent = 'Besin değerleri çıkarılıyor';
  loader.classList.add('show');

  try {
    const { base64, dataUrl } = await compressImage(file, 900, 0.8);
    const prompt = `Bu fotoğrafta barkod numarası veya paketli ürünün "Besin Değerleri" tablosu varsa oku. SADECE şu JSON ile yanıt ver: {"barcode":"varsa rakamlar yoksa boş","name":"Ürün adı Türkçe","cal":0,"p":0,"c":0,"f":0,"note":"100g veya 1 porsiyon bilgisi"}`;
    let item;
    try { item = await callGeminiJson(apiKey, 'gemini-3.8-flash', prompt, base64); }
    catch { item = await callGeminiJson(apiKey, 'gemini-3.5-flash-lite', prompt, base64); }
    if (Array.isArray(item)) item = item[0];
    let food = {
      name: item.name || 'Paketli Ürün',
      cal: Math.round(Number(item.cal) || 0),
      p: Math.round(Number(item.p) || 0),
      c: Math.round(Number(item.c) || 0),
      f: Math.round(Number(item.f) || 0),
      note: item.note || ''
    };
    if (item.barcode && food.cal === 0) {
      try { food = await fetchOpenFoodFacts(item.barcode); } catch {}
    }
    document.getElementById('aiPreviewImg').src = dataUrl;
    document.getElementById('aiPreviewImg').style.display = 'block';
    document.getElementById('aiNoteText').textContent = food.note || 'Değerleri kontrol edip ekleyebilirsiniz.';
    document.getElementById('aiPreviewBox').classList.add('show');
    document.getElementById('barcodePanel').classList.remove('show');
    fillFoodFields(food);
    showToast('📦 Etiket okundu!');
  } catch (err) {
    showToast('❌ Okunamadı: ' + (err.message || 'Tekrar deneyin'));
  } finally {
    loader.classList.remove('show');
  }
}

function triggerPhotoMeal() {
  if (!getApiKey()) {
    closeMealModal();
    showTab('settings', document.querySelectorAll('.nav-btn')[2]);
    openSettingsSub('pro');
    showToast('Önce Gemini API anahtarını girin');
    return;
  }
  const inp = document.getElementById('photoInput');
  inp.value = '';
  inp.click();
}

function compressImage(file, maxDim = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      let w = img.width, h = img.height;
      if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
      else if (h >= w && h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      resolve({ base64: dataUrl.split(',')[1], dataUrl });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Görsel okunamadı')); };
    img.src = url;
  });
}

async function callGeminiJson(apiKey, model, prompt, base64 = null) {
  const parts = [{ text: prompt }];
  if (base64) parts.push({ inlineData: { mimeType: 'image/jpeg', data: base64 } });
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } })
    }
  );
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `HTTP ${res.status}`);
  }
  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const ticks = '\x60\x60\x60';
  return JSON.parse(rawText.split(ticks + 'json').join('').split(ticks).join('').trim());
}

async function handleMealPhoto(e) {
  const file = e.target.files[0];
  if (!file) return;
  const apiKey = getApiKey();
  const loader = document.getElementById('aiLoading');
  document.getElementById('aiLoadingTitle').textContent = 'Fotoğraf analiz ediliyor...';
  document.getElementById('aiLoadingSub').textContent = 'Kalori ve makrolar hesaplanıyor';
  loader.classList.add('show');

  try {
    const [{ base64, dataUrl }, thumbRes] = await Promise.all([
      compressImage(file, 800, 0.75),
      compressImage(file, 140, 0.55)
    ]);
    pendingMealThumb = thumbRes.dataUrl;
    const prompt = `Sen bir diyetisyen yapay zekasın. Bu fotoğraftaki yiyecek ve içecekleri incele, porsiyonlarını görselden tahmin et ve toplam besin değerlerini hesapla. SADECE şu JSON formatında yanıt ver: {"name":"Türkçe kısa yemek özeti","cal":0,"p":0,"c":0,"f":0,"note":"Tahmin edilen porsiyon açıklaması"} Eğer fotoğrafta yiyecek yoksa name için "Yiyecek tespit edilemedi", sayılar için 0 yaz.`;
    let result;
    try { result = await callGeminiJson(apiKey, 'gemini-3.8-flash', prompt, base64); }
    catch { result = await callGeminiJson(apiKey, 'gemini-3.5-flash-lite', prompt, base64); }
    const item = Array.isArray(result) ? result[0] : result;
    const food = {
      name: item.name || 'Tabak',
      cal: Math.round(Number(item.cal) || 0),
      p: Math.round(Number(item.p) || 0),
      c: Math.round(Number(item.c) || 0),
      f: Math.round(Number(item.f) || 0)
    };
    document.getElementById('aiPreviewImg').src = dataUrl;
    document.getElementById('aiPreviewImg').style.display = 'block';
    document.getElementById('aiNoteText').textContent = item.note || 'Porsiyonu aşağıdan kontrol edip ekleyebilirsiniz.';
    document.getElementById('aiPreviewBox').classList.add('show');
    fillFoodFields(food);
    openMealModal(true);
    showToast('✨ Kalori tahmin edildi!');
  } catch (err) {
    pendingMealThumb = null;
    showToast('❌ Analiz hatası: ' + (err.message || 'Tekrar deneyin'));
  } finally {
    loader.classList.remove('show');
  }
}

async function openAiCoach() {
  const apiKey = getApiKey();
  if (!apiKey) {
    showTab('settings', document.querySelectorAll('.nav-btn')[2]);
    openSettingsSub('pro');
    showToast('AI Koç için Gemini API anahtarını girin');
    return;
  }
  const day = getDayData(currentDate), g = state.goals;
  const tot = day.meals.reduce((a, m) => ({ cal: a.cal + Number(m.cal || 0), p: a.p + Number(m.p || 0), c: a.c + Number(m.c || 0), f: a.f + Number(m.f || 0) }), { cal: 0, p: 0, c: 0, f: 0 });
  document.getElementById('coachContent').textContent = '🤖 Günlük verilerin inceleniyor...';
  document.getElementById('coachModal').classList.add('open');

  const mealNames = day.meals.map(m => `${m.type}: ${m.name} (${m.cal} kcal)`).join(', ') || 'Henüz öğün yok';
  const prompt = `Sen samimi ve pratik bir Türk diyetisyensin. Hedefler: ${g.calories} kcal, P:${g.protein}g K:${g.carbs}g Y:${g.fat}g, Su:${g.water}ml. Alınan: ${tot.cal} kcal, P:${tot.p}g K:${tot.c}g Y:${tot.f}g, Su:${day.water}ml. Öğünler: ${mealNames}. SADECE şu JSON ile yanıt ver: {"advice":"3-4 cümlelik net, motive edici Türkçe değerlendirme ve bir sonraki öğün için 1-2 pratik Türk mutfağı önerisi."}`;
  try {
    let res;
    try { res = await callGeminiJson(apiKey, 'gemini-3.8-flash', prompt); }
    catch { res = await callGeminiJson(apiKey, 'gemini-3.5-flash-lite', prompt); }
    document.getElementById('coachContent').textContent = res.advice || 'Harika gidiyorsun!';
  } catch (err) {
    document.getElementById('coachContent').textContent = '❌ Koç şu an yanıt veremedi: ' + err.message;
  }
}

function closeCoachModal() { document.getElementById('coachModal').classList.remove('open'); }

function calculateSmartGoals() {
  const sex = document.getElementById('calcSex').value;
  const age = Number(document.getElementById('calcAge').value);
  const h = Number(document.getElementById('calcHeight').value);
  const w = Number(document.getElementById('calcWeight').value);
  const act = Number(document.getElementById('calcActivity').value);
  const mode = Number(document.getElementById('calcGoalMode').value);
  if (!age || !h || !w) { showToast('Lütfen yaş, boy ve kilo bilgilerini girin'); return; }

  const bmr = (10 * w) + (6.25 * h) - (5 * age) + (sex === 'm' ? 5 : -161);
  const cal = Math.max(1200, Math.round((bmr * act) + mode));
  const protein = Math.round(w * 1.6);
  const fat = Math.round(w * 0.8);
  const carbs = Math.max(50, Math.round((cal - (protein * 4 + fat * 9)) / 4));
  const water = Math.round(w * 35 / 100) * 100;

  state.goals = { calories: cal, protein, carbs, fat, water };
  saveState(); render();
  showToast(`🧮 Hedef hesaplandı: ${cal} kcal / ${water} ml su`);
}

function getCloudCfg() {
  try { const raw = localStorage.getItem(CLOUD_STORAGE); if (raw) return JSON.parse(raw); } catch {}
  return { url: '', key: '', syncId: 'diyetim-kisisel' };
}

function loadCloudInputs() {
  const c = getCloudCfg(), u = document.getElementById('sbUrl');
  if (u) { u.value = c.url || ''; document.getElementById('sbKey').value = c.key || ''; document.getElementById('sbSyncId').value = c.syncId || 'diyetim-kisisel'; }
}

function saveCloudConfig() {
  const cfg = {
    url: document.getElementById('sbUrl').value.trim().replace(/\/$/, ''),
    key: document.getElementById('sbKey').value.trim(),
    syncId: document.getElementById('sbSyncId').value.trim() || 'diyetim-kisisel'
  };
  localStorage.setItem(CLOUD_STORAGE, JSON.stringify(cfg));
  showToast('☁️ Bulut ayarları kaydedildi');
  return cfg;
}

async function cloudPush() {
  const c = saveCloudConfig();
  if (!c.url || !c.key) { showToast('Supabase URL ve Anon Key girin'); return; }
  try {
    const res = await fetch(`${c.url}/rest/v1/diyetim_sync?on_conflict=sync_id`, {
      method: 'POST',
      headers: { apikey: c.key, Authorization: `Bearer ${c.key}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ sync_id: c.syncId, payload: state, updated_at: new Date().toISOString() })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    showToast('☁️ Veriler buluta yüklendi!');
  } catch (e) { showToast('❌ Bulut yükleme hatası: ' + e.message); }
}

async function cloudPull() {
  const c = saveCloudConfig();
  if (!c.url || !c.key) { showToast('Supabase URL ve Anon Key girin'); return; }
  try {
    const res = await fetch(`${c.url}/rest/v1/diyetim_sync?sync_id=eq.${encodeURIComponent(c.syncId)}&select=payload`, {
      headers: { apikey: c.key, Authorization: `Bearer ${c.key}` }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    if (!rows.length || !rows[0].payload) throw new Error('Kayıt bulunamadı');
    state = { ...state, ...rows[0].payload };
    saveState(); render();
    showToast('☁️ Buluttan veriler çekildi!');
  } catch (e) { showToast('❌ Çekme hatası: ' + e.message); }
}

function copyScriptableCode() {
  const c = getCloudCfg();
  const code = [
    '// Diyetim Canli iPhone Widget (Scriptable)',
    'const SB_URL = "' + (c.url || 'https://PROJE.supabase.co') + '";',
    'const SB_KEY = "' + (c.key || 'ANON_KEY') + '";',
    'const SYNC_ID = "' + (c.syncId || 'diyetim-kisisel') + '";',
    'const req = new Request(SB_URL + "/rest/v1/diyetim_sync?sync_id=eq." + encodeURIComponent(SYNC_ID) + "&select=payload");',
    'req.headers = { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY };',
    'const rows = await req.loadJSON();',
    'const data = rows[0]?.payload || { goals: { calories: 2000, water: 2500 }, days: {} };',
    'const now = new Date();',
    'const key = now.getFullYear() + "-" + String(now.getMonth()+1).padStart(2,"0") + "-" + String(now.getDate()).padStart(2,"0");',
    'const day = data.days[key] || { meals: [], water: 0 };',
    'const cal = day.meals.reduce((s, m) => s + Number(m.cal || 0), 0);',
    'const rem = (data.goals.calories || 2000) - cal;',
    'const w = new ListWidget();',
    'const grad = new LinearGradient();',
    'grad.colors = [new Color("#059669"), new Color("#0284c7")];',
    'grad.locations = [0, 1];',
    'w.backgroundGradient = grad;',
    'const t1 = w.addText("Diyetim"); t1.font = Font.boldSystemFont(13); t1.textColor = Color.white(); t1.textOpacity = 0.85;',
    'w.addSpacer(6);',
    'const t2 = w.addText(rem >= 0 ? rem + " kcal kaldi" : Math.abs(rem) + " asildi"); t2.font = Font.boldSystemFont(18); t2.textColor = Color.white();',
    'w.addSpacer(4);',
    'const t3 = w.addText("💧 " + (day.water || 0) + " / " + (data.goals.water || 2500) + " ml"); t3.font = Font.mediumSystemFont(12); t3.textColor = Color.white();',
    'Script.setWidget(w); Script.complete();'
  ].join('\n');
  copyText(code, '📋 Scriptable kodu kopyalandı');
}

function copyActionUrl(query, msg) { copyText(`${window.location.origin + window.location.pathname}?${query}`, msg); }
function copyText(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => prompt('Kopyalayın:', text));
  } else { prompt('Kopyalayın:', text); }
}

function downloadTextFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function downloadManifestFile() {
  const manifest = {
    name: "Diyetim - Kalori ve Su Takibi", short_name: "Diyetim", start_url: "./index.html",
    display: "standalone", background_color: "#0d9488", theme_color: "#10b981", orientation: "portrait",
    icons: [{ src: "apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
  };
  downloadTextFile('manifest.json', JSON.stringify(manifest, null, 2), 'application/json');
  showToast('⬇️ manifest.json indirildi');
}

function downloadSwFile() {
  const sw = [
    "const CACHE_NAME = 'diyetim-v4';",
    "const ASSETS = ['./', './index.html', './style.css', './app.js', './manifest.json'];",
    "self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS))); self.skipWaiting(); });",
    "self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));",
    "self.addEventListener('fetch', (e) => {",
    "  if (e.request.method !== 'GET') return;",
    "  e.respondWith(fetch(e.request).then((res) => { const clone = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(e.request, clone)); return res; }).catch(() => caches.match(e.request)));",
    "});"
  ].join('\n');
  downloadTextFile('sw.js', sw, 'application/javascript');
  showToast('⬇️ sw.js indirildi');
}

function renderFavorites() {
  const sec = document.getElementById('favSection'), box = document.getElementById('favChips');
  if (!state.favorites || state.favorites.length === 0) { sec.style.display = 'none'; return; }
  sec.style.display = 'block';
  box.innerHTML = state.favorites.map((f, i) => `<button type="button" class="chip" onclick="pickFav(${i})">${escapeHtml(f.name)} (${f.cal})</button>`).join('');
}

function searchFoods() {
  const q = document.getElementById('foodSearch').value.trim().toLowerCase();
  const box = document.getElementById('searchResults');
  if (!q) { box.classList.remove('show'); return; }
  currentSearchMatches = FOOD_DB.filter(f => f.name.toLowerCase().includes(q));
  box.innerHTML = currentSearchMatches.length === 0
    ? `<div class="search-item" style="color:var(--muted);">Eşleşme yok — aşağıdan elle girebilirsiniz</div>`
    : currentSearchMatches.map((f, i) => `<div class="search-item" onclick="pickFood(${i})"><span>${escapeHtml(f.name)}</span><strong>${f.cal} kcal</strong></div>`).join('');
  box.classList.add('show');
}

function fillFoodFields(food) {
  selectedBaseFood = { ...food };
  document.getElementById('mealName').value = food.name;
  document.getElementById('mealCal').value = food.cal;
  document.getElementById('mealP').value = food.p;
  document.getElementById('mealC').value = food.c;
  document.getElementById('mealF').value = food.f;
  document.getElementById('searchResults').classList.remove('show');
  document.getElementById('portionRow').style.display = 'block';
  document.querySelectorAll('#portionRow .chip').forEach((c, i) => c.classList.toggle('active', i === 1));
}

function pickFood(idx) { if (currentSearchMatches[idx]) fillFoodFields(currentSearchMatches[idx]); }
function pickFav(idx) { if (state.favorites[idx]) fillFoodFields(state.favorites[idx]); }

function applyMultiplier(mult, btn) {
  if (!selectedBaseFood) return;
  document.querySelectorAll('#portionRow .chip').forEach(c => c.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('mealName').value = mult === 1 ? selectedBaseFood.name : `${selectedBaseFood.name} (${mult}x)`;
  document.getElementById('mealCal').value = Math.round(selectedBaseFood.cal * mult);
  document.getElementById('mealP').value = Math.round(selectedBaseFood.p * mult);
  document.getElementById('mealC').value = Math.round(selectedBaseFood.c * mult);
  document.getElementById('mealF').value = Math.round(selectedBaseFood.f * mult);
}

function addMeal() {
  const type = document.getElementById('mealType').value;
  const name = document.getElementById('mealName').value.trim();
  const cal = Number(document.getElementById('mealCal').value || 0);
  const p = Number(document.getElementById('mealP').value || 0);
  const c = Number(document.getElementById('mealC').value || 0);
  const f = Number(document.getElementById('mealF').value || 0);
  if (!name) { showToast('Lütfen yemek adını yazın'); return; }

  const day = getDayData(currentDate);
  const entry = { id: Date.now(), type, name, cal, p, c, f };
  if (pendingMealThumb) entry.thumb = pendingMealThumb;
  day.meals.push(entry);

  if (document.getElementById('saveFavCheck').checked) {
    if (!state.favorites.some(x => x.name.toLowerCase() === name.toLowerCase())) {
      state.favorites.unshift({ name, cal, p, c, f });
      state.favorites = state.favorites.slice(0, 12);
    }
  }

  saveState();
  pendingMealThumb = null;
  document.getElementById('mealName').value = '';
  document.getElementById('mealCal').value = '';
  document.getElementById('mealP').value = '';
  document.getElementById('mealC').value = '';
  document.getElementById('mealF').value = '';
  closeMealModal(); render();
  showToast('🍽️ Öğün eklendi');
}

function deleteMeal(id) {
  const day = getDayData(currentDate);
  day.meals = day.meals.filter(m => m.id !== id);
  saveState(); render();
  showToast('Öğün silindi');
}

function saveSettings() {
  state.goals = {
    calories: Number(document.getElementById('setCal').value) || 2000,
    water: Number(document.getElementById('setWater').value) || 2500,
    protein: Number(document.getElementById('setP').value) || 120,
    carbs: Number(document.getElementById('setC').value) || 200,
    fat: Number(document.getElementById('setF').value) || 65,
  };
  saveState(); render();
  showToast('✅ Hedefler güncellendi');
}

function exportData() { downloadTextFile(`diyetim-yedek-${getTodayStr()}.json`, JSON.stringify(state, null, 2), 'application/json'); }
function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (parsed.goals && parsed.days) { state = { ...state, ...parsed }; saveState(); render(); showToast('✅ Yedek yüklendi'); }
    } catch { showToast('❌ Geçersiz yedek dosyası'); }
  };
  reader.readAsText(file);
}

function showTab(name, btn) {
  document.querySelectorAll('.tab-page').forEach(el => el.classList.remove('active'));
  document.getElementById(`tab-${name}`).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  if (name === 'settings') openSettingsSub('main');
}

function handleUrlActions() {
  const params = new URLSearchParams(window.location.search);
  const su = Number(params.get('su')), ekle = params.get('ekle');
  if (su > 0) {
    currentDate = getTodayStr(); addWater(su);
    window.history.replaceState({}, '', window.location.pathname);
  } else if (ekle === '1') {
    currentDate = getTodayStr(); openMealModal();
    window.history.replaceState({}, '', window.location.pathname);
  }
}

if ('serviceWorker' in navigator) { navigator.serviceWorker.register('./sw.js').catch(() => {}); }
setInterval(() => { if (state.fasting && state.fasting.active) renderFasting(); }, 30000);

initGlass();
initIcon();
applyBg();
render();
handleUrlActions();
