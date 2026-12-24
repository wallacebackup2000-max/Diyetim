const STORAGE_KEY = 'diyetim_v1';
const API_KEY_STORAGE = 'diyetim_gemini_key';
const BG_STORAGE = 'diyetim_bg_img';
const GLASS_STORAGE = 'diyetim_glass_lvl';
const ICON_STORAGE = 'diyetim_icon_cfg';
const CLOUD_STORAGE = 'diyetim_cloud_cfg';

const FOOD_DB = [
  { name: "Haşlanmış Yumurta (1 adet)", cal: 78, p: 6, c: 1, f: 5 },
  { name: "Omlet / Menemen (1 porsiyon)", cal: 220, p: 13, c: 6, f: 16 },
  { name: "Beyaz Peynir (1 dilim / 30g)", cal: 85, p: 5, c: 1, f: 7 },
  { name: "Kaşar Peyniri (1 dilim / 25g)", cal: 90, p: 6, c: 1, f: 7 },
  { name: "Zeytin (5 adet)", cal: 45, p: 0, c: 1, f: 5 },
  { name: "Tam Buğday Ekmeği (1 dilim)", cal: 70, p: 3, c: 13, f: 1 },
  { name: "Simit (1 adet)", cal: 290, p: 9, c: 52, f: 5 },
  { name: "Yulaf Ezmesi (40g / 4 kaşık)", cal: 150, p: 5, c: 27, f: 3 },
  { name: "Süt Yarım Yağlı (1 bardak)", cal: 95, p: 6, c: 10, f: 3 },
  { name: "Yoğurt (1 kase / 150g)", cal: 95, p: 6, c: 7, f: 5 },
  { name: "Süzme Yoğurt (2 kaşık / 100g)", cal: 115, p: 9, c: 4, f: 7 },
  { name: "Tavuk Göğsü Izgara (150g)", cal: 248, p: 46, c: 0, f: 6 },
  { name: "Köfte Izgara (4 adet / 120g)", cal: 280, p: 22, c: 6, f: 18 },
  { name: "Kırmızı Et / Biftek (150g)", cal: 310, p: 36, c: 0, f: 18 },
  { name: "Somon / Balık Izgara (150g)", cal: 290, p: 30, c: 0, f: 18 },
  { name: "Ton Balığı Light (80g)", cal: 95, p: 21, c: 0, f: 1 },
  { name: "Pirinç Pilavı (1 porsiyon)", cal: 240, p: 4, c: 42, f: 6 },
  { name: "Bulgur Pilavı (1 porsiyon)", cal: 195, p: 5, c: 34, f: 4 },
  { name: "Makarna Haşlanmış (1 tabak)", cal: 250, p: 8, c: 48, f: 3 },
  { name: "Mercimek Çorbası (1 kase)", cal: 140, p: 7, c: 20, f: 3 },
  { name: "Kuru Fasulye / Nohut (1 porsiyon)", cal: 260, p: 13, c: 36, f: 7 },
  { name: "Zeytinyağlı Sebze (1 porsiyon)", cal: 170, p: 4, c: 14, f: 11 },
  { name: "Mevsim Salata (yağsız)", cal: 45, p: 2, c: 8, f: 0 },
  { name: "Zeytinyağı (1 tatlı kaşığı)", cal: 45, p: 0, c: 0, f: 5 },
  { name: "Avokado (yarım adet)", cal: 120, p: 2, c: 6, f: 11 },
  { name: "Muz (1 orta boy)", cal: 105, p: 1, c: 27, f: 0 },
  { name: "Elma (1 orta boy)", cal: 80, p: 0, c: 21, f: 0 },
  { name: "Badem / Fındık (10 adet)", cal: 75, p: 3, c: 2, f: 7 },
  { name: "Ceviz (3 tam adet)", cal: 80, p: 2, c: 2, f: 8 },
  { name: "Bitter Çikolata (20g)", cal: 110, p: 2, c: 9, f: 7 },
  { name: "Türk Kahvesi / Sade Kahve", cal: 5, p: 0, c: 1, f: 0 },
  { name: "Sütlü Latte (1 orta bardak)", cal: 135, p: 7, c: 11, f: 7 }
];

