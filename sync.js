// === КОНФИГ, СРЕДА ЗАПУСКА (TELEGRAM / APK) И СОСТОЯНИЕ ===

const API_URL = 'https://script.google.com/macros/s/AKfycbyh8Jo7d2fNrPTlWxQNOqwcM6TiSpOH-j3DXV2Cjflq44gAIiuyAYc16I2WjhEYb_Dc/exec';
const CACHE_KEY = 'recon_cache_v1';
const AUTH_USER_KEY = 'recon_auth_user_id_v1';
const AUTH_TOKEN_KEY = 'recon_auth_token_v1';
const AUTH_EXPIRED_KEY = 'recon_auth_expired_v1';
const ADMIN_PREFS_KEY = 'recon_admin_prefs_v1';
const THEME_PREF_KEY = 'recon_theme_pref_v1';
const ONBOARDING_DONE_KEY = 'recon_onboarding_v1_done';
const SCHEDULE_KEY = 'recon_schedule_v1';
const VISIT_LOG_KEY = 'recon_visit_log_v1';
const VISIT_LOG_RETENTION_DAYS = 120;
const OUTBOX_DB_NAME = 'recon_db';
const OUTBOX_STORE_NAME = 'outbox';
const DEFAULT_CITIES = ['Москва', 'Санкт-Петербург', 'Краснодар'];
const TELEMOST_ALLOWED_HOSTS = ['telemost.yandex.ru', 'telemost.yandex.com'];
const MAPS_ALLOWED_HOSTS = ['maps.yandex.ru', 'yandex.ru', 'ya.ru', 'maps.app.goo.gl', '2gis.ru', 'go.2gis.com'];
const OUTBOX_RETRY_DELAYS_MS = [5000, 15000, 45000];
const MAX_TASK_MEDIA = 5;

// Реестр UI-колбэков для отвязки sync.js от UI-модулей (v2.4.4)
const uiHooks = {};

function registerUiHooks(hooks) {
  Object.assign(uiHooks, hooks || {});
}

function offlineToast(onlineMsg) {
  return (navigator && navigator.onLine === false)
    ? 'Сохранено в очередь — уйдёт при сети'
    : onlineMsg;
}

const tgRaw = window.Telegram ? window.Telegram.WebApp : null;
const isTelegramEnv = Boolean(tgRaw && (tgRaw.initData || tgRaw.initDataUnsafe?.user?.id));
const tg = isTelegramEnv ? tgRaw : null;
const isCapacitorEnv = Boolean(
  window.Capacitor &&
  typeof window.Capacitor.isNativePlatform === 'function' &&
  window.Capacitor.isNativePlatform()
);

function getSavedAuthUserId() {
  try { return String(localStorage.getItem(AUTH_USER_KEY) || '').trim(); } catch (_) { return ''; }
}

function setSavedAuthUserId(uid) {
  try {
    if (uid) localStorage.setItem(AUTH_USER_KEY, String(uid).trim());
    else localStorage.removeItem(AUTH_USER_KEY);
  } catch (_) {}
}

function getSavedAuthToken() {
  try { return String(localStorage.getItem(AUTH_TOKEN_KEY) || '').trim(); } catch (_) { return ''; }
}

