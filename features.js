const ICON_PALETTES = [
  ['#10b981', '#0284c7'], ['#0f172a', '#1e293b'], ['#38bdf8', '#2563eb'],
  ['#fb7185', '#f97316'], ['#a855f7', '#ec4899'], ['#f59e0b', '#ea580c'], ['#f8fafc', '#cbd5e1']
];
let iconCfg = loadIconCfg();

function getApiKey() { return (localStorage.getItem(API_KEY_STORAGE) || '').trim(); }
function saveApiKey() {
  const val = document.getElementById('apiKeyInput').value.trim();
  localStorage.setItem(API_KEY_STORAGE, val);
  showToast(val ? '🤖 API anahtarı kaydedildi' : 'API anahtarı temizlendi');
}

/* --- İSTATİSTİK, GRAFİK VE GEÇMİŞ --- */
function openMealPhoto(mealId) {
  const m = getDayData(currentDate).meals.find(x => x.id === mealId);
  if (m && m.thumb) openLightbox(m.thumb, `${m.name} (${m.cal} kcal)`);
}
function openLightbox(src, caption) {
  document.getElementById('lightboxImg').src = src;
  document.getElementById('lightboxCaption').textContent = caption;
  document.getElementById('photoLightbox').classList.add('open');
}

function renderStats() {
  let streak = 0, dt = new Date();
  for (let i = 0; i < 365; i++) {
    const d = state.days[getTodayStr(dt)];
    if (d && (d.meals.length > 0 || d.water > 0 || (d.activities && d.activities.length > 0))) streak++;
    else if (i > 0) break;
    dt.setDate(dt.getDate() - 1);
  }
  let calSum = 0, calDays = 0, wSum = 0, wDays = 0, dt2 = new Date();
  for (let i = 0; i < 7; i++) {
    const d = state.days[getTodayStr(dt2)];
    if (d) {
      const c = d.meals.reduce((s, m) => s + Number(m.cal || 0), 0);
      if (c > 0) { calSum += c; calDays++; }
      if (d.water > 0) { wSum += d.water; wDays++; }
    }
    dt2.setDate(dt2.getDate() - 1);
  }
  document.getElementById('statStreak').textContent = `${streak} gün`;
  document.getElementById('statAvgCal').textContent = calDays ? Math.round(calSum / calDays) : 0;
  document.getElementById('statAvgWater').textContent = wDays ? `${(wSum / wDays / 1000).toFixed(1)} L` : '0 L';
}

