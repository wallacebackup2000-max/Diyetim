const STORAGE_KEY = 'diyetim_v1';
const API_KEY_STORAGE = 'diyetim_gemini_key';
const BG_STORAGE = 'diyetim_bg_img';
const GLASS_STORAGE = 'diyetim_glass_lvl';
const ICON_STORAGE = 'diyetim_icon_cfg';
const CLOUD_STORAGE = 'diyetim_cloud_cfg';

const ICON_PALETTES = [
  ['#10b981', '#0284c7'], ['#0f172a', '#1e293b'], ['#38bdf8', '#2563eb'],
  ['#fb7185', '#f97316'], ['#a855f7', '#ec4899'], ['#f59e0b', '#ea580c'], ['#f8fafc', '#cbd5e1']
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

const ACTIVITY_DB = [
  { name: "Tempolu Yürüyüş", met: 4.3 },
  { name: "Hafif Yürüyüş", met: 3.0 },
  { name: "Koşu (Orta Tempo)", met: 8.3 },
  { name: "Koşu (Hızlı)", met: 10.5 },
  { name: "Bisiklet", met: 6.8 },
  { name: "Fitness / Ağırlık Antrenmanı", met: 5.0 },
  { name: "HIIT / Yoğun Kardiyo", met: 8.5 },
  { name: "Yüzme", met: 7.0 },
  { name: "Pilates / Yoga", met: 3.0 },
  { name: "İp Atlama", met: 10.0 },
  { name: "Futbol / Basketbol", met: 7.5 },
  { name: "Merdiven Çıkma", met: 8.0 },
  { name: "Dans / Zumba", met: 5.5 },
  { name: "Tenis / Masa Tenisi", met: 5.5 },
  { name: "Doğa Yürüyüşü", met: 6.0 },
  { name: "Ev İşleri / Temizlik", met: 3.3 }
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
    goals: { calories: 2000, protein: 120, carbs: 200, fat: 65, water: 2500, steps: 8000 },
    days: {},
    favorites: [],
    fasting: { active: false, startTime: null, targetHours: 16 }
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      base = {
        ...base, ...parsed,
        goals: { ...base.goals, ...(parsed.goals || {}) },
        fasting: { ...base.fasting, ...(parsed.fasting || {}) }
      };
      if (!Array.isArray(base.favorites)) base.favorites = [];
    }
  } catch (e) {}
  return base;
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { showToast('Depolama dolu — fotoğraf önbelleği temizlendi'); }
}

function loadIconCfg() {
  try { const raw = localStorage.getItem(ICON_STORAGE); if (raw) return JSON.parse(raw); } catch {}
  return { style: 'emerald', emoji: '🥗', paletteIdx: 0 };
}

function drawIconCanvas(cfg) {
  const canvas = document.getElementById('iconPreviewCanvas');
  if (!canvas) return null;
  const ctx = canvas.getContext('2d'), W = 180;
  ctx.clearRect(0, 0, W, W);

  const g = ctx.createLinearGradient(0, 0, W, W);
  if (cfg.style === 'emerald') { g.addColorStop(0, '#059669'); g.addColorStop(0.55, '#10b981'); g.addColorStop(1, '#0ea5e9'); }
  else if (cfg.style === 'dark') { g.addColorStop(0, '#0f172a'); g.addColorStop(1, '#1e293b'); }
  else if (cfg.style === 'aqua') { g.addColorStop(0, '#38bdf8'); g.addColorStop(1, '#0369a1'); }
  else if (cfg.style === 'coral') { g.addColorStop(0, '#fb7185'); g.addColorStop(1, '#f97316'); }
  else if (cfg.style === 'minimal') { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e2e8f0'); }
  else { const pal = ICON_PALETTES[cfg.paletteIdx || 0] || ICON_PALETTES[0]; g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, W);

  const shine = ctx.createRadialGradient(50, 38, 8, 70, 60, 130);
  shine.addColorStop(0, 'rgba(255,255,255,0.34)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine; ctx.fillRect(0, 0, W, W);

  ctx.save();
  if (cfg.style === 'emerald') {
    ctx.beginPath(); ctx.arc(90, 92, 54, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 11; ctx.stroke();
    ctx.beginPath(); ctx.arc(90, 92, 54, -Math.PI / 2, Math.PI * 1.15); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(90, 58); ctx.bezierCurveTo(112, 84, 114, 108, 90, 116); ctx.bezierCurveTo(66, 108, 68, 84, 90, 58);
    ctx.fillStyle = '#ffffff'; ctx.fill();
  } else if (cfg.style === 'dark') {
    ctx.beginPath(); ctx.arc(90, 90, 56, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(16,185,129,0.22)'; ctx.lineWidth = 12; ctx.stroke();
    ctx.beginPath(); ctx.arc(90, 90, 56, -Math.PI / 2, Math.PI * 1.1); ctx.strokeStyle = '#34d399'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.shadowColor = '#10b981'; ctx.shadowBlur = 16; ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px -apple-system, BlinkMacSystemFont, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('D', 90, 93);
  } else if (cfg.style === 'aqua') {
    ctx.beginPath(); ctx.moveTo(0, 126); ctx.quadraticCurveTo(45, 110, 90, 126); ctx.quadraticCurveTo(135, 142, 180, 126);
    ctx.lineTo(180, 180); ctx.lineTo(0, 180); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(90, 38); ctx.bezierCurveTo(126, 82, 130, 124, 90, 136); ctx.bezierCurveTo(50, 124, 54, 82, 90, 38);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.beginPath(); ctx.arc(79, 98, 7, 0, Math.PI * 2); ctx.fillStyle = '#38bdf8'; ctx.fill();
  } else if (cfg.style === 'coral') {
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(76, 98, 32, 0, Math.PI * 2); ctx.arc(104, 98, 32, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(52, 112); ctx.quadraticCurveTo(90, 152, 128, 11