function setSavedAuthToken(tok) {
  try {
    if (tok) {
      localStorage.setItem(AUTH_TOKEN_KEY, String(tok).trim());
      localStorage.removeItem(AUTH_EXPIRED_KEY);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch (_) {}
}

function isAuthExpiredFlag() {
  try { return localStorage.getItem(AUTH_EXPIRED_KEY) === '1'; } catch (_) { return false; }
}

function setAuthExpiredFlag(expired) {
  try {
    if (expired) localStorage.setItem(AUTH_EXPIRED_KEY, '1');
    else localStorage.removeItem(AUTH_EXPIRED_KEY);
  } catch (_) {}
}

function hasLegacyStandaloneSession() {
  return !isTelegramEnv && Boolean(getSavedAuthUserId()) && !getSavedAuthToken() && !isAuthExpiredFlag();
}

function needsStandaloneLogin() {
  return !isTelegramEnv && (!getSavedAuthUserId() || !getSavedAuthToken());
}

function getAuthPayloadFields() {
  const fields = {};
  if (isTelegramEnv && tg && tg.initData) {
    fields.init_data = String(tg.initData);
  } else {
    const tok = getSavedAuthToken();
    if (tok) fields.session_token = tok;
  }
  return fields;
}

function handleServerAuthRequired(errMsg) {
  if (isTelegramEnv) {
    showToast(errMsg || 'Сессия Telegram устарела — закрой и открой приложение заново', { duration: 4500 });
    return;
  }
  bumpSessionEpoch();
  stopAutoSync();
  clearAllPendingTimers();
  setSavedAuthToken('');
  setAuthExpiredFlag(true);
  try { localStorage.removeItem(CACHE_KEY); } catch (_) {}
  state.stores = [];
  state.archivedStores = [];
  state.openTasks = [];
  state.archive = [];
  state.archiveTotals = {};
  state.technicians = {};
  state.team = [];
  state.selectedStoreId = null;
  state.dataVer = '';
  state.telemostUrl = '';
  state.currentUser = {
    id: '',
    name: '',
    city: '',
    cities: [],
    isAdmin: false,
    isLeader: false,
    roleLabel: '',
    accessStatus: 'loading',
    tgNotify: false
  };
  loadedFullArchiveStoreIds.clear();
  sentViewTaskIds.clear();
  syncRuntime.hasRenderedData = false;
  syncRuntime.lastSyncCompletedAt = 0;
  uiHooks.showAuthScreen?.(errMsg || 'Сессия истекла — запроси новый код командой /code в боте');
}

function getThemePref() {
  try {
    const val = String(localStorage.getItem(THEME_PREF_KEY) || 'auto').trim();
    return (val === 'light' || val === 'dark') ? val : 'auto';
  } catch (_) {
    return 'auto';
  }
}

function setThemePref(pref) {
  const clean = (pref === 'light' || pref === 'dark') ? pref : 'auto';
  try { localStorage.setItem(THEME_PREF_KEY, clean); } catch (_) {}
  applyTheme();
  uiHooks.renderThemeSwitcher?.();
}

function applyTheme() {
  const pref = getThemePref();
  const sysDark = tg
    ? tg.colorScheme === 'dark'
    : Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const isDark = pref === 'dark' ? true : (pref === 'light' ? false : sysDark);
  const bgHex = isDark ? '#0A0A0C' : '#F6F6F7';
  const rootEl = document.documentElement;
  rootEl.classList.toggle('dark', isDark);
  rootEl.style.backgroundColor = bgHex;
  rootEl.style.colorScheme = isDark ? 'dark' : 'light';
  document.getElementById('metaThemeColor')?.setAttribute('content', bgHex);
  try {
    tg?.setHeaderColor(bgHex);
    tg?.setBackgroundColor(bgHex);
  } catch (_) {}

  if (isCapacitorEnv && window.Capacitor?.Plugins?.StatusBar) {
    try {
      const sb = window.Capacitor.Plugins.StatusBar;
      sb.setBackgroundColor({ color: bgHex });
      sb.setStyle({ style: isDark ? 'DARK' : 'LIGHT' });
    } catch (_) {}
  }
}

applyTheme();

if (window.matchMedia) {
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  } catch (_) {}
}

if (tg) {
  tg.ready();
  tg.expand();
  try { tg.disableVerticalSwipes?.(); } catch (_) {}
  tg.onEvent('themeChanged', applyTheme);
  tg.BackButton.onClick(() => {
    uiHooks.handleSystemBack?.();
  });
}

const state = {
  stores: [],
  archivedStores: [],
  openTasks: [],
  archive: [],
  archiveTotals: {},
  technicians: {},
  team: [],
  cities: [...DEFAULT_CITIES],
  currentUser: {
    id: '',
    name: '',
    city: '',
    cities: [],
    isAdmin: false,
    isLeader: false,
    roleLabel: '',
    accessStatus: 'loading',
    tgNotify: false
  },
  selectedCity: 'all',
  adminViewMode: 'admin',
  storesFilter: 'all',
  tab: 'stores',
  lastMainTab: 'stores',
  selectedStoreId: null,
  storeTab: 'open',
  serverToday: '',
  dataVer: '',
  telemostUrl: ''
};

const syncRuntime = {
  hasRenderedData: false,
  outbox: [],
  isFlushing: false,
  isLoadingData: false,
  lastSyncCompletedAt: 0,
  currentPushToken: '',
  lastSyncedPushKey: '',
  pushPermissionState: 'unknown',
  sessionEpoch: 0,
  retryAttempt: 0,
  nextRetryAt: 0,
  retryReason: ''
};

let outboxRetryTimer = null;

function cancelOutboxRetryTimer(resetAttempt = false) {
  if (outboxRetryTimer) {
    clearTimeout(outboxRetryTimer);
    outboxRetryTimer = null;
  }
  syncRuntime.nextRetryAt = 0;
  if (resetAttempt) {
    syncRuntime.retryAttempt = 0;
    syncRuntime.retryReason = '';
  }
}

function bumpSessionEpoch() {
  syncRuntime.sessionEpoch += 1;
  syncRuntime.isFlushing = false;
  syncRuntime.isLoadingData = false;
  syncRuntime.outbox.forEach(it => { if (it) it.inFlight = false; });
  setSyncing(false);
  cancelOutboxRetryTimer(true);
  return syncRuntime.sessionEpoch;
}
let autoSyncTimer = null;
const AUTO_SYNC_INTERVAL_MS = 60000;
const RESUME_SYNC_COOLDOWN_MS = 25000;
let pendingConfirmCallback = null;

const localThumbUrls = {};
const sentViewTaskIds = new Set();
const loadedFullArchiveStoreIds = new Set();
const pendingCompletions = {};
const pendingVisitCompletions = {};

// === ТЕКУЩИЙ ПОЛЬЗОВАТЕЛЬ И РЕЖИМ АДМИНА ===

let adminPrefsLoadedForUser = '';

function isRealAdmin() {
  return Boolean(state.currentUser?.isAdmin) && state.currentUser?.accessStatus === 'ok';
}

function isRealLeader() {
  return Boolean(state.currentUser?.isLeader) && state.currentUser?.accessStatus === 'ok';
}

function isEmulatingTechnician() {
  return isRealAdmin() && state.adminViewMode === 'technician';
}

function getAllAdminCities() {
  return (Array.isArray(state.cities) && state.cities.length) ? state.cities : DEFAULT_CITIES;
}

function getEffectiveTechCity() {
  const cities = getAllAdminCities();
  if (state.selectedCity && state.selectedCity !== 'all' && state.selectedCity !== '__none__' && cities.includes(state.selectedCity)) {
    return state.selectedCity;
  }
  return cities[0] || DEFAULT_CITIES[0];
}

function saveAdminPrefs() {
  if (!isRealAdmin()) return;
  const uid = String(state.currentUser?.id || '').trim();
  if (!uid) return;
  try {
    localStorage.setItem(ADMIN_PREFS_KEY, JSON.stringify({
      userId: uid,
      viewMode: state.adminViewMode === 'technician' ? 'technician' : 'admin',
      selectedCity: state.selectedCity || 'all'
    }));
  } catch (_) {}
}

function clearAdminPrefs() {
  adminPrefsLoadedForUser = '';
  try { localStorage.removeItem(ADMIN_PREFS_KEY); } catch (_) {}
}

function applyAdminPrefsIfNeeded() {
  if (!isRealAdmin()) {
    state.adminViewMode = 'admin';
    return;
  }
  const uid = String(state.currentUser?.id || '').trim();
  if (!uid || adminPrefsLoadedForUser === uid) return;
  adminPrefsLoadedForUser = uid;
  try {
    const raw = localStorage.getItem(ADMIN_PREFS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || String(parsed.userId || '') !== uid) return;
    state.adminViewMode = parsed.viewMode === 'technician' ? 'technician' : 'admin';
    if (typeof parsed.selectedCity === 'string' && parsed.selectedCity) {
      state.selectedCity = parsed.selectedCity;
    }
  } catch (_) {}
}

function sanitizeSelectedCity() {
  const allowedCities = getAllAdminCities();
  if (isEmulatingTechnician()) {
    state.selectedCity = getEffectiveTechCity();
    return;
  }
  const userCities = isRealAdmin() ? allowedCities : (Array.isArray(state.currentUser?.cities) ? state.currentUser.cities : []);
  const hasUnassigned = state.stores.some(s => !s.city) || state.archivedStores.some(s => !s.city);
  if (state.selectedCity === '__none__') {
    if (!hasUnassigned) state.selectedCity = 'all';
  } else if (state.selectedCity !== 'all' && !userCities.includes(state.selectedCity)) {
    state.selectedCity = 'all';
  }
}

function getCurrentUser() {
  const u = tg?.initDataUnsafe?.user;
  const savedId = !isTelegramEnv ? getSavedAuthUserId() : '';
  const id = (u && u.id ? String(u.id) : '') || savedId || (state.currentUser?.id || '');
  const registeredName = (state.currentUser && state.currentUser.name) || (id && state.technicians ? state.technicians[id] : '');
  const fallbackName = u
    ? ([u.first_name, u.last_name].filter(Boolean).join(' ') || (u.username ? '@' + u.username : ''))
    : '';
  const realIsLeader = Boolean(state.currentUser?.isLeader);
  const realIsAdmin = Boolean(state.currentUser?.isAdmin) || realIsLeader;
  const realRoleLabel = state.currentUser?.roleLabel || (realIsLeader ? 'Руководитель' : (realIsAdmin ? 'Админ' : 'СПВ'));
  const accessStatus = state.currentUser?.accessStatus || 'loading';
  const emulatingTech = realIsAdmin && accessStatus === 'ok' && state.adminViewMode === 'technician';

  if (emulatingTech) {
    const effCity = getEffectiveTechCity();
    return {
      id,
      name: registeredName || fallbackName || '',
      city: effCity,
      cities: [effCity],
      isAdmin: false,
      isLeader: false,
      realIsAdmin: true,
      realIsLeader,
      roleLabel: 'СПВ',
      realRoleLabel,
      accessStatus,
      tgNotify: Boolean(state.currentUser?.tgNotify)
    };
  }

  return {
    id,
    name: registeredName || fallbackName || '',
    city: state.currentUser?.city || '',
    cities: Array.isArray(state.currentUser?.cities) ? state.currentUser.cities : [],
    isAdmin: realIsAdmin,
    isLeader: realIsLeader,
    realIsAdmin,
    realIsLeader,
    roleLabel: realRoleLabel,
    realRoleLabel,
    accessStatus,
    tgNotify: Boolean(state.currentUser?.tgNotify)
  };
}

function canSwitchCities() {
  const me = getCurrentUser();
  return me.accessStatus === 'ok' && (me.isAdmin || me.cities.length > 1);
}

function getAllowedCities() {
  const me = getCurrentUser();
  if (me.isAdmin) {
    return getAllAdminCities();
  }
  return me.cities.length ? me.cities : [];
}

// === БАЗОВЫЕ УТИЛИТЫ ===

function makeId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function nowLocalStr() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function haptic(type = 'light') {
  if (tg && tg.HapticFeedback && typeof tg.HapticFeedback.impactOccurred === 'function') {
    try {
      tg.HapticFeedback.impactOccurred(type);
      return;
    } catch (_) {}
  }
  const capHaptics = isCapacitorEnv ? window.Capacitor?.Plugins?.Haptics : null;
  if (capHaptics && typeof capHaptics.impact === 'function') {
    try {
      const style = type === 'heavy' ? 'HEAVY' : (type === 'medium' ? 'MEDIUM' : 'LIGHT');
      capHaptics.impact({ style });
      return;
    } catch (_) {}
  }
  if (navigator && typeof navigator.vibrate === 'function') {
    try {
      const ms = type === 'heavy' ? 28 : (type === 'medium' ? 16 : 9);
      navigator.vibrate(ms);
    } catch (_) {}
  }
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hideToast() {
  const el = document.getElementById('toast');
  if (!el) return;
  el.classList.remove('is-open', 'has-progress');
  el.innerHTML = '';
  clearTimeout(window._toastTimer);
}

function showToast(msg, options = {}) {
  const el = document.getElementById('toast');
  if (!el) return;

  clearTimeout(window._toastTimer);
  el.classList.remove('has-progress');
  el.innerHTML = '';

  const duration = options && options.duration ? options.duration : 2600;

  const textSpan = document.createElement('span');
  textSpan.className = 'toast-text';
  textSpan.textContent = msg;
  el.appendChild(textSpan);

  if (options && options.actionText && typeof options.onAction === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-undo-btn';
    btn.textContent = options.actionText;
    btn.addEventListener('click', () => {
      hideToast();
      options.onAction();
    });
    el.appendChild(btn);

    const progress = document.createElement('span');
    progress.className = 'toast-progress';
    progress.style.animationDuration = `${duration}ms`;
    el.appendChild(progress);
    el.classList.add('has-progress');
  }

  el.classList.add('is-open');
  window._toastTimer = setTimeout(() => hideToast(), duration);
}

function setSyncing(isSyncing) {
  document.getElementById('mainTopbar')?.classList.toggle('is-syncing', isSyncing);
  document.getElementById('detailTopbar')?.classList.toggle('is-syncing', isSyncing);
  uiHooks.renderProfileSyncStatus?.();
}

function syncBodyModalLock() {
  const hasOpen = Boolean(document.querySelector('.modal-bg.open, .lightbox.open'));
  document.documentElement.classList.toggle('modal-open', hasOpen);
  document.body.classList.toggle('modal-open', hasOpen);
}

function openSheetModal(modalId) {
  const bg = document.getElementById(modalId);
  if (!bg) return;
  const modal = bg.querySelector('.modal');
  bg.classList.remove('is-dragging');
  bg.style.background = '';
  if (modal) {
    modal.classList.remove('is-dragging');
    modal.style.transform = '';
    modal.scrollTop = 0;
  }
  bg.classList.add('open');
  syncBodyModalLock();
}

function closeSheetModal(modalId, fromSwipe = false) {
  const bg = document.getElementById(modalId);
  if (!bg) return;
  const modal = bg.querySelector('.modal');
  bg.classList.remove('is-dragging');
  bg.style.background = '';
  if (modal) {
    modal.classList.remove('is-dragging');
    if (!fromSwipe) modal.style.transform = '';
  }
  bg.classList.remove('open');
  syncBodyModalLock();
  if (fromSwipe && modal) {
    setTimeout(() => {
      if (!bg.classList.contains('open')) {
        modal.style.transform = '';
      }
    }, 260);
  }
}

function confirmDialog(msg, onConfirm, options = {}) {
  if (tg && typeof tg.showConfirm === 'function') {
    tg.showConfirm(msg, ok => { if (ok) onConfirm(); });
    return;
  }
  const modal = document.getElementById('confirmModal');
  const textEl = document.getElementById('confirmMessage');
  const okBtn = document.getElementById('confirmOkBtn');
  if (modal && textEl) {
    pendingConfirmCallback = onConfirm;
    textEl.textContent = msg;
    if (okBtn) {
      okBtn.textContent = (options && options.okText) ? options.okText : 'Подтвердить';
      okBtn.classList.toggle('is-danger', Boolean(options && options.danger));
    }
    openSheetModal('confirmModal');
  } else if (confirm(msg)) {
    onConfirm();
  }
}

function closeConfirmModal(e, fromSwipe = false) {
  if (!e || e.target.id === 'confirmModal') {
    closeSheetModal('confirmModal', fromSwipe);
    pendingConfirmCallback = null;
  }
}

let lastConfirmAcceptedAt = 0;

function acceptConfirmModal() {
  const now = Date.now();
  if (now - lastConfirmAcceptedAt < 350) return;
  lastConfirmAcceptedAt = now;
  const cb = pendingConfirmCallback;
  closeConfirmModal();
  if (typeof cb === 'function') cb();
}

function formatDateDisplay(val) {
  const s = String(val || '').trim();
  if (!s) return '';
  if (/^\d{2}\.\d{2}\.\d{4}(\s+\d{2}:\d{2})?$/.test(s)) return s;
  const cleaned = s.replace(/\s*\([^)]*\)\s*$/, '');
  const d = new Date(cleaned);
  if (!isNaN(d.getTime())) {
    const pad = n => String(n).padStart(2, '0');
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  return s;
}

function shortCityLabel(city) {
  const c = String(city || '').trim();
  if (c === 'Санкт-Петербург') return 'СПб';
  return c;
}

function getTodayMoscowIso() {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Moscow',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());
    const y = parts.find(p => p.type === 'year')?.value;
    const m = parts.find(p => p.type === 'month')?.value;
    const d = parts.find(p => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch (_) {}
  const now = new Date(Date.now() + 3 * 3600 * 1000);
  const pad = n => String(n).padStart(2, '0');
  return `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`;
}

function getActiveTodayIso() {
  return getTodayMoscowIso() || state.serverToday || '';
}
// === ЛИЧНЫЙ ГРАФИК И ЛОКАЛЬНЫЙ ЖУРНАЛ ПОСЕЩЕНИЙ (v2.4.4, ЗАДЕЛ ПОД GAS) ===

function ruDateToIso(dateStr) {
  const m = String(dateStr || '').trim().match(/^(\d{2})\.(\d{2})\.(\d{4})/);
  if (!m) return '';
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function isoDateToRu(isoStr) {
  const m = String(isoStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  return `${m[3]}.${m[2]}.${m[1]}`;
}

function isValidIsoDate(isoStr) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(isoStr || '').trim());
}

function readJsonStorageObject(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
  } catch (_) {
    return {};
  }
}

function getUserScheduleDates(userId = '') {
  const uid = String(userId || getCurrentUser().id || '').trim();
  if (!uid) return {};
  const root = readJsonStorageObject(SCHEDULE_KEY);
  const rawMap = root[uid];
  if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return {};
  const clean = {};
  Object.keys(rawMap).forEach(k => {
    if (isValidIsoDate(k) && rawMap[k]) clean[k] = true;
  });
  return clean;
}

function saveUserScheduleDates(datesMap, userId = '') {
  const uid = String(userId || getCurrentUser().id || '').trim();
  if (!uid) return false;
  const clean = {};
  if (datesMap && typeof datesMap === 'object') {
    Object.keys(datesMap).forEach(k => {
      if (isValidIsoDate(k) && datesMap[k]) clean[k] = true;
    });
  }
  const root = readJsonStorageObject(SCHEDULE_KEY);
  root[uid] = clean;
  try {
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(root));
    return true;
  } catch (err) {
    console.warn('ReCon saveUserScheduleDates error:', err);
    return false;
  }
}

function getUserVisitLog(userId = '') {
  const uid = String(userId || getCurrentUser().id || '').trim();
  if (!uid) return {};
  const root = readJsonStorageObject(VISIT_LOG_KEY);
  const userLog = root[uid];
  if (!userLog || typeof userLog !== 'object' || Array.isArray(userLog)) return {};
  return userLog;
}

function getVisitLogCutoffIso() {
  const cutoff = new Date(Date.now() - VISIT_LOG_RETENTION_DAYS * 86400000);
  const pad = n => String(n).padStart(2, '0');
  return `${cutoff.getUTCFullYear()}-${pad(cutoff.getUTCMonth() + 1)}-${pad(cutoff.getUTCDate())}`;
}

function extractTimeHHMM(val) {
  const m = String(val || '').trim().match(/(\d{2}:\d{2})$/);
  if (m) return m[1];
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function recordLocalVisit(storeOrId, options = {}) {
  const me = getCurrentUser();
  const uid = String(options.userId || me.id || '').trim();
  if (!uid) return;

  const store = (storeOrId && typeof storeOrId === 'object')
    ? storeOrId
    : findAnyStore(String(storeOrId || ''));
  const storeId = String((store && store.id) || (typeof storeOrId === 'string' ? storeOrId : '')).trim();
  if (!storeId) return;

  const dateIso = isValidIsoDate(options.dateIso)
    ? String(options.dateIso).trim()
    : (ruDateToIso(options.at) || getActiveTodayIso());
  if (!isValidIsoDate(dateIso)) return;

  const sourceTag = String(options.source || 'visit').trim() || 'visit';
  const timeStr = options.time ? String(options.time).trim() : extractTimeHHMM(options.at);

  const root = readJsonStorageObject(VISIT_LOG_KEY);
  const userLog = (root[uid] && typeof root[uid] === 'object' && !Array.isArray(root[uid])) ? root[uid] : {};

  // Чистим записи старше VISIT_LOG_RETENTION_DAYS, чтобы не раздувать localStorage
  const cutoffIso = getVisitLogCutoffIso();
  Object.keys(userLog).forEach(k => {
    if (!isValidIsoDate(k) || k < cutoffIso) delete userLog[k];
  });

  const dayList = Array.isArray(userLog[dateIso]) ? userLog[dateIso] : [];
  let entry = dayList.find(item => item && String(item.store_id) === storeId);
  if (!entry) {
    entry = {
      store_id: storeId,
      store_name: String((store && store.name) || options.storeName || 'Магазин').trim(),
      city: String((store && store.city) || '').trim(),
      address: String((store && store.address) || '').trim(),
      time: timeStr,
      sources: [sourceTag]
    };
    dayList.push(entry);
  } else {
    if (store && store.name) entry.store_name = String(store.name).trim();
    if (store && store.city !== undefined) entry.city = String(store.city || '').trim();
    if (store && store.address !== undefined) entry.address = String(store.address || '').trim();
    if (timeStr && (!entry.time || timeStr >= entry.time)) entry.time = timeStr;
    if (!Array.isArray(entry.sources)) entry.sources = [];
    if (!entry.sources.includes(sourceTag)) entry.sources.push(sourceTag);
  }

  userLog[dateIso] = dayList;
  root[uid] = userLog;
  try {
    localStorage.setItem(VISIT_LOG_KEY, JSON.stringify(root));
  } catch (err) {
    console.warn('ReCon recordLocalVisit error:', err);
  }
}

function removeLocalVisit(storeId, options = {}) {
  const me = getCurrentUser();
  const uid = String(options.userId || me.id || '').trim();
  const sid = String(storeId || '').trim();
  if (!uid || !sid) return;

  const dateIso = isValidIsoDate(options.dateIso)
    ? String(options.dateIso).trim()
    : (ruDateToIso(options.at) || getActiveTodayIso());
  if (!isValidIsoDate(dateIso)) return;

  const sourceTag = String(options.source || '').trim();
  const root = readJsonStorageObject(VISIT_LOG_KEY);
  const userLog = root[uid];
  if (!userLog || !Array.isArray(userLog[dateIso])) return;

  const nextList = [];
  let changed = false;
  userLog[dateIso].forEach(item => {
    if (!item || String(item.store_id) !== sid) {
      nextList.push(item);
      return;
    }
    if (!sourceTag) {
      changed = true;
      return;
    }
    const prevSources = Array.isArray(item.sources) ? item.sources : [];
    const filtered = prevSources.filter(s => s !== sourceTag);
    if (filtered.length !== prevSources.length) changed = true;
    if (filtered.length > 0) {
      nextList.push({ ...item, sources: filtered });
    }
  });

  if (!changed) return;
  if (nextList.length) userLog[dateIso] = nextList;
  else delete userLog[dateIso];
  root[uid] = userLog;
  try {
    localStorage.setItem(VISIT_LOG_KEY, JSON.stringify(root));
  } catch (err) {
    console.warn('ReCon removeLocalVisit error:', err);
  }
}

function syncVisitsIntoLocalLog() {
  const me = getCurrentUser();
  const uid = String(me.id || '').trim();
  if (!uid || me.accessStatus !== 'ok') return;

  const root = readJsonStorageObject(VISIT_LOG_KEY);
  const userLog = (root[uid] && typeof root[uid] === 'object' && !Array.isArray(root[uid])) ? root[uid] : {};
  const cutoffIso = getVisitLogCutoffIso();
  const todayIso = getActiveTodayIso();
  let changed = false;

  Object.keys(userLog).forEach(k => {
    if (!isValidIsoDate(k) || k < cutoffIso) {
      delete userLog[k];
      changed = true;
    }
  });

  const upsert = (dateIso, storeId, storeObj, fallbackName, timeStr, sourceTag) => {
    if (!isValidIsoDate(dateIso) || dateIso < cutoffIso) return;
    const sid = String(storeId || '').trim();
    if (!sid) return;
    if (!Array.isArray(userLog[dateIso])) userLog[dateIso] = [];
    const dayList = userLog[dateIso];
    let entry = dayList.find(item => item && String(item.store_id) === sid);
    if (!entry) {
      entry = {
        store_id: sid,
        store_name: String((storeObj && storeObj.name) || fallbackName || 'Магазин').trim(),
        city: String((storeObj && storeObj.city) || '').trim(),
        address: String((storeObj && storeObj.address) || '').trim(),
        time: timeStr || '',
        sources: [sourceTag]
      };
      dayList.push(entry);
      changed = true;
    } else {
      if (storeObj && storeObj.name && entry.store_name !== String(storeObj.name).trim()) {
        entry.store_name = String(storeObj.name).trim();
        changed = true;
      }
      if (timeStr && (!entry.time || timeStr > entry.time)) {
        entry.time = timeStr;
        changed = true;
      }
      if (!Array.isArray(entry.sources)) entry.sources = [];
      if (!entry.sources.includes(sourceTag)) {
        entry.sources.push(sourceTag);
        changed = true;
      }
    }
  };

  // Сохраняем известные прошлые визиты из last_visit_at до того, как их перепишут более поздние визиты
  const allStores = [...state.stores, ...state.archivedStores];
  allStores.forEach(s => {
    const lvAt = String(s.last_visit_at || '').trim();
    if (!lvAt || String(s.last_visit_by_id || '').trim() !== uid) return;
    const dateIso = ruDateToIso(lvAt);
    if (!dateIso || (todayIso && dateIso >= todayIso)) return;
    const mTime = lvAt.match(/(\d{2}:\d{2})$/);
    upsert(dateIso, s.id, s, s.name, mTime ? mTime[1] : '', 'visit');
  });

  // Сохраняем закрытые дела и отчёты текущего пользователя из присланного архива
  state.archive.forEach(t => {
    const repAt = String(t.replaced_at || '').trim();
    if (!repAt || String(t.replaced_by_id || '').trim() !== uid) return;
    const dateIso = ruDateToIso(repAt);
    if (!dateIso) return;
    const mTime = repAt.match(/(\d{2}:\d{2})$/);
    const isRep = String(t.id || '').startsWith('vr_') || t.kind === 'report';
    const srcTag = isRep ? `report:${t.id}` : `task:${t.id}`;
    upsert(dateIso, t.store_id, findAnyStore(t.store_id), t.store_name, mTime ? mTime[1] : '', srcTag);
  });

  if (!changed) return;
  root[uid] = userLog;
  try {
    localStorage.setItem(VISIT_LOG_KEY, JSON.stringify(root));
  } catch (err) {
    console.warn('ReCon syncVisitsIntoLocalLog error:', err);
  }
}


function isStoreInRouteToday(store) {
  if (!store) return false;
  const rDate = String(store.route_date || '').trim();
  const rUid = String(store.route_user_id || '').trim();
  return Boolean(rDate && rUid && rDate === getActiveTodayIso());
}

function normalizeStore(s) {
  const techMap = state.technicians || {};
  const todayIso = getActiveTodayIso();
  const rawRouteDate = String(s.route_date || '').trim();
  const isToday = Boolean(rawRouteDate && rawRouteDate === todayIso && String(s.route_user_id || '').trim());

  const route_user_id = isToday ? String(s.route_user_id || '').trim() : '';
  const route_user_name = isToday
    ? ((route_user_id && techMap[route_user_id]) ? techMap[route_user_id] : String(s.route_user_name || '').trim())
    : '';
  const route_order = isToday ? (Number(s.route_order) || 0) : 0;
  const route_done = isToday ? Boolean(s.route_done === true || String(s.route_done).toUpperCase() === 'TRUE') : false;
  const route_done_at = isToday ? formatDateDisplay(s.route_done_at) : '';

  const last_visit_by_id = String(s.last_visit_by_id || '').trim();
  const last_visit_by_name = (last_visit_by_id && techMap[last_visit_by_id])
    ? techMap[last_visit_by_id]
    : String(s.last_visit_by_name || '').trim();

  return {
    ...s,
    city: String(s.city || '').trim(),
    created_at: formatDateDisplay(s.created_at),
    archived_at: formatDateDisplay(s.archived_at),
    route_date: isToday ? rawRouteDate : '',
    route_user_id,
    route_user_name,
    route_order,
    route_done,
    route_done_at,
    last_visit_at: formatDateDisplay(s.last_visit_at),
    last_visit_by_id,
    last_visit_by_name
  };
}

function normalizeTask(t) {
  let media = [];
  if (Array.isArray(t.media) && t.media.length) {
    media = t.media.filter(m => m && m.type !== 'video' && (m.url || m.thumb)).map((m, i) => ({
      id: String(m.id || ('m_' + t.id + '_' + i)),
      type: 'image',
      url: String(m.url || ''),
      thumb: String(m.thumb || m.url || ''),
      file_id: String(m.file_id || ''),
      role: String(m.role || '').trim() === 'result' ? 'result' : ''
    }));
  } else if (t.photo_url) {
    media = [{
      id: 'legacy_' + String(t.id || '0'),
      type: 'image',
      url: String(t.photo_url),
      thumb: String(t.photo_url),
      file_id: ''
    }];
  }

  const techMap = state.technicians || {};
  const viewed_by = Array.isArray(t.viewed_by)
    ? t.viewed_by.filter(v => v && (v.id || v.name)).map(v => {
        const vid = String(v.id || '');
        return {
          id: vid,
          name: (vid && techMap[vid]) ? techMap[vid] : String(v.name || 'СПВ'),
          at: formatDateDisplay(v.at)
        };
      })
    : [];

  const replaced_by_id = String(t.replaced_by_id || '').trim();
  const replaced_by_name = (replaced_by_id && techMap[replaced_by_id])
    ? techMap[replaced_by_id]
    : String(t.replaced_by_name || '').trim();

  return {
    id: String(t.id || ''),
    store_id: String(t.store_id || ''),
    store_name: String(t.store_name || ''),
    part: String(t.part || ''),
    note: String(t.note || ''),
    status: String(t.status || 'open'),
    urgent: Boolean(t.urgent),
    photo_url: media.length ? media[0].url : String(t.photo_url || ''),
    media,
    viewed_by,
    created_at: formatDateDisplay(t.created_at),
    replaced_at: formatDateDisplay(t.replaced_at),
    replaced_by_id,
    replaced_by_name,
    kind: String(t.kind || '').trim() || 'part',
    batch_id: String(t.batch_id || '').trim(),
    resolution_note: String(t.resolution_note || '').trim()
  };
}

function getTaskMedia(task) {
  if (!task) return [];
  if (Array.isArray(task.media)) return task.media;
  return normalizeTask(task).media;
}

function hasPendingCompletions() {
  return Object.keys(pendingCompletions).length > 0 || Object.keys(pendingVisitCompletions).length > 0;
}

function commitPendingCompletion(taskId) {
  const entry = pendingCompletions[taskId];
  if (!entry) return;
  clearTimeout(entry.timer);
  delete pendingCompletions[taskId];
  queueAction(entry.payload, entry.label);
  if (Array.isArray(entry.extraActions) && entry.extraActions.length) {
    entry.extraActions.forEach(ex => {
      if (ex && ex.payload) queueAction(ex.payload, ex.label);
    });
  }
}

function commitPendingVisitCompletion(storeId) {
  const entry = pendingVisitCompletions[storeId];
  if (!entry) return;
  clearTimeout(entry.timer);
  delete pendingVisitCompletions[storeId];
  queueAction(entry.payload, entry.label);
}

function clearAllPendingTimers() {
  Object.keys(pendingCompletions).forEach(id => {
    clearTimeout(pendingCompletions[id].timer);
    delete pendingCompletions[id];
  });
  Object.keys(pendingVisitCompletions).forEach(id => {
    clearTimeout(pendingVisitCompletions[id].timer);
    delete pendingVisitCompletions[id];
  });
}

function hasPendingLocalEdits() {
  return hasPendingCompletions() || Boolean(uiHooks.isRoutePickerOpen?.());
}

function flushAllPendingCompletions() {
  Object.keys(pendingCompletions).forEach(id => commitPendingCompletion(id));
  Object.keys(pendingVisitCompletions).forEach(id => commitPendingVisitCompletion(id));
  uiHooks.flushPendingRoutePicker?.();
  uiHooks.flushPendingRouteReorder?.();
}

window.addEventListener('pagehide', flushAllPendingCompletions);

// === INDEXEDDB ДЛЯ ОЧЕРЕДИ (ЕДИНОЕ КЕШИРОВАННОЕ СОЕДИНЕНИЕ) ===

let outboxDbPromise = null;

function openOutboxDB() {
  if (outboxDbPromise) return outboxDbPromise;
  outboxDbPromise = new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      outboxDbPromise = null;
      reject(new Error('No IDB'));
      return;
    }
    const req = indexedDB.open(OUTBOX_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(OUTBOX_STORE_NAME)) {
        db.createObjectStore(OUTBOX_STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onclose = () => { outboxDbPromise = null; };
      db.onversionchange = () => {
        try { db.close(); } catch (_) {}
        outboxDbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => {
      outboxDbPromise = null;
      reject(req.error);
    };
    req.onblocked = () => {
      outboxDbPromise = null;
      reject(new Error('IndexedDB open blocked'));
    };
  });
  return outboxDbPromise;
}

let lastOutboxSaveWarnAt = 0;

function serializeOutboxItems() {
  return syncRuntime.outbox.map(item => ({
    qid: item.qid,
    label: item.label,
    payload: item.payload,
    failed: Boolean(item.failed),
    error: String(item.error || ''),
    blockedByQid: String(item.blockedByQid || ''),
    inFlight: false
  }));
}

async function saveOutbox() {
  try {
    const db = await openOutboxDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(OUTBOX_STORE_NAME, 'readwrite');
      tx.objectStore(OUTBOX_STORE_NAME).put({ key: 'items', items: serializeOutboxItems() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
    });
    return true;
  } catch (err) {
    outboxDbPromise = null;
    console.warn('ReCon saveOutbox error:', err);
    const now = Date.now();
    if (syncRuntime.outbox.length > 0 && now - lastOutboxSaveWarnAt > 5000) {
      lastOutboxSaveWarnAt = now;
      showToast('Не удалось сохранить в память телефона — освободи место и не закрывай приложение до отправки', { duration: 5500 });
    }
    return false;
  }
}

async function loadOutbox() {
  try {
    const db = await openOutboxDB();
    const items = await new Promise((resolve, reject) => {
      const tx = db.transaction(OUTBOX_STORE_NAME, 'readonly');
      const req = tx.objectStore(OUTBOX_STORE_NAME).get('items');
      req.onsuccess = () => resolve(req.result ? req.result.items : []);
      req.onerror = () => reject(req.error);
    });
    if (Array.isArray(items)) {
      syncRuntime.outbox = items.map(it => ({ ...it, blockedByQid: String(it.blockedByQid || ''), inFlight: false }));
    }
  } catch (_) {
    outboxDbPromise = null;
    syncRuntime.outbox = [];
  }
}

function stripHeavyForCache(tasks) {
  return (tasks || []).map(t => {
    const cleanMedia = getTaskMedia(t).map(m => ({
      ...m,
      url: (m.url && m.url.startsWith('data:') && m.url.length > 60000) ? '' : m.url,
      thumb: (m.thumb && m.thumb.startsWith('data:') && m.thumb.length > 60000) ? '' : m.thumb
    })).filter(m => m.url || m.thumb);
    return {
      ...t,
      photo_url: (t.photo_url && t.photo_url.startsWith('data:') && t.photo_url.length > 60000) ? '' : (t.photo_url || ''),
      media: cleanMedia
    };
  });
}

function saveCache() {
  const payload = {
    stores: state.stores,
    archivedStores: state.archivedStores,
    openTasks: stripHeavyForCache(state.openTasks),
    archive: stripHeavyForCache(state.archive),
    archiveTotals: state.archiveTotals || {},
    technicians: state.technicians || {},
    team: Array.isArray(state.team) ? state.team : [],
    cities: state.cities || DEFAULT_CITIES,
    currentUser: state.currentUser,
    dataVer: state.dataVer || '',
    telemostUrl: isSafeExternalUrl(state.telemostUrl, TELEMOST_ALLOWED_HOSTS, true) ? state.telemostUrl : ''
  };
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('ReCon saveCache error:', err);
    try {
      // Фоллбэк при переполнении localStorage: сохраняем без архива
      localStorage.setItem(CACHE_KEY, JSON.stringify({ ...payload, archive: [] }));
    } catch (err2) {
      console.warn('ReCon saveCache fallback error:', err2);
    }
  }
}

function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.stores)) return false;

    const activeUserId = isTelegramEnv
      ? (tg?.initDataUnsafe?.user?.id ? String(tg.initDataUnsafe.user.id) : '')
      : getSavedAuthUserId();
    if (activeUserId && parsed.currentUser && parsed.currentUser.id && String(parsed.currentUser.id) !== activeUserId) {
      return false;
    }

    state.technicians = parsed.technicians || {};
    state.team = Array.isArray(parsed.team) ? parsed.team : [];
    state.cities = (Array.isArray(parsed.cities) && parsed.cities.length) ? parsed.cities : [...DEFAULT_CITIES];
    if (parsed.currentUser) state.currentUser = parsed.currentUser;
    state.dataVer = String(parsed.dataVer || '').trim();
    state.telemostUrl = (typeof parsed.telemostUrl === 'string' && isSafeExternalUrl(parsed.telemostUrl, TELEMOST_ALLOWED_HOSTS, true))
      ? parsed.telemostUrl.trim()
      : '';
    state.stores = (parsed.stores || []).map(normalizeStore);
    state.archivedStores = (parsed.archivedStores || []).map(normalizeStore);
    state.openTasks = (parsed.openTasks || []).map(normalizeTask);
    state.archive = (parsed.archive || []).map(normalizeTask);
    state.archiveTotals = (parsed.archiveTotals && typeof parsed.archiveTotals === 'object') ? parsed.archiveTotals : {};
    applyAdminPrefsIfNeeded();
    sanitizeSelectedCity();
    syncRuntime.hasRenderedData = true;
    uiHooks.applySmartStartTab?.('cache');
    uiHooks.applyTabUI?.();
    uiHooks.renderAll?.();
    return true;
  } catch (_) {
    return false;
  }
}