function renderWeightChart() {
  const box = document.getElementById('weightChartBox'), diffEl = document.getElementById('weightDiffText');
  const pts = Object.keys(state.days).sort().filter(k => state.days[k].weight != null).map(k => ({ date: k, w: Number(state.days[k].weight) })).slice(-14);
  if (pts.length < 2) { diffEl.textContent = ''; box.innerHTML = `<div class="empty-text">Grafik için en az 2 gün kilo kaydedin.</div>`; return; }
  const diff = (pts[pts.length - 1].w - pts[0].w).toFixed(1);
  diffEl.textContent = (diff > 0 ? `+${diff}` : diff) + ' kg';
  const minW = Math.min(...pts.map(p => p.w)), maxW = Math.max(...pts.map(p => p.w)), span = maxW - minW || 1;
  const W = 320, H = 100, px = 16, py = 16;
  const coords = pts.map((p, i) => ({ x: px + (i / (pts.length - 1)) * (W - px * 2), y: H - py - ((p.w - minW) / span) * (H - py * 2) }));
  const poly = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:110px;display:block;"><polyline fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${poly}" />${coords.map(c => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4" fill="#10b981"/>`).join('')}</svg><div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);"><span>İlk: ${pts[0].w} kg</span><span>Min: ${minW} / Maks: ${maxW}</span><span>Son: ${pts[pts.length - 1].w} kg</span></div>`;
}

function setHistoryMode(mode) {
  historyMode = mode;
  document.getElementById('histBtnList').classList.toggle('active', mode === 'list');
  document.getElementById('histBtnPhotos').classList.toggle('active', mode === 'photos');
  document.getElementById('historyList').style.display = mode === 'list' ? 'block' : 'none';
  document.getElementById('historyPhotos').style.display = mode === 'photos' ? 'block' : 'none';
}

function renderHistory() {
  const container = document.getElementById('historyList'), photoBox = document.getElementById('historyPhotos');
  const keys = Object.keys(state.days).sort().reverse();
  const nonEmpty = keys.filter(k => { const d = state.days[k]; return d.meals.length > 0 || d.water > 0 || d.weight != null || (d.activities && d.activities.length > 0) || d.steps > 0; });
  container.innerHTML = nonEmpty.length === 0 ? `<div class="empty-text">Henüz geçmiş kaydı yok.</div>` : nonEmpty.map(k => {
    const d = state.days[k], cal = d.meals.reduce((s, m) => s + Number(m.cal || 0), 0), burn = getDayBurned(d);
    const extra = [d.water ? `💧${d.water}ml` : '', burn ? `🔥-${burn}` : '', d.weight ? `⚖️${d.weight}kg` : ''].filter(Boolean).join(' • ');
    return `<div class="meal-item" style="cursor:pointer;" onclick="jumpToDate('${k}')"><div class="meal-info"><strong>${formatDateLabel(k)}</strong><small>${extra || 'Kayıt'}</small></div><div class="meal-cal">${cal} kcal</div></div>`;
  }).join('');
  const photos = [];
  keys.forEach(k => state.days[k].meals.forEach(m => { if (m.thumb) photos.push({ date: k, meal: m }); }));
  window._photoGallery = photos;
  photoBox.innerHTML = photos.length === 0 ? `<div class="empty-text">Henüz fotoğraf ile öğün eklenmedi.</div>` : `<div class="photo-grid">${photos.map((it, idx) => `<div class="photo-tile" onclick="openGalleryPhoto(${idx})"><img src="${it.meal.thumb}" alt=""/><span>${it.meal.cal} kcal</span></div>`).join('')}</div>`;
}

function openGalleryPhoto(idx) { const it = window._photoGallery?.[idx]; if (it) openLightbox(it.meal.thumb, `${formatDateLabel(it.date)} • ${it.meal.name} (${it.meal.cal} kcal)`); }
function jumpToDate(dateStr) { currentDate = dateStr; showTab('today', document.querySelector('.nav-btn')); render(); }

/* --- ÖĞÜN MODALI, ARAMA, BARKOD, DÜNÜ KOPYALA --- */
function openMealModal(keepAi = false) {
  document.getElementById('foodSearch').value = '';
  document.getElementById('searchResults').classList.remove('show');
  document.getElementById('barcodePanel').classList.remove('show');
  document.getElementById('saveFavCheck').checked = false;
  document.getElementById('mealType').value = suggestMealTypeByHour();
  if (!keepAi) { document.getElementById('aiPreviewBox').classList.remove('show'); document.getElementById('portionRow').style.display = 'none'; selectedBaseFood = null; pendingMealThumb = null; }
  renderFavorites(); document.getElementById('mealModal').classList.add('open');
}
function closeMealModal() { document.getElementById('mealModal').classList.remove('open'); }
function toggleBarcodePanel() { document.getElementById('barcodePanel').classList.toggle('show'); }

function copyYesterdayMeals() {
  const p = currentDate.split('-').map(Number), dt = new Date(p[0], p[1] - 1, p[2]);
  dt.setDate(dt.getDate() - 1);
  const yest = state.days[getTodayStr(dt)];
  if (!yest || !yest.meals.length) { showToast('Dün öğün bulunamadı'); return; }
  const today = getDayData(currentDate);
  yest.meals.forEach((m, i) => today.meals.push({ ...m, id: Date.now() + i }));
  saveState(); closeMealModal(); render(); showToast(`📋 Dünkü ${yest.meals.length} öğün kopyalandı`);
}

function renderFavorites() {
  const sec = document.getElementById('favSection'), box = document.getElementById('favChips');
  if (!state.favorites.length) { sec.style.display = 'none'; return; }
  sec.style.display = 'block';
  box.innerHTML = state.favorites.map((f, i) => `<button type="button" class="chip" onclick="pickFav(${i})">${escapeHtml(f.name)} (${f.cal})</button>`).join('');
}

function searchFoods() {
  const q = document.getElementById('foodSearch').value.trim().toLowerCase(), box = document.getElementById('searchResults');
  if (!q) { box.classList.remove('show'); return; }
  currentSearchMatches = FOOD_DB.filter(f => f.name.toLowerCase().includes(q));
  box.innerHTML = currentSearchMatches.length ? currentSearchMatches.map((f, i) => `<div class="search-item" onclick="pickFood(${i})"><span>${escapeHtml(f.name)}</span><strong>${f.cal} kcal</strong></div>`).join('') : `<div class="search-item" style="color:var(--muted);">Eşleşme yok — elle girebilirsiniz</div>`;
  box.classList.add('show');
}

function fillFoodFields(food) {
  selectedBaseFood = { ...food };
  ['Name', 'Cal', 'P', 'C', 'F'].forEach((k, idx) => document.getElementById('meal' + k).value = food[['name', 'cal', 'p', 'c', 'f'][idx]]);
  document.getElementById('searchResults').classList.remove('show');
  document.getElementById('portionRow').style.display = 'block';
  document.querySelectorAll('#portionRow .chip').forEach((c, i) => c.classList.toggle('active', i === 1));
}
function pickFood(i) { if (currentSearchMatches[i]) fillFoodFields(currentSearchMatches[i]); }
function pickFav(i) { if (state.favorites[i]) fillFoodFields(state.favorites[i]); }

function applyMultiplier(mult, btn) {
  if (!selectedBaseFood) return;
  document.querySelectorAll('#portionRow .chip').forEach(c => c.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('mealName').value = mult === 1 ? selectedBaseFood.name : `${selectedBaseFood.name} (${mult}x)`;
  ['Cal', 'P', 'C', 'F'].forEach((k, idx) => document.getElementById('meal' + k).value = Math.round(selectedBaseFood[['cal', 'p', 'c', 'f'][idx]] * mult));
}

function addMeal() {
  const type = document.getElementById('mealType').value, name = document.getElementById('mealName').value.trim();
  const cal = Number(document.getElementById('mealCal').value || 0), p = Number(document.getElementById('mealP').value || 0), c = Number(document.getElementById('mealC').value || 0), f = Number(document.getElementById('mealF').value || 0);
  if (!name) { showToast('Lütfen yemek adını yazın'); return; }
  const entry = { id: Date.now(), type, name, cal, p, c, f };
  if (pendingMealThumb) entry.thumb = pendingMealThumb;
  getDayData(currentDate).meals.push(entry);
  if (document.getElementById('saveFavCheck').checked && !state.favorites.some(x => x.name.toLowerCase() === name.toLowerCase())) {
    state.favorites.unshift({ name, cal, p, c, f }); state.favorites = state.favorites.slice(0, 12);
  }
  saveState(); pendingMealThumb = null;
  ['mealName', 'mealCal', 'mealP', 'mealC', 'mealF'].forEach(id => document.getElementById(id).value = '');
  closeMealModal(); render(); showToast('🍽️ Öğün eklendi');
}

function deleteMeal(id) {
  const d = getDayData(currentDate); d.meals = d.meals.filter(m => m.id !== id);
  saveState(); render(); showToast('Öğün silindi');
}

/* --- BARKOD & GEMINI AI --- */
async function fetchOpenFoodFacts(code) {
  const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_tr,nutriments,serving_size`);
  const data = await res.json();
  if (!res.ok || data.status !== 1 || !data.product) throw new Error('Ürün veritabanında bulunamadı');
  const p = data.product, n = p.nutriments || {};
  return {
    name: p.product_name_tr || p.product_name || `Ürün (${code})`,
    cal: Math.round(n['energy-kcal_serving'] || n['energy-kcal_100g'] || 0),
    p: Math.round(n['proteins_serving'] || n['proteins_100g'] || 0),
    c: Math.round(n['carbohydrates_serving'] || n['carbohydrates_100g'] || 0),
    f: Math.round(n['fat_serving'] || n['fat_100g'] || 0),
    note: `Open Food Facts • ${n['energy-kcal_serving'] ? `1 porsiyon (${p.serving_size || 'paket'})` : '100g/ml değeri'}`
  };
}

async function lookupBarcode() {
  const code = document.getElementById('barcodeInput').value.trim();
  if (!code) { showToast('Barkod numarasını yazın'); return; }
  const loader = document.getElementById('aiLoading');
  document.getElementById('aiLoadingTitle').textContent = 'Barkod sorgulanıyor...';
  document.getElementById('aiLoadingSub').textContent = 'Open Food Facts taranıyor';
  loader.classList.add('show');
  try {
    const food = await fetchOpenFoodFacts(code);
    document.getElementById('aiPreviewImg').style.display = 'none';
    document.getElementById('aiNoteText').textContent = food.note;
    document.getElementById('aiPreviewBox').classList.add('show');
    document.getElementById('barcodePanel').classList.remove('show');
    fillFoodFields(food); showToast('📦 Ürün bulundu!');
  } catch (e) { showToast('❌ ' + e.message); }
  finally { loader.classList.remove('show'); }
}

function triggerBarcodePhoto() {
  if (!getApiKey()) { showToast('Fotoğrafla barkod okumak için Ayarlar → Gemini API anahtarı girin'); return; }
  const inp = document.getElementById('barcodePhotoInput'); inp.value = ''; inp.click();
}
function triggerPhotoMeal() {
  if (!getApiKey()) { closeMealModal(); showTab('settings', document.querySelectorAll('.nav-btn')[2]); openSettingsSub('pro'); showToast('Önce Gemini API anahtarını girin'); return; }
  const inp = document.getElementById('photoInput'); inp.value = ''; inp.click();
}

function compressImage(file, maxDim = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      let w = img.width, h = img.height;
      if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
      else if (h >= w && h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
      const dataUrl = c.toDataURL('image/jpeg', quality);
      resolve({ base64: dataUrl.split(',')[1], dataUrl });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Görsel okunamadı')); };
    img.src = url;
  });
}

async function callGeminiJson(apiKey, model, prompt, base64 = null) {
  const parts = [{ text: prompt }];
  if (base64) parts.push({ inlineData: { mimeType: 'image/jpeg', data: base64 } });
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } })
  });
  if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err?.error?.message || `HTTP ${res.status}`); }
  const data = await res.json(), raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '', ticks = '\x60\x60\x60';
  return JSON.parse(raw.split(ticks + 'json').join('').split(ticks).join('').trim());
}

async function handleBarcodePhoto(e) {
  const file = e.target.files[0]; if (!file) return;
  const loader = document.getElementById('aiLoading');
  document.getElementById('aiLoadingTitle').textContent = 'Barkod / Etiket okunuyor...';
  document.getElementById('aiLoadingSub').textContent = 'Besin değerleri çıkarılıyor';
  loader.classList.add('show');
  try {
    const { base64, dataUrl } = await compressImage(file, 900, 0.8);
    const prompt = 'Bu fotoğrafta barkod numarası veya besin değerleri tablosu varsa oku. SADECE şu JSON ile yanıt ver: {"barcode":"","name":"Ürün adı Türkçe","cal":0,"p":0,"c":0,"f":0,"note":"100g veya porsiyon bilgisi"}';
    let item;
    try { item = await callGeminiJson(getApiKey(), 'gemini-3.8-flash', prompt, base64); }
    catch { item = await callGeminiJson(getApiKey(), 'gemini-3.5-flash-lite', prompt, base64); }
    if (Array.isArray(item)) item = item[0];
    let food = { name: item.name || 'Paketli Ürün', cal: Math.round(Number(item.cal) || 0), p: Math.round(Number(item.p) || 0), c: Math.round(Number(item.c) || 0), f: Math.round(Number(item.f) || 0), note: item.note || '' };
    if (item.barcode && food.cal === 0) { try { food = await fetchOpenFoodFacts(item.barcode); } catch {} }
    document.getElementById('aiPreviewImg').src = dataUrl; document.getElementById('aiPreviewImg').style.display = 'block';
    document.getElementById('aiNoteText').textContent = food.note || 'Değerleri kontrol edip ekleyin.';
    document.getElementById('aiPreviewBox').classList.add('show'); document.getElementById('barcodePanel').classList.remove('show');
    fillFoodFields(food); showToast('📦 Etiket okundu!');
  } catch (err) { showToast('❌ Okunamadı: ' + err.message); }
  finally { loader.classList.remove('show'); }
}

async function handleMealPhoto(e) {
  const file = e.target.files[0]; if (!file) return;
  const loader = document.getElementById('aiLoading');
  document.getElementById('aiLoadingTitle').textContent = 'Fotoğraf analiz ediliyor...';
  document.getElementById('aiLoadingSub').textContent = 'Kalori ve makrolar hesaplanıyor';
  loader.classList.add('show');
  try {
    const [{ base64, dataUrl }, thumbRes] = await Promise.all([compressImage(file, 800, 0.75), compressImage(file, 140, 0.55)]);
    pendingMealThumb = thumbRes.dataUrl;
    const prompt = 'Bu fotoğraftaki yiyecek/içecekleri incele ve toplam besin değerlerini tahmin et. SADECE şu JSON ile yanıt ver: {"name":"Türkçe kısa yemek özeti","cal":0,"p":0,"c":0,"f":0,"note":"Porsiyon açıklaması"}';
    let res;
    try { res = await callGeminiJson(getApiKey(), 'gemini-3.8-flash', prompt, base64); }
    catch { res = await callGeminiJson(getApiKey(), 'gemini-3.5-flash-lite', prompt, base64); }
    const item = Array.isArray(res) ? res[0] : res;
    const food = { name: item.name || 'Tabak', cal: Math.round(Number(item.cal) || 0), p: Math.round(Number(item.p) || 0), c: Math.round(Number(item.c) || 0), f: Math.round(Number(item.f) || 0) };
    document.getElementById('aiPreviewImg').src = dataUrl; document.getElementById('aiPreviewImg').style.display = 'block';
    document.getElementById('aiNoteText').textContent = item.note || 'Kontrol edip ekleyebilirsiniz.';
    document.getElementById('aiPreviewBox').classList.add('show');
    fillFoodFields(food); openMealModal(true); showToast('✨ Kalori tahmin edildi!');
  } catch (err) { pendingMealThumb = null; showToast('❌ Analiz hatası: ' + err.message); }
  finally { loader.classList.remove('show'); }
}

async function openAiCoach() {
  if (!getApiKey()) { showTab('settings', document.querySelectorAll('.nav-btn')[2]); openSettingsSub('pro'); showToast('AI Koç için Gemini API anahtarı girin'); return; }
  const day = getDayData(currentDate), g = state.goals, burned = getDayBurned(day);
  const tot = day.meals.reduce((a, m) => ({ cal: a.cal + Number(m.cal || 0), p: a.p + Number(m.p || 0), c: a.c + Number(m.c || 0), f: a.f + Number(m.f || 0) }), { cal: 0, p: 0, c: 0, f: 0 });
  document.getElementById('coachContent').textContent = '🤖 Günlük verilerin inceleniyor...';
  document.getElementById('coachModal').classList.add('open');
  const prompt = `Pratik bir Türk diyetisyensin. Hedef: ${g.calories}kcal, P:${g.protein}g K:${g.carbs}g Y:${g.fat}g, Su:${g.water}ml. Alınan: ${tot.cal}kcal (P:${tot.p}g K:${tot.c}g Y:${tot.f}g), Su:${day.water}ml, Adım:${day.steps || 0}, Yakılan:${burned}kcal. Öğünler: ${day.meals.map(m => `${m.type}: ${m.name}`).join(', ') || 'Yok'}. SADECE şu JSON ile yanıt ver: {"advice":"3-4 cümlelik değerlendirme ve sonraki öğün/aktivite önerisi."}`;
  try {
    let res;
    try { res = await callGeminiJson(getApiKey(), 'gemini-3.8-flash', prompt); }
    catch { res = await callGeminiJson(getApiKey(), 'gemini-3.5-flash-lite', prompt); }
    document.getElementById('coachContent').textContent = res.advice || 'Harika gidiyorsun!';
  } catch (e) { document.getElementById('coachContent').textContent = '❌ Yanıt alınamadı: ' + e.message; }
}
function closeCoachModal() { document.getElementById('coachModal').classList.remove('open'); }

/* --- APPLE SAĞLIK EŞLEŞTİRME, HESAPLAYICI, SİMGE, BULUT --- */
function openHealthModal() {
  const day = getDayData(currentDate);
  const totCal = day.meals.reduce((s, m) => s + Number(m.cal || 0), 0);
  const burned = getDayBurned(day);
  document.getElementById('healthSummaryBox').innerHTML = `
    <div><strong>Bugünkü Veriler:</strong></div>
    <div style="margin-top:4px;font-size:13px;color:var(--muted);">
      🍽️ Alınan: <strong>${totCal} kcal</strong> • 🔥 Yakılan: <strong>${burned} kcal</strong><br/>
      💧 Su: <strong>${day.water} ml</strong> • 👟 Adım: <strong>${day.steps || 0}</strong> • ⚖️ Kilo: <strong>${day.weight || '-'} kg</strong>
    </div>`;
  document.getElementById('healthModal').classList.add('open');
}
function closeHealthModal() { document.getElementById('healthModal').classList.remove('open'); }

function copyHealthPullUrl() {
  const base = window.location.origin + window.location.pathname;
  copyText(`${base}?adim=ADIM_DEGERI&yakilan=KALORI_DEGERI`, '🍎 Sağlık aktarım linki şablonu kopyalandı');
}

function syncToAppleHealthShortcut() {
  const day = getDayData(currentDate);
  const totCal = day.meals.reduce((s, m) => s + Number(m.cal || 0), 0);
  const w = day.weight || '';
  const payload = `${totCal}|${day.water}|${w}|${getDayBurned(day)}`;
  window.location.href = `shortcuts://run-shortcut?name=DiyetimSaglikYaz&input=text&text=${encodeURIComponent(payload)}`;
}

function calculateSmartGoals() {
  const sex = document.getElementById('calcSex').value, age = Number(document.getElementById('calcAge').value), h = Number(document.getElementById('calcHeight').value), w = Number(document.getElementById('calcWeight').value);
  if (!age || !h || !w) { showToast('Yaş, boy ve kilo girin'); return; }
  const bmr = (10 * w) + (6.25 * h) - (5 * age) + (sex === 'm' ? 5 : -161);
  const cal = Math.max(1200, Math.round((bmr * Number(document.getElementById('calcActivity').value)) + Number(document.getElementById('calcGoalMode').value)));
  const protein = Math.round(w * 1.6), fat = Math.round(w * 0.8), carbs = Math.max(50, Math.round((cal - (protein * 4 + fat * 9)) / 4)), water = Math.round(w * 35 / 100) * 100;
  state.goals = { ...state.goals, calories: cal, protein, carbs, fat, water };
  saveState(); render(); showToast(`🧮 Hesaplandı: ${cal} kcal / ${water} ml su`);
}

function loadIconCfg() { try { const r = localStorage.getItem(ICON_STORAGE); if (r) return JSON.parse(r); } catch {} return { style: 'emerald', emoji: '🥗', paletteIdx: 0 }; }
function drawIconCanvas(cfg) {
  const canvas = document.getElementById('iconPreviewCanvas'); if (!canvas) return null;
  const ctx = canvas.getContext('2d'), W = 180; ctx.clearRect(0, 0, W, W);
  const g = ctx.createLinearGradient(0, 0, W, W);
  if (cfg.style === 'emerald') { g.addColorStop(0, '#059669'); g.addColorStop(0.55, '#10b981'); g.addColorStop(1, '#0ea5e9'); }
  else if (cfg.style === 'dark') { g.addColorStop(0, '#0f172a'); g.addColorStop(1, '#1e293b'); }
  else if (cfg.style === 'aqua') { g.addColorStop(0, '#38bdf8'); g.addColorStop(1, '#0369a1'); }
  else if (cfg.style === 'coral') { g.addColorStop(0, '#fb7185'); g.addColorStop(1, '#f97316'); }
  else if (cfg.style === 'minimal') { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e2e8f0'); }
  else { const pal = ICON_PALETTES[cfg.paletteIdx || 0] || ICON_PALETTES[0]; g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, W);
  const shine = ctx.createRadialGradient(50, 38, 8, 70, 60, 130); shine.addColorStop(0, 'rgba(255,255,255,0.34)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine; ctx.fillRect(0, 0, W, W);
  ctx.save();
  if (cfg.style === 'emerald') {
    ctx.beginPath(); ctx.arc(90, 92, 54, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 11; ctx.stroke();
    ctx.beginPath(); ctx.arc(90, 92, 54, -Math.PI / 2, Math.PI * 1.15); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(90, 58); ctx.bezierCurveTo(112, 84, 114, 108, 90, 116); ctx.bezierCurveTo(66, 108, 68, 84, 90, 58); ctx.fillStyle = '#ffffff'; ctx.fill();
  } else if (cfg.style === 'dark') {
    ctx.beginPath(); ctx.arc(90, 90, 56, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(16,185,129,0.22)'; ctx.lineWidth = 12; ctx.stroke();
    ctx.beginPath(); ctx.arc(90, 90, 56, -Math.PI / 2, Math.PI * 1.1); ctx.strokeStyle = '#34d399'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('D', 90, 93);
  } else if (cfg.style === 'aqua') {
    ctx.beginPath(); ctx.moveTo(90, 38); ctx.bezierCurveTo(126, 82, 130, 124, 90, 136); ctx.bezierCurveTo(50, 124, 54, 82, 90, 38); ctx.fillStyle = '#ffffff'; ctx.fill();
  } else if (cfg.style === 'coral') {
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(76, 98, 32, 0, Math.PI * 2); ctx.arc(104, 98, 32, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(52, 112); ctx.quadraticCurveTo(90, 152, 128, 112); ctx.fill();
  } else if (cfg.style === 'minimal') {
    ctx.beginPath(); ctx.arc(90, 90, 52, -Math.PI / 2, Math.PI * 0.95); ctx.strokeStyle = '#10b981'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 48px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('D', 90, 93);
  } else {
    ctx.font = '86px -apple-system, "Apple Color Emoji", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(cfg.emoji || '🥗', 90, 95);
  }
  ctx.restore(); return canvas.toDataURL('image/png');
}
function updateAppleTouchIconTag(dataUrl) {
  if (!dataUrl) return;
  const old = document.getElementById('appleTouchIcon'); if (old) document.head.removeChild(old);
  const l = document.createElement('link'); l.id = 'appleTouchIcon'; l.rel = 'apple-touch-icon'; l.sizes = '180x180'; l.href = dataUrl; document.head.appendChild(l);
}
function renderIconStudio() {
  document.querySelectorAll('#iconStyleChips .chip').forEach(b => b.classList.toggle('active', b.dataset.style === iconCfg.style));
  document.getElementById('customEmojiBox').style.display = iconCfg.style === 'custom' ? 'block' : 'none';
  document.getElementById('customEmojiInput').value = iconCfg.emoji || '🥗';
  document.getElementById('iconColorDots').innerHTML = ICON_PALETTES.map((p, i) => `<button type="button" class="color-dot ${i === (iconCfg.paletteIdx || 0) ? 'active' : ''}" style="background:linear-gradient(135deg,${p[0]},${p[1]});" onclick="setIconPalette(${i})"></button>`).join('');
  drawIconCanvas(iconCfg);
}
function selectIconStyle(s) { iconCfg.style = s; renderIconStudio(); }
function setCustomEmoji(e) { iconCfg.emoji = e; document.getElementById('customEmojiInput').value = e; drawIconCanvas(iconCfg); }
function onCustomEmojiInput(v) { iconCfg.emoji = v.trim() || '🥗'; drawIconCanvas(iconCfg); }
function setIconPalette(i) { iconCfg.paletteIdx = i; renderIconStudio(); }
function applyAndSaveIcon() { localStorage.setItem(ICON_STORAGE, JSON.stringify(iconCfg)); updateAppleTouchIconTag(drawIconCanvas(iconCfg)); showToast('🎨 Simge güncellendi!'); }
function downloadAppIcon() { const u = drawIconCanvas(iconCfg); if (!u) return; const a = document.createElement('a'); a.href = u; a.download = 'apple-touch-icon.png'; a.click(); }
function initIcon() { renderIconStudio(); updateAppleTouchIconTag(drawIconCanvas(iconCfg)); }

function getCloudCfg() { try { const r = localStorage.getItem(CLOUD_STORAGE); if (r) return JSON.parse(r); } catch {} return { url: '', key: '', syncId: 'diyetim-kisisel' }; }
function loadCloudInputs() { const c = getCloudCfg(), u = document.getElementById('sbUrl'); if (u) { u.value = c.url || ''; document.getElementById('sbKey').value = c.key || ''; document.getElementById('sbSyncId').value = c.syncId || 'diyetim-kisisel'; } }
function saveCloudConfig() {
  const cfg = { url: document.getElementById('sbUrl').value.trim().replace(/\/$/, ''), key: document.getElementById('sbKey').value.trim(), syncId: document.getElementById('sbSyncId').value.trim() || 'diyetim-kisisel' };
  localStorage.setItem(CLOUD_STORAGE, JSON.stringify(cfg)); showToast('☁️ Bulut ayarları kaydedildi'); return cfg;
}
async function cloudPush() {
  const c = saveCloudConfig(); if (!c.url || !c.key) { showToast('Supabase URL ve Anon Key girin'); return; }
  try {
    const res = await fetch(`${c.url}/rest/v1/diyetim_sync?on_conflict=sync_id`, { method: 'POST', headers: { apikey: c.key, Authorization: `Bearer ${c.key}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ sync_id: c.syncId, payload: state, updated_at: new Date().toISOString() }) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`); showToast('☁️ Buluta yüklendi!');
  } catch (e) { showToast('❌ Hata: ' + e.message); }
}
async function cloudPull() {
  const c = saveCloudConfig(); if (!c.url || !c.key) { showToast('Supabase URL ve Anon Key girin'); return; }
  try {
    const res = await fetch(`${c.url}/rest/v1/diyetim_sync?sync_id=eq.${encodeURIComponent(c.syncId)}&select=payload`, { headers: { apikey: c.key, Authorization: `Bearer ${c.key}` } });
    const rows = await res.json(); if (!res.ok || !rows.length) throw new Error('Kayıt bulunamadı');
    state = { ...state, ...rows[0].payload }; saveState(); render(); showToast('☁️ Buluttan çekildi!');
  } catch (e) { showToast('❌ Hata: ' + e.message); }
}

function copyScriptableCode() {
  const c = getCloudCfg();
  const code = `const SB_URL="${c.url||'https://PROJE.supabase.co'}",SB_KEY="${c.key||'ANON_KEY'}",SYNC_ID="${c.syncId||'diyetim-kisisel'}";const r=new Request(SB_URL+"/rest/v1/diyetim_sync?sync_id=eq."+encodeURIComponent(SYNC_ID)+"&select=payload");r.headers={apikey:SB_KEY,Authorization:"Bearer "+SB_KEY};const rows=await r.loadJSON(),d=rows[0]?.payload||{goals:{calories:2000,water:2500},days:{}},n=new Date(),k=n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0"),day=d.days[k]||{meals:[],water:0},cal=day.meals.reduce((s,m)=>s+Number(m.cal||0),0),rem=(d.goals.calories||2000)-cal;const w=new ListWidget(),g=new LinearGradient();g.colors=[new Color("#059669"),new Color("#0284c7")];g.locations=[0,1];w.backgroundGradient=g;w.addText("Diyetim").textColor=Color.white();w.addSpacer(6);const t2=w.addText(rem+" kcal kaldi");t2.font=Font.boldSystemFont(18);t2.textColor=Color.white();w.addSpacer(4);const t3=w.addText("💧 "+(day.water||0)+" ml");t3.textColor=Color.white();Script.setWidget(w);Script.complete();`;
  copyText(code, '📋 Scriptable kodu kopyalandı');
}
function copyActionUrl(q, m) { copyText(`${window.location.origin + window.location.pathname}?${q}`, m); }
function copyText(t, m) { if (navigator.clipboard?.writeText) navigator.clipboard.writeText(t).then(() => showToast(m)).catch(() => prompt('Kopyalayın:', t)); else prompt('Kopyalayın:', t); }
function downloadTextFile(fn, ct, mime) { const b = new Blob([ct], { type: mime }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = fn; a.click(); URL.revokeObjectURL(u); }
function downloadManifestFile() { downloadTextFile('manifest.json', JSON.stringify({ name: "Diyetim", short_name: "Diyetim", start_url: "./index.html", display: "standalone", background_color: "#0d9488", theme_color: "#10b981", orientation: "portrait", icons: [{ src: "apple-touch-icon.png", sizes: "180x180", type: "image/png" }] }, null, 2), 'application/json'); showToast('⬇️ manifest.json indirildi'); }
function downloadSwFile() { downloadTextFile('sw.js', "const C='diyetim-v5',A=['./','./index.html','./style.css','./app.js','./features.js','./manifest.json'];self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request).then(r=>{const cl=r.clone();caches.open(C).then(c=>c.put(e.request,cl));return r}).catch(()=>caches.match(e.request)))});", 'application/javascript'); showToast('⬇️ sw.js indirildi'); }
function exportData() { downloadTextFile(`diyetim-yedek-${getTodayStr()}.json`, JSON.stringify(state, null, 2), 'application/json'); }
function importData(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { try { const p = JSON.parse(r.result); if (p.goals && p.days) { state = { ...state, ...p }; saveState(); render(); showToast('✅ Yedek yüklendi'); } } catch { showToast('❌ Geçersiz dosya'); } };
  r.readAsText(f);
}

function handleUrlActions() {
  const p = new URLSearchParams(window.location.search);
  const su = Number(p.get('su')), ekle = p.get('ekle'), adim = p.get('adim'), yakilan = p.get('yakilan');
  if (su > 0) { currentDate = getTodayStr(); addWater(su); }
  if (ekle === '1') { currentDate = getTodayStr(); openMealModal(); }
  if (adim !== null || yakilan !== null) {
    currentDate = getTodayStr();
    const d = getDayData(currentDate);
    if (adim !== null && !isNaN(Number(adim))) d.steps = Math.round(Number(adim));
    if (yakilan !== null && !isNaN(Number(yakilan))) d.healthBurned = Math.round(Number(yakilan));
    saveState(); render();
    showToast(`🍎 Sağlık verisi işlendi: ${d.steps} adım • -${d.healthBurned} kcal`);
  }
  if (su > 0 || ekle === '1' || adim !== null || yakilan !== null) window.history.replaceState({}, '', window.location.pathname);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
setInterval(() => { if (state.fasting?.active) renderFasting(); }, 30000);
initGlass(); initIcon(); applyBg(); render(); handleUrlActions();
