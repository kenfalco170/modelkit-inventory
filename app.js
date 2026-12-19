/* =============================================================================
   MYMODELKIT — 100% LOCAL-ONLY, OFFLINE-FIRST MODEL KIT INVENTORY
   app.js — Core Application Logic (IndexedDB + Multi-Photo + ZIP Backup)
   Zero accounts, zero server, zero cloud, zero external runtime dependencies.
   ============================================================================= */

'use strict';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const STATUS_LABELS = {
  COMPLETED:      '🏆 Costruito',
  WIP:            '🔧 In Costruzione',
  BACKLOG:        '📦 In Possesso (Da Costruire)',
  IN_TRANSIT:     '🚚 Acquistato in Arrivo',
  DESIRED:        '⭐ Lista dei Desideri',
  WISHLIST:       '🔍 Mancante',
  NOT_INTERESTED: '🚫 Mancante (Non Interessato)',
  OTHER:          '📌 Altro'
};

const KNOWN_KIT_BRANDS = [
  'Academy', 'AFV Club', 'Airfix', 'Alpha Model', 'AMT', 'Amusing Hobby',
  'Aoshima', 'Arena Modelli', 'Arii', 'Atlantis', 'Bandai', 'BBR', 'Bburago',
  'Beemax / NuNu', 'Belkits', 'Border Model', 'Bronco', 'Crown', 'Cyber-Hobby',
  'Doyusha', 'Dragon', 'Ebbro', 'Eduard', 'Entex', 'Esci', 'Fine Molds',
  'FlyHawk', 'Fujimi', 'Gunze Sangyo', 'Hasegawa', 'Heller', 'Hobby Boss',
  'ICM', 'Imai', 'Italeri', 'Jo-Han', 'Kinetic', 'Kotobukiya', 'LS', 'Maisto',
  'Marui', 'Matchbox', 'Meng', 'Merit', 'Micro Ace', 'MiniArt', 'Minicraft',
  'Model Factory Hiro', 'Moebius', 'Monogram', 'MPC', 'Nagano', 'Nichimo',
  'Nitto', 'Otaki', 'Platz', 'Pocher', 'Polar Lights', 'Profil24', 'Protar',
  'Provence Moulage', 'Racing43', 'Revell', 'Roden', 'Rosso', 'Salvinos JR',
  'Scale Production', 'Smer', 'Special Hobby', 'Starter', 'Studio27', 'Takom',
  'Tameo Kits', 'Tamiya', 'Testors', 'Trumpeter', 'Union', 'Wave',
  'Zoukei-Mura', 'Zvezda'
];

const GRID_PAGE_SIZE = 48;
const MY_MODEL_STATUSES = ['BACKLOG', 'IN_TRANSIT', 'WIP', 'COMPLETED'];
const REMINDER_CHANGES_THRESHOLD = 10;
const REMINDER_DAYS_THRESHOLD = 14;
const LS_LAST_BACKUP = 'mmk_last_backup_at';
const LS_CHANGES_SINCE_BACKUP = 'mmk_changes_since_backup';
const LS_REMINDER_SNOOZE_UNTIL = 'mmk_reminder_snooze_until';
const LS_PWA_INSTALL_DISMISSED = 'mmk_pwa_install_dismissed_until';
const PWA_INSTALL_DISMISS_DAYS = 7;
const SUPPORT_CONTACT = Object.freeze({
  label: 'Per domande, segnalazioni o suggerimenti:',
  email: 'info@mymodelkit.it'
});

// ─── APP STATE ────────────────────────────────────────────────────────────────
let allModels = [];
let primaryThumbMap = new Map();   // modelId -> { photoId, thumbUrl }
let activeDetailUrls = [];         // ObjectURLs created for detail modal
let filterStatus     = 'ALL';
let toggleMyModelKit = false; // Attivo di default solo se è presente almeno un kit in My Model Kit
let toggleWishlist   = false; // Toggle indipendente "Lista desideri"
let filterScale      = 'ALL';
let filterCategory = 'ALL';
let filterBrand    = 'ALL';
let searchQuery    = '';
let sortKey        = 'kitCode';
let lastFilteredModels = [];
let renderedGridCount  = 0;
let gridScrollObserver = null;

// Edit Modal Multi-Photo Staging State
let editingId = null;
let editPhotos = [];          // [{ id, isExisting, blob, thumbBlob, mimeType, previewUrl, isPrimary }]
let deletedPhotoIds = [];     // existing photo IDs marked for deletion
let replacingPhotoIndex = -1;
let selectedEditPhotoIndex = 0;

// Webcam capture stream (Desktop PC)
let activeWebcamStream = null;

// PWA Install Prompt State
let deferredInstallPrompt = null;
let pwaInstallMode = null; // 'chromium' | 'ios'

// Browser History & Dedicated Page Navigation Stack (pushState / popstate)
let currentPage = 'home'; // 'home' | 'guide' | 'settings'
let modalHistoryStack = []; // [{ type: 'detail'|'edit'|'webcam'|'import'|'iosInstall', modelId?: number }]
let ignoreNextPopstates = 0;

// Import Preview State
let pendingImport = null;     // { fileName, formatVersion, models, photos: [{ id, modelId, isPrimary, mimeType, blob }] }