function cleanupLocalThumbUrls() {
  const keys = Object.keys(localThumbUrls);
  if (!keys.length) return;
  const keepIds = new Set();
  syncRuntime.outbox.forEach(item => {
    if (item && item.payload && item.payload.media_id) {
      keepIds.add(String(item.payload.media_id));
    }
  });
  Object.values(pendingCompletions).forEach(entry => {
    if (entry && Array.isArray(entry.extraActions)) {
      entry.extraActions.forEach(ex => {
        if (ex && ex.payload && ex.payload.media_id) {
          keepIds.add(String(ex.payload.media_id));
        }
      });
    }
  });
  const checkTask = t => {
    getTaskMedia(t).forEach(m => {
      if (!m || !m.id) return;
      const hasRemote = Boolean((m.url && /^https?:\/\//i.test(m.url)) || (m.thumb && /^https?:\/\//i.test(m.thumb)));
      if (!hasRemote) keepIds.add(String(m.id));
    });
  };
  state.openTasks.forEach(checkTask);
  state.archive.forEach(checkTask);

  keys.forEach(id => {
    if (!keepIds.has(String(id))) {
      delete localThumbUrls[id];
    }
  });
}

function mergeFailedOutboxOverlay(prevStores, prevOpenTasks, prevArchive) {
  const failedItems = syncRuntime.outbox.filter(it => it && it.failed && it.payload);
  if (!failedItems.length) return;

  // 1. Сохраняем локально созданные магазины, чьё addStore изолировано с ошибкой
  failedItems.forEach(it => {
    if (it.payload.action !== 'addStore' || !it.payload.id) return;
    const sid = String(it.payload.id);
    const exists = state.stores.some(s => String(s.id) === sid) || state.archivedStores.some(s => String(s.id) === sid);
    if (!exists) {
      const prevStore = prevStores.find(s => String(s.id) === sid);
      if (prevStore) state.stores.push(prevStore);
    }
  });

  // 2. Сохраняем локально созданные проблемы/отчёты, чьё addTask изолировано с ошибкой
  failedItems.forEach(it => {
    if (it.payload.action !== 'addTask' || !it.payload.id) return;
    const tid = String(it.payload.id);
    const exists = state.openTasks.some(t => String(t.id) === tid) || state.archive.some(t => String(t.id) === tid);
    if (!exists) {
      const prevOpen = prevOpenTasks.find(t => String(t.id) === tid);
      if (prevOpen) {
        state.openTasks.push(prevOpen);
      } else {
        const prevArch = prevArchive.find(t => String(t.id) === tid);
        if (prevArch) state.archive.unshift(prevArch);
      }
    }
  });

  // 3. Сохраняем превью локальных фото, чьё addTaskMedia изолировано с ошибкой
  failedItems.forEach(it => {
    if (it.payload.action !== 'addTaskMedia' || !it.payload.task_id || !it.payload.media_id) return;
    const tid = String(it.payload.task_id);
    const mid = String(it.payload.media_id);
    const targetTask = state.openTasks.find(t => String(t.id) === tid) || state.archive.find(t => String(t.id) === tid);
    if (!targetTask) return;
    const curMedia = getTaskMedia(targetTask);
    if (curMedia.some(m => String(m.id) === mid)) return;
    const prevTask = prevOpenTasks.find(t => String(t.id) === tid) || prevArchive.find(t => String(t.id) === tid);
    const prevMediaItem = prevTask ? getTaskMedia(prevTask).find(m => String(m.id) === mid) : null;
    if (prevMediaItem) {
      targetTask.media = [...curMedia, prevMediaItem];
      if (!targetTask.photo_url) targetTask.photo_url = prevMediaItem.url || '';
    }
  });

  // 4. Сохраняем локально созданные массовые задачи, чьё addBulkTask изолировано с ошибкой
  failedItems.forEach(it => {
    if (it.payload.action !== 'addBulkTask' || !it.payload.batch_id) return;
    const bid = String(it.payload.batch_id);
    const prevBulkTasks = prevOpenTasks.filter(t => String(t.batch_id || '') === bid);
    prevBulkTasks.forEach(pt => {
      const tid = String(pt.id || '');
      const exists = state.openTasks.some(t => String(t.id) === tid) || state.archive.some(t => String(t.id) === tid);
      if (!exists) {
        state.openTasks.push(pt);
      }
    });
  });
}

function applyServerData(data) {
  if (needsStandaloneLogin()) return;
  const prevStores = Array.isArray(state.stores) ? state.stores : [];
  const prevOpenTasks = Array.isArray(state.openTasks) ? state.openTasks : [];
  const prevArchive = Array.isArray(state.archive) ? state.archive : [];

  if (data.technicians && typeof data.technicians === 'object') {
    state.technicians = data.technicians;
  }
  if (Array.isArray(data.team)) {
    state.team = data.team;
  } else if (!data.currentUser || !data.currentUser.isAdmin) {
    state.team = [];
  }
  if (Array.isArray(data.cities) && data.cities.length) {
    state.cities = data.cities;
  }
  if (data.today) {
    state.serverToday = String(data.today).trim();
  }
  if (typeof data.ver === 'string') {
    state.dataVer = data.ver.trim();
  }
  if (Object.prototype.hasOwnProperty.call(data, 'telemostUrl')) {
    state.telemostUrl = (typeof data.telemostUrl === 'string' && isSafeExternalUrl(data.telemostUrl, TELEMOST_ALLOWED_HOSTS, true))
      ? data.telemostUrl.trim()
      : '';
  }
  syncRuntime.lastSyncCompletedAt = Date.now();
  if (data.currentUser && typeof data.currentUser === 'object') {
    state.currentUser = data.currentUser;
  }

  if (Array.isArray(data.stores)) {
    state.stores = data.stores.map(normalizeStore);
  }
  if (Array.isArray(data.archivedStores)) {
    state.archivedStores = data.archivedStores.map(normalizeStore);
  }
  if (Array.isArray(data.openTasks)) {
    state.openTasks = data.openTasks.map(normalizeTask);
  }
  if (Array.isArray(data.archive)) {
    const activeStoreId = state.selectedStoreId ? String(state.selectedStoreId) : '';
    const keepActiveFull = Boolean(activeStoreId && loadedFullArchiveStoreIds.has(activeStoreId));
    const nextArchive = data.archive.map(normalizeTask);
    if (keepActiveFull) {
      const incomingIds = new Set(nextArchive.map(t => String(t.id || '')));
      const openIds = new Set(state.openTasks.map(t => String(t.id || '')));
      const mergedOldForActive = prevArchive.filter(t =>
        String(t.store_id || '') === activeStoreId &&
        t.id &&
        !incomingIds.has(String(t.id)) &&
        !openIds.has(String(t.id))
      );
      state.archive = mergedOldForActive.length ? [...nextArchive, ...mergedOldForActive] : nextArchive;
      loadedFullArchiveStoreIds.clear();
      loadedFullArchiveStoreIds.add(activeStoreId);
    } else {
      state.archive = nextArchive;
      loadedFullArchiveStoreIds.clear();
    }
  }
  if (data.archiveTotals && typeof data.archiveTotals === 'object') {
    state.archiveTotals = data.archiveTotals;
  }

  mergeFailedOutboxOverlay(prevStores, prevOpenTasks, prevArchive);
  applyAdminPrefsIfNeeded();
  sanitizeSelectedCity();
  cleanupLocalThumbUrls();

  syncRuntime.hasRenderedData = true;
  if (state.currentUser && state.currentUser.accessStatus === 'blocked') {
    state.stores = [];
    state.archivedStores = [];
    state.openTasks = [];
    state.archive = [];
    state.archiveTotals = {};
    loadedFullArchiveStoreIds.clear();
    state.team = [];
    state.selectedStoreId = null;
    state.dataVer = '';
    syncRuntime.outbox = [];
    saveOutbox();
    try { localStorage.removeItem(CACHE_KEY); } catch (_) {}
  } else {
    saveCache();
    syncVisitsIntoLocalLog();
  }
  uiHooks.applySmartStartTab?.('server');
  uiHooks.applyTabUI?.();
  uiHooks.renderAll?.();
  syncApkPresence();
  uiHooks.maybeShowOnboarding?.();

  if (pendingPushStoreId && findAnyStore(pendingPushStoreId) && uiHooks.openStoreDetail) {
    const targetId = pendingPushStoreId;
    pendingPushStoreId = null;
    uiHooks.openStoreDetail(targetId);
  }
}

function findAnyStore(storeId) {
  return state.stores.find(s => s.id === storeId) || state.archivedStores.find(s => s.id === storeId);
}

function isStoreArchived(storeId) {
  return state.archivedStores.some(s => s.id === storeId);
}

function formatAddressWithCity(addr, city) {
  const cleanAddr = String(addr || '').trim();
  const cleanCity = String(city || '').trim();
  if (!cleanAddr || !cleanCity) return cleanAddr;
  const lowAddr = cleanAddr.toLowerCase();
  const lowCity = cleanCity.toLowerCase();
  if (lowAddr.includes(lowCity)) return cleanAddr;
  if (lowCity === 'санкт-петербург' && (lowAddr.includes('спб') || lowAddr.includes('петербург'))) {
    return cleanAddr;
  }
  return `${cleanCity}, ${cleanAddr}`;
}


function isSafeExternalUrl(raw, allowedHosts = null, requireHttps = false) {
  const clean = String(raw || '').trim();
  if (!clean) return false;
  try {
    const parsed = new URL(clean);
    if (requireHttps) {
      if (parsed.protocol !== 'https:') return false;
    } else if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    if (Array.isArray(allowedHosts) && allowedHosts.length > 0) {
      const host = parsed.hostname.toLowerCase();
      return allowedHosts.some(h => host === h || host.endsWith('.' + h));
    }
    return true;
  } catch (_) {
    return false;
  }
}

function hasValidTelemostUrl() {
  return isSafeExternalUrl(state.telemostUrl, TELEMOST_ALLOWED_HOSTS, true);
}

function openExternalUrl(url, allowedHosts = null, requireHttps = false) {
  if (!isSafeExternalUrl(url, allowedHosts, requireHttps)) return false;
  const safeUrl = String(url).trim();
  if (tg && typeof tg.openLink === 'function') {
    tg.openLink(safeUrl);
  } else {
    window.open(safeUrl, '_blank', 'noopener,noreferrer');
  }
  return true;
}

function openYandexTelemost(customUrl) {
  const candidate = String(customUrl || state.telemostUrl || '').trim();
  if (!isSafeExternalUrl(candidate, TELEMOST_ALLOWED_HOSTS, true)) {
    showToast('Ссылка на Телемост не настроена');
    return;
  }
  haptic('light');
  openExternalUrl(candidate, TELEMOST_ALLOWED_HOSTS, true);
}

function isSafeMapUrl(raw) {
  const clean = String(raw || '').trim();
  if (!clean) return false;
  try {
    const parsed = new URL(clean);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();

    if (host === 'maps.yandex.ru') return true;
    if (host === 'yandex.ru' || host === 'www.yandex.ru' || host === 'ya.ru' || host === 'www.ya.ru') {
      return path === '/maps' || path.startsWith('/maps/') || path === '/navi' || path.startsWith('/navi/');
    }
    if (host === '2gis.ru' || host.endsWith('.2gis.ru') || host === 'go.2gis.com' || host === 'maps.app.goo.gl') {
      return true;
    }
    return false;
  } catch (_) {
    return false;
  }
}

function openYandexMaps(storeId, e) {
  if (e) e.stopPropagation();
  const store = findAnyStore(storeId);
  const addr = (store?.address || '').trim();
  if (!addr) return;

  haptic('light');
  let url;
  if (/^https?:\/\//i.test(addr) && isSafeMapUrl(addr)) {
    url = addr;
  } else if (/^-?\d+\.\d+\s*,\s*-?\d+\.\d+$/.test(addr)) {
    const coords = addr.replace(/\s+/g, '');
    url = `https://yandex.ru/maps/?rtext=~${encodeURIComponent(coords)}&rtt=auto`;
  } else {
    const fullAddr = formatAddressWithCity(addr, store?.city);
    url = `https://yandex.ru/maps/?text=${encodeURIComponent(fullAddr)}`;
  }

  if (isSafeMapUrl(url)) {
    openExternalUrl(url, MAPS_ALLOWED_HOSTS);
  }
}

// === ТИХИЕ ПРОСМОТРЫ ЗАЯВОК ===

function markStoreTasksViewed(storeId) {
  const me = getCurrentUser();
  if (!me.id || me.accessStatus !== 'ok' || !storeId || isStoreArchived(storeId)) return;

  const pendingNewTaskIds = new Set(
    syncRuntime.outbox
      .filter(item => item.payload && item.payload.action === 'addTask' && item.payload.id)
      .map(item => String(item.payload.id))
  );

  const toMark = state.openTasks.filter(t => {
    if (t.store_id !== storeId) return false;
    if (sentViewTaskIds.has(t.id) || pendingNewTaskIds.has(t.id)) return false;
    const viewers = Array.isArray(t.viewed_by) ? t.viewed_by : [];
    return !viewers.some(v => String(v.id) === me.id);
  });

  if (!toMark.length) return;

  const taskIds = toMark.map(t => t.id);
  const ts = nowLocalStr();

  toMark.forEach(t => {
    if (!Array.isArray(t.viewed_by)) t.viewed_by = [];
    t.viewed_by.push({ id: me.id, name: me.name || 'СПВ', at: ts });
    sentViewTaskIds.add(t.id);
  });

  saveCache();
  if (state.selectedStoreId === storeId) {
    uiHooks.renderStoreDetail?.();
  }

  const epoch = syncRuntime.sessionEpoch;
  fetchWithTimeout(API_URL, {
    method: 'POST',
    allowKeepalive: true,
    body: JSON.stringify({
      action: 'markViewed',
      task_ids: taskIds,
      user_id: me.id,
      user_name: me.name,
      ...getAuthPayloadFields(),
      lite: true
    })
  }, 12000)
    .then(res => res.json())
    .then(data => {
      if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
      if (data && data.ok) {
        if (data.lite) {
          if (data.ver) {
            state.dataVer = String(data.ver).trim();
            saveCache();
          }
        } else if (syncRuntime.outbox.length === 0 && !hasPendingCompletions()) {
          applyServerData(data);
        }
      }
    })
    .catch(() => {
      if (epoch !== syncRuntime.sessionEpoch) return;
      taskIds.forEach(id => sentViewTaskIds.delete(id));
    });
}

// === НАДЁЖНАЯ ОТПРАВКА (ОЧЕРЕДЬ ПРИ СЛАБОЙ СВЯЗИ) ===

let keepaliveAllowed = true;

async function fetchWithTimeout(url, options = {}, timeoutMs = 18000) {
  const { allowKeepalive, ...restOpts } = options || {};
  const bodyStr = typeof restOpts.body === 'string' ? restOpts.body : '';
  const useKeepalive = Boolean(allowKeepalive && keepaliveAllowed && bodyStr && bodyStr.length < 48000);

  const runFetch = withKeepalive => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const reqOpts = withKeepalive
      ? { ...restOpts, keepalive: true, signal: controller.signal }
      : { ...restOpts, signal: controller.signal };
    return fetch(url, reqOpts).finally(() => clearTimeout(timer));
  };

  if (!useKeepalive) {
    return runFetch(false);
  }

  try {
    return await runFetch(true);
  } catch (err) {
    // Если WebView отклонил keepalive на редиректе, отключаем его и мгновенно повторяем обычным fetch
    if (err && err.name !== 'AbortError' && document.visibilityState === 'visible') {
      keepaliveAllowed = false;
      return runFetch(false);
    }
    throw err;
  }
}

function getTaskOutboxStatus(taskId) {
  const matches = syncRuntime.outbox.filter(item =>
    item.payload && (item.payload.id === taskId || item.payload.task_id === taskId)
  );
  if (!matches.length) return null;
  if (matches.some(m => m.failed)) return 'failed';
  return 'pending';
}

function getMediaOutboxStatus(mediaId) {
  const match = syncRuntime.outbox.find(item => item.payload && item.payload.media_id === mediaId);
  if (!match) return null;
  return match.failed ? 'failed' : 'pending';
}

let outboxSavedTimer = null;
let outboxSavedVisible = false;

function showOutboxSavedCapsule() {
  clearTimeout(outboxSavedTimer);
  outboxSavedVisible = true;
  renderOutboxBanner();
  outboxSavedTimer = setTimeout(() => {
    outboxSavedVisible = false;
    renderOutboxBanner();
  }, 1150);
}

function hasRunnableOutboxItems() {
  return syncRuntime.outbox.some(it => it && !it.failed);
}

function hasFailedOutboxItems() {
  return syncRuntime.outbox.some(it => it && it.failed);
}

function getPrimaryFailedOutboxItem() {
  return syncRuntime.outbox.find(it => it && it.failed && !it.blockedByQid)
    || syncRuntime.outbox.find(it => it && it.failed)
    || null;
}

function renderOutboxBanner() {
  uiHooks.renderProfileSyncStatus?.();
  const bar = document.getElementById('outboxBanner');
  if (!bar) return;

  if (needsStandaloneLogin()) {
    clearTimeout(outboxSavedTimer);
    outboxSavedVisible = false;
    bar.className = 'outbox-bar hidden';
    bar.innerHTML = '';
    return;
  }

  if (!syncRuntime.outbox.length) {
    if (outboxSavedVisible) {
      bar.className = 'outbox-bar sync-capsule is-saved';
      bar.innerHTML = `
        <span class="sync-capsule-icon is-ok" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </span>
        <span class="sync-capsule-label">Сохранено</span>
      `;
    } else {
      bar.className = 'outbox-bar hidden';
      bar.innerHTML = '';
    }
    return;
  }

  outboxSavedVisible = false;
  clearTimeout(outboxSavedTimer);

  const pendingItems = syncRuntime.outbox.filter(it => it && !it.failed);
  const failedItems = syncRuntime.outbox.filter(it => it && it.failed);
  const inFlightItem = syncRuntime.outbox.find(it => it && it.inFlight);

  if (syncRuntime.isFlushing && (inFlightItem || pendingItems.length > 0)) {
    const current = inFlightItem || pendingItems[0];
    const countPart = pendingItems.length > 1 ? ` (${pendingItems.length})` : '';
    bar.className = 'outbox-bar sync-capsule is-syncing';
    bar.innerHTML = `
      <span class="sync-capsule-icon is-spin" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
      </span>
      <div class="outbox-info">
        <div class="outbox-title">Сохраняю${countPart}...</div>
        <div class="outbox-sub">${esc(current.label)}</div>
      </div>
    `;
    return;
  }

  // Временная пауза / офлайн / авто-ретрай для ожидающих действий
  if (pendingItems.length > 0) {
    const firstPending = pendingItems[0];
    const isOffline = navigator.onLine === false;
    const hasScheduledRetry = !isOffline && syncRuntime.nextRetryAt > Date.now();
    const countText = pendingItems.length > 1 ? ` (${pendingItems.length})` : '';
    const statusText = isOffline
      ? 'Нет интернета'
      : (hasScheduledRetry
        ? 'Повтор скоро…'
        : (syncRuntime.retryReason || 'Ожидает отправки'));
    const subPrefix = (!isOffline && hasScheduledRetry && syncRuntime.retryReason)
      ? `${syncRuntime.retryReason} · `
      : '';
    const failedNote = failedItems.length > 0 ? ` · ошибок: ${failedItems.length}` : '';

    bar.className = 'outbox-bar sync-capsule is-failed';
    bar.innerHTML = `
      <span class="sync-capsule-icon is-warn" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      </span>
      <div class="outbox-info">
        <div class="outbox-title">В очереди${countText} · ${esc(statusText)}</div>
        <div class="outbox-sub">${esc(subPrefix + firstPending.label + failedNote)}</div>
      </div>
      <div class="outbox-actions">
        <button type="button" class="btn-retry" data-action="retry-outbox">Повторить</button>
        <button type="button" class="btn-discard" data-action="discard-outbox" title="Отменить" aria-label="Отменить">×</button>
      </div>
    `;
    return;
  }

  // В очереди остались только изолированные 4xx/ошибочные действия
  const rootFailed = getPrimaryFailedOutboxItem();
  if (rootFailed) {
    const countText = failedItems.length > 1 ? ` (${failedItems.length})` : '';
    const errReason = rootFailed.error || 'Ошибка сервера';
    bar.className = 'outbox-bar sync-capsule is-failed';
    bar.innerHTML = `
      <span class="sync-capsule-icon is-warn" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      </span>
      <div class="outbox-info">
        <div class="outbox-title">Не отправлено${countText} · ${esc(errReason)}</div>
        <div class="outbox-sub">${esc(rootFailed.label)}</div>
      </div>
      <div class="outbox-actions">
        <button type="button" class="btn-retry" data-action="retry-outbox">Повторить</button>
        <button type="button" class="btn-discard" data-action="discard-outbox" title="Удалить" aria-label="Удалить">×</button>
      </div>
    `;
  }
}

function isDirectDependentOutboxItem(parent, candidate) {
  if (!parent || !parent.payload || !candidate || !candidate.payload) return false;
  if (candidate.qid === parent.qid) return false;

  const pAct = parent.payload.action;
  const cAct = candidate.payload.action;

  if (pAct === 'addStore' && parent.payload.id) {
    const sid = String(parent.payload.id);
    if (String(candidate.payload.store_id || '') === sid) return true;
    if (cAct === 'syncRoute' && Array.isArray(candidate.payload.add_store_ids)) {
      if (candidate.payload.add_store_ids.some(id => String(id) === sid)) return true;
    }
    if (cAct === 'reorderRoute' && Array.isArray(candidate.payload.store_ids)) {
      if (candidate.payload.store_ids.some(id => String(id) === sid)) return true;
    }
    if (cAct === 'addBulkTask' && Array.isArray(candidate.payload.store_ids)) {
      if (candidate.payload.store_ids.some(id => String(id) === sid)) return true;
    }
  }

  if (pAct === 'addTask' && parent.payload.id) {
    const tid = String(parent.payload.id);
    if (
      (cAct === 'addTaskMedia' || cAct === 'addTaskPhoto' || cAct === 'completeTask' ||
       cAct === 'editTask' || cAct === 'deleteTask' || cAct === 'restoreTask' || cAct === 'removeTaskMedia') &&
      String(candidate.payload.task_id || '') === tid
    ) {
      return true;
    }
  }

  if (pAct === 'completeTask' && parent.payload.task_id) {
    const tid = String(parent.payload.task_id);
    if ((cAct === 'addTaskMedia' || cAct === 'addTaskPhoto') && String(candidate.payload.task_id || '') === tid) {
      return true;
    }
  }

  if (pAct === 'addBulkTask' && parent.payload.batch_id) {
    const bid = String(parent.payload.batch_id);
    if ((cAct === 'editBulkTask' || cAct === 'deleteBulkTask') && String(candidate.payload.batch_id || '') === bid) {
      return true;
    }
  }

  return false;
}

function getDependentOutboxQids(targetItem) {
  if (!targetItem || !targetItem.qid) return [];
  const visited = new Set([targetItem.qid]);
  const queue = [targetItem];
  const deps = [];

  while (queue.length > 0) {
    const parent = queue.shift();
    const parentIdx = syncRuntime.outbox.findIndex(it => it && it.qid === parent.qid);
    for (let i = 0; i < syncRuntime.outbox.length; i++) {
      const candidate = syncRuntime.outbox[i];
      if (!candidate || visited.has(candidate.qid)) continue;
      const blockedByParent = Boolean(candidate.blockedByQid && String(candidate.blockedByQid) === String(parent.qid));
      const payloadDep = i > parentIdx && isDirectDependentOutboxItem(parent, candidate);
      if (blockedByParent || payloadDep) {
        visited.add(candidate.qid);
        deps.push(candidate.qid);
        queue.push(candidate);
      }
    }
  }
  return deps;
}

function findFailedParentInOutbox(candidate) {
  if (!candidate || !candidate.payload) return null;
  for (let i = 0; i < syncRuntime.outbox.length; i++) {
    const item = syncRuntime.outbox[i];
    if (!item || !item.failed) continue;
    if (isDirectDependentOutboxItem(item, candidate)) {
      return item;
    }
  }
  return null;
}

function isolateFailedOutboxItem(rootItem, errMsg) {
  if (!rootItem) return;
  const cleanErr = String(errMsg || 'Ошибка сервера').trim() || 'Ошибка сервера';
  rootItem.failed = true;
  rootItem.error = cleanErr;
  rootItem.blockedByQid = '';

  const depQids = getDependentOutboxQids(rootItem);
  depQids.forEach(depQid => {
    const dep = syncRuntime.outbox.find(it => it && it.qid === depQid);
    if (dep && !dep.failed) {
      dep.failed = true;
      dep.error = 'Ожидает связанное действие';
      dep.blockedByQid = rootItem.qid;
    }
  });
}

function queueAction(payload, label) {
  const me = getCurrentUser();
  const enriched = {
    ...payload,
    user_id: payload.user_id || me.id,
    user_name: payload.user_name || me.name
  };
  const item = {
    qid: makeId('q'),
    label: label || 'Сохранение',
    payload: enriched,
    failed: false,
    error: '',
    blockedByQid: '',
    inFlight: false
  };

  const failedParent = findFailedParentInOutbox(item);
  if (failedParent) {
    item.failed = true;
    item.error = 'Ожидает связанное действие';
    item.blockedByQid = failedParent.qid;
  }

  syncRuntime.outbox.push(item);
  saveOutbox();
  renderOutboxBanner();

  if (!item.failed && navigator.onLine !== false && !outboxRetryTimer) {
    flushOutbox(false);
  }
}

function isOutboxPhotoItem(item) {
  return Boolean(item && item.payload && (item.payload.file_base64 || item.payload.photo_base64));
}

function getNextOutboxBatch(singleOnly = false) {
  const firstIdx = syncRuntime.outbox.findIndex(it => it && !it.failed && !it.inFlight);
  if (firstIdx === -1) return [];

  const first = syncRuntime.outbox[firstIdx];
  if (singleOnly || isOutboxPhotoItem(first)) return [first];

  const batch = [first];
  for (let i = firstIdx + 1; i < syncRuntime.outbox.length && batch.length < 20; i++) {
    const it = syncRuntime.outbox[i];
    if (!it || it.failed || it.inFlight) continue;
    if (isOutboxPhotoItem(it)) break;
    batch.push(it);
  }
  return batch;
}

function createTempSyncError(code, reason) {
  const err = new Error(reason || 'Сбой сети');
  err.isTemporary = true;
  err.tempCode = code;
  err.tempReason = reason || 'Сбой сети';
  return err;
}

function scheduleOutboxRetry(reason) {
  cancelOutboxRetryTimer(false);
  syncRuntime.retryReason = String(reason || '').trim();

  if (navigator.onLine === false || needsStandaloneLogin() || !hasRunnableOutboxItems()) {
    renderOutboxBanner();
    return 0;
  }

  if (syncRuntime.retryAttempt >= OUTBOX_RETRY_DELAYS_MS.length) {
    renderOutboxBanner();
    return 0;
  }

  const delayMs = OUTBOX_RETRY_DELAYS_MS[syncRuntime.retryAttempt];
  syncRuntime.retryAttempt += 1;
  syncRuntime.nextRetryAt = Date.now() + delayMs;
  const epoch = syncRuntime.sessionEpoch;

  outboxRetryTimer = setTimeout(() => {
    outboxRetryTimer = null;
    syncRuntime.nextRetryAt = 0;
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin() || navigator.onLine === false) {
      renderOutboxBanner();
      return;
    }
    flushOutbox(false, { isAutoRetry: true });
  }, delayMs);

  renderOutboxBanner();
  return delayMs;
}