const ACTIVITY_DB = [
  { name: "Tempolu Yürüyüş", met: 4.3 }, { name: "Hafif Yürüyüş", met: 3.0 },
  { name: "Koşu (Orta Tempo)", met: 8.3 }, { name: "Koşu (Hızlı)", met: 10.5 },
  { name: "Bisiklet", met: 6.8 }, { name: "Fitness / Ağırlık", met: 5.0 },
  { name: "HIIT / Kardiyo", met: 8.5 }, { name: "Yüzme", met: 7.0 },
  { name: "Pilates / Yoga", met: 3.0 }, { name: "İp Atlama", met: 10.0 },
  { name: "Futbol / Basketbol", met: 7.5 }, { name: "Merdiven Çıkma", met: 8.0 },
  { name: "Dans / Zumba", met: 5.5 }, { name: "Tenis / Masa Tenisi", met: 5.5 },
  { name: "Doğa Yürüyüşü", met: 6.0 }, { name: "Ev İşleri / Temizlik", met: 3.3 }
];

let state = loadState();
let currentDate = getTodayStr();
let currentSearchMatches = [];
let selectedBaseFood = null;
let pendingMealThumb = null;
let historyMode = 'list';

function loadState() {
  let base = {
    goals: { calories: 2000, protein: 120, carbs: 200, fat: 65, water: 2500, steps: 8000 },
    days: {}, favorites: [], fasting: { active: false, startTime: null, targetHours: 16 }
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      base = { ...base, ...p, goals: { ...base.goals, ...(p.goals || {}) }, fasting: { ...base.fasting, ...(p.fasting || {}) } };
      if (!Array.isArray(base.favorites)) base.favorites = [];
    }
  } catch {}
  return base;
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { showToast('Depolama dolu'); }
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function getTodayStr(dt = new Date()) {
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function getDayData(dateStr) {
  if (!state.days[dateStr]) state.days[dateStr] = { meals: [], water: 0, weight: null, activities: [], steps: 0, healthBurned: 0 };
  if (!Array.isArray(state.days[dateStr].activities)) state.days[dateStr].activities = [];
  return state.days[dateStr];
}

function changeDay(offset) {
  const p = currentDate.split('-').map(Number);
  const dt = new Date(p[0], p[1] - 1, p[2]);
  dt.setDate(dt.getDate() + offset);
  currentDate = getTodayStr(dt);
  render();
}

function formatDateLabel(dateStr) {
  if (dateStr === getTodayStr()) return 'Bugün';
  const p = dateStr.split('-');
  return `${p[2]}.${p[1]}.${p[0]}`;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function suggestMealTypeByHour() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'Kahvaltı';
  if (h >= 11 && h < 16) return 'Öğle';
  if (h >= 16 && h < 22) return 'Akşam';
  return 'Ara Öğün';
}

function getLatestWeightKg() {
  const d = getDayData(currentDate);
  if (d.weight) return Number(d.weight);
  for (const k of Object.keys(state.days).sort().reverse()) { if (state.days[k].weight) return Number(state.days[k].weight); }
  return 70;
}

function getDayBurned(day) {
  const actCal = (day.activities || []).reduce((s, a) => s + Number(a.cal || 0), 0);
  return actCal + Number(day.healthBurned || 0);
}

function openSettingsSub(view) {
  ['MainView', 'SubUi', 'SubGoals', 'SubPro'].forEach(s => {
    const id = s === 'MainView' ? 'settingsMainView' : 'settings' + s;
    const match = (s === 'MainView' && view === 'main') || (s === 'SubUi' && view === 'ui') || (s === 'SubGoals' && view === 'goals') || (s === 'SubPro' && view === 'pro');
    document.getElementById(id).style.display = match ? 'block' : 'none';
  });
  if (view === 'ui' && typeof renderIconStudio === 'function') renderIconStudio();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function applyGlass(rawVal, save = true) {
  const val = Math.max(20, Math.min(92, Number(rawVal) || 20)), a = val / 100, root = document.documentElement.style;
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
  const slider = document.getElementById('glassRange'), label = document.getElementById('glassLabel');
  if (slider) slider.value = val;
  if (label) label.textContent = `${val <= 34 ? 'Çok Şeffaf' : val <= 54 ? 'Orta Şeffaf' : val >= 78 ? 'Az Şeffaf' : 'Dengeli'} (%${val})`;
  document.querySelectorAll('#glassPresets .chip').forEach(b => b.classList.toggle('active', Number(b.dataset.val) === val));
  if (save) localStorage.setItem(GLASS_STORAGE, String(val));
}

function initGlass() { const s = localStorage.getItem(GLASS_STORAGE); applyGlass(s !== null ? Number(s) : 20, false); }

function applyBg() {
  const bg = localStorage.getItem(BG_STORAGE), layer = document.getElementById('bgLayer');
  if (bg) { layer.style.backgroundImage = `url(${bg})`; document.body.classList.add('has-bg'); }
  else { layer.style.backgroundImage = ''; document.body.classList.remove('has-bg'); }
}

async function handleBgUpload(e) {
  const file = e.target.files[0]; if (!file) return;
  try {
    const { dataUrl } = await compressImage(file, 1200, 0.75);
    localStorage.setItem(BG_STORAGE, dataUrl); applyBg(); showToast('🖼️ Arka plan güncellendi');
  } catch { showToast('❌ Resim yüklenemedi'); }
  e.target.value = '';
}
function clearBg() { localStorage.removeItem(BG_STORAGE); applyBg(); showToast('Arka plan varsayılana döndü'); }

function changeFastPlan(h) { state.fasting.targetHours = Number(h) || 16; saveState(); renderFasting(); }
function toggleFasting() {
  if (state.fasting.active) {
    const hrs = ((Date.now() - state.fasting.startTime) / 3600000).toFixed(1);
    state.fasting.active = false; state.fasting.startTime = null;
    saveState(); renderFasting(); showToast(`⏱️ Oruç tamamlandı (${hrs} saat)`);
  } else {
    state.fasting.active = true; state.fasting.startTime = Date.now();
    saveState(); renderFasting(); showToast(`⏱️ ${state.fasting.targetHours} saatlik oruç başladı`);
  }
}

function renderFasting() {
  const f = state.fasting || { active: false, startTime: null, targetHours: 16 };
  document.getElementById('fastPlanSelect').value = String(f.targetHours || 16);
  const st = document.getElementById('fastingStatusText'), btn = document.getElementById('fastToggleBtn');
  const wrap = document.getElementById('fastProgressWrap'), bar = document.getElementById('fastProgressBar');
  if (!f.active || !f.startTime) {
    st.textContent = `Plan: ${f.targetHours}:${24 - f.targetHours}`;
    btn.textContent = 'Başlat'; btn.className = 'btn btn-amber btn-sm'; wrap.style.display = 'none'; return;
  }
  const el = Math.max(0, Date.now() - f.startTime), tgt = (f.targetHours || 16) * 3600000;
  const eH = Math.floor(el / 3600000), eM = Math.floor((el % 3600000) / 60000);
  const rem = Math.max(0, tgt - el), rH = Math.floor(rem / 3600000), rM = Math.floor((rem % 3600000) / 60000);
  st.textContent = rem === 0 ? `🎉 Hedef tamam! (${eH}s ${eM}dk)` : `Geçen: ${eH}s ${eM}dk • Kalan: ${rH}s ${rM}dk`;
  btn.textContent = 'Bitir'; btn.className = 'btn btn-danger btn-sm'; wrap.style.display = 'block';
  bar.style.width = Math.min(100, Math.round((el / tgt) * 100)) + '%';
}

function render() {
  const day = getDayData(currentDate), g = state.goals;
  document.getElementById('selectedDateText').textContent = formatDateLabel(currentDate);

  let totalCal = 0, totalP = 0, totalC = 0, totalF = 0;
  day.meals.forEach(m => { totalCal += Number(m.cal || 0); totalP += Number(m.p || 0); totalC += Number(m.c || 0); totalF += Number(m.f || 0); });
  const burned = getDayBurned(day), netCal = Math.max(0, totalCal - burned), rem = g.calories - netCal;

  document.getElementById('caloriesVal').textContent = netCal;
  document.getElementById('caloriesGoalText').textContent = `${g.calories} kcal`;
  document.getElementById('calInVal').textContent = `${totalCal} kcal`;
  document.getElementById('calBurnVal').textContent = `-${burned} kcal`;
  document.getElementById('remainingCalText').textContent = rem >= 0 ? `${rem} kcal kaldı` : `${Math.abs(rem)} aşıldı`;

  const ringArc = document.getElementById('calRingArc');
  if (ringArc) {
    const pct = Math.min(1, Math.max(0, netCal / (g.calories || 1)));
    ringArc.style.strokeDashoffset = (301.6 * (1 - pct)).toFixed(1);
    ringArc.style.stroke = netCal > g.calories ? '#ef4444' : 'url(#calRingGrad)';
  }

  document.getElementById('proteinText').textContent = `${totalP} / ${g.protein}g`;
  document.getElementById('carbsText').textContent = `${totalC} / ${g.carbs}g`;
  document.getElementById('fatText').textContent = `${totalF} / ${g.fat}g`;
  document.getElementById('pBar').style.width = Math.min(100, Math.round((totalP / (g.protein || 1)) * 100)) + '%';
  document.getElementById('cBar').style.width = Math.min(100, Math.round((totalC / (g.carbs || 1)) * 100)) + '%';
  document.getElementById('fBar').style.width = Math.min(100, Math.round((totalF / (g.fat || 1)) * 100)) + '%';

  document.getElementById('waterText').textContent = `${day.water} ml`;
  document.getElementById('waterGoalText').textContent = `Hedef: ${g.water} ml`;
  document.getElementById('waterProgressBar').style.width = Math.min(100, Math.round((day.water / (g.water || 1)) * 100)) + '%';
  document.getElementById('weightInput').value = day.weight ?? '';

  const steps = Number(day.steps || 0), stepGoal = Number(g.steps || 8000);
  document.getElementById('stepsSummaryText').textContent = `👟 ${steps.toLocaleString('tr-TR')} / ${stepGoal.toLocaleString('tr-TR')} adım`;
  document.getElementById('burnedSummaryText').textContent = `🔥 ${burned} kcal`;
  document.getElementById('stepProgressBar').style.width = Math.min(100, Math.round((steps / (stepGoal || 1)) * 100)) + '%';

  const actList = document.getElementById('activityList');
  let actHtml = day.healthBurned > 0
    ? `<div class="meal-item"><div class="meal-left"><div class="meal-info"><strong>🍎 Apple Sağlık Aktif Enerji</strong><small>Sağlık verisinden aktarıldı</small></div></div><div class="meal-right"><span class="act-cal">-${day.healthBurned} kcal</span></div></div>`
    : '';
  actHtml += day.activities.map(a => `<div class="meal-item"><div class="meal-left"><div class="meal-info"><strong>${escapeHtml(a.name)}</strong><small>${a.minutes} dk</small></div></div><div class="meal-right"><span class="act-cal">-${a.cal} kcal</span><button class="del-btn" onclick="deleteActivity(${a.id})">Sil</button></div></div>`).join('');
  actList.innerHTML = actHtml || `<div class="empty-text">Bugün henüz spor eklenmedi.</div>`;

  const mealList = document.getElementById('mealList');
  mealList.innerHTML = day.meals.length === 0
    ? `<div class="empty-text">Bugün henüz öğün eklenmedi.</div>`
    : day.meals.map(m => `<div class="meal-item"><div class="meal-left">${m.thumb ? `<img class="meal-thumb" src="${m.thumb}" alt="" onclick="openMealPhoto(${m.id})" />` : ''}<div class="meal-info"><strong>${escapeHtml(m.name)}</strong><small>${escapeHtml(m.type)} • P:${m.p}g K:${m.c}g Y:${m.f}g</small></div></div><div class="meal-right"><span class="meal-cal">${m.cal} kcal</span><button class="del-btn" onclick="deleteMeal(${m.id})">Sil</button></div></div>`).join('');

  document.getElementById('setCal').value = g.calories;
  document.getElementById('setWater').value = g.water;
  document.getElementById('setSteps').value = stepGoal;
  document.getElementById('setP').value = g.protein;
  document.getElementById('setC').value = g.carbs;
  document.getElementById('setF').value = g.fat;
  document.getElementById('apiKeyInput').value = typeof getApiKey === 'function' ? getApiKey() : '';

  if (typeof loadCloudInputs === 'function') loadCloudInputs();
  renderFasting(); renderStats(); renderWeightChart(); renderHistory();
}

function addWater(amount) {
  const day = getDayData(currentDate);
  day.water = Math.max(0, day.water + amount);
  saveState(); render();
  if (amount > 0) showToast(`💧 +${amount} ml su eklendi`);
}

function saveWeight() {
  const val = parseFloat(document.getElementById('weightInput').value);
  getDayData(currentDate).weight = isNaN(val) ? null : val;
  saveState(); render(); showToast('⚖️ Kilo kaydedildi');
}

function openActivityModal() {
  document.getElementById('actSelect').innerHTML = ACTIVITY_DB.map((a, i) => `<option value="${i}">${a.name}</option>`).join('');
  document.getElementById('actMinutes').value = 30;
  document.getElementById('actStepsInput').value = getDayData(currentDate).steps || '';
  updateCalcActivityCal();
  document.getElementById('activityModal').classList.add('open');
}
function closeActivityModal() { document.getElementById('activityModal').classList.remove('open'); }
function setActivityMins(m) { document.getElementById('actMinutes').value = m; updateCalcActivityCal(); }

function updateCalcActivityCal() {
  const idx = Number(document.getElementById('actSelect').value || 0), mins = Number(document.getElementById('actMinutes').value || 0);
  const met = (ACTIVITY_DB[idx] || ACTIVITY_DB[0]).met;
  document.getElementById('actCalories').value = Math.round((met * 3.5 * getLatestWeightKg() / 200) * mins);
}

function addActivity() {
  const idx = Number(document.getElementById('actSelect').value || 0);
  const name = document.getElementById('actCustomName').value.trim() || (ACTIVITY_DB[idx] || ACTIVITY_DB[0]).name;
  const minutes = Number(document.getElementById('actMinutes').value || 0), cal = Number(document.getElementById('actCalories').value || 0);
  if (!cal && !minutes) { showToast('Süre veya kalori girin'); return; }
  getDayData(currentDate).activities.push({ id: Date.now(), name, minutes, cal });
  document.getElementById('actCustomName').value = '';
  saveState(); closeActivityModal(); render();
  showToast(`🏃 -${cal} kcal aktivite eklendi`);
}

function saveStepsFromModal() {
  const steps = Math.max(0, Number(document.getElementById('actStepsInput').value || 0)), day = getDayData(currentDate);
  day.steps = steps;
  if (day.healthBurned === 0 && day.activities.length === 0 && steps > 0) day.healthBurned = Math.round(steps * 0.04);
  saveState(); closeActivityModal(); render();
  showToast(`👟 ${steps.toLocaleString('tr-TR')} adım kaydedildi`);
}

function deleteActivity(id) {
  const day = getDayData(currentDate);
  day.activities = day.activities.filter(a => a.id !== id);
  saveState(); render(); showToast('Aktivite silindi');
}

function showTab(name, btn) {
  document.querySelectorAll('.tab-page').forEach(el => el.classList.remove('active'));
  document.getElementById(`tab-${name}`).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  if (name === 'settings') openSettingsSub('main');
}

function saveSettings() {
  state.goals = {
    calories: Number(document.getElementById('setCal').value) || 2000,
    water: Number(document.getElementById('setWater').value) || 2500,
    steps: Number(document.getElementById('setSteps').value) || 8000,
    protein: Number(document.getElementById('setP').value) || 120,
    carbs: Number(document.getElementById('setC').value) || 200,
    fat: Number(document.getElementById('setF').value) || 65,
  };
  saveState(); render(); showToast('✅ Hedefler güncellendi');
}