const $ = (id) => document.getElementById(id);

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function parseEuro(val) {
  const n = parseFloat(String(val ?? '').replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function normalizeScale(scale) {
  const s = String(scale || '').trim();
  if (s === '1:20' || s === '1/20 Grand Prix' || s === 'Formula 1') return '1/20';
  if (s === '1/24') return '1:24';
  if (s === '1/12') return '1:12';
  if (s === '1/32') return '1:32';
  if (s === '1/35') return '1:35';
  if (s === '1/48') return '1:48';
  if (s === '1/72') return '1:72';
  return s || '1:24';
}

function isRallyModel(model) {
  const text = `${model.name || ''} ${model.notes || ''}`.toLowerCase();
  return /\b(rally|wrc|monte carlo|sanremo|safari|acropolis|corsica|abarth|stratos|delta|quattro|impreza|lancer evo|celica gt-four|focus rs wrc|206 wrc|xsara wrc|escort rs|alpine a110)\b/.test(text);
}

function normalizeModel(raw) {
  const m = { ...raw };
  m.scale = normalizeScale(m.scale);
  if (m.category === '1/24 Sports Car Series') m.category = 'Sport Car';
  if (m.category === 'Auto Corsa / Rally') m.category = isRallyModel(m) ? 'Rally' : 'Formula 1';
  if (!m.category) m.category = 'Sport Car';
  if (!m.status || !STATUS_LABELS[m.status]) m.status = 'WISHLIST';
  m.progress = Math.max(0, Math.min(100, parseInt(m.progress, 10) || 0));
  m.stage = m.stage || 'Non Iniziato (Backlog)';
  m.purchasePrice = parseEuro(m.purchasePrice);
  m.estimatedValue = parseEuro(m.estimatedValue);
  // Legacy string photo field is no longer used (user photos are binary Blobs in IndexedDB)
  m.photo = null;
  return m;
}

function hasMyModelKits(list = allModels) {
  return Array.isArray(list) && list.some(m => MY_MODEL_STATUSES.includes(m.status));
}

function getModelMatchKey(m) {
  const code = String(m.kitCode || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (code) return `code:${code}`;
  return `name:${String(m.brand || '').trim().toLowerCase()}|${String(m.scale || '').trim().toLowerCase()}|${String(m.name || '').trim().toLowerCase()}`;
}

function hasUserModifications(m) {
  if (!m) return false;
  if (m.status && m.status !== 'WISHLIST') return true;
  if ((parseInt(m.progress, 10) || 0) > 0) return true;
  if ((parseEuro(m.purchasePrice) || 0) > 0 || (parseEuro(m.estimatedValue) || 0) > 0) return true;
  if (String(m.location || '').trim()) return true;
  if (String(m.decalsOriginal || '').trim() || String(m.decalsAftermarket || '').trim()) return true;
  if (m.primaryPhotoId) return true;
  return false;
}

// ─── VINTAGE BOX SVG PLACEHOLDER (BRITISH RACING GREEN PALETTE) ──────────────
function generateVintagePlaceholderSvg(model) {
  const brand = String(model.brand || 'MODEL KIT').toUpperCase().slice(0, 22);
  const scale = String(model.scale || '1:24').replace('/', ':').slice(0, 8);
  const code  = String(model.kitCode || 'ARCHIVIO LOCALE').toUpperCase().slice(0, 24);
  const rawName = String(model.name || 'MODELLINO STATICO').trim();
  const line1 = rawName.length > 26 ? rawName.slice(0, 26).trim() : rawName;
  const line2 = rawName.length > 26 ? rawName.slice(26, 52).trim() + (rawName.length > 52 ? '…' : '') : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="400" height="260">
    <defs>
      <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="0.8" fill="#2E4A40" opacity="0.55"/>
      </pattern>
    </defs>
    <rect width="400" height="260" rx="10" fill="#0F1F1A"/>
    <rect x="8" y="8" width="384" height="244" rx="8" fill="#172B24" stroke="#2E4A40" stroke-width="2"/>
    <rect x="14" y="14" width="372" height="232" rx="6" fill="url(#grid)" stroke="#2E4A40" stroke-width="1" stroke-dasharray="4 3"/>
    <!-- Top vintage racing stripes -->
    <rect x="14" y="14" width="372" height="6" fill="#E3B23C"/>
    <rect x="14" y="20" width="372" height="3" fill="#D62828"/>
    <!-- Brand badge (top-left) -->
    <rect x="24" y="34" width="180" height="26" rx="4" fill="#0F1F1A" stroke="#E3B23C" stroke-width="1.5"/>
    <text x="34" y="51" fill="#E3B23C" font-family="'Space Mono',monospace" font-size="12" font-weight="700" letter-spacing="1">${escXml(brand)}</text>
    <!-- Scale badge (top-right, racing red) -->
    <rect x="304" y="34" width="72" height="26" rx="4" fill="#D62828"/>
    <text x="340" y="51" text-anchor="middle" fill="#F4F0E4" font-family="'Space Mono',monospace" font-size="13" font-weight="700">${escXml(scale)}</text>
    <!-- Vintage kit box emblem -->
    <g transform="translate(200,118)">
      <rect x="-156" y="-36" width="312" height="78" rx="6" fill="#0F1F1A" fill-opacity="0.82" stroke="#2E4A40" stroke-width="1.5"/>
      <text x="0" y="-12" text-anchor="middle" fill="#9DB5AA" font-family="'Space Mono',monospace" font-size="10" letter-spacing="2">STATIC SCALE MODEL KIT</text>
      <text x="0" y="10" text-anchor="middle" fill="#F4F0E4" font-family="'Archivo Black','Arial Black',sans-serif" font-style="italic" font-size="15">${escXml(line1)}</text>
      ${line2 ? `<text x="0" y="29" text-anchor="middle" fill="#F4F0E4" font-family="'Archivo Black','Arial Black',sans-serif" font-style="italic" font-size="14">${escXml(line2)}</text>` : ''}
    </g>
    <!-- Footer kit code & hint -->
    <line x1="24" y1="206" x2="376" y2="206" stroke="#2E4A40" stroke-width="1"/>
    <text x="26" y="226" fill="#E3B23C" font-family="'Space Mono',monospace" font-size="11" font-weight="700">${escXml(code)}</text>
    <text x="374" y="226" text-anchor="end" fill="#9DB5AA" font-family="'Space Mono',monospace" font-size="9.5">AGGIUNGI LA TUA FOTO</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// ─── PRELOADED TEXT CATALOGS SEEDER ──────────────────────────────────────────
function collectPreloadedTextCatalogs() {
  const rawList = [];
  const addCatalog = (arr, defaultScale, defaultCat) => {
    if (!Array.isArray(arr)) return;
    for (const item of arr) {
      rawList.push({
        ...item,
        scale: normalizeScale(item.scale || defaultScale),
        category: item.category || defaultCat || 'Sport Car',
        status: 'WISHLIST',
        progress: 0,
        stage: 'Non Iniziato (Backlog)',
        location: '',
        purchasePrice: 0,
        estimatedValue: 0,
        aftermarket: item.aftermarket || '',
        decalsOriginal: '',
        decalsAftermarket: '',
        photo: null,
        primaryPhotoId: null
      });
    }
  };

  if (typeof TAMIYA_1_20_MODELS !== 'undefined') addCatalog(TAMIYA_1_20_MODELS, '1/20', 'Formula 1');
  if (typeof TAMIYA_1_24_MODELS !== 'undefined') addCatalog(TAMIYA_1_24_MODELS, '1:24', 'Sport Car');
  if (typeof TAMIYA_1_48_MODELS !== 'undefined') addCatalog(TAMIYA_1_48_MODELS, '1:48', 'Aerei / Velivoli');
  if (typeof TAMIYA_1_12_MODELS !== 'undefined') addCatalog(TAMIYA_1_12_MODELS, '1:12', 'Moto');
  if (typeof EXTRA_1_20_MODELS  !== 'undefined') addCatalog(EXTRA_1_20_MODELS,  '1/20', 'Formula 1');
  if (typeof EXTRA_1_48_MODELS  !== 'undefined') addCatalog(EXTRA_1_48_MODELS,  '1:48', 'Aerei / Velivoli');
  if (typeof EXTRA_1_24_MODELS  !== 'undefined') addCatalog(EXTRA_1_24_MODELS,  '1:24', 'Sport Car');
  if (typeof EXTRA_1_72_MODELS  !== 'undefined') addCatalog(EXTRA_1_72_MODELS,  '1:72', 'Aerei / Velivoli');
  if (typeof EXTRA_1_32_MODELS  !== 'undefined') addCatalog(EXTRA_1_32_MODELS,  '1:32', 'Aerei / Velivoli');
  if (typeof EXTRA_1_35_MODELS  !== 'undefined') addCatalog(EXTRA_1_35_MODELS,  '1:35', 'Mezzi Militari');
  if (typeof HELLER_MODELS      !== 'undefined') addCatalog(HELLER_MODELS,      '1:24', 'Auto Stradali');

  // Deduplicate by match key
  const seen = new Set();
  const nowIso = new Date().toISOString();
  const result = [];
  let nextId = 1;
  for (const item of rawList) {
    const normalized = normalizeModel(item);
    const key = getModelMatchKey(normalized);
    if (seen.has(key)) continue;
    seen.add(key);
    normalized.id = nextId++;
    normalized.addedAt = nowIso;
    result.push(normalized);
  }
  return result;
}

// ─── PHOTO THUMBNAIL CACHE (DATA URL + OBJECT URL FALLBACK) ──────────────────
function getPhotoDisplaySrc(photo, preferThumb = false, trackForRevoke = null) {
  if (!photo) return '';
  if (preferThumb && typeof photo.thumbDataUrl === 'string' && photo.thumbDataUrl.startsWith('data:image/')) {
    return photo.thumbDataUrl;
  }
  if (typeof photo.dataUrl === 'string' && photo.dataUrl.startsWith('data:image/')) {
    return photo.dataUrl;
  }
  const blob = preferThumb ? (photo.thumbBlob || photo.blob) : (photo.blob || photo.thumbBlob);
  if (blob instanceof Blob) {
    const url = URL.createObjectURL(blob);
    if (Array.isArray(trackForRevoke)) trackForRevoke.push(url);
    return url;
  }
  return '';
}

function clearPrimaryThumbCache() {
  for (const entry of primaryThumbMap.values()) {
    if (entry && entry.thumbUrl && entry.thumbUrl.startsWith('blob:')) {
      URL.revokeObjectURL(entry.thumbUrl);
    }
  }
  primaryThumbMap.clear();
}

async function rebuildPrimaryThumbCache() {
  clearPrimaryThumbCache();
  const photos = await window.ModelKitStorage.listAllPhotos();
  // Group by modelId and pick primary (or first)
  const byModel = new Map();
  for (const p of photos) {
    const mid = Number(p.modelId);
    if (!Number.isFinite(mid)) continue;
    if (!byModel.has(mid)) byModel.set(mid, []);
    byModel.get(mid).push(p);
  }
  for (const [mid, list] of byModel.entries()) {
    const primary = list.find(p => p.isPrimary) || list[0];
    const thumbUrl = getPhotoDisplaySrc(primary, true);
    if (primary && thumbUrl) {
      primaryThumbMap.set(mid, { photoId: primary.id, thumbUrl, count: list.length });
    }
  }
}

async function refreshModelThumbInCache(modelId) {
  const mid = Number(modelId);
  const prev = primaryThumbMap.get(mid);
  if (prev && prev.thumbUrl && prev.thumbUrl.startsWith('blob:')) {
    URL.revokeObjectURL(prev.thumbUrl);
  }
  primaryThumbMap.delete(mid);

  const list = await window.ModelKitStorage.listPhotos(mid);
  if (list.length > 0) {
    const primary = list.find(p => p.isPrimary) || list[0];
    const thumbUrl = getPhotoDisplaySrc(primary, true);
    if (primary && thumbUrl) {
      primaryThumbMap.set(mid, { photoId: primary.id, thumbUrl, count: list.length });
    }
  }
}

// ─── BACKUP REMINDER BANNER ──────────────────────────────────────────────────
function recordLocalModification() {
  const current = parseInt(localStorage.getItem(LS_CHANGES_SINCE_BACKUP) || '0', 10) || 0;
  localStorage.setItem(LS_CHANGES_SINCE_BACKUP, String(current + 1));
  updateBackupReminderBanner();
}

function markBackupCompleted() {
  localStorage.setItem(LS_LAST_BACKUP, new Date().toISOString());
  localStorage.setItem(LS_CHANGES_SINCE_BACKUP, '0');
  localStorage.removeItem(LS_REMINDER_SNOOZE_UNTIL);
  updateBackupReminderBanner();
}

function updateBackupReminderBanner() {
  const banner = $('backupReminderBanner');
  const textEl = $('backupReminderText');
  if (!banner || !textEl) return;

  const snoozeUntil = parseInt(localStorage.getItem(LS_REMINDER_SNOOZE_UNTIL) || '0', 10) || 0;
  if (Date.now() < snoozeUntil) {
    banner.style.display = 'none';
    return;
  }

  const changes = parseInt(localStorage.getItem(LS_CHANGES_SINCE_BACKUP) || '0', 10) || 0;
  const lastBackupStr = localStorage.getItem(LS_LAST_BACKUP);
  let daysSince = 0;
  if (lastBackupStr) {
    const diffMs = Date.now() - new Date(lastBackupStr).getTime();
    daysSince = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }

  if (changes >= REMINDER_CHANGES_THRESHOLD) {
    textEl.textContent = `💾 Hai effettuato ${changes} modifiche dall'ultimo backup: salva un file .zip per proteggere i tuoi dati e foto.`;
    banner.style.display = '';
  } else if (lastBackupStr && daysSince >= REMINDER_DAYS_THRESHOLD) {
    textEl.textContent = `💾 Sono passati ${daysSince} giorni dall'ultimo backup: salva una copia .zip del tuo archivio locale.`;
    banner.style.display = '';
  } else {
    banner.style.display = 'none';
  }
}

// ─── TOAST NOTIFICATIONS ─────────────────────────────────────────────────────
function showToast(msg, type = 'cyan') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:8px;max-width:340px;';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  const border = type === 'error' ? '#D62828' : '#E3B23C';
  el.style.cssText = `background:#172B24;color:#F4F0E4;border:1.5px solid ${border};border-left:4px solid ${border};border-radius:8px;padding:10px 14px;font-family:var(--font-mono);font-size:11.5px;box-shadow:0 6px 18px rgba(0,0,0,0.45);transition:opacity 0.25s ease;`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

// ─── CLOCK ───────────────────────────────────────────────────────────────────
function updateClock() {
  const el = $('clockTelemetry');
  if (!el) return;
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  el.textContent = `TIME: ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

// ─── FILTERING & SORTING ─────────────────────────────────────────────────────
function getFilteredSorted() {
  const q = searchQuery.trim().toLowerCase();
  const brandQ = (filterBrand && filterBrand !== 'ALL') ? filterBrand.trim().toLowerCase() : '';

  const list = allModels.filter(m => {
    // Logica toggle indipendenti:
    // - Solo My Model Kit attivo -> solo stati posseduti/in lavorazione/costruiti
    // - Solo Lista desideri attivo -> solo DESIRED
    // - Entrambi attivi oppure entrambi spenti -> mostra tutto il catalogo
    if (toggleMyModelKit && !toggleWishlist && !MY_MODEL_STATUSES.includes(m.status)) return false;
    if (toggleWishlist && !toggleMyModelKit && m.status !== 'DESIRED') return false;
    if (filterStatus !== 'ALL' && m.status !== filterStatus) return false;
    if (filterScale !== 'ALL') {
      const sNorm = normalizeScale(m.scale);
      if (sNorm !== normalizeScale(filterScale)) return false;
    }
    if (filterCategory !== 'ALL' && (m.category || '') !== filterCategory) return false;
    if (brandQ && !String(m.brand || '').toLowerCase().includes(brandQ)) return false;
    if (q) {
      const hay = `${m.name || ''} ${m.brand || ''} ${m.kitCode || ''} ${m.scale || ''} ${m.category || ''} ${m.notes || ''} ${m.location || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const codeNum = (code) => {
    const match = String(code || '').match(/(\d+)/);
    return match ? parseInt(match[1], 10) : 9999999;
  };

  list.sort((a, b) => {
    switch (sortKey) {
      case 'name':
        return String(a.name || '').localeCompare(String(b.name || ''), 'it');
      case 'brand':
        return String(a.brand || '').localeCompare(String(b.brand || ''), 'it') || String(a.name || '').localeCompare(String(b.name || ''), 'it');
      case 'progress':
        return (b.progress || 0) - (a.progress || 0);
      case 'date':
        return String(b.updatedAt || b.addedAt || '').localeCompare(String(a.updatedAt || a.addedAt || ''));
      case 'value':
        return (parseEuro(b.estimatedValue) - parseEuro(a.estimatedValue));
      case 'kitCode':
      default: {
        const na = codeNum(a.kitCode);
        const nb = codeNum(b.kitCode);
        if (na !== nb) return na - nb;
        return String(a.kitCode || '').localeCompare(String(b.kitCode || ''), 'it');
      }
    }
  });

  return list;
}

// ─── BRAND DATALIST ──────────────────────────────────────────────────────────
function populateBrandDatalist() {
  const dl = $('brandListOptions');
  if (!dl) return;
  const set = new Set(KNOWN_KIT_BRANDS);
  allModels.forEach(m => {
    if (m.brand && m.brand.trim()) set.add(m.brand.trim());
  });
  const sorted = Array.from(set).sort((a, b) => a.localeCompare(b, 'it'));
  dl.innerHTML = sorted.map(b => `<option value="${escHtml(b)}">`).join('');
}

// ─── RENDERING GRID ──────────────────────────────────────────────────────────
function renderModelCard(model) {
  const progress = model.progress || 0;
  const thumbInfo = primaryThumbMap.get(Number(model.id));
  const hasUserPhoto = Boolean(thumbInfo && thumbInfo.thumbUrl);
  const displayPhoto = hasUserPhoto ? thumbInfo.thumbUrl : generateVintagePlaceholderSvg(model);
  const photoCountBadge = (hasUserPhoto && thumbInfo.count > 1)
    ? `<span class="boxart-stamp-pill">📷 ${thumbInfo.count} FOTO</span>`
    : (hasUserPhoto ? '<span class="boxart-stamp-pill">📷 MIA FOTO</span>' : '');

  const photoHtml = `
    <div class="boxart-card-container">
      <img class="card-photo-img boxart-img"
           src="${displayPhoto}"
           alt="${escHtml(model.name)}"
           loading="lazy"
           decoding="async">
      ${photoCountBadge}
    </div>`;

  const idxTag = `// KIT_${String(model.id || 0).padStart(4, '0')}`;
  const is120 = model.scale === '1/20' || model.scale === '1:20';
  const scaleTagClass = is120 ? 'scale-tamiya-gp' : '';
  const displayScale = is120 ? '1/20' : (model.scale || '');

  return `
    <article class="model-card" data-id="${model.id}" tabindex="0" role="button" aria-label="Apri dettaglio: ${escHtml(model.name)}">
      <div class="card-utility-strip">
        <span class="card-tag">${idxTag}</span>
        <span class="card-status-badge status-${model.status}">${STATUS_LABELS[model.status] || model.status}</span>
      </div>
      <div class="card-photo-area">${photoHtml}</div>
      <div class="card-body">
        <h3 class="card-model-name"><span class="card-model-title">${escHtml(model.name)}</span>${model.kitCode ? ` <span class="card-model-code">— ${escHtml(model.kitCode)}</span>` : ''}</h3>
        <div class="card-brand-scale">
          <span class="card-brand">${escHtml(model.brand)}</span>
          <span class="card-scale-tag ${scaleTagClass}">${escHtml(displayScale)}</span>
          ${model.year ? `<span class="card-scale-tag" style="background:#11231D;color:#9DB5AA;border-color:#2E4A40;">${escHtml(model.year)}</span>` : ''}
        </div>
        <div class="card-wip-section">
          <div class="card-wip-header">
            <span class="card-wip-label">PROGRESSO BUILD</span>
            <span class="card-wip-pct">${progress}%</span>
          </div>
          <div class="card-progress-track">
            <div class="card-progress-fill" style="width: ${progress}%"></div>
          </div>
        </div>
        <span class="card-stage-text">${escHtml(model.stage || 'N/A')}</span>
      </div>
      <div class="card-actions-row">
        <button type="button" class="card-btn" data-action="detail" data-id="${model.id}">DETTAGLI</button>
        <button type="button" class="card-btn" data-action="edit" data-id="${model.id}">MODIFICA</button>
      </div>
    </article>`;
}

function ensureGridLoadMoreBar() {
  const grid = $('modelsGrid');
  if (!grid || !grid.parentNode) return null;
  let wrap = $('gridLoadMoreWrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'gridLoadMoreWrap';
    wrap.style.cssText = 'display:none; justify-content:center; align-items:center; padding:1.25rem 0 1.5rem; width:100%;';
    wrap.innerHTML = `<button type="button" id="btnGridLoadMore" class="arcade-action-btn" style="padding:10px 22px; font-family:var(--font-mono); font-size:11px; letter-spacing:0.08em;">▼ CARICA ALTRI MODELLI</button>`;
    grid.insertAdjacentElement('afterend', wrap);
    $('btnGridLoadMore')?.addEventListener('click', () => appendNextGridPage());
  }
  return wrap;
}

function updateGridLoadMoreBar() {
  const wrap = ensureGridLoadMoreBar();
  if (!wrap) return;
  const remaining = lastFilteredModels.length - renderedGridCount;
  if (remaining <= 0) {
    wrap.style.display = 'none';
    if (gridScrollObserver) gridScrollObserver.disconnect();
    return;
  }
  wrap.style.display = 'flex';
  const btn = $('btnGridLoadMore');
  if (btn) {
    const nextBatch = Math.min(GRID_PAGE_SIZE, remaining);
    btn.textContent = `▼ CARICA ALTRI ${nextBatch} (${renderedGridCount} / ${lastFilteredModels.length})`;
  }
  if ('IntersectionObserver' in window) {
    if (!gridScrollObserver) {
      gridScrollObserver = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) appendNextGridPage();
      }, { rootMargin: '400px 0px' });
    }
    gridScrollObserver.disconnect();
    gridScrollObserver.observe(wrap);
  }
}

function appendNextGridPage() {
  const grid = $('modelsGrid');
  if (!grid || renderedGridCount >= lastFilteredModels.length) return;
  const nextEnd = Math.min(renderedGridCount + GRID_PAGE_SIZE, lastFilteredModels.length);
  const slice = lastFilteredModels.slice(renderedGridCount, nextEnd);
  grid.insertAdjacentHTML('beforeend', slice.map(renderModelCard).join(''));
  renderedGridCount = nextEnd;
  updateGridLoadMoreBar();
}

function renderGrid() {
  const grid = $('modelsGrid');
  const emptyState = $('emptyStateContainer');
  const countTag = $('activeFilterCountTag');
  if (!grid) return;

  const filtered = getFilteredSorted();
  lastFilteredModels = filtered;
  renderedGridCount = 0;

  if (countTag) {
    countTag.textContent = `${filtered.length} MODELL${filtered.length === 1 ? 'O' : 'I'} VISUALIZZAT${filtered.length === 1 ? 'O' : 'I'}`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = '';
    if (emptyState) emptyState.style.display = '';
    updateGridLoadMoreBar();
  } else {
    if (emptyState) emptyState.style.display = 'none';
    const initialEnd = Math.min(GRID_PAGE_SIZE, filtered.length);
    grid.innerHTML = filtered.slice(0, initialEnd).map(renderModelCard).join('');
    renderedGridCount = initialEnd;
    updateGridLoadMoreBar();
  }
}

function updateFilterUI() {
  const statusSel = $('statusFilterSelect');
  if (statusSel) {
    statusSel.value = filterStatus;
    statusSel.classList.toggle('filter-active', filterStatus !== 'ALL');
  }
  const scaleSel = $('scaleFilterSelect');
  if (scaleSel) {
    scaleSel.value = filterScale;
    scaleSel.classList.toggle('filter-active', filterScale !== 'ALL');
  }
  const catSel = $('categoryFilterSelect');
  if (catSel) {
    catSel.value = filterCategory;
    catSel.classList.toggle('filter-active', filterCategory !== 'ALL');
  }
  const sortSel = $('sortFilterSelect');
  if (sortSel) {
    sortSel.value = sortKey;
    sortSel.classList.toggle('filter-active', sortKey !== 'kitCode');
  }
  const btnViewWishlist  = $('btnViewWishlist');
  const btnViewMyModel   = $('btnViewMyModel');
  const btnPrintWishlist = $('btnPrintWishlist');
  if (btnViewWishlist) {
    btnViewWishlist.classList.toggle('active', toggleWishlist);
    btnViewWishlist.setAttribute('aria-pressed', toggleWishlist ? 'true' : 'false');
  }
  if (btnViewMyModel) {
    btnViewMyModel.classList.toggle('active', toggleMyModelKit);
    btnViewMyModel.setAttribute('aria-pressed', toggleMyModelKit ? 'true' : 'false');
  }
  if (btnPrintWishlist) {
    btnPrintWishlist.style.display = toggleWishlist ? '' : 'none';
  }

  const brandInput = $('brandFilterInput');
  const clearBtn = $('btnClearBrandFilter');
  if (brandInput) brandInput.value = filterBrand === 'ALL' ? '' : filterBrand;
  if (clearBtn) clearBtn.style.display = (filterBrand && filterBrand !== 'ALL') ? '' : 'none';
}

// ─── STATS & STORAGE PANEL ───────────────────────────────────────────────────
function refreshStats() {
  let purchaseSum = 0;
  let estimatedSum = 0;
  let wipCount = 0;
  let ownedCount = 0;
  const scaleCounts = {};

  for (const m of allModels) {
    purchaseSum += parseEuro(m.purchasePrice);
    estimatedSum += parseEuro(m.estimatedValue);
    if (m.status === 'WIP') wipCount++;
    if (m.status === 'BACKLOG' || m.status === 'WIP' || m.status === 'COMPLETED' || m.status === 'IN_TRANSIT') {
      ownedCount++;
      const sc = normalizeScale(m.scale);
      scaleCounts[sc] = (scaleCounts[sc] || 0) + 1;
    }
  }

  if ($('valPurchaseTotal')) $('valPurchaseTotal').textContent = purchaseSum.toFixed(2);
  if ($('valEstimatedTotal')) $('valEstimatedTotal').textContent = estimatedSum.toFixed(2);

  const ratio = ownedCount > 0 ? Math.min(1, wipCount / ownedCount) : 0;
  if ($('boostRatioText')) $('boostRatioText').textContent = `${(ratio * 2.0).toFixed(1)} BAR`;
  if ($('boostFillBar')) $('boostFillBar').style.width = `${Math.round(ratio * 100)}%`;

  const pillsEl = $('scaleDistributionPills');
  if (pillsEl) {
    const entries = Object.entries(scaleCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (entries.length === 0) {
      pillsEl.innerHTML = `<span class="scale-pill">NESSUN KIT IN POSSESSO</span>`;
    } else {
      pillsEl.innerHTML = entries
        .map(([sc, cnt]) => `<span class="scale-pill">${escHtml(sc)} <strong>${cnt}</strong></span>`)
        .join('');
    }
  }
}

async function refreshStorageInfoPanel() {
  const modelsCountEl = $('storageModelsCount');
  const photosCountEl = $('storagePhotosCount');
  const usedEl        = $('storageUsedText');
  const quotaSubEl    = $('storageQuotaSub');
  const barEl         = $('storageQuotaBarFill');
  const badgeEl       = $('storagePersistBadge');
  const reqBtn        = $('btnRequestPersist');
  const lastBackupEl  = $('lastBackupInfoText');

  if (modelsCountEl) modelsCountEl.textContent = String(allModels.length);

  try {
    const allPhotos = await window.ModelKitStorage.listAllPhotos();
    if (photosCountEl) photosCountEl.textContent = String(allPhotos.length);

    const est = await window.ModelKitStorage.getStorageEstimate();
    if (est.supported) {
      if (usedEl) usedEl.textContent = formatBytes(est.usage);
      const pct = est.quota > 0 ? Math.min(100, (est.usage / est.quota) * 100) : 0;
      if (barEl) barEl.style.width = `${pct.toFixed(1)}%`;
      if (quotaSubEl) quotaSubEl.textContent = `Quota disponibile: ${formatBytes(est.quota)} (${pct.toFixed(2)}% in uso)`;
    } else {
      if (usedEl) usedEl.textContent = 'N/D';
      if (quotaSubEl) quotaSubEl.textContent = 'Stima spazio non supportata dal browser';
    }

    if (badgeEl) {
      badgeEl.textContent = est.persisted ? 'PERSISTENTE: SÌ ✓' : 'PERSISTENTE: NO';
    }
    if (reqBtn) {
      reqBtn.style.display = est.persisted ? 'none' : '';
    }
  } catch (err) {
    console.warn('Errore lettura stato storage:', err);
  }

  if (lastBackupEl) {
    const last = localStorage.getItem(LS_LAST_BACKUP);
    if (last) {
      const d = new Date(last);
      lastBackupEl.textContent = `ULTIMO: ${d.toLocaleDateString('it-IT')}`;
    } else {
      lastBackupEl.textContent = 'NESSUN BACKUP';
    }
  }
}

// ─── MULTI-PHOTO MANAGER (EDIT MODAL) ────────────────────────────────────────
function clearEditPhotoStaging() {
  for (const p of editPhotos) {
    if (p.previewUrl && p.previewUrl.startsWith('blob:')) URL.revokeObjectURL(p.previewUrl);
  }
  editPhotos = [];
  deletedPhotoIds = [];
  replacingPhotoIndex = -1;
  selectedEditPhotoIndex = 0;
}

function getPreviewFallbackForForm() {
  return generateVintagePlaceholderSvg({
    name: $('formName')?.value.trim() || 'NUOVO MODELLO',
    brand: $('formBrand')?.value.trim() || 'MODEL KIT',
    scale: $('formScale')?.value || '1:24',
    kitCode: $('formKitCode')?.value.trim() || ''
  });
}

function renderEditPhotoManager() {
  const previewImg = $('formPhotoPreview');
  const strip = $('formPhotosStrip');
  const rotateBtn = $('btnRotateSelectedPhoto');
  if (!previewImg || !strip) return;

  if (editPhotos.length > 0) {
    let foundPrimary = false;
    editPhotos.forEach(p => {
      if (p.isPrimary && !foundPrimary) {
        foundPrimary = true;
      } else {
        p.isPrimary = false;
      }
    });
    if (!foundPrimary) editPhotos[0].isPrimary = true;
    if (selectedEditPhotoIndex < 0 || selectedEditPhotoIndex >= editPhotos.length) {
      selectedEditPhotoIndex = Math.max(0, editPhotos.findIndex(p => p.isPrimary));
    }
  } else {
    selectedEditPhotoIndex = 0;
  }

  const activePhoto = editPhotos[selectedEditPhotoIndex] || editPhotos.find(p => p.isPrimary) || editPhotos[0];
  previewImg.src = activePhoto ? activePhoto.previewUrl : getPreviewFallbackForForm();
  if (rotateBtn) {
    rotateBtn.style.display = editPhotos.length > 0 ? '' : 'none';
  }

  if (editPhotos.length === 0) {
    strip.innerHTML = '';
    return;
  }

  strip.innerHTML = editPhotos.map((p, idx) => `
    <div class="photo-thumb-item ${p.isPrimary ? 'is-primary' : ''} ${idx === selectedEditPhotoIndex ? 'is-selected' : ''}">
      ${p.isPrimary ? '<span class="photo-primary-tag">★ PRINCIPALE</span>' : ''}
      <button type="button" class="photo-thumb-img-btn" data-photo-action="select" data-index="${idx}" title="Visualizza anteprima">
        <img src="${p.previewUrl}" alt="Foto ${idx + 1}">
      </button>
      <div class="photo-thumb-controls">
        <button type="button" class="photo-thumb-btn photo-star-btn ${p.isPrimary ? 'active-star' : ''}" data-photo-action="primary" data-index="${idx}" title="${p.isPrimary ? 'Foto principale attuale' : 'Imposta come foto principale'}" aria-pressed="${p.isPrimary ? 'true' : 'false'}">${p.isPrimary ? '★' : '☆'}</button>
        <button type="button" class="photo-thumb-btn" data-photo-action="rotate" data-index="${idx}" title="Ruota foto di 90°">↻</button>
        <button type="button" class="photo-thumb-btn" data-photo-action="replace" data-index="${idx}" title="Sostituisci foto">🔄</button>
        <button type="button" class="photo-thumb-btn danger-btn" data-photo-action="delete" data-index="${idx}" title="Elimina foto">🗑️</button>
      </div>
    </div>
  `).join('');
}

async function rotateEditPhotoAt(idx) {
  if (idx < 0 || idx >= editPhotos.length) return;
  const target = editPhotos[idx];
  const srcBlob = target.blob || (target.dataUrl ? window.ModelKitStorage.dataUrlToBlob(target.dataUrl) : null);
  if (!srcBlob) return;
  try {
    const rotated = await window.ModelKitStorage.rotateImageBlob(srcBlob, 90);
    if (target.previewUrl && target.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(target.previewUrl);
    }
    target.blob = rotated.blob;
    target.thumbBlob = rotated.thumbBlob;
    target.dataUrl = rotated.dataUrl;
    target.thumbDataUrl = rotated.thumbDataUrl;
    target.mimeType = rotated.mimeType;
    target.previewUrl = rotated.dataUrl || URL.createObjectURL(rotated.blob);
    selectedEditPhotoIndex = idx;
    renderEditPhotoManager();
    showToast('↻ Foto ruotata di 90° (premi SALVA per confermare)', 'cyan');
  } catch (err) {
    console.error('Errore rotazione foto:', err);
    showToast('Errore durante la rotazione della foto', 'error');
  }
}

async function handleAddPhotoFiles(fileList) {
  if (!fileList || fileList.length === 0) return;
  for (const file of Array.from(fileList)) {
    if (file.type && !file.type.startsWith('image/')) continue;
    try {
      const processed = await window.ModelKitStorage.processImageFile(file);
      const previewUrl = processed.dataUrl || URL.createObjectURL(processed.blob);
      editPhotos.push({
        id: null,
        isExisting: false,
        blob: processed.blob,
        thumbBlob: processed.thumbBlob,
        dataUrl: processed.dataUrl,
        thumbDataUrl: processed.thumbDataUrl,
        mimeType: processed.mimeType,
        previewUrl,
        isPrimary: editPhotos.length === 0
      });
    } catch (err) {
      console.error('Errore elaborazione immagine:', err);
      showToast('Errore nel caricamento di una foto', 'error');
    }
  }
  renderEditPhotoManager();
}

function stopWebcamStream() {
  if (activeWebcamStream) {
    activeWebcamStream.getTracks().forEach(t => t.stop());
    activeWebcamStream = null;
  }
  const video = $('webcamVideo');
  if (video) video.srcObject = null;
}

function syncBodyOverflow() {
  document.body.style.overflow = modalHistoryStack.length > 0 ? 'hidden' : '';
}

function pushModalHistory(type, meta = {}) {
  const top = modalHistoryStack[modalHistoryStack.length - 1];
  if (top && top.type === type) return;
  modalHistoryStack.push({ type, ...meta });
  try {
    window.history.pushState({ mmkModal: type, depth: modalHistoryStack.length }, '');
  } catch (err) {
    console.warn('history.pushState non disponibile:', err);
  }
  syncBodyOverflow();
}

function popModalHistory(type, fromPopstate = false) {
  const isFromPopstate = (fromPopstate === true);
  const idx = modalHistoryStack.map(x => x.type).lastIndexOf(type);
  if (idx === -1) {
    syncBodyOverflow();
    return;
  }
  const stepsToPop = modalHistoryStack.length - idx;
  modalHistoryStack.splice(idx, stepsToPop);
  syncBodyOverflow();
  if (!isFromPopstate && stepsToPop > 0) {
    ignoreNextPopstates += 1;
    try {
      window.history.go(-stepsToPop);
    } catch (err) {
      ignoreNextPopstates = Math.max(0, ignoreNextPopstates - 1);
    }
  }
}

function restoreUnderlyingDetailIfAny() {
  const prev = modalHistoryStack[modalHistoryStack.length - 1];
  if (prev && prev.type === 'detail' && prev.modelId) {
    const prevModel = allModels.find(m => Number(m.id) === Number(prev.modelId));
    if (prevModel) openDetailModal(prevModel, true);
  }
}

function closeAllModalsFromHistory() {
  if (modalHistoryStack.length === 0) return;
  const steps = modalHistoryStack.length;
  modalHistoryStack = [];
  closeWebcamModal(true);
  closeImportModal(true);
  closeIosInstallModal(true);
  closeEditModal(true);
  closeDetailModal(true);
  syncBodyOverflow();
  ignoreNextPopstates += 1;
  try {
    window.history.go(-steps);
  } catch (err) {
    ignoreNextPopstates = Math.max(0, ignoreNextPopstates - 1);
  }
}

function getPageFromHash() {
  const h = String(window.location.hash || '').toLowerCase();
  if (h === '#/guida' || h === '#guida') return 'guide';
  if (h === '#/impostazioni' || h === '#impostazioni' || h === '#/setup' || h === '#setup') return 'settings';
  const p = String(window.location.pathname || '').toLowerCase().replace(/\/+$/, '');
  if (p.endsWith('/guida')) return 'guide';
  if (p.endsWith('/setup') || p.endsWith('/impostazioni')) return 'settings';
  return 'home';
}

function getHashForPage(page) {
  if (page === 'guide') return '#/guida';
  if (page === 'settings') return '#/impostazioni';
  return window.location.pathname + window.location.search;
}

function renderActivePage(page) {
  currentPage = page;
  const homeEl = $('homePageView');
  const settingsEl = $('settingsPageView');
  const guideEl = $('guidePageView');

  if (homeEl) homeEl.style.display = (page === 'home') ? '' : 'none';
  if (settingsEl) settingsEl.style.display = (page === 'settings') ? '' : 'none';
  if (guideEl) guideEl.style.display = (page === 'guide') ? '' : 'none';

  $('btnHeaderGuide')?.classList.toggle('is-active-nav', page === 'guide');
  $('btnHeaderSettings')?.classList.toggle('is-active-nav', page === 'settings');

  if (page === 'settings') {
    refreshStats();
    refreshStorageInfoPanel();
    setChangelogOpen(false);
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function navigateToPage(page, push = true) {
  // Chiude eventuali modali aperti visivamente prima di cambiare pagina
  if (modalHistoryStack.length > 0) {
    modalHistoryStack = [];
    closeWebcamModal(true);
    closeImportModal(true);
    closeIosInstallModal(true);
    closeEditModal(true);
    closeDetailModal(true);
    syncBodyOverflow();
  }

  const changed = (page !== currentPage);
  renderActivePage(page);

  if (push && changed) {
    try {
      window.history.pushState({ mmkPage: page, depth: 0 }, '', getHashForPage(page));
    } catch (err) {
      window.location.hash = (page === 'home') ? '' : `#/${page === 'guide' ? 'guida' : 'impostazioni'}`;
    }
  }
}

function goBackFromPage() {
  if (window.history.length > 1 && window.history.state && window.history.state.mmkPage && window.history.state.mmkPage !== 'home') {
    window.history.back();
  } else {
    navigateToPage('home', true);
  }
}

function initHistoryNavigation() {
  const initialPage = getPageFromHash();
  try {
    window.history.replaceState({ mmkPage: initialPage, depth: 0 }, '', getHashForPage(initialPage));
  } catch {}
  renderActivePage(initialPage);

  window.addEventListener('hashchange', () => {
    const hashPage = getPageFromHash();
    if (hashPage !== currentPage && modalHistoryStack.length === 0) {
      renderActivePage(hashPage);
    }
  });

  window.addEventListener('popstate', (event) => {
    if (ignoreNextPopstates > 0) {
      ignoreNextPopstates--;
      return;
    }

    // 1. Se c'è un modale aperto (Dettagli, Modifica, Webcam, Import, iOS), chiude quello
    if (modalHistoryStack.length > 0) {
      const closed = modalHistoryStack.pop();
      if (!closed) return;

      switch (closed.type) {
        case 'webcam':
          closeWebcamModal(true);
          break;
        case 'iosInstall':
          closeIosInstallModal(true);
          break;
        case 'import':
          closeImportModal(true);
          break;
        case 'edit':
          closeEditModal(true);
          restoreUnderlyingDetailIfAny();
          break;
        case 'detail':
          closeDetailModal(true);
          break;
      }
      syncBodyOverflow();
      return;
    }

    // 2. Altrimenti gestisce la navigazione tra pagine dedicate (Home / Guida / Impostazioni)
    const statePage = event && event.state && event.state.mmkPage ? event.state.mmkPage : getPageFromHash();
    renderActivePage(statePage);
  });
}

function closeWebcamModal(fromPopstate = false) {
  stopWebcamStream();
  const modal = $('webcamModalBackdrop');
  if (modal) modal.style.display = 'none';
  popModalHistory('webcam', fromPopstate);
}

async function openDesktopWebcamModal() {
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    showToast('📷 Webcam non supportata o contesto non sicuro (HTTPS richiesto).', 'error');
    return;
  }
  try {
    let stream = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    } catch (firstErr) {
      if (firstErr && (firstErr.name === 'NotAllowedError' || firstErr.name === 'PermissionDeniedError' || firstErr.name === 'NotFoundError' || firstErr.name === 'DevicesNotFoundError')) {
        throw firstErr;
      }
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    }
    activeWebcamStream = stream;
    const video = $('webcamVideo');
    if (video) {
      video.srcObject = stream;
      await video.play().catch(() => {});
    }
    $('webcamModalBackdrop').style.display = '';
    pushModalHistory('webcam');
  } catch (err) {
    stopWebcamStream();
    const name = err && err.name ? err.name : '';
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
      showToast('📷 Nessuna webcam trovata su questo PC!', 'error');
    } else if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      showToast('📷 Accesso alla webcam negato dal browser.', 'error');
    } else if (name === 'NotReadableError' || name === 'TrackStartError') {
      showToast('📷 Webcam già in uso da un\'altra applicazione.', 'error');
    } else {
      showToast('📷 Impossibile accedere alla webcam.', 'error');
    }
  }
}

async function captureDesktopWebcamFrame() {
  const video = $('webcamVideo');
  if (!video || !video.videoWidth || !video.videoHeight) {
    showToast('📷 Attendere l\'avvio della webcam...', 'error');
    return;
  }
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
  canvas.toBlob(async (blob) => {
    closeWebcamModal();
    if (!blob) {
      showToast('Errore durante lo scatto dalla webcam', 'error');
      return;
    }
    await handleAddPhotoFiles([blob]);
    showToast('📸 Foto acquisita dalla webcam ✓', 'cyan');
  }, 'image/jpeg', 0.92);
}

async function handleReplacePhotoFile(file) {
  if (!file || replacingPhotoIndex < 0 || replacingPhotoIndex >= editPhotos.length) return;
  try {
    const processed = await window.ModelKitStorage.processImageFile(file);
    const old = editPhotos[replacingPhotoIndex];
    if (old.isExisting && old.id) {
      deletedPhotoIds.push(old.id);
    }
    if (old.previewUrl && old.previewUrl.startsWith('blob:')) URL.revokeObjectURL(old.previewUrl);
    editPhotos[replacingPhotoIndex] = {
      id: null,
      isExisting: false,
      blob: processed.blob,
      thumbBlob: processed.thumbBlob,
      dataUrl: processed.dataUrl,
      thumbDataUrl: processed.thumbDataUrl,
      mimeType: processed.mimeType,
      previewUrl: processed.dataUrl || URL.createObjectURL(processed.blob),
      isPrimary: old.isPrimary
    };
    renderEditPhotoManager();
    showToast('Foto sostituita ✓', 'cyan');
  } catch (err) {
    console.error('Errore sostituzione foto:', err);
    showToast('Errore nella sostituzione della foto', 'error');
  } finally {
    replacingPhotoIndex = -1;
  }
}

// ─── MODAL: ADD / EDIT ───────────────────────────────────────────────────────
function openNewModelModal() {
  clearEditPhotoStaging();
  editingId = null;
  $('modelForm').reset();
  $('formModelId').value = '';
  $('formProgress').value = 0;
  $('formProgressDisplay').textContent = '0%';
  if ($('formDecalsOriginal')) $('formDecalsOriginal').value = '';
  if ($('formDecalsAftermarket')) $('formDecalsAftermarket').value = '';
  document.querySelectorAll('input[name="formStatus"]').forEach(r => {
    r.checked = (r.value === 'BACKLOG');
  });
  $('modalWindowTitle').textContent = 'REGISTRAZIONE NUOVO MODELLINO';
  if ($('btnDeleteInEditModal')) $('btnDeleteInEditModal').style.display = 'none';
  renderEditPhotoManager();
  $('modelModalBackdrop').style.display = '';
  pushModalHistory('edit');
}

async function openEditModelModal(model) {
  clearEditPhotoStaging();
  editingId = Number(model.id);

  $('formModelId').value = model.id;
  $('formName').value = model.name || '';
  $('formBrand').value = model.brand || '';
  $('formScale').value = normalizeScale(model.scale);
  $('formKitCode').value = model.kitCode || '';
  $('formCategory').value = model.category || 'Sport Car';
  $('formLocation').value = model.location || '';
  $('formYear').value = model.year || '';

  const pPrice = parseEuro(model.purchasePrice);
  const eVal   = parseEuro(model.estimatedValue);
  $('formPurchasePrice').value = pPrice > 0 ? pPrice.toFixed(2) : '';
  $('formEstimatedValue').value = eVal > 0 ? eVal.toFixed(2) : '';
  $('formPaints').value = model.paints || '';
  $('formAftermarket').value = model.aftermarket || '';
  if ($('formDecalsOriginal')) $('formDecalsOriginal').value = model.decalsOriginal || '';
  if ($('formDecalsAftermarket')) $('formDecalsAftermarket').value = model.decalsAftermarket || '';
  $('formNotes').value = model.notes || '';
  $('formProgress').value = model.progress || 0;
  $('formProgressDisplay').textContent = `${model.progress || 0}%`;
  $('formStage').value = model.stage || 'Non Iniziato (Backlog)';

  const targetStatus = model.status || 'WISHLIST';
  document.querySelectorAll('input[name="formStatus"]').forEach(r => {
    r.checked = (r.value === targetStatus);
  });

  // Load existing photos for this model from IndexedDB
  try {
    const existingPhotos = await window.ModelKitStorage.listPhotos(editingId);
    editPhotos = existingPhotos.map(p => ({
      id: p.id,
      isExisting: true,
      blob: p.blob,
      thumbBlob: p.thumbBlob,
      dataUrl: p.dataUrl || '',
      thumbDataUrl: p.thumbDataUrl || '',
      mimeType: p.mimeType,
      previewUrl: getPhotoDisplaySrc(p, false),
      isPrimary: Boolean(p.isPrimary)
    })).filter(p => Boolean(p.previewUrl));
  } catch (err) {
    console.warn('Errore caricamento foto modello:', err);
  }

  $('modalWindowTitle').textContent = `MODIFICA MODELLINO // ${(model.name || '').toUpperCase()}`;
  if ($('btnDeleteInEditModal')) $('btnDeleteInEditModal').style.display = '';
  renderEditPhotoManager();
  $('modelModalBackdrop').style.display = '';
  pushModalHistory('edit', { modelId: editingId });
}

function closeEditModal(fromPopstate = false) {
  const isFromPopstate = (fromPopstate === true);
  clearEditPhotoStaging();
  $('modelModalBackdrop').style.display = 'none';
  popModalHistory('edit', isFromPopstate);
  if (!isFromPopstate) {
    restoreUnderlyingDetailIfAny();
  }
}

async function handleFormSubmit(e) {
  e.preventDefault();
  const existing = editingId ? allModels.find(m => Number(m.id) === Number(editingId)) : null;
  const statusRadio = document.querySelector('input[name="formStatus"]:checked');

  const model = normalizeModel({
    ...(existing || {}),
    name:              $('formName').value.trim(),
    brand:             $('formBrand').value.trim(),
    scale:             $('formScale').value,
    kitCode:           $('formKitCode').value.trim(),
    category:          $('formCategory').value,
    status:            statusRadio ? statusRadio.value : 'WISHLIST',
    progress:          parseInt($('formProgress').value, 10) || 0,
    stage:             $('formStage').value,
    location:          $('formLocation').value.trim(),
    year:              $('formYear').value.trim(),
    purchasePrice:     parseEuro($('formPurchasePrice').value),
    estimatedValue:    parseEuro($('formEstimatedValue').value),
    paints:            $('formPaints').value.trim(),
    aftermarket:       $('formAftermarket').value.trim(),
    decalsOriginal:    $('formDecalsOriginal')?.value.trim() || '',
    decalsAftermarket: $('formDecalsAftermarket')?.value.trim() || '',
    notes:             $('formNotes').value.trim(),
    photo:             null,
    updatedAt:         new Date().toISOString()
  });

  if (model.status === 'COMPLETED') model.progress = 100;
  if (['BACKLOG', 'IN_TRANSIT', 'DESIRED', 'WISHLIST', 'NOT_INTERESTED', 'OTHER'].includes(model.status)) {
    if (model.progress === 0) model.stage = 'Non Iniziato (Backlog)';
  }

  if (editingId) {
    model.id = editingId;
  } else {
    const maxId = allModels.reduce((mx, m) => Math.max(mx, parseInt(m.id, 10) || 0), 0);
    model.id = maxId + 1;
    model.addedAt = new Date().toISOString();
  }

  try {
    // 1. Delete removed photos
    for (const delId of deletedPhotoIds) {
      await window.ModelKitStorage.deletePhoto(delId);
    }

    // 2. Save new & update primary flag on existing photos
    let primaryPhotoId = null;
    for (const p of editPhotos) {
      const saved = await window.ModelKitStorage.savePhoto({
        id: p.isExisting ? p.id : undefined,
        modelId: model.id,
        blob: p.blob,
        thumbBlob: p.thumbBlob,
        dataUrl: p.dataUrl,
        thumbDataUrl: p.thumbDataUrl,
        mimeType: p.mimeType,
        isPrimary: Boolean(p.isPrimary)
      });
      if (p.isPrimary) primaryPhotoId = saved.id;
    }

    const hadMyModelsBefore = hasMyModelKits(allModels);
    model.primaryPhotoId = primaryPhotoId;
    await window.ModelKitStorage.saveModel(model);
    await refreshModelThumbInCache(model.id);

    allModels = (await window.ModelKitStorage.listModels()).map(normalizeModel);
    if (!hadMyModelsBefore && hasMyModelKits(allModels)) {
      toggleMyModelKit = true;
    }
    populateBrandDatalist();
    updateFilterUI();
    renderGrid();
    refreshStats();
    recordLocalModification();
    closeAllModalsFromHistory();
    showToast(editingId ? 'Modellino aggiornato ✓' : 'Modellino registrato ✓', 'cyan');
  } catch (err) {
    console.error('Errore salvataggio:', err);
    if (window.ModelKitStorage.isQuotaError(err)) {
      showToast('⚠️ Spazio di archiviazione del browser esaurito: libera spazio o riduci le foto.', 'error');
    } else {
      showToast('Errore nel salvataggio locale!', 'error');
    }
  }
}

async function handleDeleteCurrentModel() {
  if (!editingId) return;
  const target = allModels.find(m => Number(m.id) === Number(editingId));
  if (!target) return;
  if (!confirm(`Eliminare definitivamente "${target.name}" e tutte le sue foto locali?`)) return;

  try {
    await window.ModelKitStorage.deleteModel(editingId);
    await refreshModelThumbInCache(editingId);
    allModels = (await window.ModelKitStorage.listModels()).map(normalizeModel);
    populateBrandDatalist();
    renderGrid();
    refreshStats();
    recordLocalModification();
    closeAllModalsFromHistory();
    showToast('Modellino eliminato ✓', 'cyan');
  } catch (err) {
    console.error('Errore eliminazione:', err);
    showToast('Errore durante l\'eliminazione', 'error');
  }
}

// ─── MODAL: DETAIL VIEW ──────────────────────────────────────────────────────
function revokeActiveDetailUrls() {
  for (const url of activeDetailUrls) URL.revokeObjectURL(url);
  activeDetailUrls = [];
}

function closeDetailModal(fromPopstate = false) {
  revokeActiveDetailUrls();
  $('detailModalBackdrop').style.display = 'none';
  popModalHistory('detail', fromPopstate);
}

async function openDetailModal(model, isHistoryRestore = false) {
  revokeActiveDetailUrls();
  $('detailHeaderTitle').textContent = `${model.name || 'SCHEDA DETTAGLIO'}${model.kitCode ? ` — ${model.kitCode}` : ''}`;
  const c = $('detailContentContainer');

  const photos = await window.ModelKitStorage.listPhotos(Number(model.id));
  const photoEntries = photos.map(p => {
    const fullUrl = getPhotoDisplaySrc(p, false, activeDetailUrls);
    const thumbUrl = getPhotoDisplaySrc(p, true, activeDetailUrls);
    return { id: p.id, fullUrl, thumbUrl, isPrimary: Boolean(p.isPrimary) };
  }).filter(p => Boolean(p.fullUrl));

  const primaryEntry = photoEntries.find(p => p.isPrimary) || photoEntries[0];
  const mainPhotoSrc = primaryEntry ? primaryEntry.fullUrl : generateVintagePlaceholderSvg(model);

  const stripHtml = photoEntries.length > 1 ? `
    <div class="detail-photo-strip" id="detailPhotoStrip">
      ${photoEntries.map((p, i) => `
        <button type="button" class="detail-photo-thumb ${p === primaryEntry ? 'active' : ''}" data-full-src="${p.fullUrl}" aria-label="Foto ${i + 1}">
          <img src="${p.thumbUrl}" alt="Foto ${i + 1}">
        </button>
      `).join('')}
    </div>` : '';

  const valueDisplay = (v) => (parseEuro(v) > 0 ? '€ ' + parseEuro(v).toFixed(2) : '—');

  c.innerHTML = `
    <div class="detail-photo-banner boxart-detail-banner">
      <img id="detailMainPhotoImg" src="${mainPhotoSrc}" alt="${escHtml(model.name)}">
    </div>
    ${stripHtml}
    <div class="detail-info-grid">
      <div class="detail-info-block" style="grid-column: 1 / -1;"><span class="detail-info-label">DESCRIZIONE E CODICE KIT</span><span class="detail-info-value" style="font-size:16px; color:#F4F0E4; font-weight:800;">${escHtml(model.name)}${model.kitCode ? ` — ${escHtml(model.kitCode)}` : ''}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">MODELLO</span><span class="detail-info-value">${escHtml(model.name)}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">MARCHIO</span><span class="detail-info-value">${escHtml(model.brand)}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">SCALA</span><span class="detail-info-value">${escHtml(model.scale)}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">CATEGORIA</span><span class="detail-info-value">${escHtml(model.category || '—')}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">CODICE KIT</span><span class="detail-info-value">${escHtml(model.kitCode || '—')}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">STATO</span><span class="detail-info-value">${STATUS_LABELS[model.status] || model.status}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">AVANZAMENTO BUILD</span><span class="detail-info-value">${model.progress || 0}%</span></div>
      <div class="detail-info-block"><span class="detail-info-label">FASE CORRENTE</span><span class="detail-info-value">${escHtml(model.stage || '—')}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">COLLOCAZIONE</span><span class="detail-info-value">${escHtml(model.location || '—')}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">ANNO ACQUISTO</span><span class="detail-info-value">${escHtml(model.year || '—')}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">PREZZO ACQUISTO</span><span class="detail-info-value">${valueDisplay(model.purchasePrice)}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">VALORE STIMATO</span><span class="detail-info-value">${valueDisplay(model.estimatedValue)}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">DECALS (ORIGINALI / STATO)</span><span class="detail-info-value">${escHtml(model.decalsOriginal || '—')}</span></div>
      <div class="detail-info-block"><span class="detail-info-label">DECALS (AFTERMARKET / MARCA)</span><span class="detail-info-value">${escHtml(model.decalsAftermarket || '—')}</span></div>
    </div>
    ${model.paints ? `<div><p class="detail-info-label" style="margin-bottom:6px">VERNICI &amp; COLORI</p><div class="detail-notes-block">${escHtml(model.paints)}</div></div>` : ''}
    ${model.aftermarket ? `<div><p class="detail-info-label" style="margin-bottom:6px">PARTI AFTERMARKET</p><div class="detail-notes-block">${escHtml(model.aftermarket)}</div></div>` : ''}
    ${model.notes ? `<div><p class="detail-info-label" style="margin-bottom:6px">NOTE VARIE</p><div class="detail-notes-block">${escHtml(model.notes)}</div></div>` : ''}
    <div class="detail-actions-row">
      <button type="button" class="arcade-action-btn" id="detailEditBtn">✏️ MODIFICA</button>
      <button type="button" class="arcade-turbo-btn" id="detailCloseBtn">✓ CHIUDI</button>
    </div>`;

  $('detailModalBackdrop').style.display = '';
  if (!isHistoryRestore) {
    pushModalHistory('detail', { modelId: Number(model.id) });
  } else {
    syncBodyOverflow();
  }

  $('detailCloseBtn')?.addEventListener('click', () => closeDetailModal(false));
  $('detailEditBtn')?.addEventListener('click', () => {
    // Nasconde visivamente il dettaglio ma lo mantiene nello stack così Indietro torna qui
    revokeActiveDetailUrls();
    $('detailModalBackdrop').style.display = 'none';
    openEditModelModal(model);
  });

  $('detailPhotoStrip')?.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.detail-photo-thumb');
    if (!btn) return;
    const mainImg = $('detailMainPhotoImg');
    if (mainImg) mainImg.src = btn.dataset.fullSrc;
    document.querySelectorAll('#detailPhotoStrip .detail-photo-thumb').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
}

// ─── PRINT WISHLIST (LISTA DEI DESIDERI) ─────────────────────────────────────
function printWishlistReport() {
  const desired = allModels
    .filter(m => m.status === 'DESIRED')
    .sort((a, b) => String(a.scale || '').localeCompare(String(b.scale || '')) || String(a.brand || '').localeCompare(String(b.brand || '')) || String(a.kitCode || '').localeCompare(String(b.kitCode || '')));

  if (desired.length === 0) {
    showToast('Nessun modello nella Lista dei Desideri (⭐)', 'error');
    return;
  }

  const today = new Date().toLocaleDateString('it-IT');
  const rows = desired.map((m, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td class="wishlist-print-mono">${escHtml(m.kitCode || '—')}</td>
      <td><strong>${escHtml(m.brand || '')}</strong> — ${escHtml(m.name || '')}</td>
      <td class="wishlist-print-mono wishlist-print-center">${escHtml(m.scale || '—')}</td>
      <td>${escHtml(m.notes || '')}</td>
    </tr>`).join('');

  // Stampa nativa inline via @media print: evita pop-up bloccati su Safari iOS/iPadOS e PWA
  let printRoot = $('wishlistPrintRoot');
  if (!printRoot) {
    printRoot = document.createElement('div');
    printRoot.id = 'wishlistPrintRoot';
    printRoot.className = 'wishlist-print-root';
    printRoot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(printRoot);
  }

  printRoot.innerHTML = `
    <h1 class="wishlist-print-title">mymodelkit — Lista dei Desideri (${desired.length} kit)</h1>
    <p class="wishlist-print-meta">Stampato il ${escHtml(today)}</p>
    <table class="wishlist-print-table">
      <thead>
        <tr><th>#</th><th>Codice</th><th>Descrizione Modello</th><th>Scala</th><th>Note</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  let cleaned = false;
  const cleanupPrint = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove('is-printing-wishlist');
    window.removeEventListener('afterprint', cleanupPrint);
  };

  document.body.classList.add('is-printing-wishlist');
  window.addEventListener('afterprint', cleanupPrint, { once: true });

  // Chiamata sincrona dentro il gesto utente (richiesta da Safari iOS)
  try {
    window.print();
  } catch (err) {
    cleanupPrint();
    showToast('Impossibile avviare la stampa su questo browser', 'error');
    return;
  }

  // Fallback di sicurezza se il browser non emette afterprint (es. WebView iOS)
  setTimeout(cleanupPrint, 2000);
}

// ─── BACKUP EXPORT (.ZIP) ────────────────────────────────────────────────────
async function exportZipBackup() {
  try {
    showToast('📦 Preparazione backup ZIP in corso...', 'cyan');
    const models = await window.ModelKitStorage.listModels();
    const photos = await window.ModelKitStorage.listAllPhotos();

    const dateStr = new Date().toISOString().slice(0, 10);
    const fileName = `mymodelkit-backup-${dateStr}.zip`;

    const photosManifest = [];
    const zipEntries = [];
    const modelById = new Map(models.map(m => [Number(m.id), normalizeModel(m)]));

    for (const p of photos) {
      let dataUrl = (typeof p.dataUrl === 'string' && p.dataUrl.startsWith('data:image/')) ? p.dataUrl : '';
      let blob = p.blob || p.thumbBlob || null;
      if (!blob && dataUrl) {
        blob = window.ModelKitStorage.dataUrlToBlob(dataUrl);
      }
      if (!dataUrl && blob) {
        try { dataUrl = await window.ModelKitStorage.blobToDataUrl(blob); } catch {}
      }
      if (!blob && !dataUrl) continue;

      const mimeType = p.mimeType || (blob && blob.type) || 'image/jpeg';
      const ext = (mimeType === 'image/webp') ? 'webp' : (mimeType === 'image/png' ? 'png' : 'jpg');
      const relPath = `photos/${p.id}.${ext}`;

      if (blob) {
        const buf = new Uint8Array(await blob.arrayBuffer());
        zipEntries.push({ name: relPath, data: buf });
      }

      const ownerModel = modelById.get(Number(p.modelId));
      photosManifest.push({
        id: p.id,
        modelId: Number(p.modelId),
        modelMatchKey: ownerModel ? getModelMatchKey(ownerModel) : '',
        file: relPath,
        mimeType,
        dataUrl,
        isPrimary: Boolean(p.isPrimary),
        createdAt: p.createdAt || new Date().toISOString()
      });
    }

    const cleanModels = models.map(m => {
      const copy = { ...m };
      delete copy.photo;
      return copy;
    });

    const dbPayload = {
      app: 'mymodelkit',
      formatVersion: 2,
      exportedAt: new Date().toISOString(),
      totalKits: cleanModels.length,
      totalPhotos: photosManifest.length,
      models: cleanModels,
      photos: photosManifest
    };

    const jsonBytes = new TextEncoder().encode(JSON.stringify(dbPayload, null, 2));
    zipEntries.unshift({ name: 'database.json', data: jsonBytes });

    const zipBlob = window.ModelKitZip.createZipBlob(zipEntries);

    // Rilevamento mobile incluso iPadOS 13+ (che espone MacIntel con touch)
    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isMobile = /Android/i.test(navigator.userAgent) || isIOS;
    if (isMobile && navigator.share && typeof File !== 'undefined') {
      try {
        const zipFile = new File([zipBlob], fileName, { type: 'application/zip' });
        if (!navigator.canShare || navigator.canShare({ files: [zipFile] })) {
          await navigator.share({
            files: [zipFile],
            title: 'Backup mymodelkit',
            text: `Backup completo mymodelkit (${cleanModels.length} kit, ${photosManifest.length} foto)`
          });
          markBackupCompleted();
          refreshStorageInfoPanel();
          showToast(`💾 Backup condiviso (${cleanModels.length} kit, ${photosManifest.length} foto) ✓`, 'cyan');
          return;
        }
      } catch (shareErr) {
        if (shareErr && shareErr.name === 'AbortError') return;
        // Fall back to standard download
      }
    }

    // Download compatibile PC, Android e Safari iOS (DOM append + revoca ritardata Object URL)
    const downloadBlob = zipBlob.type === 'application/zip'
      ? zipBlob
      : new Blob([zipBlob], { type: 'application/zip' });
    const url = URL.createObjectURL(downloadBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 15000);

    markBackupCompleted();
    refreshStorageInfoPanel();
    showToast(`💾 Backup salvato: ${fileName} (${cleanModels.length} kit, ${photosManifest.length} foto)`, 'cyan');
  } catch (err) {
    console.error('Errore esportazione backup ZIP:', err);
    showToast('Errore durante la creazione del backup ZIP', 'error');
  }
}

// ─── BACKUP IMPORT (.ZIP & LEGACY .JSON) WITH PREVIEW + MERGE/REPLACE ────────
async function handleImportFileSelected(file) {
  if (!file) return;
  try {
    const isZip = file.name.toLowerCase().endsWith('.zip') || file.type === 'application/zip';
    let parsedModels = [];
    let parsedPhotos = [];
    let formatVersion = 1;

    if (isZip) {
      const buf = await file.arrayBuffer();
      const rawEntries = await window.ModelKitZip.parseZipArrayBuffer(buf);
      // Normalizza i percorsi (slash / vs \) per compatibilità cross-device
      const entries = new Map();
      for (const [k, v] of rawEntries.entries()) {
        entries.set(String(k || '').replace(/\\/g, '/'), v);
      }
      const dbEntry = entries.get('database.json');
      if (!dbEntry) throw new Error('File database.json mancante nello ZIP.');
      const dbJson = JSON.parse(new TextDecoder('utf-8').decode(dbEntry));
      formatVersion = dbJson.formatVersion || 2;
      parsedModels = Array.isArray(dbJson.models) ? dbJson.models : [];

      const backupModelKeyById = new Map();
      for (const m of parsedModels) {
        backupModelKeyById.set(String(m.id), getModelMatchKey(normalizeModel(m)));
      }

      const manifest = Array.isArray(dbJson.photos) ? dbJson.photos : [];
      for (const pm of manifest) {
        const normFile = String(pm.file || '').replace(/\\/g, '/');
        const bytes = normFile ? entries.get(normFile) : null;
        let dataUrl = (typeof pm.dataUrl === 'string' && pm.dataUrl.startsWith('data:image/')) ? pm.dataUrl : '';
        let blob = null;
        if (bytes && bytes.length > 0) {
          blob = new Blob([bytes], { type: pm.mimeType || 'image/jpeg' });
        } else if (dataUrl) {
          blob = window.ModelKitStorage.dataUrlToBlob(dataUrl);
        }
        if (!blob && !dataUrl) continue;
        parsedPhotos.push({
          id: pm.id,
          modelId: pm.modelId,
          modelMatchKey: pm.modelMatchKey || backupModelKeyById.get(String(pm.modelId)) || '',
          isPrimary: Boolean(pm.isPrimary),
          mimeType: pm.mimeType || (blob && blob.type) || 'image/jpeg',
          createdAt: pm.createdAt || new Date().toISOString(),
          blob,
          dataUrl
        });
      }
    } else {
      const text = await file.text();
      const data = JSON.parse(text);
      if (Array.isArray(data)) {
        parsedModels = data;
      } else if (data && Array.isArray(data.models)) {
        formatVersion = data.formatVersion || 1;
        parsedModels = data.models;
        const backupModelKeyById = new Map();
        for (const m of parsedModels) {
          backupModelKeyById.set(String(m.id), getModelMatchKey(normalizeModel(m)));
        }
        if (Array.isArray(data.photos)) {
          for (const pm of data.photos) {
            const dataUrl = (typeof pm.dataUrl === 'string' && pm.dataUrl.startsWith('data:image/')) ? pm.dataUrl : '';
            if (!dataUrl) continue;
            const blob = window.ModelKitStorage.dataUrlToBlob(dataUrl);
            parsedPhotos.push({
              id: pm.id,
              modelId: pm.modelId,
              modelMatchKey: pm.modelMatchKey || backupModelKeyById.get(String(pm.modelId)) || '',
              isPrimary: Boolean(pm.isPrimary),
              mimeType: pm.mimeType || (blob && blob.type) || 'image/jpeg',
              createdAt: pm.createdAt || new Date().toISOString(),
              blob,
              dataUrl
            });
          }
        }
      } else {
        throw new Error('Formato JSON non riconosciuto.');
      }
      // Supporto anche per foto Base64 salvate direttamente nella proprietà legacy model.photo
      for (const m of parsedModels) {
        if (typeof m.photo === 'string' && m.photo.startsWith('data:image/') && !m.photo.startsWith('data:image/svg+xml')) {
          const blob = window.ModelKitStorage.dataUrlToBlob(m.photo);
          parsedPhotos.push({
            id: `ph_legacy_${m.id}_${Math.random().toString(36).slice(2, 7)}`,
            modelId: m.id,
            modelMatchKey: getModelMatchKey(normalizeModel(m)),
            isPrimary: true,
            mimeType: (blob && blob.type) || 'image/jpeg',
            createdAt: new Date().toISOString(),
            blob,
            dataUrl: m.photo
          });
        }
      }
    }

    pendingImport = {
      fileName: file.name,
      formatVersion,
      models: parsedModels.map(normalizeModel),
      photos: parsedPhotos
    };

    const summaryEl = $('importPreviewSummary');
    if (summaryEl) {
      summaryEl.innerHTML = `
        <div><strong>FILE:</strong> ${escHtml(file.name)}</div>
        <div><strong>FORMATO:</strong> v${formatVersion} (${isZip ? 'Archivio ZIP' : 'JSON'})</div>
        <div><strong>KIT NEL BACKUP:</strong> <span style="color:#E3B23C;font-weight:800;">${pendingImport.models.length}</span></div>
        <div><strong>FOTO NEL BACKUP:</strong> <span style="color:#E3B23C;font-weight:800;">${pendingImport.photos.length}</span></div>
      `;
    }

    $('importModalBackdrop').style.display = '';
    pushModalHistory('import');
  } catch (err) {
    console.error('Errore lettura backup:', err);
    showToast(`File backup non valido: ${err.message || 'errore lettura'}`, 'error');
  }
}

function closeImportModal(fromPopstate = false) {
  pendingImport = null;
  $('importModalBackdrop').style.display = 'none';
  popModalHistory('import', fromPopstate);
}

async function executeImport(mode) {
  if (!pendingImport) return;
  const { models: importedModels, photos: importedPhotos } = pendingImport;

  try {
    if (mode === 'replace') {
      if (!confirm(`Confermi di SOSTITUIRE tutto l'archivio locale attuale con ${importedModels.length} kit e ${importedPhotos.length} foto?`)) {
        return;
      }
      await window.ModelKitStorage.clearAll();

      const idMap = new Map();
      const keyToNewId = new Map();
      let nextId = 1;
      const toSave = [];
      for (const m of importedModels) {
        const oldId = m.id;
        const newId = Number(oldId) > 0 ? Number(oldId) : nextId++;
        if (newId >= nextId) nextId = newId + 1;
        const modelCopy = { ...m, id: newId };
        idMap.set(String(oldId), newId);
        keyToNewId.set(getModelMatchKey(modelCopy), newId);
        toSave.push(modelCopy);
      }

      const modelMap = new Map(toSave.map(m => [Number(m.id), m]));
      let photosSaved = 0;

      for (const p of importedPhotos) {
        let targetModelId = idMap.get(String(p.modelId));
        if (!targetModelId && p.modelMatchKey) {
          targetModelId = keyToNewId.get(p.modelMatchKey);
        }
        if (!targetModelId && Number(p.modelId) > 0 && modelMap.has(Number(p.modelId))) {
          targetModelId = Number(p.modelId);
        }
        if (!targetModelId) continue;

        const thumbBlob = p.blob ? await window.ModelKitStorage.createThumbnailBlob(p.blob) : null;
        const savedPhoto = await window.ModelKitStorage.savePhoto({
          id: p.id,
          modelId: Number(targetModelId),
          blob: p.blob,
          thumbBlob,
          dataUrl: p.dataUrl,
          mimeType: p.mimeType,
          isPrimary: Boolean(p.isPrimary),
          createdAt: p.createdAt
        });
        photosSaved++;

        const owner = modelMap.get(Number(targetModelId));
        if (owner && (p.isPrimary || !owner.primaryPhotoId)) {
          owner.primaryPhotoId = savedPhoto.id;
        }
      }

      await window.ModelKitStorage.saveModelsBatch(toSave);
      showToast(`♻️ Archivio sostituito: ${toSave.length} kit e ${photosSaved} foto ✓`, 'cyan');
    } else {
      // MERGE mode (non-destructive: never overwrites user-modified local kits, ma importa sempre le foto mancanti)
      const existingList = (await window.ModelKitStorage.listModels()).map(normalizeModel);
      const existingByKey = new Map();
      const existingById = new Map();
      let maxId = 0;
      for (const m of existingList) {
        existingByKey.set(getModelMatchKey(m), m);
        existingById.set(Number(m.id), m);
        maxId = Math.max(maxId, parseInt(m.id, 10) || 0);
      }

      const existingPhotos = await window.ModelKitStorage.listAllPhotos();
      const existingPhotoById = new Map(existingPhotos.map(p => [String(p.id), p]));
      const oldToLocalModelId = new Map();
      const modelsToSaveById = new Map();
      let addedCount = 0;
      let mergedCount = 0;
      let skippedCount = 0;

      for (const imp of importedModels) {
        const key = getModelMatchKey(imp);
        const existing = existingByKey.get(key);
        if (!existing) {
          maxId++;
          const newModel = { ...imp, id: maxId };
          modelsToSaveById.set(maxId, newModel);
          existingByKey.set(key, newModel);
          existingById.set(maxId, newModel);
          oldToLocalModelId.set(String(imp.id), maxId);
          addedCount++;
        } else {
          oldToLocalModelId.set(String(imp.id), Number(existing.id));
          // Aggiorna i campi del kit solo se il kit locale non era stato modificato dall'utente
          if (!hasUserModifications(existing) && hasUserModifications(imp)) {
            const merged = { ...existing, ...imp, id: Number(existing.id) };
            modelsToSaveById.set(Number(existing.id), merged);
            existingByKey.set(key, merged);
            existingById.set(Number(existing.id), merged);
            mergedCount++;
          } else {
            skippedCount++;
          }
        }
      }

      let photosAdded = 0;
      for (const p of importedPhotos) {
        let targetModelId = oldToLocalModelId.get(String(p.modelId));
        if (!targetModelId && p.modelMatchKey) {
          const matchedModel = existingByKey.get(p.modelMatchKey);
          if (matchedModel) targetModelId = Number(matchedModel.id);
        }
        if (!targetModelId) continue;

        // Evita duplicati identici sullo stesso kit, ma non scartare foto con ID in collisione su kit diversi
        const dup = existingPhotoById.get(String(p.id));
        if (dup && Number(dup.modelId) === Number(targetModelId)) continue;
        const photoIdToUse = dup ? undefined : p.id;

        const thumbBlob = p.blob ? await window.ModelKitStorage.createThumbnailBlob(p.blob) : null;
        const savedPhoto = await window.ModelKitStorage.savePhoto({
          id: photoIdToUse,
          modelId: Number(targetModelId),
          blob: p.blob,
          thumbBlob,
          dataUrl: p.dataUrl,
          mimeType: p.mimeType,
          isPrimary: Boolean(p.isPrimary),
          createdAt: p.createdAt
        });
        existingPhotoById.set(String(savedPhoto.id), savedPhoto);
        photosAdded++;

        const owner = modelsToSaveById.get(Number(targetModelId)) || existingById.get(Number(targetModelId));
        if (owner && !owner.primaryPhotoId) {
          owner.primaryPhotoId = savedPhoto.id;
          modelsToSaveById.set(Number(targetModelId), owner);
        }
      }

      const batchToSave = Array.from(modelsToSaveById.values());
      if (batchToSave.length > 0) {
        await window.ModelKitStorage.saveModelsBatch(batchToSave);
      }

      showToast(`➕ Unione completata: ${addedCount} nuovi, ${mergedCount} aggiornati, ${skippedCount} mantenuti, ${photosAdded} foto ✓`, 'cyan');
    }

    const hadMyModelsBeforeImport = hasMyModelKits(allModels);
    allModels = (await window.ModelKitStorage.listModels()).map(normalizeModel);
    if (!hadMyModelsBeforeImport && hasMyModelKits(allModels)) {
      toggleMyModelKit = true;
    }
    await rebuildPrimaryThumbCache();
    populateBrandDatalist();
    updateFilterUI();
    renderGrid();
    refreshStats();
    refreshStorageInfoPanel();
    closeImportModal();
  } catch (err) {
    console.error('Errore durante importazione:', err);
    if (window.ModelKitStorage.isQuotaError(err)) {
      showToast('⚠️ Spazio di archiviazione del browser esaurito: impossibile importare tutte le foto.', 'error');
    } else {
      showToast('Errore durante l\'importazione del backup', 'error');
    }
  }
}

// ─── DEDICATED PAGES (IMPOSTAZIONI & GUIDA) ──────────────────────────────────
// Gestite tramite navigateToPage('settings' | 'guide' | 'home') e hash routing (#/impostazioni, #/guida).

// ─── PWA INSTALL PROMPT (CHROMIUM ANDROID/DESKTOP & iOS SAFARI) ──────────────
function isRunningStandalone() {
  return Boolean(
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true
  );
}

function isIosDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isPwaInstallDismissed() {
  const until = parseInt(localStorage.getItem(LS_PWA_INSTALL_DISMISSED) || '0', 10) || 0;
  return Date.now() < until;
}

function hidePwaInstallBanner() {
  const banner = $('pwaInstallBanner');
  if (banner) banner.style.display = 'none';
}

function showPwaInstallBanner(mode) {
  if (isRunningStandalone() || isPwaInstallDismissed()) return;
  const banner = $('pwaInstallBanner');
  const ctaBtn = $('btnPwaInstallAction');
  const subEl  = $('pwaInstallSub');
  if (!banner || !ctaBtn) return;

  pwaInstallMode = mode;
  if (mode === 'ios') {
    ctaBtn.textContent = '📲 INSTALLA SU IPHONE';
    if (subEl) subEl.textContent = 'Aggiungi mymodelkit alla schermata Home per usarla come app.';
  } else {
    ctaBtn.textContent = '📲 INSTALLA APP';
    if (subEl) subEl.textContent = 'Installa mymodelkit per usarla a schermo intero e offline.';
  }
  banner.style.display = '';
}

function openIosInstallModal() {
  const modal = $('iosInstallModalBackdrop');
  if (!modal) return;
  modal.style.display = '';
  pushModalHistory('iosInstall');
}

function closeIosInstallModal(fromPopstate = false) {
  const modal = $('iosInstallModalBackdrop');
  if (!modal) return;
  modal.style.display = 'none';
  popModalHistory('iosInstall', fromPopstate);
}

function initPwaInstallSystem() {
  if (isRunningStandalone()) {
    hidePwaInstallBanner();
    return;
  }

  // Android / Desktop Chromium
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    showPwaInstallBanner('chromium');
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    hidePwaInstallBanner();
    showToast('📲 mymodelkit installata sul dispositivo ✓', 'cyan');
  });

  // iOS Safari (does not fire beforeinstallprompt)
  if (isIosDevice()) {
    showPwaInstallBanner('ios');
  }

  $('btnPwaInstallAction')?.addEventListener('click', async () => {
    if (pwaInstallMode === 'ios') {
      openIosInstallModal();
      return;
    }
    if (!deferredInstallPrompt) return;
    try {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (choice && choice.outcome === 'accepted') {
        hidePwaInstallBanner();
      }
    } catch (err) {
      console.warn('Install prompt error:', err);
    }
  });

  $('btnPwaInstallDismiss')?.addEventListener('click', () => {
    const snoozeUntil = Date.now() + PWA_INSTALL_DISMISS_DAYS * 24 * 60 * 60 * 1000;
    localStorage.setItem(LS_PWA_INSTALL_DISMISSED, String(snoozeUntil));
    hidePwaInstallBanner();
  });

  $('btnIosInstallClose')?.addEventListener('click', closeIosInstallModal);
  $('btnIosInstallDone')?.addEventListener('click', closeIosInstallModal);
  $('iosInstallModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === $('iosInstallModalBackdrop')) closeIosInstallModal();
  });
}