async function flushOutbox(forceRetry = false, options = {}) {
  const allowLegacyMigration = Boolean(options && options.allowLegacyMigration);
  const isAutoRetry = Boolean(options && options.isAutoRetry);
  const isAuthBlocked = () => needsStandaloneLogin() && !(allowLegacyMigration && hasLegacyStandaloneSession());

  if (forceRetry) {
    cancelOutboxRetryTimer(true);
    syncRuntime.outbox.forEach(item => {
      if (item && !item.inFlight) {
        item.failed = false;
        item.error = '';
        item.blockedByQid = '';
      }
    });
  } else if (!isAutoRetry) {
    cancelOutboxRetryTimer(false);
  }

  if (syncRuntime.isFlushing || !hasRunnableOutboxItems() || isAuthBlocked()) {
    if (!hasRunnableOutboxItems()) cancelOutboxRetryTimer(true);
    renderOutboxBanner();
    return;
  }

  const epoch = syncRuntime.sessionEpoch;
  syncRuntime.isFlushing = true;
  setSyncing(true);
  renderOutboxBanner();

  let lastServerData = null;
  let sentAnything = false;
  let lastShownPermError = '';
  let singleItemMode = false;

  try {
    while (true) {
      if (epoch !== syncRuntime.sessionEpoch || isAuthBlocked()) {
        return;
      }

      const batchItems = getNextOutboxBatch(singleItemMode);
      if (!batchItems.length) {
        break;
      }

      const me = getCurrentUser();
      const first = batchItems[0];
      const firstHasPhoto = isOutboxPhotoItem(first);

      batchItems.forEach(it => {
        it.failed = false;
        it.error = '';
        it.blockedByQid = '';
        it.inFlight = true;
        if (!it.payload.user_id && me.id) it.payload.user_id = me.id;
        if (!it.payload.user_name && me.name) it.payload.user_name = me.name;
      });
      renderOutboxBanner();

      const batchQidSet = new Set(batchItems.map(it => it.qid));
      const hasMoreAfter = syncRuntime.outbox.some(it => it && !it.failed && !batchQidSet.has(it.qid));
      const timeoutMs = firstHasPhoto ? 35000 : 15000;
      let reqPayload;

      const authFields = getAuthPayloadFields();
      if (batchItems.length > 1) {
        reqPayload = {
          action: 'batch',
          user_id: me.id,
          user_name: me.name,
          ...authFields,
          fast: true,
          client_ver: state.dataVer || '',
          ...(hasMoreAfter ? { no_data: true } : {}),
          actions: batchItems.map(it => it.payload)
        };
      } else if (!firstHasPhoto) {
        reqPayload = {
          ...first.payload,
          ...authFields,
          fast: true,
          client_ver: state.dataVer || '',
          ...(hasMoreAfter ? { no_data: true } : {})
        };
      } else {
        reqPayload = {
          ...first.payload,
          ...authFields,
          ...(hasMoreAfter ? { no_data: true } : {})
        };
      }

      try {
        const res = await fetchWithTimeout(API_URL, {
          method: 'POST',
          allowKeepalive: !firstHasPhoto,
          body: JSON.stringify(reqPayload)
        }, timeoutMs);

        if (res.status >= 500 || res.status === 408 || res.status === 429) {
          throw createTempSyncError('http_5xx', 'Сервер временно недоступен');
        }

        let data = null;
        if (res.status >= 400 && res.status < 500) {
          try { data = await res.json(); } catch (_) {}
          data = (data && typeof data === 'object')
            ? { ...data, ok: false, error: data.error || `Ошибка запроса (${res.status})` }
            : { ok: false, error: `Ошибка запроса (${res.status})` };
        } else {
          try {
            data = await res.json();
          } catch (_) {
            throw createTempSyncError('bad_json', 'Сервер временно недоступен');
          }
        }

        if (epoch !== syncRuntime.sessionEpoch || isAuthBlocked()) {
          return;
        }

        batchItems.forEach(it => { it.inFlight = false; });

        if (data && data.ok) {
          const sentQids = new Set(batchItems.map(it => it.qid));
          syncRuntime.outbox = syncRuntime.outbox.filter(it => !sentQids.has(it.qid));
          sentAnything = true;
          cancelOutboxRetryTimer(true);
          if (data.fast) {
            state.dataVer = typeof data.ver === 'string' ? data.ver.trim() : '';
            syncRuntime.lastSyncCompletedAt = Date.now();
            saveCache();
          } else if (!data.no_data && Array.isArray(data.stores)) {
            lastServerData = data;
          }
          await saveOutbox();
          if (epoch !== syncRuntime.sessionEpoch) return;
          if (state.selectedStoreId) uiHooks.renderStoreDetail?.();
        } else if (data && data.auth_required) {
          handleServerAuthRequired(data.error);
          return;
        } else {
          // Если batch упал и сервер не прислал валидный appliedCount — переходим на одиночную отправку
          const hasValidAppliedCount = Boolean(
            data && typeof data.appliedCount === 'number' && Number.isFinite(data.appliedCount)
          );
          if (batchItems.length > 1 && !hasValidAppliedCount) {
            singleItemMode = true;
            continue;
          }

          // Постоянная ошибка 4xx / data.ok === false: изолируем элемент + зависимые, но НЕ тормозим остальные!
          const applied = hasValidAppliedCount
            ? Math.min(batchItems.length, Math.max(0, Math.floor(data.appliedCount)))
            : 0;
          if (applied > 0) {
            const appliedQids = new Set(batchItems.slice(0, applied).map(it => it.qid));
            syncRuntime.outbox = syncRuntime.outbox.filter(it => !appliedQids.has(it.qid));
            sentAnything = true;
            state.dataVer = '';
            saveCache();
          }
          const failedBatchItem = batchItems[applied] || batchItems[0];
          const failedTarget = failedBatchItem
            ? syncRuntime.outbox.find(it => it.qid === failedBatchItem.qid)
            : null;
          const errMsg = (data && data.error) ? data.error : 'Ошибка сервера';
          if (failedTarget) {
            isolateFailedOutboxItem(failedTarget, errMsg);
          }
          await saveOutbox();
          if (epoch !== syncRuntime.sessionEpoch) return;
          renderOutboxBanner();
          if (errMsg !== lastShownPermError) {
            lastShownPermError = errMsg;
            showToast(errMsg);
          }
          // Продолжаем цикл — отправляем оставшиеся независимые действия!
        }
      } catch (err) {
        if (epoch !== syncRuntime.sessionEpoch || isAuthBlocked()) {
          return;
        }
        batchItems.forEach(it => { it.inFlight = false; });
        // Временный сбой (5xx / timeout / обрыв сети): НЕ помечаем failed, ставим экспоненциальный авто-ретрай
        const isOffline = navigator.onLine === false;
        const isTimeout = Boolean(err && err.name === 'AbortError');
        const isTempServer = Boolean(err && err.isTemporary);
        const reason = isOffline
          ? 'Нет интернета'
          : (isTempServer
            ? (err.tempReason || 'Сервер временно недоступен')
            : (isTimeout ? 'Долгий ответ сервера' : 'Слабый сигнал'));

        const scheduledDelayMs = scheduleOutboxRetry(reason);
        if (!isAutoRetry) {
          showToast(
            isOffline
              ? 'Нет связи — сохранено в очереди, отправим при появлении сети'
              : (scheduledDelayMs > 0
                ? `${reason} — повторим через ${Math.round(scheduledDelayMs / 1000)} сек`
                : `${reason} — сохранено в очереди, нажми «Повторить»`)
          );
        }
        break;
      }
    }
  } finally {
    if (epoch === syncRuntime.sessionEpoch) {
      syncRuntime.outbox.forEach(it => { if (it) it.inFlight = false; });
      syncRuntime.isFlushing = false;
      setSyncing(false);
    }
  }

  if (epoch !== syncRuntime.sessionEpoch || isAuthBlocked()) {
    return;
  }

  if (!hasRunnableOutboxItems()) {
    cancelOutboxRetryTimer(true);
  }

  if (sentAnything) {
    cleanupLocalThumbUrls();
  }

  if (!hasRunnableOutboxItems() && !hasPendingLocalEdits()) {
    if (lastServerData) {
      applyServerData(lastServerData);
    } else {
      uiHooks.renderAll?.();
    }
    if (sentAnything && !hasFailedOutboxItems()) {
      showOutboxSavedCapsule();
      return;
    }
  } else {
    uiHooks.renderAll?.();
  }

  renderOutboxBanner();
}