// ─── EVENT LISTENERS ─────────────────────────────────────────────────────────
function setupEventListeners() {
  // Independent Quick Toggle Buttons (Lista Desideri / My Model Kit)
  $('btnViewWishlist')?.addEventListener('click', () => {
    toggleWishlist = !toggleWishlist;
    if (toggleWishlist && !toggleMyModelKit && filterStatus !== 'ALL' && filterStatus !== 'DESIRED') {
      filterStatus = 'ALL';
    }
    updateFilterUI();
    renderGrid();
  });
  $('btnViewMyModel')?.addEventListener('click', () => {
    toggleMyModelKit = !toggleMyModelKit;
    if (toggleMyModelKit && !toggleWishlist && filterStatus !== 'ALL' && !MY_MODEL_STATUSES.includes(filterStatus)) {
      filterStatus = 'ALL';
    }
    updateFilterUI();
    renderGrid();
  });

  // Filters & Sort
  $('statusFilterSelect')?.addEventListener('change', (e) => {
    filterStatus = e.target.value;
    if (filterStatus === 'DESIRED') {
      toggleWishlist = true;
      toggleMyModelKit = false;
    } else if (MY_MODEL_STATUSES.includes(filterStatus)) {
      toggleMyModelKit = true;
      toggleWishlist = false;
    } else {
      toggleMyModelKit = false;
      toggleWishlist = false;
    }
    updateFilterUI();
    renderGrid();
  });
  $('scaleFilterSelect')?.addEventListener('change', (e) => {
    filterScale = e.target.value;
    updateFilterUI();
    renderGrid();
  });
  $('categoryFilterSelect')?.addEventListener('change', (e) => {
    filterCategory = e.target.value;
    updateFilterUI();
    renderGrid();
  });
  $('sortFilterSelect')?.addEventListener('change', (e) => {
    sortKey = e.target.value;
    updateFilterUI();
    renderGrid();
  });

  // Debounced Search & Brand
  let searchTimer = null;
  $('searchInput')?.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      searchQuery = e.target.value;
      renderGrid();
    }, 160);
  });

  let brandTimer = null;
  $('brandFilterInput')?.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    if ($('btnClearBrandFilter')) $('btnClearBrandFilter').style.display = val ? '' : 'none';
    clearTimeout(brandTimer);
    brandTimer = setTimeout(() => {
      filterBrand = val || 'ALL';
      renderGrid();
    }, 160);
  });

  $('btnClearBrandFilter')?.addEventListener('click', () => {
    filterBrand = 'ALL';
    updateFilterUI();
    renderGrid();
  });

  $('btnResetFilters')?.addEventListener('click', () => {
    filterStatus = 'ALL';
    toggleMyModelKit = hasMyModelKits(allModels);
    toggleWishlist = false;
    filterScale = 'ALL';
    filterCategory = 'ALL';
    filterBrand = 'ALL';
    searchQuery = '';
    sortKey = 'kitCode';
    if ($('searchInput')) $('searchInput').value = '';
    updateFilterUI();
    renderGrid();
  });

  // Grid Card Clicks (Delegation: Dettagli / Modifica)
  $('modelsGrid')?.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('button[data-action]');
    const card = e.target.closest('.model-card');
    if (!card) return;
    const id = Number(card.dataset.id);
    const model = allModels.find(m => Number(m.id) === id);
    if (!model) return;
    if (actionBtn && actionBtn.dataset.action === 'edit') {
      e.stopPropagation();
      openEditModelModal(model);
      return;
    }
    openDetailModal(model);
  });
  $('modelsGrid')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.model-card');
      if (!card) return;
      e.preventDefault();
      const model = allModels.find(m => Number(m.id) === Number(card.dataset.id));
      if (model) openDetailModal(model);
    }
  });

  // New Model & Seed Catalog Buttons
  $('btnHeaderNewModel')?.addEventListener('click', openNewModelModal);
  $('btnEmptyAddNew')?.addEventListener('click', openNewModelModal);
  $('btnEmptyLoadSeeds')?.addEventListener('click', async () => {
    const seeded = collectPreloadedTextCatalogs();
    await window.ModelKitStorage.saveModelsBatch(seeded);
    allModels = (await window.ModelKitStorage.listModels()).map(normalizeModel);
    populateBrandDatalist();
    renderGrid();
    refreshStats();
    showToast(`📦 Catalogo precaricato (${seeded.length} kit) pronto!`, 'cyan');
  });

  // Edit Modal Events
  $('btnModalClose')?.addEventListener('click', closeEditModal);
  $('btnCancelModal')?.addEventListener('click', closeEditModal);
  $('modelModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === $('modelModalBackdrop')) closeEditModal();
  });
  $('modelForm')?.addEventListener('submit', handleFormSubmit);
  $('btnDeleteInEditModal')?.addEventListener('click', handleDeleteCurrentModel);
  $('formProgress')?.addEventListener('input', (e) => {
    if ($('formProgressDisplay')) $('formProgressDisplay').textContent = `${e.target.value}%`;
  });

  // Multi-Photo Manager Events
  $('btnCameraPhoto')?.addEventListener('click', () => {
    const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobileDevice) {
      $('formPhotoCamera')?.click();
    } else {
      openDesktopWebcamModal();
    }
  });
  $('btnWebcamClose')?.addEventListener('click', closeWebcamModal);
  $('btnWebcamCancel')?.addEventListener('click', closeWebcamModal);
  $('btnWebcamCapture')?.addEventListener('click', captureDesktopWebcamFrame);
  $('webcamModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === $('webcamModalBackdrop')) closeWebcamModal();
  });
  $('btnChoosePhoto')?.addEventListener('click', () => $('formPhotoFile')?.click());
  $('btnRotateSelectedPhoto')?.addEventListener('click', () => {
    if (editPhotos.length > 0) {
      rotateEditPhotoAt(selectedEditPhotoIndex);
    }
  });
  $('formPhotoCamera')?.addEventListener('change', async (e) => {
    await handleAddPhotoFiles(e.target.files);
    e.target.value = '';
  });
  $('formPhotoFile')?.addEventListener('change', async (e) => {
    await handleAddPhotoFiles(e.target.files);
    e.target.value = '';
  });
  $('formPhotoReplaceFile')?.addEventListener('change', async (e) => {
    if (e.target.files && e.target.files[0]) {
      await handleReplacePhotoFile(e.target.files[0]);
    }
    e.target.value = '';
  });

  $('formPhotosStrip')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-photo-action]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const action = btn.dataset.photoAction;
    const idx = parseInt(btn.dataset.index, 10);
    if (isNaN(idx) || idx < 0 || idx >= editPhotos.length) return;

    if (action === 'select') {
      selectedEditPhotoIndex = idx;
      renderEditPhotoManager();
    } else if (action === 'primary') {
      editPhotos.forEach((p, i) => { p.isPrimary = (i === idx); });
      selectedEditPhotoIndex = idx;
      renderEditPhotoManager();
      showToast('★ Foto principale selezionata (premi SALVA per confermare)', 'cyan');
    } else if (action === 'rotate') {
      rotateEditPhotoAt(idx);
    } else if (action === 'replace') {
      replacingPhotoIndex = idx;
      $('formPhotoReplaceFile')?.click();
    } else if (action === 'delete') {
      const removed = editPhotos.splice(idx, 1)[0];
      if (removed) {
        if (removed.isExisting && removed.id) deletedPhotoIds.push(removed.id);
        if (removed.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      }
      renderEditPhotoManager();
    }
  });

  // Detail Modal Close
  $('btnDetailClose')?.addEventListener('click', closeDetailModal);
  $('detailModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === $('detailModalBackdrop')) closeDetailModal();
  });

  // Dedicated Page Navigation Events (Home / Impostazioni & Dati / Guida)
  $('btnHeaderHome')?.addEventListener('click', () => navigateToPage('home'));
  $('btnHeaderHome')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      navigateToPage('home');
    }
  });
  $('btnHeaderSettings')?.addEventListener('click', () => navigateToPage('settings'));
  $('btnSettingsBackBottom')?.addEventListener('click', () => navigateToPage('home'));
  $('btnToggleChangelog')?.addEventListener('click', () => {
    const btn = $('btnToggleChangelog');
    const isOpen = btn?.getAttribute('aria-expanded') === 'true';
    setChangelogOpen(!isOpen);
  });
  $('btnHeaderGuide')?.addEventListener('click', () => navigateToPage('guide'));
  $('btnGuideBack')?.addEventListener('click', goBackFromPage);
  $('btnGuideBackBottom')?.addEventListener('click', () => navigateToPage('home'));

  $('btnPrintWishlist')?.addEventListener('click', printWishlistReport);
  $('btnRequestPersist')?.addEventListener('click', async () => {
    const res = await window.ModelKitStorage.requestPersistence();
    const granted = Boolean(res && res.persisted);
    await refreshStorageInfoPanel();
    showToast(granted ? '🔒 Storage persistente attivato ✓' : 'Il browser non ha concesso la persistenza automatica', granted ? 'cyan' : 'error');
  });

  // Backup Export & Import Events
  $('btnExportJson')?.addEventListener('click', exportZipBackup);
  $('btnSettingsExportZip')?.addEventListener('click', exportZipBackup);
  $('btnReminderSaveBackup')?.addEventListener('click', exportZipBackup);
  $('btnReminderDismiss')?.addEventListener('click', () => {
    // Snooze for 3 days
    localStorage.setItem(LS_REMINDER_SNOOZE_UNTIL, String(Date.now() + 3 * 24 * 60 * 60 * 1000));
    updateBackupReminderBanner();
  });

  $('btnSettingsImportTrigger')?.addEventListener('click', () => {
    $('importJsonInput')?.click();
  });

  $('importJsonInput')?.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (file) await handleImportFileSelected(file);
  });

  // Import Preview Modal
  $('btnImportModalClose')?.addEventListener('click', closeImportModal);
  $('btnImportCancel')?.addEventListener('click', closeImportModal);
  $('importModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === $('importModalBackdrop')) closeImportModal();
  });
  $('btnImportMerge')?.addEventListener('click', () => executeImport('merge'));
  $('btnImportReplace')?.addEventListener('click', () => executeImport('replace'));

  // Escape Key (chiude i modali residui)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if ($('iosInstallModalBackdrop')?.style.display !== 'none') closeIosInstallModal();
    else if ($('webcamModalBackdrop')?.style.display !== 'none') closeWebcamModal();
    else if ($('importModalBackdrop')?.style.display !== 'none') closeImportModal();
    else if ($('modelModalBackdrop')?.style.display !== 'none') closeEditModal();
    else if ($('detailModalBackdrop')?.style.display !== 'none') closeDetailModal();
  });
}

// ─── CHANGELOG (PAGINA SETUP) ────────────────────────────────────────────────
function setChangelogOpen(isOpen) {
  const blockEl = $('settingsVersionBlock');
  const btnEl = $('btnToggleChangelog');
  const panelEl = $('settingsChangelogPanel');
  if (!blockEl || !btnEl || !panelEl) return;
  const open = Boolean(isOpen);
  blockEl.classList.toggle('is-open', open);
  btnEl.setAttribute('aria-expanded', open ? 'true' : 'false');
  panelEl.hidden = !open;
}

function initChangelogSection() {
  const blockEl = $('settingsVersionBlock');
  const infoEl = $('settingsVersionInfo');
  const listEl = $('settingsChangelogList');
  if (!blockEl || !infoEl || !listEl) return;

  const entries = Array.isArray(window.APP_CHANGELOG) ? window.APP_CHANGELOG : [];
  if (entries.length === 0) {
    blockEl.style.display = 'none';
    return;
  }

  const latest = entries[0];
  const latestVersion = String(latest.version || '').trim();
  const latestDate = String(latest.date || '').trim();
  infoEl.textContent = `MyModelKit v${latestVersion} • Aggiornato il ${latestDate}`;

  listEl.innerHTML = entries.map((entry) => {
    const ver = escHtml(entry.version || '');
    const date = escHtml(entry.date || '');
    const items = Array.isArray(entry.changes) ? entry.changes : [];
    const itemsHtml = items
      .map((item) => `<li>${escHtml(item)}</li>`)
      .join('');
    return `
      <article class="settings-changelog-entry">
        <header class="settings-changelog-entry-header">
          <span class="settings-changelog-version">v${ver}</span>
          <span class="settings-changelog-date">${date}</span>
        </header>
        <ul class="settings-changelog-items">${itemsHtml}</ul>
      </article>
    `;
  }).join('');

  setChangelogOpen(false);
}