function retryOutbox() {
  haptic('light');
  flushOutbox(true);
}

function cancelUnsentTaskInOutbox(taskId) {
  const cleanId = String(taskId || '');
  if (!cleanId) return false;
  const createItem = syncRuntime.outbox.find(
    it => it && it.payload && it.payload.action === 'addTask' && String(it.payload.id || '') === cleanId
  );
  if (!createItem) return false;

  const removeSet = new Set([createItem.qid, ...getDependentOutboxQids(createItem)]);
  const anyInFlight = syncRuntime.outbox.some(it => removeSet.has(it.qid) && it.inFlight);
  if (anyInFlight) return false;

  syncRuntime.outbox = syncRuntime.outbox.filter(it => !removeSet.has(it.qid));
  if (!hasRunnableOutboxItems()) cancelOutboxRetryTimer(true);
  saveOutbox();
  renderOutboxBanner();
  cleanupLocalThumbUrls();
  return true;
}

function cancelUnsentBulkTaskInOutbox(batchId) {
  const cleanId = String(batchId || '').trim();
  if (!cleanId) return false;
  const createItem = syncRuntime.outbox.find(
    it => it && it.payload && it.payload.action === 'addBulkTask' && String(it.payload.batch_id || '') === cleanId
  );
  if (!createItem) return false;

  const removeSet = new Set([createItem.qid, ...getDependentOutboxQids(createItem)]);
  const anyInFlight = syncRuntime.outbox.some(it => removeSet.has(it.qid) && it.inFlight);
  if (anyInFlight) return false;

  syncRuntime.outbox = syncRuntime.outbox.filter(it => !removeSet.has(it.qid));
  if (!hasRunnableOutboxItems()) cancelOutboxRetryTimer(true);
  saveOutbox();
  renderOutboxBanner();
  cleanupLocalThumbUrls();
  return true;
}

function removeUnsentMediaFromOutbox(mediaId) {
  const cleanId = String(mediaId || '');
  if (!cleanId) return false;
  const mediaItem = syncRuntime.outbox.find(
    it => it && it.payload && it.payload.action === 'addTaskMedia' && String(it.payload.media_id || '') === cleanId
  );
  if (!mediaItem || mediaItem.inFlight) return false;

  syncRuntime.outbox = syncRuntime.outbox.filter(it => it.qid !== mediaItem.qid);
  if (!hasRunnableOutboxItems()) cancelOutboxRetryTimer(true);
  saveOutbox();
  renderOutboxBanner();
  cleanupLocalThumbUrls();
  return true;
}

function discardOutbox() {
  if (!syncRuntime.outbox.length) return;
  const target = getPrimaryFailedOutboxItem() || syncRuntime.outbox[0];
  if (!target) return;
  if (target.inFlight) {
    showToast('Действие сейчас отправляется — подожди пару секунд');
    return;
  }
  const targetQid = target.qid;
  const targetLabel = target.label ? `«${target.label}»` : 'это изменение';
  const depQids = getDependentOutboxQids(target);
  const removeTotal = 1 + depQids.length;
  const restCount = Math.max(0, syncRuntime.outbox.length - removeTotal);
  const depSuffix = depQids.length > 0 ? ` (вместе со связанными фото/действиями: ${depQids.length})` : '';

  const msg = restCount > 0
    ? `Пропустить ${targetLabel}${depSuffix}? Они не сохранятся, а остальные действия (${restCount}) останутся в очереди.`
    : `Удалить неотправленное изменение ${targetLabel}${depSuffix}? Оно не сохранится на сервере.`;

  const epoch = syncRuntime.sessionEpoch;
  confirmDialog(msg, async () => {
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    const liveTarget = syncRuntime.outbox.find(i => i.qid === targetQid);
    if (!liveTarget) return;
    const removeSet = new Set([liveTarget.qid, ...getDependentOutboxQids(liveTarget)]);
    if (syncRuntime.outbox.some(i => removeSet.has(i.qid) && i.inFlight)) {
      showToast('Действие уже отправляется — подожди пару секунд');
      return;
    }
    haptic('medium');
    syncRuntime.outbox = syncRuntime.outbox.filter(i => !removeSet.has(i.qid));
    if (!hasRunnableOutboxItems()) cancelOutboxRetryTimer(true);
    await saveOutbox();
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    cleanupLocalThumbUrls();
    renderOutboxBanner();
    if (hasRunnableOutboxItems()) {
      flushOutbox(false);
    } else {
      loadData(true);
    }
  }, { okText: restCount > 0 ? 'Пропустить' : 'Удалить', danger: true });
}