// ─── BOOT SEQUENCE ────────────────────────────────────────────────────────────
async function bootSystem() {
  setInterval(updateClock, 1000);
  updateClock();
  const supportLabelEl = $('settingsSupportLabel');
  const supportEmailLinkEl = $('settingsSupportEmailLink');
  const supportEmailTextEl = $('settingsSupportEmailText');
  if (supportLabelEl) supportLabelEl.textContent = SUPPORT_CONTACT.label;
  if (supportEmailLinkEl) supportEmailLinkEl.href = `mailto:${SUPPORT_CONTACT.email}`;
  if (supportEmailTextEl) supportEmailTextEl.textContent = SUPPORT_CONTACT.email;
  initChangelogSection();
  setupEventListeners();
  initHistoryNavigation();
  initPwaInstallSystem();
  updateFilterUI();

  try {
    await window.ModelKitStorage.init();
    // Ask browser for persistent storage right away (non-blocking)
    window.ModelKitStorage.requestPersistence().catch(() => {});

    let models = await window.ModelKitStorage.listModels();
    if (models.length === 0) {
      const seeded = collectPreloadedTextCatalogs();
      if (seeded.length > 0) {
        await window.ModelKitStorage.saveModelsBatch(seeded);
        models = seeded;
        localStorage.setItem('mmk_heller_seeded_v1', '1');
      }
    } else if (typeof HELLER_MODELS !== 'undefined' && Array.isArray(HELLER_MODELS) && !localStorage.getItem('mmk_heller_seeded_v1')) {
      // Integra automaticamente (una tantum, senza sovrascrivere nulla) il catalogo Heller nell'archivio locale esistente
      const existingKeys = new Set();
      const existingNameKeys = new Set();
      let maxId = 0;
      for (const m of models) {
        const nm = normalizeModel(m);
        existingKeys.add(getModelMatchKey(nm));
        existingNameKeys.add(`${String(nm.brand || '').trim().toLowerCase()}|${nm.scale}|${String(nm.name || '').trim().toLowerCase()}`);
        maxId = Math.max(maxId, parseInt(m.id, 10) || 0);
      }
      const nowIso = new Date().toISOString();
      const toAdd = [];
      for (const raw of HELLER_MODELS) {
        const item = normalizeModel({
          ...raw,
          status: 'WISHLIST',
          progress: 0,
          stage: 'Non Iniziato (Backlog)',
          location: '',
          purchasePrice: 0,
          estimatedValue: 0,
          aftermarket: '',
          decalsOriginal: '',
          decalsAftermarket: '',
          photo: null,
          primaryPhotoId: null,
          addedAt: nowIso
        });
        const key = getModelMatchKey(item);
        const nameKey = `${String(item.brand || '').trim().toLowerCase()}|${item.scale}|${String(item.name || '').trim().toLowerCase()}`;
        if (existingKeys.has(key) || existingNameKeys.has(nameKey)) continue;
        existingKeys.add(key);
        existingNameKeys.add(nameKey);
        maxId++;
        item.id = maxId;
        toAdd.push(item);
      }
      if (toAdd.length > 0) {
        await window.ModelKitStorage.saveModelsBatch(toAdd);
        models = models.concat(toAdd);
        showToast(`📦 Catalogo Heller aggiunto (${toAdd.length} nuovi kit) ✓`, 'cyan');
      }
      localStorage.setItem('mmk_heller_seeded_v1', '1');
    }

    allModels = models.map(normalizeModel);
    toggleMyModelKit = hasMyModelKits(allModels);
    await rebuildPrimaryThumbCache();
    populateBrandDatalist();
    updateFilterUI();
    renderGrid();
    refreshStats();
    updateBackupReminderBanner();
  } catch (err) {
    console.error('Errore avvio archivio locale:', err);
    showToast('Errore nell\'inizializzazione di IndexedDB', 'error');
  }
}

document.addEventListener('DOMContentLoaded', bootSystem);