window.addEventListener('online', () => {
  cancelOutboxRetryTimer(true);
  renderOutboxBanner();
  if (needsStandaloneLogin()) return;
  if (hasRunnableOutboxItems()) {
    flushOutbox(false);
  } else {
    loadData(false, { silent: true });
  }
});

window.addEventListener('offline', () => {
  cancelOutboxRetryTimer(false);
  renderOutboxBanner();
});

function stopAutoSync() {
  if (autoSyncTimer) {
    clearInterval(autoSyncTimer);
    autoSyncTimer = null;
  }
}

function startAutoSync() {
  stopAutoSync();
  if (needsStandaloneLogin()) return;
  if (document.visibilityState === 'hidden') return;
  autoSyncTimer = setInterval(() => {
    if (document.visibilityState !== 'visible' || needsStandaloneLogin()) return;
    if (navigator.onLine === false) return;
    if (syncRuntime.isFlushing || syncRuntime.isLoadingData || hasPendingLocalEdits()) return;
    if (hasRunnableOutboxItems()) {
      if (!outboxRetryTimer) flushOutbox(false, { isAutoRetry: true });
      return;
    }
    loadData(false, { silent: true });
  }, AUTO_SYNC_INTERVAL_MS);
}

function triggerResumeSync() {
  if (needsStandaloneLogin()) return;
  if (navigator.onLine === false) return;
  if (hasRunnableOutboxItems()) {
    cancelOutboxRetryTimer(true);
    flushOutbox(false);
    return;
  }
  if (syncRuntime.isFlushing || syncRuntime.isLoadingData || hasPendingLocalEdits()) return;
  const elapsed = Date.now() - syncRuntime.lastSyncCompletedAt;
  if (!syncRuntime.hasRenderedData || elapsed >= RESUME_SYNC_COOLDOWN_MS) {
    loadData(false, { silent: true });
  }
}

async function loadData(forceFresh = false, options = {}) {
  const silent = Boolean(options && options.silent);
  if (needsStandaloneLogin()) return;

  if (hasPendingLocalEdits()) {
    if (forceFresh) flushAllPendingCompletions();
    else return;
  }

  // Если есть ожидающие отправки действия — сначала пробуем отправить их;
  // изолированные 4xx failed-элементы НЕ блокируют загрузку свежих данных с сервера!
  if (hasRunnableOutboxItems()) {
    if (forceFresh) {
      await flushOutbox(false);
    }
    if (needsStandaloneLogin() || hasRunnableOutboxItems()) return;
  }

  if (syncRuntime.isLoadingData) return;
  const epoch = syncRuntime.sessionEpoch;
  syncRuntime.isLoadingData = true;

  if (!syncRuntime.hasRenderedData) {
    document.getElementById('storesList').innerHTML = uiHooks.renderSkeletons ? uiHooks.renderSkeletons() : '';
  }
  setSyncing(true);
  try {
    const me = getCurrentUser();
    const authFields = getAuthPayloadFields();
    if (!authFields.init_data && !authFields.session_token && me.id) {
      authFields.user_id = me.id;
    }
    const reqPayload = {
      action: 'getData',
      ...authFields,
      ...(forceFresh ? { fresh: true } : (syncRuntime.hasRenderedData && state.dataVer ? { ver: state.dataVer } : {}))
    };

    const res = await fetchWithTimeout(API_URL, {
      method: 'POST',
      body: JSON.stringify(reqPayload)
    }, silent ? 12000 : 15000);
    if (res.status >= 500 || res.status === 408 || res.status === 429) {
      throw createTempSyncError('http_5xx', 'Сервер временно недоступен');
    }
    const data = await res.json();
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    if (data && data.auth_required) {
      handleServerAuthRequired(data.error);
      return;
    }
    if (data && data.ok && !hasRunnableOutboxItems() && !hasPendingLocalEdits()) {
      if (data.unchanged) {
        if (data.ver) state.dataVer = String(data.ver).trim();
        syncRuntime.lastSyncCompletedAt = Date.now();
        uiHooks.renderProfileSyncStatus?.();
      } else {
        applyServerData(data);
      }
    }
  } catch (e) {
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    if (!syncRuntime.hasRenderedData) {
      document.getElementById('storesList').innerHTML = uiHooks.renderEmpty
        ? uiHooks.renderEmpty(
          'wifi',
          'Не удалось загрузить данные',
          'Проверь интернет и попробуй снова',
          false,
          { text: 'Повторить', action: 'load-data-fresh' }
        )
        : '';
    } else if (!silent) {
      showToast('Слабый сигнал — показаны сохранённые данные');
    }
  } finally {
    if (epoch === syncRuntime.sessionEpoch) {
      syncRuntime.isLoadingData = false;
      setSyncing(false);
    }
  }
}
function compressImage(file, maxSize = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = img.width;
      let h = img.height;
      if (w > maxSize || h > maxSize) {
        if (w >= h) {
          h = Math.round(h * (maxSize / w));
          w = maxSize;
        } else {
          w = Math.round(w * (maxSize / h));
          h = maxSize;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Не удалось обработать фото'));
    };
    img.src = url;
  });
}

async function preparePhotoFiles(fileList, maxCount = MAX_TASK_MEDIA) {
  const allFiles = Array.from(fileList || []);
  const limit = Number.isFinite(maxCount) ? Math.max(0, maxCount) : MAX_TASK_MEDIA;
  if (limit === 0) return [];
  const truncated = allFiles.length > limit;
  const files = truncated ? allFiles.slice(0, limit) : allFiles;
  const prepared = [];
  let failedCount = 0;

  for (const file of files) {
    if (file.type && !file.type.startsWith('image/')) {
      failedCount++;
      continue;
    }
    try {
      const id = makeId('img');
      const base64 = await compressImage(file);
      localThumbUrls[id] = base64;
      prepared.push({
        id,
        type: 'image',
        isNew: true,
        url: base64,
        thumb: base64,
        file_base64: base64,
        mime_type: 'image/jpeg'
      });
    } catch (err) {
      console.warn('ReCon compressImage error:', err);
      failedCount++;
    }
  }

  if (failedCount > 0) {
    if (prepared.length === 0) {
      showToast('Не удалось обработать фото — проверь формат файла');
    } else {
      showToast(`Часть фото не удалось обработать (${failedCount})`);
    }
  } else if (truncated && prepared.length > 0) {
    showToast(`Максимум ${MAX_TASK_MEDIA} фото — добавлены первые ${prepared.length}`);
  } else if (prepared.length > 0) {
    hideToast();
  }

  return prepared;
}
// === SERVICE WORKER (АВТООБНОВЛЕНИЕ + ОФЛАЙН-КЭШ) ===

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const registerReconSw = () => {
    navigator.serviceWorker.register('./sw.js?v=2.4.4').catch(() => {});
  };
  if (document.readyState === 'complete') {
    registerReconSw();
  } else {
    window.addEventListener('load', registerReconSw);
  }
}

// === НАТИВНЫЕ ANDROID PUSH-УВЕДОМЛЕНИЯ (FIREBASE FCM) ===

let pushListenersBound = false;
let pendingPushStoreId = null;
let lastMarkedApkUserId = '';

function getPushPlugin() {
  return isCapacitorEnv ? (window.Capacitor?.Plugins?.PushNotifications || null) : null;
}

async function sendPushTokenToServer(token) {
  const me = getCurrentUser();
  const cleanToken = String(token || '').trim();
  if (!me.id || !cleanToken || needsStandaloneLogin()) return;

  const key = `${me.id}:${cleanToken}`;
  if (syncRuntime.lastSyncedPushKey === key) return;
  const epoch = syncRuntime.sessionEpoch;

  try {
    const res = await fetchWithTimeout(API_URL, {
      method: 'POST',
      body: JSON.stringify({
        action: 'savePushToken',
        user_id: me.id,
        ...getAuthPayloadFields(),
        token: cleanToken
      })
    }, 12000);
    const data = await res.json();
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    if (data && data.ok) {
      syncRuntime.lastSyncedPushKey = key;
      uiHooks.renderPushStatusInModal?.();
    }
  } catch (_) {}
}

function clearPushTokenOnServer(userId, sessionToken) {
  const uid = String(userId || '').trim();
  const tok = String(sessionToken || '').trim();
  if (isTelegramEnv || (!uid && !tok)) return;
  syncRuntime.lastSyncedPushKey = '';
  lastMarkedApkUserId = '';
  fetchWithTimeout(API_URL, {
    method: 'POST',
    body: JSON.stringify({
      action: 'clearPushToken',
      user_id: uid,
      session_token: tok,
      clear_push: isCapacitorEnv
    })
  }, 8000).catch(() => {});
}

async function ensurePushChannels(Push) {
  if (!Push || typeof Push.createChannel !== 'function') return;
  try {
    await Push.createChannel({
      id: 'recon_urgent',
      name: 'Срочные проблемы',
      description: 'Мгновенные уведомления о срочных проблемах и задачах',
      importance: 5,
      visibility: 1,
      sound: 'default',
      vibration: true
    });
    await Push.createChannel({
      id: 'recon_general',
      name: 'Утренние сводки',
      description: 'Ежедневная сводка в 09:00',
      importance: 4,
      visibility: 1,
      sound: 'default',
      vibration: true
    });
  } catch (_) {}
}

function bindPushListeners(Push) {
  if (pushListenersBound || !Push) return;
  pushListenersBound = true;

  Push.addListener('registration', tokenObj => {
    const tok = tokenObj && tokenObj.value ? String(tokenObj.value) : '';
    if (tok) {
      syncRuntime.currentPushToken = tok;
      syncRuntime.pushPermissionState = 'granted';
      sendPushTokenToServer(tok);
      uiHooks.renderPushStatusInModal?.();
    }
  });

  Push.addListener('registrationError', () => {
    syncRuntime.pushPermissionState = 'error';
    uiHooks.renderPushStatusInModal?.();
  });

  Push.addListener('pushNotificationReceived', notification => {
    const data = notification?.data || {};
    const title = notification?.title || 'ReCon';
    const body = notification?.body || '';
    if (data.type === 'meeting') {
      showToast(body ? `${title}: ${body}` : title, {
        duration: 7000,
        actionText: 'Открыть',
        onAction: () => openYandexTelemost(data.url)
      });
      return;
    }
    showToast(body ? `${title}: ${body}` : title, { duration: 4200 });
    loadData(false, { silent: true });
  });

  Push.addListener('pushNotificationActionPerformed', action => {
    const data = action?.notification?.data || {};
    if (data.type === 'meeting') {
      openYandexTelemost(data.url);
      return;
    }
    const storeId = data.store_id ? String(data.store_id).trim() : '';
    if (storeId) {
      pendingPushStoreId = storeId;
      if (findAnyStore(storeId) && uiHooks.openStoreDetail) {
        pendingPushStoreId = null;
        uiHooks.openStoreDetail(storeId);
      }
    }
    loadData(true);
  });
}

async function initPushNotifications(forcePrompt = false) {
  const Push = getPushPlugin();
  const me = getCurrentUser();
  if (!Push || !me.id || needsStandaloneLogin()) return;

  const epoch = syncRuntime.sessionEpoch;
  bindPushListeners(Push);
  await ensurePushChannels(Push);
  if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;

  try {
    let perm = await Push.checkPermissions();
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    if (perm.receive === 'prompt' || perm.receive === 'prompt-with-rationale' || (forcePrompt && perm.receive !== 'granted')) {
      perm = await Push.requestPermissions();
      if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    }
    syncRuntime.pushPermissionState = perm.receive || 'unknown';

    if (perm.receive === 'granted') {
      await Push.register();
      if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
      if (syncRuntime.currentPushToken) sendPushTokenToServer(syncRuntime.currentPushToken);
    }
  } catch (_) {
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    syncRuntime.pushPermissionState = 'error';
  }

  if (epoch === syncRuntime.sessionEpoch && !needsStandaloneLogin()) {
    uiHooks.renderPushStatusInModal?.();
  }
}
function syncApkPresence() {
  if (!isCapacitorEnv || needsStandaloneLogin()) return;
  const me = getCurrentUser();
  if (!me.id || me.accessStatus !== 'ok') return;
  if (state.currentUser && state.currentUser.hasApk) {
    lastMarkedApkUserId = me.id;
    return;
  }
  if (lastMarkedApkUserId === me.id) return;
  lastMarkedApkUserId = me.id;
  const epoch = syncRuntime.sessionEpoch;

  fetchWithTimeout(API_URL, {
    method: 'POST',
    body: JSON.stringify({
      action: 'markApk',
      user_id: me.id,
      ...getAuthPayloadFields()
    })
  }, 10000)
    .then(res => res.json())
    .then(data => {
      if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
      if (data && data.ok && state.currentUser) {
        state.currentUser.hasApk = true;
        saveCache();
      } else {
        lastMarkedApkUserId = '';
      }
    })
    .catch(() => {
      if (epoch !== syncRuntime.sessionEpoch) return;
      lastMarkedApkUserId = '';
    });
}

export {
  API_URL, CACHE_KEY, DEFAULT_CITIES, MAX_TASK_MEDIA,
  ONBOARDING_DONE_KEY, SCHEDULE_KEY, VISIT_LOG_KEY, acceptConfirmModal,
  applyServerData, bumpSessionEpoch, canSwitchCities, cancelUnsentBulkTaskInOutbox,
  cancelUnsentTaskInOutbox, cleanupLocalThumbUrls, clearAdminPrefs, clearAllPendingTimers,
  clearPushTokenOnServer, closeConfirmModal, closeSheetModal, commitPendingCompletion,
  commitPendingVisitCompletion, confirmDialog, discardOutbox, esc,
  fetchWithTimeout, findAnyStore, flushAllPendingCompletions, flushOutbox,
  formatAddressWithCity, getActiveTodayIso, getAllAdminCities, getAllowedCities,
  getAuthPayloadFields, getCurrentUser, getEffectiveTechCity, getMediaOutboxStatus,
  getPushPlugin, getSavedAuthToken, getSavedAuthUserId, getTaskMedia,
  getTaskOutboxStatus, getThemePref, getUserScheduleDates, getUserVisitLog,
  handleServerAuthRequired, haptic, hasFailedOutboxItems, hasLegacyStandaloneSession,
  hasPendingCompletions, hasRunnableOutboxItems, hasValidTelemostUrl, hideToast,
  initPushNotifications, isCapacitorEnv, isEmulatingTechnician, isRealAdmin,
  isRealLeader, isStoreArchived, isStoreInRouteToday, isTelegramEnv,
  isoDateToRu, loadCache, loadData, loadOutbox,
  loadedFullArchiveStoreIds, localThumbUrls, makeId, markStoreTasksViewed,
  needsStandaloneLogin, normalizeStore, normalizeTask, nowLocalStr,
  offlineToast, openSheetModal, openYandexMaps, openYandexTelemost,
  pendingCompletions, pendingVisitCompletions, preparePhotoFiles, queueAction,
  recordLocalVisit, registerUiHooks, removeLocalVisit, removeUnsentMediaFromOutbox,
  renderOutboxBanner, retryOutbox, ruDateToIso, saveAdminPrefs,
  saveCache, saveOutbox, saveUserScheduleDates, sentViewTaskIds,
  setAuthExpiredFlag, setSavedAuthToken, setSavedAuthUserId, setThemePref,
  shortCityLabel, showToast, startAutoSync, state,
  stopAutoSync, syncBodyModalLock, syncRuntime, tg,
  triggerResumeSync
};
