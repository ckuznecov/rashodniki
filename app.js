// === ИКОНКИ И СОСТОЯНИЕ МОДАЛОК ===

const YMAP_PIN_ICON = '<svg viewBox="0 0 32 32" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M16 2C10.37 2 5.8 6.57 5.8 12.2C5.8 17.8 9.2 21.6 12.4 25.0C14.1 26.8 15.0 28.4 15.45 29.7C15.62 30.15 16.38 30.15 16.55 29.7C17.0 28.4 17.9 26.8 19.6 25.0C22.8 21.6 26.2 17.8 26.2 12.2C26.2 6.57 21.63 2 16 2ZM16 7.9A4.3 4.3 0 1 0 16 16.5A4.3 4.3 0 1 0 16 7.9Z" fill="currentColor"/></svg>';
const EDIT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
const CAM_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
const NOTE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
const EYE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
const USER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
const ROUTE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2.6"/><path d="M9 19h7.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="2.6"/></svg>';
const CHECK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
const UP_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
const DOWN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
const PLUS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
const CLOCK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>';
const ORDER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15l5 5 5-5"/><path d="M7 9l5-5 5 5"/></svg>';
const EXT_ARROW_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>';
const ARCHIVE_BOX_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5" rx="1"/><line x1="10" y1="12" x2="14" y2="12"/></svg>';
const TRASH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
const RESTORE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>';
const GRIP_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
const NAV_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>';
const COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const REPORT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>';


const EMPTY_ICONS = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l2-4h14l2 4"/><path d="M3 9v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9"/><path d="M9 21v-6h6v6"/></svg>',
  archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5" rx="1"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
  wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  route: ROUTE_ICON,
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>'
};

const PTR_ARROW_SVG = '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>';
const PTR_SPIN_SVG = '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>';

let storeModalMode = 'add';
let modalSelectedCity = '';
let taskModalMode = 'add';
let editingTaskId = null;
let taskModalTargetStoreId = null;
let modalMediaItems = [];
let activeMediaPickTarget = null;
let photoSourcePendingTarget = null;
let mediaCompressingCount = 0;

async function withMediaCompressingLock(submitBtnId, asyncWork) {
  const btn = submitBtnId ? document.getElementById(submitBtnId) : null;
  let prevText = '';
  let lockedBtn = false;
  if (btn && !btn.dataset.origLabel) {
    prevText = btn.textContent;
    btn.dataset.origLabel = prevText;
    btn.disabled = true;
    btn.textContent = 'Сжимаю фото...';
    lockedBtn = true;
  }
  mediaCompressingCount++;
  try {
    return await asyncWork();
  } finally {
    mediaCompressingCount = Math.max(0, mediaCompressingCount - 1);
    if (lockedBtn && btn) {
      btn.disabled = false;
      btn.textContent = btn.dataset.origLabel || prevText;
      delete btn.dataset.origLabel;
    }
  }
}
let completeReportTaskId = null;
let completeReportMediaItems = [];
let visitReportStoreId = null;
let visitReportMediaItems = [];

function isVisitReportTask(t) {
  return Boolean(t && (String(t.id || '').startsWith('vr_') || t.kind === 'report'));
}
let lastExitBackTs = 0;
let userTouchedTab = false;
let initialSmartStartDone = false;
const promptCompleteVisitStoreIds = new Set();
let detailNoteExpandedStoreId = null;
let colleaguesRouteExpanded = false;
let storesSearchOpen = false;
let storesSearchQuery = '';
let archiveSearchOpen = false;
let archiveSearchQuery = '';
let adminFeedExpanded = false;
const expandedViewersTaskIds = new Set();
const completingTaskIds = new Set();
const actionDebounceMap = {};
const modalInitialSnapshots = {};

function isActionDebounced(key, windowMs = 500) {
  const now = Date.now();
  const prev = actionDebounceMap[key] || 0;
  if (now - prev < windowMs) return true;
  actionDebounceMap[key] = now;
  return false;
}

function captureModalSnapshot(modalId) {
  if (modalId === 'storeModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      name: String(document.getElementById('storeNameInput')?.value || ''),
      addr: String(document.getElementById('storeAddrInput')?.value || ''),
      note: String(document.getElementById('storeNoteInput')?.value || ''),
      city: String(modalSelectedCity || '')
    });
  } else if (modalId === 'taskModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      part: String(document.getElementById('partInput')?.value || ''),
      note: String(document.getElementById('noteInput')?.value || ''),
      urgent: Boolean(document.getElementById('urgentInput')?.checked),
      mediaIds: modalMediaItems.map(m => m.id)
    });
  } else if (modalId === 'bulkTaskModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      part: String(document.getElementById('bulkPartInput')?.value || ''),
      note: String(document.getElementById('bulkNoteInput')?.value || ''),
      urgent: Boolean(document.getElementById('bulkUrgentInput')?.checked),
      hasPhoto: Boolean(bulkPhotoBase64),
      customIds: Array.from(bulkSelectedStoreIds).sort()
    });
  } else if (modalId === 'completeReportModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      note: String(document.getElementById('completeNoteInput')?.value || ''),
      mediaIds: completeReportMediaItems.map(m => m.id)
    });
  } else if (modalId === 'visitReportModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      note: String(document.getElementById('visitReportNoteInput')?.value || ''),
      mediaIds: visitReportMediaItems.map(m => m.id)
    });
  } else if (modalId === 'bulkDetailModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      part: String(document.getElementById('bulkEditPartInput')?.value || ''),
      note: String(document.getElementById('bulkEditNoteInput')?.value || ''),
      urgent: Boolean(document.getElementById('bulkEditUrgentInput')?.checked)
    });
  }
}

function isModalDirty(modalId) {
  const base = modalInitialSnapshots[modalId];
  if (base === undefined) return false;
  let cur = '';
  if (modalId === 'storeModal') {
    cur = JSON.stringify({
      name: String(document.getElementById('storeNameInput')?.value || ''),
      addr: String(document.getElementById('storeAddrInput')?.value || ''),
      note: String(document.getElementById('storeNoteInput')?.value || ''),
      city: String(modalSelectedCity || '')
    });
  } else if (modalId === 'taskModal') {
    cur = JSON.stringify({
      part: String(document.getElementById('partInput')?.value || ''),
      note: String(document.getElementById('noteInput')?.value || ''),
      urgent: Boolean(document.getElementById('urgentInput')?.checked),
      mediaIds: modalMediaItems.map(m => m.id)
    });
  } else if (modalId === 'bulkTaskModal') {
    cur = JSON.stringify({
      part: String(document.getElementById('bulkPartInput')?.value || ''),
      note: String(document.getElementById('bulkNoteInput')?.value || ''),
      urgent: Boolean(document.getElementById('bulkUrgentInput')?.checked),
      hasPhoto: Boolean(bulkPhotoBase64),
      customIds: Array.from(bulkSelectedStoreIds).sort()
    });
  } else if (modalId === 'completeReportModal') {
    cur = JSON.stringify({
      note: String(document.getElementById('completeNoteInput')?.value || ''),
      mediaIds: completeReportMediaItems.map(m => m.id)
    });
  } else if (modalId === 'visitReportModal') {
    cur = JSON.stringify({
      note: String(document.getElementById('visitReportNoteInput')?.value || ''),
      mediaIds: visitReportMediaItems.map(m => m.id)
    });
  } else if (modalId === 'bulkDetailModal') {
    if (!bulkDetailEditing) return false;
    cur = JSON.stringify({
      part: String(document.getElementById('bulkEditPartInput')?.value || ''),
      note: String(document.getElementById('bulkEditNoteInput')?.value || ''),
      urgent: Boolean(document.getElementById('bulkEditUrgentInput')?.checked)
    });
  } else {
    return false;
  }
  return cur !== base;
}

function resetSearchQueries() {
  storesSearchOpen = false;
  storesSearchQuery = '';
  archiveSearchOpen = false;
  archiveSearchQuery = '';
  const stInp = document.getElementById('storesSearchInput');
  if (stInp) stInp.value = '';
  const arInp = document.getElementById('archiveSearchInput');
  if (arInp) arInp.value = '';
}

function toggleColleaguesRoute() {
  haptic('light');
  colleaguesRouteExpanded = !colleaguesRouteExpanded;
  renderRouteView();
}

function toggleTaskViewers(taskId, e) {
  if (e) e.stopPropagation();
  if (!taskId) return;
  haptic('light');
  if (expandedViewersTaskIds.has(taskId)) expandedViewersTaskIds.delete(taskId);
  else expandedViewersTaskIds.add(taskId);
  if (state.selectedStoreId) renderStoreDetail();
}

function toggleDetailStoreNote() {
  const noteBox = document.getElementById('detailStoreNote');
  if (!noteBox || !noteBox.classList.contains('is-collapsible')) return;
  haptic('light');
  if (detailNoteExpandedStoreId === state.selectedStoreId) {
    detailNoteExpandedStoreId = null;
    noteBox.classList.add('is-collapsed');
  } else {
    detailNoteExpandedStoreId = state.selectedStoreId;
    noteBox.classList.remove('is-collapsed');
  }
}

function dismissVisitFinishPrompt(storeId) {
  haptic('light');
  const sid = storeId || state.selectedStoreId;
  if (sid) promptCompleteVisitStoreIds.delete(String(sid));
  if (state.selectedStoreId) renderStoreDetail();
  if (state.tab === 'route') renderRouteView();
}

function applySmartStartTab(source) {
  if (userTouchedTab || state.selectedStoreId || state.tab === 'archive' || state.tab === 'profile' || state.tab === 'admin' || needsStandaloneLogin()) {
    return;
  }
  if (source === 'server' && initialSmartStartDone) {
    return;
  }
  const me = getCurrentUser();
  const todayIso = getActiveTodayIso();
  const activeMyRoute = getFilteredStores(state.stores).filter(s =>
    s.route_date === todayIso &&
    String(s.route_user_id || '') === String(me.id) &&
    !s.route_done
  );
  const hasActiveRoute = Boolean(me.id && me.accessStatus === 'ok' && todayIso && activeMyRoute.length > 0);
  state.tab = hasActiveRoute ? 'route' : 'stores';
  state.lastMainTab = state.tab;
  if (source === 'server') {
    initialSmartStartDone = true;
  }
}

// === ВХОД ПО КОДУ И АККАУНТ (APK / БРАУЗЕР) ===

function showAuthScreen(noticeMsg = '') {
  document.getElementById('viewAuth').classList.remove('hidden');
  document.getElementById('mainTopbar').classList.add('hidden');
  document.getElementById('archiveTopbar').classList.add('hidden');
  document.getElementById('detailTopbar').classList.add('hidden');
  document.getElementById('viewStores').classList.add('hidden');
  document.getElementById('viewRoute').classList.add('hidden');
  document.getElementById('viewAdmin').classList.add('hidden');
  document.getElementById('viewProfile').classList.add('hidden');
  document.getElementById('viewArchive').classList.add('hidden');
  document.getElementById('viewStoreDetail').classList.add('hidden');
  document.getElementById('mainBottomNav').classList.add('hidden');
  document.getElementById('detailBottomBar').classList.add('hidden');
  document.getElementById('outboxBanner').classList.add('hidden');
  document.getElementById('storesFabBtn')?.classList.add('hidden');

  const input = document.getElementById('authCodeInput');
  const errEl = document.getElementById('authError');
  const noticeEl = document.getElementById('authNotice');
  if (input) {
    input.value = '';
    setTimeout(() => input.focus(), 160);
  }
  if (errEl) {
    errEl.textContent = '';
    errEl.classList.add('hidden');
  }
  if (noticeEl) {
    const msg = String(noticeMsg || '').trim();
    noticeEl.textContent = msg;
    noticeEl.classList.toggle('hidden', !msg);
  }
}

function hideAuthScreen() {
  document.getElementById('viewAuth').classList.add('hidden');
  applyTabUI();
}

let authSubmitting = false;

function handleAuthCodeInput(el) {
  el.value = el.value.replace(/\D/g, '').slice(0, 6);
  const errEl = document.getElementById('authError');
  if (errEl) errEl.classList.add('hidden');
  if (el.value.length === 6 && !authSubmitting) {
    el.blur();
    submitLoginCode();
  }
}

async function submitLoginCode() {
  if (authSubmitting) return;
  const input = document.getElementById('authCodeInput');
  const btn = document.getElementById('authSubmitBtn');
  const errEl = document.getElementById('authError');
  const code = (input?.value || '').replace(/\D/g, '');

  if (code.length !== 6) {
    if (errEl) {
      errEl.textContent = 'Введи все 6 цифр кода из бота';
      errEl.classList.remove('hidden');
    }
    return;
  }

  if (errEl) errEl.classList.add('hidden');
  authSubmitting = true;
  btn.disabled = true;
  btn.textContent = 'Проверяю...';

  try {
    const res = await fetchWithTimeout(API_URL, {
      method: 'POST',
      body: JSON.stringify({ action: 'loginByCode', code, is_apk: isCapacitorEnv })
    }, 15000);
    const data = await res.json();

    if (data && data.ok && data.user_id) {
      setSavedAuthUserId(data.user_id);
      if (data.session_token) setSavedAuthToken(data.session_token);
      hideAuthScreen();
      applyServerData(data);
      if (outbox.length > 0) flushOutbox(true);
      startAutoSync();
      initPushNotifications(false);
      showToast('Вход выполнен');
    } else {
      if (errEl) {
        errEl.textContent = (data && data.error) ? data.error : 'Не удалось войти';
        errEl.classList.remove('hidden');
      }
    }
  } catch (_) {
    if (errEl) {
      errEl.textContent = 'Нет связи с сервером — проверь интернет и попробуй снова';
      errEl.classList.remove('hidden');
    }
  } finally {
    authSubmitting = false;
    btn.disabled = false;
    btn.textContent = 'Войти';
  }
}

function updateTopbarBrandUI() {
  const titleEl = document.getElementById('topbarBrandTitle');
  const subEl = document.getElementById('topbarBrandSub');
  const roleBadgeEl = document.getElementById('adminPageRoleBadge');
  const cityBtn = document.getElementById('topbarCityBtn');
  const cityLabel = document.getElementById('topbarCityLabel');
  const archiveCityEl = document.getElementById('archiveTopbarCity');
  const realAdmin = isRealAdmin();
  const emulTech = isEmulatingTechnician();
  const canPickCity = realAdmin || canSwitchCities();

  const tabTitles = {
    stores: 'Магазины',
    route: 'Маршрут',
    admin: 'Управление',
    profile: 'Профиль',
    archive: 'Архив'
  };
  if (titleEl) {
    titleEl.textContent = tabTitles[state.tab] || 'Магазины';
  }

  if (roleBadgeEl) {
    const showBadge = realAdmin && state.tab === 'admin';
    roleBadgeEl.classList.toggle('hidden', !showBadge);
  }

  // Под заголовком показываем только явный маркер эмуляции СПВ
  if (subEl) {
    subEl.textContent = emulTech ? 'Режим СПВ' : '';
    subEl.classList.toggle('hidden', !emulTech);
    subEl.classList.toggle('is-tech-mode', emulTech);
  }

  let chipText = 'Все';
  if (emulTech) {
    chipText = shortCityLabel(getEffectiveTechCity());
  } else if (state.selectedCity === '__none__') {
    chipText = 'Без города';
  } else if (state.selectedCity && state.selectedCity !== 'all') {
    chipText = shortCityLabel(state.selectedCity);
  }

  if (cityBtn && cityLabel) {
    const showChip = canPickCity && state.tab !== 'profile';
    cityBtn.classList.toggle('hidden', !showChip);
    cityBtn.classList.toggle('is-filtered', showChip && state.selectedCity !== 'all');
    cityLabel.textContent = chipText;
  }

  if (archiveCityEl) {
    const showArchCity = canPickCity && (emulTech || (state.selectedCity && state.selectedCity !== 'all'));
    archiveCityEl.textContent = showArchCity ? chipText : '';
    archiveCityEl.classList.toggle('hidden', !showArchCity);
  }
}

function openCitySwitchModal() {
  if (!isRealAdmin() && !canSwitchCities()) return;
  haptic('light');
  renderCitySwitchModal();
  openSheetModal('citySwitchModal');
}

function pickTopbarCity(city) {
  haptic('light');
  closeModal('citySwitchModal');
  if (isRealAdmin()) {
    selectAdminCity(city);
  } else {
    if (state.selectedCity !== city) resetSearchQueries();
    state.selectedCity = city;
    renderAll();
  }
}

function renderCitySwitchModal() {
  const listEl = document.getElementById('citySwitchList');
  if (!listEl) return;

  const realAdmin = isRealAdmin();
  const emulTech = isEmulatingTechnician();
  const cities = realAdmin ? getAllAdminCities() : getAllowedCities();
  const activeCity = emulTech ? getEffectiveTechCity() : state.selectedCity;

  const tasksByStore = {};
  state.openTasks.forEach(t => {
    if (!tasksByStore[t.store_id]) tasksByStore[t.store_id] = [];
    tasksByStore[t.store_id].push(t);
  });

  const rows = [];
  if (!emulTech) {
    const isAllActive = activeCity === 'all';
    rows.push(`
      <button type="button" class="admin-city-row ${isAllActive ? 'active' : ''}" data-action="pick-topbar-city" data-city="all">
        <span class="admin-city-left">
          <span class="admin-city-name">Все города</span>
        </span>
        <span class="admin-city-right">
          <span class="admin-city-count">${state.stores.length}</span>
          ${isAllActive ? `<span class="admin-city-check">${CHECK_ICON}</span>` : ''}
        </span>
      </button>
    `);
  }

  cities.forEach(city => {
    const cityStores = state.stores.filter(s => s.city === city);
    let hasNeed = false;
    let hasUrgent = false;
    cityStores.forEach(s => {
      const ts = tasksByStore[s.id] || [];
      if (ts.length) hasNeed = true;
      if (ts.some(t => t.urgent)) hasUrgent = true;
    });
    const dotHtml = hasUrgent
      ? '<span class="city-pill-dot is-urgent"></span>'
      : (hasNeed ? '<span class="city-pill-dot"></span>' : '');
    const isActive = activeCity === city;

    rows.push(`
      <button type="button" class="admin-city-row ${isActive ? 'active' : ''}" data-action="pick-topbar-city" data-city="${esc(city)}">
        <span class="admin-city-left">
          ${dotHtml}
          <span class="admin-city-name">${esc(city)}</span>
        </span>
        <span class="admin-city-right">
          <span class="admin-city-count">${cityStores.length}</span>
          ${isActive ? `<span class="admin-city-check">${CHECK_ICON}</span>` : ''}
        </span>
      </button>
    `);
  });

  const unassignedCount = state.stores.filter(s => !s.city).length;
  if (!emulTech && unassignedCount > 0) {
    const isNoneActive = activeCity === '__none__';
    rows.push(`
      <button type="button" class="admin-city-row ${isNoneActive ? 'active' : ''}" data-action="pick-topbar-city" data-city="__none__">
        <span class="admin-city-left">
          <span class="city-pill-dot"></span>
          <span class="admin-city-name">Без города</span>
        </span>
        <span class="admin-city-right">
          <span class="admin-city-count">${unassignedCount}</span>
          ${isNoneActive ? `<span class="admin-city-check">${CHECK_ICON}</span>` : ''}
        </span>
      </button>
    `);
  }

  listEl.innerHTML = rows.join('');
}

function setAdminViewMode(mode) {
  if (!isRealAdmin()) return;
  const nextMode = mode === 'technician' ? 'technician' : 'admin';
  if (state.adminViewMode === nextMode) return;

  haptic('light');
  state.adminViewMode = nextMode;
  if (nextMode === 'technician') {
    state.selectedCity = getEffectiveTechCity();
  }
  saveAdminPrefs();
  renderAll();
  showToast(nextMode === 'technician'
    ? `Режим СПВ · ${getEffectiveTechCity()}`
    : (isRealLeader() ? 'Режим руководителя' : 'Режим администратора'));
}

function selectAdminCity(city) {
  if (!isRealAdmin()) return;
  haptic('light');
  if (state.selectedCity !== city) resetSearchQueries();
  adminFeedExpanded = false;
  if (isEmulatingTechnician() && (city === 'all' || city === '__none__')) {
    state.adminViewMode = 'admin';
  }
  state.selectedCity = city;
  saveAdminPrefs();
  renderAll();
}

function openAdminKpiTarget(target) {
  haptic('light');
  if (target === 'route') {
    switchTab('route');
    return;
  }
  if (target === 'urgent' || target === 'stale') {
    if (state.storesFilter !== target) {
      state.storesFilter = target;
      dirtyViews.add('stores');
    }
  }
  switchTab('stores');
}

function renderAdminView() {
  const realAdmin = isRealAdmin();
  const teamArr = Array.isArray(state.team) ? state.team : [];
  const pendingTeamCount = teamArr.filter(u => u.pending && !u.blocked).length;
  const emulDot = document.getElementById('adminEmulDot');
  if (emulDot) {
    emulDot.classList.toggle('hidden', !isEmulatingTechnician() && pendingTeamCount === 0);
  }
  if (!realAdmin) return;

  const emulTech = isEmulatingTechnician();
  const badgeEl = document.getElementById('adminPageRoleBadge');
  if (badgeEl) {
    badgeEl.textContent = emulTech
      ? `СПВ · ${shortCityLabel(getEffectiveTechCity())}`
      : (isRealLeader() ? 'Руководитель' : 'Админ');
    badgeEl.classList.toggle('is-tech', emulTech);
  }

  // 1. KPI сводка по текущему выбранному городу
  const scopedStores = getFilteredStores(state.stores);
  const tasksByStore = {};
  state.openTasks.forEach(t => {
    if (!tasksByStore[t.store_id]) tasksByStore[t.store_id] = [];
    tasksByStore[t.store_id].push(t);
  });

  const urgentStoreCount = scopedStores.filter(s => (tasksByStore[s.id] || []).some(t => t.urgent)).length;
  const routeStoresToday = scopedStores.filter(s => isStoreInRouteToday(s));
  const activeRouteTechs = new Set(routeStoresToday.map(s => String(s.route_user_id || '')).filter(Boolean)).size;
  const staleStoreCount = scopedStores.filter(s => getStoreVisitInfo(s).daysAgo >= 7).length;

  const kpiUrgEl = document.getElementById('adminKpiUrgent');
  const kpiRouteEl = document.getElementById('adminKpiRoute');
  const kpiRouteSubEl = document.getElementById('adminKpiRouteSub');
  const kpiStaleEl = document.getElementById('adminKpiStale');

  if (kpiUrgEl) {
    kpiUrgEl.textContent = urgentStoreCount;
    kpiUrgEl.classList.toggle('is-zero', urgentStoreCount === 0);
  }
  if (kpiRouteEl) {
    kpiRouteEl.textContent = routeStoresToday.length;
    kpiRouteEl.classList.toggle('is-zero', routeStoresToday.length === 0);
  }
  if (kpiRouteSubEl) {
    kpiRouteSubEl.textContent = activeRouteTechs > 0 ? `В поле · ${activeRouteTechs} СПВ` : 'В поле';
  }
  if (kpiStaleEl) {
    kpiStaleEl.textContent = staleStoreCount;
    kpiStaleEl.classList.toggle('is-zero', staleStoreCount === 0);
  }

  // 2. Переключатель режима и пилюли городов
  const adminBtn = document.getElementById('adminModeBtn');
  const techBtn = document.getElementById('techModeBtn');
  const hintEl = document.getElementById('adminRoleHint');
  if (adminBtn) {
    adminBtn.textContent = isRealLeader() ? 'Руководитель' : 'Админ';
    adminBtn.classList.toggle('active', !emulTech);
  }
  if (techBtn) techBtn.classList.toggle('active', emulTech);
  if (hintEl) {
    hintEl.textContent = emulTech
      ? 'Интерфейс работает как у СПВ выбранного города'
      : 'Полный обзор всех городов и распределения команды';
  }

  // 3. Активные массовые задачи с прогресс-баром
  const bulkListEl = document.getElementById('adminBulkTasksList');
  if (bulkListEl) {
    const batches = getActiveBulkBatches();
    if (!batches.length) {
      bulkListEl.innerHTML = `
        <button type="button" class="admin-bulk-empty-btn" data-action="open-bulk-task-modal">
          <span class="admin-bulk-empty-icon" aria-hidden="true">${PLUS_ICON}</span>
          <span class="admin-bulk-empty-info">
            <span class="admin-bulk-empty-title">Поставить задачу на магазины</span>
            <span class="admin-bulk-empty-sub">На все города, один город или выборочно</span>
          </span>
        </button>
      `;
    } else {
      bulkListEl.innerHTML = batches.map(b => {
        const total = b.openCount + b.doneCount;
        const pct = total > 0 ? Math.round((b.doneCount / total) * 100) : 0;
        return `
          <div class="admin-bulk-card is-clickable" data-action="open-bulk-detail" data-batch-id="${esc(b.batch_id)}">
            <div class="bulk-batch-top">
              <div class="store-info">
                ${b.urgent ? '<span class="status-pill is-urgent" style="margin-bottom:4px;">Срочно</span>' : ''}
                <div class="bulk-batch-title">${esc(b.part)}</div>
                ${b.note ? `<div class="bulk-batch-note">${esc(b.note)}</div>` : ''}
              </div>
              <svg class="settings-chevron bulk-card-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>
            <div class="admin-bulk-progress-track">
              <div class="admin-bulk-progress-fill" style="width:${pct}%"></div>
            </div>
            <div class="bulk-batch-meta">
              <span>${esc(b.created_at)}</span>
              <span class="bulk-batch-progress">Выполнено ${b.doneCount} из ${total}</span>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // 4. Сводка команды
  const team = Array.isArray(state.team) ? state.team : [];
  const pendingUsers = team.filter(u => u.pending && !u.blocked);
  const activeUsers = team.filter(u => !u.blocked && !u.pending);
  const blockedUsers = team.filter(u => u.blocked);
  const apkCount = activeUsers.filter(u => u.hasApk).length;

  const teamCountEl = document.getElementById('adminTeamCount');
  const teamSubEl = document.getElementById('adminTeamSub');
  if (teamCountEl) {
    teamCountEl.textContent = pendingUsers.length > 0 ? `+${pendingUsers.length}` : activeUsers.length;
    teamCountEl.classList.toggle('has-items', activeUsers.length > 0 || pendingUsers.length > 0);
    teamCountEl.classList.toggle('is-pending', pendingUsers.length > 0);
  }
  if (teamSubEl) {
    if (!team.length) {
      teamSubEl.textContent = 'Сотрудники появятся после регистрации в боте';
    } else {
      const parts = [];
      if (pendingUsers.length) parts.push(`Заявок: ${pendingUsers.length}`);
      parts.push(`Активных: ${activeUsers.length}`);
      parts.push(`APK: ${apkCount}`);
      if (blockedUsers.length) parts.push(`Заблокировано: ${blockedUsers.length}`);
      teamSubEl.textContent = parts.join(' · ');
    }
  }

  // 5. Лента «События за сегодня»
  renderAdminTodayFeed(scopedStores);
}

function toggleAdminFeedExpanded() {
  haptic('light');
  adminFeedExpanded = !adminFeedExpanded;
  renderAdminTodayFeed(getFilteredStores(state.stores));
}

function shortActorName(fullName) {
  const clean = String(fullName || '').trim();
  if (!clean) return '';
  const parts = clean.split(/\s+/);
  return parts[0] || clean;
}

function buildAdminTodayEvents(scopedActiveStores) {
  const todayRu = getTodayDatePrefixRu();
  if (!todayRu) return [];

  const scopedArchivedStores = getFilteredStores(state.archivedStores);
  const storeMap = {};
  scopedActiveStores.forEach(s => { storeMap[String(s.id)] = s; });
  scopedArchivedStores.forEach(s => { storeMap[String(s.id)] = s; });

  const events = [];
  const taskClosedAtByStore = {};

  // 1. Закрытые сегодня проблемы и выполненные задачи
  state.archive.forEach(t => {
    const store = storeMap[String(t.store_id || '')];
    if (!store) return;
    const repAt = String(t.replaced_at || '').trim();
    if (!repAt.startsWith(todayRu)) return;
    const parsed = parseStoreDateParts(repAt);
    if (!parsed) return;

    const sid = String(store.id);
    if (!taskClosedAtByStore[sid]) taskClosedAtByStore[sid] = new Set();
    taskClosedAtByStore[sid].add(repAt);

    const actor = shortActorName(t.replaced_by_name || '');
    const isRep = isVisitReportTask(t);
    const isTask = t.kind === 'admin';
    let title;
    if (isRep) {
      const snippet = String(t.resolution_note || '').trim();
      const shortSnippet = snippet.length > 48 ? snippet.slice(0, 48) + '…' : snippet;
      title = shortSnippet ? `Отчёт: ${shortSnippet}` : 'Отчёт о посещении';
    } else if (isTask) {
      title = actor ? `Выполнил «${t.part}»` : `Выполнено «${t.part}»`;
    } else {
      title = actor ? `Решил «${t.part}»` : `Решено «${t.part}»`;
    }

    events.push({
      id: 'done_' + t.id,
      tsMs: parsed.tsMs,
      priority: 3,
      timeStr: parsed.timeStr || '—:—',
      tone: isRep ? 'is-accent' : 'is-ok',
      title,
      actor,
      storeId: sid,
      storeName: store.name || t.store_name || 'Магазин',
      city: store.city || ''
    });
  });

  // 2. Визиты сегодня (завершение по маршруту или ручная отметка визита)
  scopedActiveStores.forEach(s => {
    const sid = String(s.id);
    const routeDoneAt = (s.route_done && isStoreInRouteToday(s)) ? String(s.route_done_at || '').trim() : '';
    const lastVisitAt = String(s.last_visit_at || '').trim();

    let chosenAt = '';
    let actorName = '';
    let isRouteDone = false;

    if (routeDoneAt && routeDoneAt.startsWith(todayRu)) {
      chosenAt = routeDoneAt;
      actorName = s.route_user_name || s.last_visit_by_name || '';
      isRouteDone = true;
    } else if (lastVisitAt && lastVisitAt.startsWith(todayRu)) {
      // Не дублируем строку визита, если last_visit_at обновился ровно в момент закрытия задачи
      if (taskClosedAtByStore[sid] && taskClosedAtByStore[sid].has(lastVisitAt)) {
        return;
      }
      chosenAt = lastVisitAt;
      actorName = s.last_visit_by_name || '';
    } else {
      return;
    }

    const parsed = parseStoreDateParts(chosenAt);
    if (!parsed) return;

    const actor = shortActorName(actorName);
    events.push({
      id: 'visit_' + sid,
      tsMs: parsed.tsMs,
      priority: 2,
      timeStr: parsed.timeStr || '—:—',
      tone: 'is-accent',
      title: isRouteDone ? 'Посещение по маршруту завершено' : 'Отмечено посещение',
      actor,
      storeId: sid,
      storeName: s.name || 'Магазин',
      city: s.city || ''
    });
  });

  // 3. Новые проблемы и массовые задачи, созданные сегодня
  const bulkCreatedMap = {};
  const allTasks = [...state.openTasks, ...state.archive];

  allTasks.forEach(t => {
    if (isVisitReportTask(t)) return;
    const store = storeMap[String(t.store_id || '')];
    if (!store) return;
    const crAt = String(t.created_at || '').trim();
    if (!crAt.startsWith(todayRu)) return;
    const parsed = parseStoreDateParts(crAt);
    if (!parsed) return;

    const bid = String(t.batch_id || '').trim();
    if (bid) {
      if (!bulkCreatedMap[bid]) {
        bulkCreatedMap[bid] = {
          batchId: bid,
          part: t.part,
          urgent: Boolean(t.urgent),
          tsMs: parsed.tsMs,
          timeStr: parsed.timeStr || '—:—',
          stores: []
        };
      }
      bulkCreatedMap[bid].stores.push(store);
      return;
    }

    // Ищем автора среди viewed_by (при создании creator добавляется с тем же timestamp)
    let creatorName = '';
    if (Array.isArray(t.viewed_by) && t.viewed_by.length) {
      const firstViewer = t.viewed_by[0];
      if (firstViewer && firstViewer.at === crAt) {
        creatorName = firstViewer.name || '';
      }
    }

    const isTask = t.kind === 'admin';
    const prefix = t.urgent
      ? 'Срочно: '
      : (isTask ? 'Новая задача: ' : 'Новая проблема: ');

    events.push({
      id: 'new_' + t.id,
      tsMs: parsed.tsMs,
      priority: 1,
      timeStr: parsed.timeStr || '—:—',
      tone: t.urgent ? 'is-urgent' : 'is-warn',
      title: `${prefix}«${t.part}»`,
      actor: shortActorName(creatorName),
      storeId: String(store.id),
      storeName: store.name || t.store_name || 'Магазин',
      city: store.city || ''
    });
  });

  Object.values(bulkCreatedMap).forEach(b => {
    const singleStore = b.stores.length === 1 ? b.stores[0] : null;
    events.push({
      id: 'bulk_' + b.batchId,
      tsMs: b.tsMs,
      priority: 1,
      timeStr: b.timeStr,
      tone: b.urgent ? 'is-urgent' : 'is-accent',
      title: `${b.urgent ? 'Срочная задача' : 'Поставлена задача'}: «${b.part}»`,
      actor: '',
      storeId: singleStore ? String(singleStore.id) : '',
      storeName: singleStore ? (singleStore.name || 'Магазин') : pluralStores(b.stores.length),
      city: singleStore ? (singleStore.city || '') : ''
    });
  });

  events.sort((a, b) => {
    if (b.tsMs !== a.tsMs) return b.tsMs - a.tsMs;
    return b.priority - a.priority;
  });

  return events;
}

function renderAdminTodayFeed(scopedStores) {
  const listEl = document.getElementById('adminTodayFeedList');
  const countEl = document.getElementById('adminFeedCount');
  if (!listEl) return;

  const events = buildAdminTodayEvents(scopedStores || getFilteredStores(state.stores));

  if (countEl) {
    countEl.textContent = events.length;
    countEl.classList.toggle('hidden', events.length === 0);
    countEl.classList.toggle('has-items', events.length > 0);
  }

  if (!events.length) {
    listEl.innerHTML = '<div class="admin-feed-empty">Сегодня событий пока нет</div>';
    return;
  }

  const LIMIT = 5;
  const visible = adminFeedExpanded ? events : events.slice(0, LIMIT);
  const showCity = state.selectedCity === 'all' && !isEmulatingTechnician();

  const rowsHtml = visible.map(ev => {
    const metaParts = [];
    if (ev.actor) metaParts.push(ev.actor);
    if (ev.storeName) metaParts.push(ev.storeName);
    const cityChip = (showCity && ev.city)
      ? `<span class="store-city-chip">${esc(shortCityLabel(ev.city))}</span>`
      : '';

    const chevronHtml = ev.storeId
      ? `<svg class="settings-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>`
      : '';

    const innerHtml = `
      <div class="admin-feed-time-col">
        <span class="admin-feed-time">${esc(ev.timeStr)}</span>
        <span class="admin-feed-dot ${ev.tone}" aria-hidden="true"></span>
      </div>
      <div class="admin-feed-body">
        <div class="admin-feed-title">${esc(ev.title)}</div>
        <div class="admin-feed-sub">${cityChip}${esc(metaParts.join(' · '))}</div>
      </div>
      ${chevronHtml}
    `;

    if (ev.storeId) {
      const targetTabAttr = ev.id && ev.id.startsWith('done_') ? ' data-store-tab="archive"' : '';
      return `<button type="button" class="admin-feed-row is-clickable" data-action="open-store-detail" data-store-id="${esc(ev.storeId)}"${targetTabAttr}>${innerHtml}</button>`;
    }
    return `<div class="admin-feed-row">${innerHtml}</div>`;
  }).join('');

  const toggleBtnHtml = events.length > LIMIT
    ? `<button type="button" class="admin-feed-more-btn" data-action="toggle-admin-feed">
         ${adminFeedExpanded ? 'Свернуть' : `Показать все (${events.length})`}
       </button>`
    : '';

  listEl.innerHTML = `
    <div class="settings-group profile-settings-group admin-feed-card">
      ${rowsHtml}
      ${toggleBtnHtml}
    </div>
  `;
}

function isPriorityTask(t) {
  return Boolean(t && (t.urgent || t.kind !== 'admin'));
}

// === УПРАВЛЕНИЕ КОМАНДОЙ (БЛОКИРОВКА) ===

function openTeamModal() {
  if (!isRealAdmin()) return;
  haptic('light');
  renderTeamModalContent();
  openSheetModal('teamModal');
}

function renderTeamModalContent() {
  const listEl = document.getElementById('teamModalList');
  const statsEl = document.getElementById('teamModalStats');
  if (!listEl) return;

  const team = Array.isArray(state.team) ? state.team : [];
  const pendingUsers = team.filter(u => u.pending && !u.blocked);
  const activeUsers = team.filter(u => !u.blocked && !u.pending);
  const blockedUsers = team.filter(u => u.blocked);

  if (statsEl) {
    const apkCount = activeUsers.filter(u => u.hasApk).length;
    const statsParts = [];
    if (pendingUsers.length) statsParts.push(`Заявок: ${pendingUsers.length}`);
    statsParts.push(`Активных: ${activeUsers.length}`);
    statsParts.push(`APK: ${apkCount}`);
    statsEl.textContent = statsParts.join(' · ');
  }

  if (!team.length) {
    listEl.innerHTML = '<div class="picker-empty">Сотрудники появятся после регистрации в боте</div>';
    return;
  }

  const me = getCurrentUser();
  const renderUserRow = u => {
    const isMe = String(u.id) === String(me.id);
    const subParts = [];
    if (u.city) subParts.push(u.city);
    if (u.username) subParts.push(u.username);
    if (!subParts.length) subParts.push('Город не назначен');

    let actionHtml = '';
    if (u.isLeader) {
      actionHtml = `<span class="team-role-pill is-leader">${isMe ? 'Вы · Руководитель' : 'Руководитель'}</span>`;
    } else if (u.isAdmin) {
      actionHtml = `<span class="team-role-pill">${isMe ? 'Вы · Админ' : 'Админ'}</span>`;
    } else if (u.pending && !u.blocked) {
      actionHtml = `
        <div class="team-pending-actions">
          <button type="button" class="btn-sm btn-approve" data-action="approve-user" data-user-id="${esc(u.id)}">Одобрить</button>
          <button type="button" class="btn-sm btn-danger" data-action="toggle-user-blocked" data-user-id="${esc(u.id)}" data-blocked="1">Отклонить</button>
        </div>
      `;
    } else if (u.blocked) {
      actionHtml = `<button type="button" class="btn-sm btn-ghost" data-action="toggle-user-blocked" data-user-id="${esc(u.id)}" data-blocked="0">Разблокировать</button>`;
    } else {
      actionHtml = `<button type="button" class="btn-sm btn-danger" data-action="toggle-user-blocked" data-user-id="${esc(u.id)}" data-blocked="1">Заблокировать</button>`;
    }

    const apkBadgeHtml = (!u.blocked && !u.pending && u.hasApk)
      ? '<span class="team-apk-pill">APK</span>'
      : '';

    const rowCls = u.blocked ? 'is-blocked' : (u.pending ? 'is-pending' : '');
    return `
      <div class="team-row ${rowCls}">
        <div class="team-row-left">
          <div class="colleague-avatar">${esc(getUserInitials(u.name))}</div>
          <div class="team-row-info">
            <div class="team-name-row">
              <span class="team-row-name">${esc(u.name)}</span>
              ${apkBadgeHtml}
            </div>
            <div class="team-row-sub">${esc(subParts.join(' · '))}</div>
          </div>
        </div>
        ${actionHtml}
      </div>
    `;
  };

  let html = '';
  if (pendingUsers.length) {
    html += `<div class="picker-section-label is-pending">Ожидают одобрения (${pendingUsers.length})</div>`;
    html += pendingUsers.map(renderUserRow).join('');
  }
  if (activeUsers.length) {
    html += `<div class="picker-section-label">Активные (${activeUsers.length})</div>`;
    html += activeUsers.map(renderUserRow).join('');
  }
  if (blockedUsers.length) {
    html += `<div class="picker-section-label">Заблокированы (${blockedUsers.length})</div>`;
    html += blockedUsers.map(renderUserRow).join('');
  }
  listEl.innerHTML = html;
}

function approveUser(targetId) {
  if (!isRealAdmin()) return;
  if (isActionDebounced('approve_user_' + targetId, 500)) return;
  const user = (state.team || []).find(u => String(u.id) === String(targetId));
  if (!user) return;

  confirmDialog(`Одобрить доступ в ReCon для «${user.name}»${user.city ? ` (${user.city})` : ''}? Сотруднику сразу придёт уведомление в Telegram.`, () => {
    haptic('medium');
    user.pending = false;
    user.blocked = false;
    user.active = true;
    user.state = 'registered';
    saveCache();
    renderAll();
    showToast(offlineToast(`Доступ одобрен: ${user.name}`));
    queueAction({
      action: 'approveUser',
      target_user_id: String(targetId)
    }, `Одобрение: ${user.name}`);
  }, { okText: 'Одобрить' });
}

function toggleUserBlocked(targetId, shouldBlock) {
  if (!isRealAdmin()) return;
  const user = (state.team || []).find(u => String(u.id) === String(targetId));
  if (!user || user.isAdmin) return;

  const isReject = Boolean(shouldBlock && user.pending);
  const msg = isReject
    ? `Отклонить заявку «${user.name}» и заблокировать доступ к ReCon?`
    : (shouldBlock
      ? `Заблокировать «${user.name}»? Доступ к ReCon, боту и уведомлениям сразу закроется, а его маршрут на сегодня освободится.`
      : `Разблокировать «${user.name}» и вернуть доступ к ReCon?`);

  confirmDialog(msg, () => {
    haptic('medium');
    user.pending = false;
    user.blocked = Boolean(shouldBlock);
    user.active = !shouldBlock;
    user.state = shouldBlock ? 'blocked' : 'registered';
    if (shouldBlock) {
      user.hasApk = false;
      state.stores.forEach(s => {
        if (String(s.route_user_id || '') === String(targetId)) {
          s.route_date = '';
          s.route_user_id = '';
          s.route_user_name = '';
          s.route_order = 0;
          s.route_done = false;
          s.route_done_at = '';
        }
      });
    }
    saveCache();
    renderAll();
    showToast(shouldBlock ? 'Пользователь заблокирован' : 'Доступ восстановлен');
    queueAction({
      action: 'setUserBlocked',
      target_user_id: String(targetId),
      blocked: Boolean(shouldBlock)
    }, `${shouldBlock ? 'Блокировка' : 'Разблокировка'}: ${user.name}`);
  }, { okText: isReject ? 'Отклонить' : (shouldBlock ? 'Заблокировать' : 'Разблокировать'), danger: Boolean(shouldBlock) });
}

// === МАССОВЫЕ ЗАДАЧИ ОТ АДМИНА ===

let bulkTaskScope = 'all'; // 'all' | 'city:<name>' | 'custom'
let bulkSelectedStoreIds = new Set();
let bulkPhotoBase64 = '';

function pluralStores(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} магазин`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} магазина`;
  return `${n} магазинов`;
}

function openBulkTaskModal() {
  if (!isRealAdmin()) return;
  haptic('light');

  bulkTaskScope = (state.selectedCity && state.selectedCity !== 'all' && state.selectedCity !== '__none__')
    ? ('city:' + state.selectedCity)
    : 'all';
  bulkSelectedStoreIds = new Set();
  bulkPhotoBase64 = '';

  const partEl = document.getElementById('bulkPartInput');
  const noteEl = document.getElementById('bulkNoteInput');
  const urgEl = document.getElementById('bulkUrgentInput');
  if (partEl) partEl.value = '';
  if (noteEl) noteEl.value = '';
  if (urgEl) urgEl.checked = false;
  renderBulkPhotoUI();
  renderBulkTaskModalContent();
  captureModalSnapshot('bulkTaskModal');
  openSheetModal('bulkTaskModal');
}

function selectBulkScope(scope) {
  haptic('light');
  bulkTaskScope = scope;
  renderBulkTaskModalContent();
}

function toggleBulkStore(storeId) {
  haptic('light');
  if (bulkSelectedStoreIds.has(storeId)) bulkSelectedStoreIds.delete(storeId);
  else bulkSelectedStoreIds.add(storeId);
  renderBulkTaskModalContent();
}

function renderBulkPhotoUI() {
  const prev = document.getElementById('bulkPhotoPreview');
  const img = document.getElementById('bulkPhotoImg');
  if (!prev || !img) return;
  if (bulkPhotoBase64) {
    img.src = bulkPhotoBase64;
    prev.classList.remove('hidden');
  } else {
    img.src = '';
    prev.classList.add('hidden');
  }
}

function clearBulkPhoto() {
  haptic('light');
  bulkPhotoBase64 = '';
  renderBulkPhotoUI();
}

async function handleBulkPhotoFiles(files) {
  if (!files || !files.length) return;
  showToast('Сжимаю фото...');
  await withMediaCompressingLock('bulkSubmitBtn', async () => {
    const added = await preparePhotoFiles([files[0]], 1);
    if (added.length) {
      bulkPhotoBase64 = added[0].file_base64;
      renderBulkPhotoUI();
    }
  });
}

function getBulkTargetStores() {
  if (bulkTaskScope === 'all') return [...state.stores];
  if (bulkTaskScope.startsWith('city:')) {
    const c = bulkTaskScope.slice(5);
    return state.stores.filter(s => s.city === c);
  }
  return state.stores.filter(s => bulkSelectedStoreIds.has(s.id));
}

function getActiveBulkBatches() {
  const map = {};
  const register = (t, isDone) => {
    const bid = String(t.batch_id || '').trim();
    if (!bid) return;
    if (!map[bid]) {
      map[bid] = {
        batch_id: bid,
        part: t.part,
        note: t.note,
        urgent: Boolean(t.urgent),
        created_at: t.created_at,
        openCount: 0,
        doneCount: 0
      };
    }
    if (isDone) map[bid].doneCount++;
    else map[bid].openCount++;
  };
  state.openTasks.forEach(t => register(t, false));
  state.archive.forEach(t => register(t, true));
  return Object.values(map)
    .filter(b => b.openCount > 0)
    .sort((a, b) => String(b.batch_id).localeCompare(String(a.batch_id)));
}

function renderBulkTaskModalContent() {
  // Scope pills
  const pillsEl = document.getElementById('bulkScopePills');
  if (pillsEl) {
    const cities = getAllAdminCities();
    const pills = [
      `<button type="button" class="city-choice-btn ${bulkTaskScope === 'all' ? 'active' : ''}" data-action="select-bulk-scope" data-scope="all">Все города (${state.stores.length})</button>`
    ];
    cities.forEach(c => {
      const cnt = state.stores.filter(s => s.city === c).length;
      const key = 'city:' + c;
      pills.push(`<button type="button" class="city-choice-btn ${bulkTaskScope === key ? 'active' : ''}" data-action="select-bulk-scope" data-scope="${esc(key)}">${esc(shortCityLabel(c))} (${cnt})</button>`);
    });
    pills.push(`<button type="button" class="city-choice-btn ${bulkTaskScope === 'custom' ? 'active' : ''}" data-action="select-bulk-scope" data-scope="custom">Выборочно${bulkTaskScope === 'custom' ? ' (' + bulkSelectedStoreIds.size + ')' : ''}</button>`);
    pillsEl.innerHTML = pills.join('');
  }

  // Custom checklist
  const checkEl = document.getElementById('bulkStoresChecklist');
  if (checkEl) {
    if (bulkTaskScope !== 'custom') {
      checkEl.classList.add('hidden');
      checkEl.innerHTML = '';
    } else {
      const sorted = [...state.stores].sort((a, b) => {
        if (a.city !== b.city) return String(a.city || '').localeCompare(String(b.city || ''), 'ru');
        return String(a.name || '').localeCompare(String(b.name || ''), 'ru');
      });
      checkEl.innerHTML = sorted.map(s => {
        const selected = bulkSelectedStoreIds.has(s.id);
        const cityChip = s.city ? `<span class="store-city-chip">${esc(shortCityLabel(s.city))}</span>` : '';
        return `
          <button type="button" class="route-picker-item ${selected ? 'is-selected' : ''}" data-action="toggle-bulk-store" data-store-id="${esc(s.id)}">
            <span class="route-picker-check">${selected ? CHECK_ICON : ''}</span>
            <span class="route-picker-info">
              <div class="route-picker-name">${esc(s.name)}</div>
              ${(cityChip || s.address) ? `<div class="route-picker-sub">${cityChip}${esc(s.address || '')}</div>` : ''}
            </span>
          </button>
        `;
      }).join('');
      checkEl.classList.remove('hidden');
    }
  }

  const submitBtn = document.getElementById('bulkSubmitBtn');
  if (submitBtn) {
    const count = getBulkTargetStores().length;
    submitBtn.textContent = count > 0 ? `Поставить задачу (${count})` : 'Выбери магазины';
    submitBtn.disabled = count === 0;
  }
}

function submitBulkTask() {
  if (!isRealAdmin()) return;
  if (mediaCompressingCount > 0) { showToast('Дождись сжатия фото...'); return; }
  if (isActionDebounced('submit_bulk', 500)) return;
  const part = String(document.getElementById('bulkPartInput')?.value || '').trim();
  const note = String(document.getElementById('bulkNoteInput')?.value || '').trim();
  const urgent = Boolean(document.getElementById('bulkUrgentInput')?.checked);
  if (!part) { showToast('Напиши текст задачи'); return; }

  const targets = getBulkTargetStores();
  if (!targets.length) { showToast('Выбери хотя бы один магазин'); return; }

  const batchId = makeId('bt');
  const me = getCurrentUser();
  const ts = nowLocalStr();
  const photo = bulkPhotoBase64;
  const uiMedia = photo ? [{ id: makeId('img'), type: 'image', url: photo, thumb: photo, file_id: '' }] : [];

  closeModal('bulkTaskModal');
  haptic('medium');

  targets.forEach((st, idx) => {
    state.openTasks.push({
      id: `${batchId}_${idx + 1}`,
      store_id: st.id,
      store_name: st.name,
      part,
      note,
      urgent,
      status: 'open',
      created_at: ts,
      photo_url: photo || '',
      media: uiMedia.map(m => ({ ...m })),
      viewed_by: me.id ? [{ id: me.id, name: me.name || (isRealLeader() ? 'Руководитель' : 'Админ'), at: ts }] : [],
      replaced_by_id: '',
      replaced_by_name: '',
      kind: 'admin',
      batch_id: batchId
    });
  });

  saveCache();
  renderAll();
  showToast(`Задача поставлена на ${pluralStores(targets.length)}`);

  queueAction({
    action: 'addBulkTask',
    batch_id: batchId,
    store_ids: targets.map(s => s.id),
    part,
    note,
    urgent,
    photo_base64: photo || '',
    user_id: me.id,
    user_name: me.name
  }, `Задача (${targets.length}): ${part}`);
}

let activeBulkDetailId = '';
let bulkDetailEditing = false;

function openBulkDetailModal(batchId) {
  if (!isRealAdmin() || !batchId) return;
  haptic('light');
  activeBulkDetailId = String(batchId);
  bulkDetailEditing = false;
  delete modalInitialSnapshots['bulkDetailModal'];
  renderBulkDetailModalContent();
  openSheetModal('bulkDetailModal');
}

function startBulkDetailEdit() {
  if (!isRealAdmin() || !activeBulkDetailId) return;
  haptic('light');
  bulkDetailEditing = true;
  renderBulkDetailModalContent();
  captureModalSnapshot('bulkDetailModal');
  setTimeout(() => {
    document.getElementById('bulkEditPartInput')?.focus();
  }, 120);
}

function cancelBulkDetailEdit() {
  haptic('light');
  bulkDetailEditing = false;
  delete modalInitialSnapshots['bulkDetailModal'];
  renderBulkDetailModalContent();
}

function saveBulkDetailEdit() {
  if (!isRealAdmin() || !activeBulkDetailId) return;
  if (isActionDebounced('edit_bulk_' + activeBulkDetailId, 500)) return;
  const part = String(document.getElementById('bulkEditPartInput')?.value || '').trim();
  const note = String(document.getElementById('bulkEditNoteInput')?.value || '').trim();
  const urgent = Boolean(document.getElementById('bulkEditUrgentInput')?.checked);
  if (!part) { showToast('Напиши текст задачи'); return; }

  const batchId = activeBulkDetailId;
  haptic('medium');
  bulkDetailEditing = false;
  delete modalInitialSnapshots['bulkDetailModal'];

  state.openTasks.forEach(t => {
    if (String(t.batch_id || '') === batchId) {
      t.part = part;
      t.note = note;
      t.urgent = urgent;
    }
  });

  saveCache();
  renderAll();
  showToast('Задача обновлена');

  queueAction({
    action: 'editBulkTask',
    batch_id: batchId,
    part,
    note,
    urgent
  }, `Правка задачи: ${part}`);
}

function openBulkDetailStore(storeId, targetTab) {
  if (!storeId) return;
  bulkDetailEditing = false;
  delete modalInitialSnapshots['bulkDetailModal'];
  closeModal('bulkDetailModal');
  openStoreDetail(storeId, targetTab || 'open');
}

function renderBulkDetailModalContent() {
  const bodyEl = document.getElementById('bulkDetailBody');
  const pillEl = document.getElementById('bulkDetailProgressPill');
  const footerEl = document.getElementById('bulkDetailFooter');
  if (!bodyEl || !activeBulkDetailId) return;

  const batchId = activeBulkDetailId;
  const openList = state.openTasks.filter(t => String(t.batch_id || '') === batchId);
  const doneList = state.archive.filter(t => String(t.batch_id || '') === batchId);
  const sample = openList[0] || doneList[0];

  if (!sample) {
    closeModal('bulkDetailModal');
    return;
  }

  const total = openList.length + doneList.length;
  const pct = total > 0 ? Math.round((doneList.length / total) * 100) : 0;
  if (pillEl) {
    pillEl.textContent = `${doneList.length} / ${total}`;
  }

  let topBlockHtml = '';
  if (bulkDetailEditing) {
    topBlockHtml = `
      <div class="bulk-detail-edit-box">
        <input class="input" id="bulkEditPartInput" type="text" maxlength="140" value="${esc(sample.part)}" placeholder="Что нужно сделать? *" />
        <input class="input" id="bulkEditNoteInput" type="text" maxlength="300" value="${esc(sample.note || '')}" placeholder="Комментарий (необязательно)" />
        <label class="urgent-toggle">
          <span class="urgent-toggle-label">
            <span class="urgent-dot"></span>
            Срочно (придёт уведомление)
          </span>
          <span class="switch">
            <input type="checkbox" id="bulkEditUrgentInput" ${sample.urgent ? 'checked' : ''} data-change="haptic-light" />
            <span class="switch-slider"></span>
          </span>
        </label>
        <div class="bulk-detail-edit-btns">
          <button type="button" class="btn-modal-secondary" data-action="cancel-bulk-detail-edit">Отмена</button>
          <button type="button" class="btn" data-action="save-bulk-detail-edit">Сохранить</button>
        </div>
      </div>
    `;
  } else {
    const actionsHtml = openList.length > 0
      ? `<div class="bulk-detail-actions">
           <button type="button" class="btn-sm btn-ghost bulk-detail-act-btn" data-action="start-bulk-detail-edit">${EDIT_ICON}<span>Изменить</span></button>
           <button type="button" class="btn-sm btn-danger bulk-detail-act-btn" data-action="delete-bulk-batch" data-batch-id="${esc(batchId)}">${TRASH_ICON}<span>Удалить оставшиеся</span></button>
         </div>`
      : '';
    topBlockHtml = `
      <div class="bulk-detail-summary">
        ${sample.urgent ? '<span class="status-pill is-urgent" style="margin-bottom:5px;">Срочно</span>' : ''}
        <div class="bulk-batch-title">${esc(sample.part)}</div>
        ${sample.note ? `<div class="bulk-batch-note">${esc(sample.note)}</div>` : ''}
        <div class="admin-bulk-progress-track">
          <div class="admin-bulk-progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="bulk-batch-meta">
          <span>${esc(sample.created_at)}</span>
          <span class="bulk-batch-progress ${openList.length === 0 ? 'is-done' : ''}">Выполнено ${doneList.length} из ${total}</span>
        </div>
        ${actionsHtml}
      </div>
    `;
  }

  const sortByStore = (a, b) => {
    const sa = findAnyStore(a.store_id);
    const sb = findAnyStore(b.store_id);
    const ca = sa ? (sa.city || '') : '';
    const cb = sb ? (sb.city || '') : '';
    if (ca !== cb) return ca.localeCompare(cb, 'ru');
    return String(a.store_name || '').localeCompare(String(b.store_name || ''), 'ru');
  };

  const renderStoreRow = (t, isDone) => {
    const st = findAnyStore(t.store_id);
    const city = st ? st.city : '';
    const cityChip = city ? `<span class="store-city-chip">${esc(shortCityLabel(city))}</span>` : '';
    const addr = st && st.address ? st.address : '';
    let subHtml = '';
    if (isDone) {
      const doneParts = [];
      if (t.replaced_by_name) doneParts.push(t.replaced_by_name);
      if (t.replaced_at) doneParts.push(t.replaced_at);
      subHtml = `<div class="bulk-store-sub">${cityChip}${esc(doneParts.join(' · ') || 'Выполнено')}</div>`;
      if (t.resolution_note) {
        subHtml += `<div class="bulk-store-res">Итог: ${esc(t.resolution_note)}</div>`;
      }
    } else if (cityChip || addr) {
      subHtml = `<div class="bulk-store-sub">${cityChip}${esc(addr)}</div>`;
    }

    return `
      <button type="button" class="bulk-detail-store-row ${isDone ? 'is-done' : ''}" data-action="open-bulk-detail-store" data-store-id="${esc(t.store_id)}" data-store-tab="${isDone ? 'archive' : 'open'}">
        <span class="bulk-detail-dot ${isDone ? 'is-done' : (t.urgent ? 'is-urgent' : '')}" aria-hidden="true">${isDone ? CHECK_ICON : ''}</span>
        <span class="bulk-detail-store-info">
          <div class="bulk-detail-store-name">${esc((st && st.name) || t.store_name || 'Магазин')}</div>
          ${subHtml}
        </span>
        <svg class="settings-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>
    `;
  };

  let listsHtml = '';
  if (openList.length) {
    listsHtml += `<div class="picker-section-label">Осталось выполнить (${openList.length})</div>`;
    listsHtml += [...openList].sort(sortByStore).map(t => renderStoreRow(t, false)).join('');
  }
  if (doneList.length) {
    listsHtml += `<div class="picker-section-label">Выполнено (${doneList.length})</div>`;
    listsHtml += [...doneList].sort(sortByStore).map(t => renderStoreRow(t, true)).join('');
  }

  bodyEl.innerHTML = topBlockHtml + listsHtml;
  if (footerEl) {
    footerEl.classList.toggle('hidden', bulkDetailEditing);
  }
}

function deleteBulkTaskBatch(batchId) {
  if (!isRealAdmin() || !batchId) return;
  confirmDialog('Удалить эту задачу со всех оставшихся магазинов?', () => {
    haptic('heavy');
    state.openTasks = state.openTasks.filter(t => String(t.batch_id || '') !== String(batchId));
    if (activeBulkDetailId === String(batchId)) {
      bulkDetailEditing = false;
      delete modalInitialSnapshots['bulkDetailModal'];
      closeModal('bulkDetailModal');
    }
    saveCache();
    renderAll();
    showToast('Задача удалена');
    queueAction({ action: 'deleteBulkTask', batch_id: batchId }, 'Удаление задачи');
  }, { okText: 'Удалить', danger: true });
}

function getUserInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'R';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function syncNotifySectionVisibility() {
  const section = document.getElementById('notifySection');
  const pushRow = document.getElementById('pushStatusRow');
  const tgRow = document.getElementById('tgNotifyRow');
  const divider = document.getElementById('notifyDivider');
  if (!section || !pushRow || !tgRow || !divider) return;

  const pushVisible = !pushRow.classList.contains('hidden');
  const tgVisible = !tgRow.classList.contains('hidden');

  section.classList.toggle('hidden', isTelegramEnv || (!pushVisible && !tgVisible));
  divider.classList.toggle('hidden', !(pushVisible && tgVisible));
}

function renderPushStatusInModal() {
  const row = document.getElementById('pushStatusRow');
  const iconEl = document.getElementById('pushStatusIcon');
  const textEl = document.getElementById('pushStatusText');
  const badgeEl = document.getElementById('pushStatusBadge');
  const btn = document.getElementById('pushEnableBtn');
  if (!row || !textEl || !btn) return;

  if (isTelegramEnv || !isCapacitorEnv || !getPushPlugin()) {
    row.classList.add('hidden');
    syncNotifySectionVisibility();
    return;
  }

  row.classList.remove('hidden');
  textEl.className = 'settings-row-sub';
  if (iconEl) iconEl.className = 'settings-row-icon';
  if (badgeEl) badgeEl.classList.add('hidden');

  if (pushPermissionState === 'granted' && currentPushToken) {
    if (lastSyncedPushKey) {
      textEl.textContent = 'Срочные проблемы и сводки в 09:00';
      if (iconEl) iconEl.classList.add('is-ok');
      if (badgeEl) badgeEl.classList.remove('hidden');
    } else {
      textEl.textContent = 'Подключаются к серверу...';
      textEl.classList.add('is-ok');
      if (iconEl) iconEl.classList.add('is-accent');
    }
    btn.classList.add('hidden');
  } else if (pushPermissionState === 'denied') {
    textEl.textContent = 'Отключены в настройках Android';
    textEl.classList.add('is-warn');
    if (iconEl) iconEl.classList.add('is-warn');
    btn.classList.remove('hidden');
    btn.textContent = 'Проверить';
  } else if (pushPermissionState === 'error') {
    textEl.textContent = 'Не удалось подключить уведомления';
    textEl.classList.add('is-warn');
    if (iconEl) iconEl.classList.add('is-warn');
    btn.classList.remove('hidden');
    btn.textContent = 'Повторить';
  } else {
    textEl.textContent = 'Срочные проблемы и сводки в 09:00';
    if (iconEl) iconEl.classList.add('is-accent');
    btn.classList.remove('hidden');
    btn.textContent = 'Включить';
  }

  syncNotifySectionVisibility();
}

function enablePushFromModal() {
  haptic('light');
  initPushNotifications(true);
}

let tgNotifySaving = false;

function renderTgNotifyInModal() {
  const row = document.getElementById('tgNotifyRow');
  const input = document.getElementById('tgNotifyInput');
  const sub = document.getElementById('tgNotifySub');
  if (!row || !input || !sub) return;

  const me = getCurrentUser();
  if (isTelegramEnv || !me.id || me.accessStatus !== 'ok') {
    row.classList.add('hidden');
    syncNotifySectionVisibility();
    return;
  }

  row.classList.remove('hidden');
  input.checked = Boolean(me.tgNotify);
  input.disabled = tgNotifySaving;
  sub.textContent = me.tgNotify
    ? 'Срочные проблемы и сводки в 09:00'
    : 'Только push-уведомления в приложении';

  syncNotifySectionVisibility();
}

async function toggleTgNotify(checkboxEl) {
  const me = getCurrentUser();
  if (!me.id || tgNotifySaving) {
    renderTgNotifyInModal();
    return;
  }

  const enabled = Boolean(checkboxEl && checkboxEl.checked);
  const prev = Boolean(state.currentUser?.tgNotify);

  haptic('light');
  tgNotifySaving = true;
  if (!state.currentUser) state.currentUser = {};
  state.currentUser.tgNotify = enabled;
  saveCache();
  renderTgNotifyInModal();

  try {
    const res = await fetchWithTimeout(API_URL, {
      method: 'POST',
      body: JSON.stringify({
        action: 'setTgNotify',
        user_id: me.id,
        ...getAuthPayloadFields(),
        enabled
      })
    }, 12000);
    const data = await res.json();
    if (data && data.auth_required) {
      state.currentUser.tgNotify = prev;
      saveCache();
      handleServerAuthRequired(data.error);
      return;
    }
    if (data && data.ok) {
      state.currentUser.tgNotify = Boolean(data.tgNotify !== undefined ? data.tgNotify : enabled);
      saveCache();
      showToast(state.currentUser.tgNotify
        ? 'Дублирование в Telegram включено'
        : 'Дублирование в Telegram отключено');
    } else {
      state.currentUser.tgNotify = prev;
      saveCache();
      showToast((data && data.error) ? data.error : 'Не удалось сохранить настройку');
    }
  } catch (_) {
    state.currentUser.tgNotify = prev;
    saveCache();
    showToast('Нет связи — не удалось сохранить настройку');
  } finally {
    tgNotifySaving = false;
    renderTgNotifyInModal();
  }
}

function formatSyncTimeShort(tsMs) {
  if (!tsMs) return '';
  const d = new Date(tsMs);
  if (isNaN(d.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function renderProfileSyncStatus() {
  const iconEl = document.getElementById('profileSyncIcon');
  const titleEl = document.getElementById('profileSyncTitle');
  const subEl = document.getElementById('profileSyncSub');
  const btnEl = document.getElementById('profileSyncBtn');
  const queueDot = document.getElementById('profileQueueDot');

  const failedItems = outbox.filter(i => i.failed);
  const hasFailed = failedItems.length > 0;
  const isOffline = navigator.onLine === false;

  if (queueDot) {
    queueDot.classList.toggle('hidden', !hasFailed && !isOffline);
  }

  if (!iconEl || !titleEl || !subEl || !btnEl) return;

  iconEl.className = 'settings-row-icon';
  subEl.className = 'settings-row-sub';
  btnEl.disabled = false;

  if (isFlushing || isLoadingData) {
    iconEl.classList.add('is-accent', 'is-spinning');
    iconEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${PTR_SPIN_SVG}</svg>`;
    titleEl.textContent = isFlushing ? `Отправка (${outbox.length})...` : 'Обновление данных...';
    subEl.textContent = isFlushing && outbox[0] ? outbox[0].label : 'Связь с сервером';
    btnEl.textContent = 'Ждите...';
    btnEl.disabled = true;
    return;
  }

  if (hasFailed) {
    iconEl.classList.add('is-warn');
    iconEl.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
    titleEl.textContent = `В очереди: ${outbox.length}`;
    subEl.textContent = `${failedItems[0].label} · ${failedItems[0].error || 'нет связи'}`;
    subEl.classList.add('is-warn');
    btnEl.textContent = 'Повторить';
    return;
  }

  if (isOffline) {
    iconEl.classList.add('is-warn');
    iconEl.innerHTML = EMPTY_ICONS.wifi;
    titleEl.textContent = 'Нет интернета';
    subEl.textContent = 'Изменения сохранятся в очередь и уйдут при сети';
    subEl.classList.add('is-warn');
    btnEl.textContent = 'Проверить';
    return;
  }

  if (outbox.length > 0) {
    iconEl.classList.add('is-accent');
    iconEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${PTR_SPIN_SVG}</svg>`;
    titleEl.textContent = `В очереди: ${outbox.length}`;
    subEl.textContent = outbox[0].label || 'Ожидает отправки';
    btnEl.textContent = 'Отправить';
    return;
  }

  iconEl.classList.add('is-ok');
  iconEl.innerHTML = CHECK_ICON;
  const timeStr = formatSyncTimeShort(lastSyncCompletedAt);
  titleEl.textContent = 'Данные актуальны';
  subEl.textContent = timeStr ? `Последняя синхронизация в ${timeStr}` : 'Очередь отправки пуста';
  btnEl.textContent = 'Обновить';
}

async function refreshFromProfile() {
  haptic('light');
  flushPendingRouteReorder();
  if (hasPendingCompletions()) flushAllPendingCompletions();
  if (outbox.length > 0) {
    await flushOutbox(true);
  } else {
    await loadData(true);
  }
  renderProfileSyncStatus();
}

function renderProfileView() {
  const me = getCurrentUser();
  const displayName = me.name || 'Пользователь';
  const avatarEl = document.getElementById('accountAvatar');
  if (avatarEl) avatarEl.textContent = getUserInitials(displayName);
  const nameEl = document.getElementById('accountName');
  if (nameEl) nameEl.textContent = displayName;

  const cityText = me.isAdmin
    ? (state.selectedCity === 'all'
      ? 'Все города'
      : (state.selectedCity === '__none__' ? 'Без города' : state.selectedCity))
    : (me.cities.length ? me.cities.join(', ') : 'Город не назначен');
  const scopeWithRole = me.isLeader
    ? `Руководитель · ${cityText}`
    : (me.isAdmin ? `Админ · ${cityText}` : cityText);
  const scopeEl = document.getElementById('accountScope');
  if (scopeEl) scopeEl.textContent = scopeWithRole;

  const logoutWrap = document.getElementById('accountLogoutWrap');
  if (logoutWrap) logoutWrap.classList.toggle('hidden', isTelegramEnv);

  renderProfileStats();
  renderThemeSwitcher();
  renderProfileSyncStatus();
  renderPushStatusInModal();
  renderTgNotifyInModal();
}

function pickThemePref(pref) {
  haptic('light');
  setThemePref(pref);
}

function renderThemeSwitcher() {
  const pref = getThemePref();
  const btnAuto = document.getElementById('themeBtnAuto');
  const btnLight = document.getElementById('themeBtnLight');
  const btnDark = document.getElementById('themeBtnDark');
  const hint = document.getElementById('themeHint');
  if (btnAuto) btnAuto.classList.toggle('active', pref === 'auto');
  if (btnLight) btnLight.classList.toggle('active', pref === 'light');
  if (btnDark) btnDark.classList.toggle('active', pref === 'dark');
  if (hint) {
    hint.textContent = pref === 'light'
      ? 'Всегда светлая — удобно днём на улице и на солнце'
      : (pref === 'dark' ? 'Всегда тёмная' : 'Подстраивается под тему телефона');
  }
}

function openArchiveView() {
  if (needsStandaloneLogin()) return;
  userTouchedTab = true;
  if (routeEditMode) {
    routeEditMode = false;
    flushPendingRouteReorder();
  }
  if (state.tab === 'stores' || state.tab === 'route' || state.tab === 'admin' || state.tab === 'profile') {
    state.lastMainTab = state.tab;
  }
  if (state.selectedStoreId) {
    state.selectedStoreId = null;
    document.getElementById('viewStoreDetail').classList.add('hidden');
    document.getElementById('detailBottomBar').classList.add('hidden');
    document.getElementById('detailTopbar').classList.add('hidden');
  }
  state.tab = 'archive';
  applyTabUI();
  renderCityFilterBar();
  renderNavBadges();
  renderActiveTabView(false);
  window.scrollTo(0, 0);

  if (!isTelegramEnv && !isCapacitorEnv) {
    try {
      if (!history.state || history.state.view !== 'archive') {
        history.pushState({ view: 'archive' }, '');
      }
    } catch (_) {}
  }
}

function closeArchiveView(fromPopState = false) {
  if (state.tab !== 'archive') return;
  haptic('light');
  archiveSearchOpen = false;
  archiveSearchQuery = '';
  const archInp = document.getElementById('archiveSearchInput');
  if (archInp) archInp.value = '';
  let targetTab = state.lastMainTab || 'stores';
  if (targetTab === 'admin' && !isRealAdmin()) targetTab = 'stores';
  if (targetTab !== 'route' && targetTab !== 'admin' && targetTab !== 'profile') targetTab = 'stores';
  state.tab = targetTab;
  applyTabUI();
  renderCityFilterBar();
  renderNavBadges();
  renderActiveTabView(false);
  window.scrollTo(0, 0);

  if (!isTelegramEnv && !isCapacitorEnv && !fromPopState && history.state && history.state.view === 'archive') {
    try { history.back(); } catch (_) {}
  }
}

function openAccountModal() {
  switchTab('profile');
}

function logoutAccount() {
  flushAllPendingCompletions();
  const unsentCount = outbox.length;
  const msg = unsentCount > 0
    ? `Есть неотправленные изменения (${unsentCount}). Если выйти сейчас, они не сохранятся на сервере.`
    : 'Выйти из аккаунта на этом устройстве?';
  const okText = unsentCount > 0 ? 'Выйти и удалить' : 'Выйти';

  confirmDialog(msg, async () => {
    const prevUid = getCurrentUser().id;
    const prevTok = getSavedAuthToken();
    stopAutoSync();
    clearAllPendingTimers();
    hideToast();
    outbox = [];
    await saveOutbox();
    state.dataVer = '';
    lastSyncCompletedAt = 0;
    clearPushTokenOnServer(prevUid, prevTok);
    clearAdminPrefs();
    setSavedAuthToken('');
    setSavedAuthUserId('');
    try { localStorage.removeItem(CACHE_KEY); } catch (_) {}
    state.stores = [];
    state.archivedStores = [];
    state.openTasks = [];
    state.archive = [];
    state.archiveTotals = {};
    loadedFullArchiveStoreIds.clear();
    state.selectedStoreId = null;
    state.tab = 'stores';
    state.lastMainTab = 'stores';
    routeEditMode = false;
    userTouchedTab = false;
    initialSmartStartDone = false;
    promptCompleteVisitStoreIds.clear();
    detailNoteExpandedStoreId = null;
    colleaguesRouteExpanded = false;
    storesSearchOpen = false;
    storesSearchQuery = '';
    archiveSearchOpen = false;
    archiveSearchQuery = '';
    adminFeedExpanded = false;
    const stInp = document.getElementById('storesSearchInput');
    if (stInp) stInp.value = '';
    const arInp = document.getElementById('archiveSearchInput');
    if (arInp) arInp.value = '';
    sentViewTaskIds.clear();
    expandedViewersTaskIds.clear();
    completingTaskIds.clear();
    editingTaskId = null;
    taskModalTargetStoreId = null;
    activeBulkDetailId = '';
    bulkDetailEditing = false;
    visitReportStoreId = null;
    visitReportMediaItems = [];
    completeReportTaskId = null;
    completeReportMediaItems = [];
    modalMediaItems = [];
    bulkPhotoBase64 = '';
    activeMediaPickTarget = null;
    photoSourcePendingTarget = null;
    Object.keys(localThumbUrls).forEach(k => delete localThumbUrls[k]);
    state.selectedCity = 'all';
    state.adminViewMode = 'admin';
    state.storesFilter = 'all';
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
    markAllViewsDirty();
    hasRenderedData = false;
    showAuthScreen();
  }, { okText, danger: true });
}

// === СИСТЕМНАЯ КНОПКА «НАЗАД» (ANDROID / CAPACITOR / TELEGRAM) ===

function handleSystemBack() {
  if (document.getElementById('confirmModal')?.classList.contains('open')) {
    closeConfirmModal();
    return;
  }
  if (document.getElementById('photoSourceModal')?.classList.contains('open')) {
    closePhotoSourceModal();
    return;
  }
  if (document.getElementById('onboardingModal')?.classList.contains('open')) {
    finishOnboarding();
    return;
  }
  if (document.getElementById('bulkDetailModal')?.classList.contains('open')) {
    requestCloseModal('bulkDetailModal');
    return;
  }
  if (document.getElementById('bulkTaskModal')?.classList.contains('open')) {
    requestCloseModal('bulkTaskModal');
    return;
  }
  if (document.getElementById('teamModal')?.classList.contains('open')) {
    closeModal('teamModal');
    return;
  }
  if (document.getElementById('citySwitchModal')?.classList.contains('open')) {
    closeModal('citySwitchModal');
    return;
  }
  if (document.getElementById('routePickerModal')?.classList.contains('open')) {
    closeModal('routePickerModal');
    return;
  }
  if (document.getElementById('photoLightbox')?.classList.contains('open')) {
    closeLightbox();
    return;
  }
  if (document.getElementById('visitReportModal')?.classList.contains('open')) {
    requestCloseModal('visitReportModal');
    return;
  }
  if (document.getElementById('completeReportModal')?.classList.contains('open')) {
    requestCloseModal('completeReportModal');
    return;
  }
  if (document.getElementById('taskModal')?.classList.contains('open')) {
    requestCloseModal('taskModal');
    return;
  }
  if (document.getElementById('storeActionsModal')?.classList.contains('open')) {
    closeModal('storeActionsModal');
    return;
  }
  if (document.getElementById('storeModal')?.classList.contains('open')) {
    requestCloseModal('storeModal');
    return;
  }
  if (state.selectedStoreId) {
    closeStoreDetail();
    return;
  }
  if (state.tab === 'stores' && !state.selectedStoreId && storesSearchOpen) {
    closeStoresSearch();
    return;
  }
  if (state.tab === 'archive' && !state.selectedStoreId && archiveSearchOpen) {
    closeArchiveSearch();
    return;
  }
  if (state.tab === 'archive' && !needsStandaloneLogin()) {
    closeArchiveView();
    return;
  }

  if (isCapacitorEnv && window.Capacitor?.Plugins?.App?.exitApp) {
    const now = Date.now();
    if (now - lastExitBackTs < 2000) {
      flushAllPendingCompletions();
      window.Capacitor.Plugins.App.exitApp();
    } else {
      lastExitBackTs = now;
      showToast('Нажми «Назад» ещё раз для выхода', { duration: 2000 });
    }
  }
}

if (isCapacitorEnv && window.Capacitor?.Plugins?.App?.addListener) {
  window.Capacitor.Plugins.App.addListener('backButton', () => {
    handleSystemBack();
  });
}

if (!isTelegramEnv && !isCapacitorEnv) {
  window.addEventListener('popstate', () => {
    if (state.selectedStoreId) {
      closeStoreDetail(true);
    } else if (state.tab === 'archive') {
      closeArchiveView(true);
    }
  });
}

// === РЕНДЕР ЭКРАНОВ ===

function renderEmpty(iconKey, title, sub, isSuccess = false, action = null) {
  const extraAttrs = (action && action.filter) ? ` data-filter="${esc(action.filter)}"` : '';
  const actionHtml = (action && action.text && action.action)
    ? `<button type="button" class="empty-action-btn ${action.subtle ? 'is-subtle' : ''}" data-action="${esc(action.action)}"${extraAttrs}>${action.icon || ''}<span>${esc(action.text)}</span></button>`
    : '';
  return `
    <div class="empty-state">
      <div class="empty-icon-circle ${isSuccess ? 'is-success' : ''}">
        ${EMPTY_ICONS[iconKey] || EMPTY_ICONS.store}
      </div>
      <div class="empty-title">${esc(title)}</div>
      ${sub ? `<div class="empty-sub">${esc(sub)}</div>` : ''}
      ${actionHtml}
    </div>
  `;
}

function renderSkeletons() {
  return [1, 2, 3, 4].map(() => `
    <div class="skeleton-card">
      <div class="sk-line w-60"></div>
      <div class="sk-line w-42"></div>
    </div>
  `).join('');
}

function applyTabUI() {
  if (needsStandaloneLogin()) return;

  const realAdmin = isRealAdmin();
  if (state.tab === 'admin' && !realAdmin) {
    state.tab = 'stores';
  }

  const isArchive = state.tab === 'archive';
  const isRoute = state.tab === 'route';
  const isAdmin = state.tab === 'admin' && realAdmin;
  const isProfile = state.tab === 'profile';
  const isStores = !isRoute && !isArchive && !isProfile && !isAdmin;

  const mainTopbar = document.getElementById('mainTopbar');
  const mainBottomNav = document.getElementById('mainBottomNav');
  const archiveTopbar = document.getElementById('archiveTopbar');
  const archiveBackBtn = document.getElementById('archiveBackBtn');
  const tabStores = document.getElementById('tabStores');
  const tabRoute = document.getElementById('tabRoute');
  const tabAdmin = document.getElementById('tabAdmin');
  const tabProfile = document.getElementById('tabProfile');

  if (tabAdmin) tabAdmin.classList.toggle('hidden', !realAdmin);
  if (mainBottomNav) mainBottomNav.classList.toggle('has-4-tabs', realAdmin);

  if (tabStores) tabStores.classList.toggle('active', isStores);
  if (tabRoute) tabRoute.classList.toggle('active', isRoute);
  if (tabAdmin) tabAdmin.classList.toggle('active', isAdmin);
  if (tabProfile) tabProfile.classList.toggle('active', isProfile);

  if (archiveBackBtn) {
    archiveBackBtn.classList.toggle('hidden', isTelegramEnv);
  }

  const fabBtn = document.getElementById('storesFabBtn');
  const meAccessOk = getCurrentUser().accessStatus === 'ok';

  if (state.selectedStoreId) {
    if (mainTopbar) mainTopbar.classList.add('hidden');
    if (mainBottomNav) mainBottomNav.classList.add('hidden');
    if (archiveTopbar) archiveTopbar.classList.add('hidden');
    if (fabBtn) fabBtn.classList.add('hidden');
    document.getElementById('viewStores').classList.add('hidden');
    document.getElementById('viewRoute').classList.add('hidden');
    document.getElementById('viewAdmin').classList.add('hidden');
    document.getElementById('viewProfile').classList.add('hidden');
    document.getElementById('viewArchive').classList.add('hidden');
    tg?.BackButton?.show();
    return;
  }

  if (mainTopbar) mainTopbar.classList.toggle('hidden', isArchive);
  if (mainBottomNav) mainBottomNav.classList.toggle('hidden', isArchive);
  if (archiveTopbar) archiveTopbar.classList.toggle('hidden', !isArchive);
  document.getElementById('viewStores').classList.toggle('hidden', !isStores);
  document.getElementById('viewRoute').classList.toggle('hidden', !isRoute);
  document.getElementById('viewAdmin').classList.toggle('hidden', !isAdmin);
  document.getElementById('viewProfile').classList.toggle('hidden', !isProfile);
  document.getElementById('viewArchive').classList.toggle('hidden', !isArchive);
  if (fabBtn) fabBtn.classList.toggle('hidden', !(isStores && meAccessOk));
  if (!isStores) {
    document.getElementById('storesSearchBtn')?.classList.add('hidden');
    document.getElementById('storesArchiveBtn')?.classList.add('hidden');
  }

  if (isArchive) {
    tg?.BackButton?.show();
  } else {
    tg?.BackButton?.hide();
  }
}

function buildCityFilterPillsHtml(sourceList, includeStatusDots, tasksByStore) {
  const cities = getAllowedCities();
  const pills = [
    `<button type="button" class="city-pill ${state.selectedCity === 'all' ? 'active' : ''}" data-action="select-city-filter" data-city="all">
      Все <span class="city-pill-count">${sourceList.length}</span>
    </button>`
  ];

  cities.forEach(city => {
    const cityStores = sourceList.filter(s => s.city === city);
    let hasNeed = false;
    let hasUrgent = false;

    if (includeStatusDots) {
      cityStores.forEach(s => {
        const ts = tasksByStore[s.id] || [];
        if (ts.length) hasNeed = true;
        if (ts.some(t => t.urgent)) hasUrgent = true;
      });
    }

    const dotHtml = hasUrgent
      ? '<span class="city-pill-dot is-urgent"></span>'
      : (hasNeed ? '<span class="city-pill-dot"></span>' : '');

    pills.push(`
      <button type="button" class="city-pill ${state.selectedCity === city ? 'active' : ''}" data-action="select-city-filter" data-city="${esc(city)}">
        ${dotHtml}${esc(shortCityLabel(city))} <span class="city-pill-count">${cityStores.length}</span>
      </button>
    `);
  });

  const unassignedCount = sourceList.filter(s => !s.city).length;
  if (unassignedCount > 0) {
    pills.push(`
      <button type="button" class="city-pill ${state.selectedCity === '__none__' ? 'active' : ''}" data-action="select-city-filter" data-city="__none__">
        <span class="city-pill-dot"></span>Без города <span class="city-pill-count">${unassignedCount}</span>
      </button>
    `);
  }

  return pills.join('');
}

function renderCityFilterBar() {
  const mainBar = document.getElementById('cityFilterBar');
  const archiveBar = document.getElementById('archiveCityFilterBar');

  updateTopbarBrandUI();

  // На главном экране выбор города теперь всегда в компактном чипе в шапке
  if (mainBar) {
    mainBar.classList.add('hidden');
    mainBar.innerHTML = '';
  }

  if (isRealAdmin() || !canSwitchCities()) {
    if (archiveBar) { archiveBar.classList.add('hidden'); archiveBar.innerHTML = ''; }
    return;
  }

  const tasksByStore = {};
  state.openTasks.forEach(t => {
    if (!tasksByStore[t.store_id]) tasksByStore[t.store_id] = [];
    tasksByStore[t.store_id].push(t);
  });

  if (archiveBar) {
    archiveBar.innerHTML = buildCityFilterPillsHtml(state.archivedStores, false, tasksByStore);
    archiveBar.classList.remove('hidden');
  }
}

function selectCityFilter(city) {
  haptic('light');
  if (state.selectedCity !== city) resetSearchQueries();
  state.selectedCity = city;
  renderAll();
}

const dirtyViews = new Set(['stores', 'route', 'admin', 'profile', 'archive']);

function markAllViewsDirty() {
  dirtyViews.add('stores');
  dirtyViews.add('route');
  dirtyViews.add('admin');
  dirtyViews.add('profile');
  dirtyViews.add('archive');
}

function renderNavBadges() {
  const me = getCurrentUser();
  const countEl = document.getElementById('countRoute');
  if (countEl) {
    if (me.accessStatus !== 'ok') {
      countEl.classList.add('hidden');
      countEl.classList.remove('is-done');
    } else {
      const list = getFilteredStores(getMyRouteStoresRaw());
      if (list.length === 0) {
        countEl.classList.add('hidden');
        countEl.classList.remove('is-done');
      } else {
        const doneCount = list.filter(s => s.route_done).length;
        const activeCount = list.length - doneCount;
        countEl.textContent = doneCount > 0 ? `${doneCount}/${list.length}` : String(list.length);
        countEl.classList.remove('hidden');
        countEl.classList.toggle('is-done', activeCount === 0);
      }
    }
  }

  const emulDot = document.getElementById('adminEmulDot');
  if (emulDot) {
    const teamArr = Array.isArray(state.team) ? state.team : [];
    const pendingTeamCount = teamArr.filter(u => u.pending && !u.blocked).length;
    emulDot.classList.toggle('hidden', !isEmulatingTechnician() && pendingTeamCount === 0);
  }
}

function renderActiveTabView(force = false) {
  const tab = (state.tab === 'archive' || state.tab === 'route' || state.tab === 'admin' || state.tab === 'profile')
    ? state.tab
    : 'stores';

  if (!force && !dirtyViews.has(tab)) {
    if (tab === 'stores') {
      const me = getCurrentUser();
      renderStoresHeaderBar(me.accessStatus === 'ok', getFilteredStores(state.stores).length);
    } else if (tab === 'profile') {
      renderProfileSyncStatus();
    }
    return;
  }

  dirtyViews.delete(tab);
  if (tab === 'archive') {
    renderArchivedStores();
  } else if (tab === 'route') {
    renderRouteView();
  } else if (tab === 'admin') {
    renderAdminView();
  } else if (tab === 'profile') {
    renderProfileView();
  } else {
    renderStores();
  }
}

function renderAll() {
  if (needsStandaloneLogin()) return;
  markAllViewsDirty();
  applyTabUI();
  renderCityFilterBar();
  renderNavBadges();

  if (state.selectedStoreId) {
    renderStoreDetail();
  } else {
    renderActiveTabView(true);
  }

  if (document.getElementById('routePickerModal')?.classList.contains('open')) {
    renderRoutePickerList();
  }
  if (document.getElementById('citySwitchModal')?.classList.contains('open')) {
    renderCitySwitchModal();
  }
  if (document.getElementById('teamModal')?.classList.contains('open')) {
    renderTeamModalContent();
  }
  if (document.getElementById('bulkTaskModal')?.classList.contains('open')) {
    renderBulkTaskModalContent();
  }
  if (document.getElementById('bulkDetailModal')?.classList.contains('open') && !bulkDetailEditing) {
    renderBulkDetailModalContent();
  }
  renderOutboxBanner();
}

function switchTab(tab) {
  if (tab === 'admin' && !isRealAdmin()) return;
  haptic('light');
  userTouchedTab = true;
  if (tab !== 'route' && routeEditMode) {
    routeEditMode = false;
    flushPendingRouteReorder();
  }
  state.tab = tab;
  if (tab === 'stores' || tab === 'route' || tab === 'admin' || tab === 'profile') {
    state.lastMainTab = tab;
  }
  applyTabUI();
  renderCityFilterBar();
  renderNavBadges();
  renderActiveTabView(false);
  window.scrollTo(0, 0);
}

function renderAccessBlockedEmpty(container) {
  const me = getCurrentUser();
  if (me.accessStatus === 'blocked') {
    const logoutBtnHtml = !isTelegramEnv
      ? '<button type="button" class="empty-action-btn" data-action="logout">Выйти из аккаунта</button>'
      : '';
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon-circle">${EMPTY_ICONS.pin}</div>
        <div class="empty-title">Доступ закрыт</div>
        <div class="empty-sub">Администратор ограничил доступ к ReCon для этого аккаунта</div>
        ${logoutBtnHtml}
      </div>
    `;
    return true;
  }
  if (me.accessStatus === 'pending') {
    container.innerHTML = renderEmpty(
      'pin',
      'Заявка на рассмотрении',
      'Руководитель получил твой запрос. Как только доступ подтвердят, придёт уведомление в Telegram — затем нажми «Обновить»',
      false,
      { text: 'Обновить', action: 'load-data-fresh', subtle: true }
    );
    return true;
  }
  if (me.accessStatus === 'no_city') {
    container.innerHTML = renderEmpty(
      'pin',
      'Город не назначен',
      'Попроси руководителя назначить тебе город, затем нажми «Обновить»',
      false,
      { text: 'Обновить', action: 'load-data-fresh', subtle: true }
    );
    return true;
  }
  if (me.accessStatus === 'unregistered') {
    container.innerHTML = renderEmpty(
      'pin',
      'Нужна регистрация',
      'Отправь /start в чате с ботом, чтобы указать имя и выбрать свой город'
    );
    return true;
  }
  if (me.accessStatus === 'no_auth') {
    container.innerHTML = renderEmpty(
      'pin',
      'Нужен вход',
      'Отправь /code в Telegram-боте, чтобы войти в приложение'
    );
    return true;
  }
  return false;
}

function parseStoreDateParts(dateStr) {
  const s = String(dateStr || '').trim();
  if (!s) return null;
  const m = s.match(/^(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
  if (!m) return null;
  const dd = Number(m[1]);
  const mm = Number(m[2]);
  const yyyy = Number(m[3]);
  const hh = m[4] !== undefined ? Number(m[4]) : 0;
  const min = m[5] !== undefined ? Number(m[5]) : 0;
  if (!dd || !mm || !yyyy) return null;
  return {
    dayUtcMs: Date.UTC(yyyy, mm - 1, dd),
    tsMs: Date.UTC(yyyy, mm - 1, dd, hh, min),
    dateShort: `${m[1]}.${m[2]}`,
    timeStr: (m[4] !== undefined && m[5] !== undefined) ? `${m[4]}:${m[5]}` : ''
  };
}

function getTodayUtcMs() {
  const iso = getActiveTodayIso();
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
}

function getStoreVisitInfo(store) {
  const raw = String(store?.last_visit_at || '').trim();
  const byName = String(store?.last_visit_by_name || '').trim();
  const parsed = parseStoreDateParts(raw);

  if (!parsed) {
    return {
      hasVisit: false,
      daysAgo: Infinity,
      tsMs: 0,
      shortLabel: 'Не отмечались',
      detailMain: 'Посещений ещё не было',
      byName: '',
      tone: 'is-never'
    };
  }

  const todayMs = getTodayUtcMs();
  const diffDays = Math.max(0, Math.round((todayMs - parsed.dayUtcMs) / 86400000));

  let shortLabel = '';
  let detailMain = '';
  let tone = '';

  if (diffDays === 0) {
    shortLabel = 'Сегодня';
    detailMain = parsed.timeStr ? `Посещение сегодня в ${parsed.timeStr}` : 'Посещение сегодня';
    tone = 'is-fresh';
  } else if (diffDays === 1) {
    shortLabel = 'Вчера';
    detailMain = parsed.timeStr ? `Посещение вчера в ${parsed.timeStr}` : 'Посещение вчера';
  } else {
    shortLabel = `${diffDays} дн. назад`;
    detailMain = `Посещение ${diffDays} дн. назад (${parsed.dateShort})`;
    if (diffDays >= 7) tone = 'is-stale';
  }

  return {
    hasVisit: true,
    daysAgo: diffDays,
    tsMs: parsed.tsMs,
    shortLabel,
    detailMain,
    byName,
    tone
  };
}

function compareStoresByVisitStaleness(a, b) {
  const va = getStoreVisitInfo(a);
  const vb = getStoreVisitInfo(b);

  // Сначала магазины, где ещё ни разу не отмечались
  if (!va.hasVisit && vb.hasVisit) return -1;
  if (va.hasVisit && !vb.hasVisit) return 1;

  // Затем от самых «застоявшихся» (больше дней назад / более ранняя отметка) к недавним
  if (va.daysAgo !== vb.daysAgo) return vb.daysAgo - va.daysAgo;
  if (va.tsMs !== vb.tsMs) return va.tsMs - vb.tsMs;

  return String(a.name || '').localeCompare(String(b.name || ''), 'ru');
}

function markStoreVisit(storeId, e) {
  if (e) e.stopPropagation();
  if (isActionDebounced('visit_' + storeId, 500)) return;
  const store = state.stores.find(s => s.id === storeId);
  if (!store) return;

  const me = getCurrentUser();
  if (!me.id || me.accessStatus !== 'ok') {
    showToast('Сначала нужно назначить город');
    return;
  }

  const ts = nowLocalStr();
  haptic('medium');

  store.last_visit_at = ts;
  store.last_visit_by_id = String(me.id);
  store.last_visit_by_name = me.name || 'СПВ';

  saveCache();
  renderAll();
  showToast(offlineToast('Посещение отмечено'));

  queueAction({
    action: 'markVisit',
    store_id: store.id,
    user_id: me.id,
    user_name: me.name,
    mark_route_done: false
  }, `Посещение: ${store.name}`);
}

function getStoreRouteMeta(store) {
  const me = getCurrentUser();
  if (!store || !isStoreInRouteToday(store)) {
    return { inRoute: false, isMine: false, isDone: false, ownerId: '', ownerName: '' };
  }
  const ownerId = String(store.route_user_id || '').trim();
  const ownerName = String(store.route_user_name || '').trim() || 'СПВ';
  const isMine = Boolean(me.id && ownerId === String(me.id));
  return {
    inRoute: true,
    isMine,
    isDone: Boolean(store.route_done),
    ownerId,
    ownerName
  };
}

function renderStoreCardHtml(s, tasks) {
  const sortedTasks = [...(tasks || [])].sort((a, b) => Number(b.urgent) - Number(a.urgent));
  const hasTasks = sortedTasks.length > 0;
  const hasUrgent = sortedTasks.some(t => t.urgent);
  const hasAddress = Boolean((s.address || '').trim());
  const hasNote = Boolean((s.note || '').trim());
  const isMissingCity = canSwitchCities() && !s.city;
  const showCityChip = canSwitchCities() && ((state.selectedCity === 'all' && Boolean(s.city)) || isMissingCity);
  const route = getStoreRouteMeta(s);

  const cityChipHtml = isMissingCity
    ? '<span class="store-city-chip is-missing">Без города</span>'
    : (showCityChip ? `<span class="store-city-chip">${esc(shortCityLabel(s.city))}</span>` : '');

  const noteIconHtml = hasNote
    ? `<span class="note-indicator" title="Есть заметка по магазину">${NOTE_ICON}</span>`
    : '';

  const previewTags = [];
  let viewersHtml = '';

  if (route.inRoute) {
    if (route.isDone) {
      previewTags.push(`<span class="part-tag part-tag-route-done">${CHECK_ICON} Посещено · ${esc(route.ownerName)}</span>`);
    } else if (route.isMine) {
      previewTags.push(`<span class="part-tag part-tag-route-mine">${ROUTE_ICON} В маршруте</span>`);
    } else {
      previewTags.push(`<span class="part-tag part-tag-route-other">${USER_ICON} Сегодня · ${esc(route.ownerName)}</span>`);
    }
  }

  if (hasTasks) {
    const MAX_VISIBLE_TAGS = 2;
    const visibleTasks = sortedTasks.slice(0, MAX_VISIBLE_TAGS);
    visibleTasks.forEach(t => {
      const imgCount = getTaskMedia(t).length;
      const mediaIcon = imgCount ? `<span class="part-tag-media">${CAM_ICON}${imgCount > 1 ? imgCount : ''}</span>` : '';
      const isAdminTask = t.kind === 'admin';
      const tagClass = t.urgent ? 'part-tag-urgent' : (isAdminTask ? 'part-tag-admin' : '');
      const prefix = isAdminTask ? 'Задача · ' : '';
      previewTags.push(`<span class="part-tag ${tagClass}">${prefix}${esc(t.part)}${mediaIcon}</span>`);
    });
    if (sortedTasks.length > MAX_VISIBLE_TAGS) {
      previewTags.push(`<span class="part-tag part-tag-more">+${sortedTasks.length - MAX_VISIBLE_TAGS}</span>`);
    }
  }

  const visit = getStoreVisitInfo(s);
  const visitTitle = visit.byName ? `${visit.detailMain} · ${visit.byName}` : visit.detailMain;
  const showVisitMeta = visit.hasVisit || state.storesFilter === 'stale';
  const visitHtml = showVisitMeta
    ? `<span class="store-visit-meta ${visit.tone}" title="${esc(visitTitle)}">${CLOCK_ICON}<span>${esc(visit.shortLabel)}</span></span>`
    : '';
  const metaRowHtml = (visitHtml || viewersHtml) ? `<div class="store-meta-row">${visitHtml}${viewersHtml}</div>` : '';

  const previewHtml = previewTags.length ? `<div class="store-preview">${previewTags.join('')}</div>` : '';

  const mapBtnHtml = hasAddress
    ? `<button type="button" class="map-circle-btn" data-action="open-yandex-maps" data-store-id="${esc(s.id)}" title="Открыть в Яндекс Картах">${YMAP_PIN_ICON}</button>`
    : '';
  const rightHtml = mapBtnHtml ? `<div class="store-right">${mapBtnHtml}</div>` : '';

  return `
    <div class="card store-card ${hasUrgent ? 'card-urgent' : ''}" data-action="open-store-detail" data-store-id="${esc(s.id)}">
      <div class="store-info">
        <div class="store-title">${esc(s.name)}${noteIconHtml}</div>
        ${(cityChipHtml || hasAddress) ? `<div class="store-sub">${cityChipHtml}${hasAddress ? esc(s.address) : ''}</div>` : ''}
        ${previewHtml}
        ${metaRowHtml}
      </div>
      ${rightHtml}
    </div>
  `;
}

function getNextMyRouteOrder() {
  const me = getCurrentUser();
  const todayIso = getActiveTodayIso();
  let maxOrder = 0;
  state.stores.forEach(st => {
    if (st.route_date === todayIso && String(st.route_user_id) === String(me.id)) {
      const ord = Number(st.route_order) || 0;
      if (ord > maxOrder) maxOrder = ord;
    }
  });
  return maxOrder + 1;
}

function extractTimeShort(dateTimeStr) {
  const m = String(dateTimeStr || '').match(/(\d{2}:\d{2})$/);
  return m ? m[1] : '';
}

let routePickerInitialMine = null;

function isRoutePickerOpen() {
  return Boolean(document.getElementById('routePickerModal')?.classList.contains('open'));
}

function applyLocalAddToRoute(store, deferSync = false) {
  const me = getCurrentUser();
  const todayIso = getActiveTodayIso();
  const nextOrder = getNextMyRouteOrder();

  store.route_date = todayIso;
  store.route_user_id = String(me.id);
  store.route_user_name = me.name || 'СПВ';
  store.route_order = nextOrder;
  store.route_done = false;
  store.route_done_at = '';

  saveCache();
  renderAll();
  if (deferSync) return;

  showToast('Добавлено в маршрут на сегодня');
  queueAction({
    action: 'addToRoute',
    store_id: store.id,
    user_id: me.id,
    user_name: me.name
  }, `В маршрут: ${store.name}`);
}

function applyLocalRemoveFromRoute(store, deferSync = false) {
  const me = getCurrentUser();
  if (pendingVisitCompletions[store.id]) {
    clearTimeout(pendingVisitCompletions[store.id].timer);
    delete pendingVisitCompletions[store.id];
    hideToast();
  }
  promptCompleteVisitStoreIds.delete(String(store.id));
  store.route_date = '';
  store.route_user_id = '';
  store.route_user_name = '';
  store.route_order = 0;
  store.route_done = false;
  store.route_done_at = '';

  saveCache();
  renderAll();
  if (deferSync) return;

  showToast('Убрано из маршрута');
  queueAction({
    action: 'removeFromRoute',
    store_id: store.id,
    user_id: me.id
  }, `Снято с маршрута: ${store.name}`);
}

function flushPendingRoutePicker() {
  if (!routePickerInitialMine) return;
  const initialSet = routePickerInitialMine;
  routePickerInitialMine = null;

  const me = getCurrentUser();
  if (!me.id || me.accessStatus !== 'ok') return;

  const currentMine = getMyRouteStoresRaw();
  const currentSet = new Set(currentMine.map(s => String(s.id)));

  const addIds = currentMine
    .map(s => String(s.id))
    .filter(id => !initialSet.has(id));
  const removeIds = Array.from(initialSet).filter(id => !currentSet.has(id));

  if (!addIds.length && !removeIds.length) return;

  const totalChanged = addIds.length + removeIds.length;
  queueAction({
    action: 'syncRoute',
    add_store_ids: addIds,
    remove_store_ids: removeIds,
    user_id: me.id,
    user_name: me.name
  }, `Маршрут (${pluralStops(totalChanged)})`);
}

function undoCompleteStoreVisit(storeId) {
  const entry = pendingVisitCompletions[storeId];
  if (!entry) return;

  clearTimeout(entry.timer);
  delete pendingVisitCompletions[storeId];
  haptic('light');

  const store = state.stores.find(s => s.id === storeId);
  if (store && entry.prevStoreState) {
    store.last_visit_at = entry.prevStoreState.last_visit_at;
    store.last_visit_by_id = entry.prevStoreState.last_visit_by_id;
    store.last_visit_by_name = entry.prevStoreState.last_visit_by_name;
    store.route_done = entry.prevStoreState.route_done;
    store.route_done_at = entry.prevStoreState.route_done_at;
  }

  if (entry.hadPromptForStore) {
    promptCompleteVisitStoreIds.add(String(storeId));
  }

  saveCache();
  renderAll();
  showToast('Отменено');
}

function executeCompleteStoreVisit(storeId) {
  const store = state.stores.find(s => s.id === storeId);
  if (!store) return;

  const me = getCurrentUser();
  if (!me.id || me.accessStatus !== 'ok') return;

  Object.keys(pendingVisitCompletions).forEach(otherId => {
    if (otherId !== storeId) commitPendingVisitCompletion(otherId);
  });

  const prevStoreState = {
    last_visit_at: store.last_visit_at || '',
    last_visit_by_id: store.last_visit_by_id || '',
    last_visit_by_name: store.last_visit_by_name || '',
    route_done: Boolean(store.route_done),
    route_done_at: store.route_done_at || ''
  };
  const hadPromptForStore = promptCompleteVisitStoreIds.has(String(store.id));

  const ts = nowLocalStr();
  haptic('medium');

  store.last_visit_at = ts;
  store.last_visit_by_id = String(me.id);
  store.last_visit_by_name = me.name || 'СПВ';

  promptCompleteVisitStoreIds.delete(String(store.id));
  if (isStoreInRouteToday(store) && String(store.route_user_id) === String(me.id)) {
    store.route_done = true;
    store.route_done_at = ts;
  }

  // Открытые дела НЕ закрываем при завершении визита
  const remainingOpen = state.openTasks.filter(t => t.store_id === store.id && t.status === 'open').length;

  saveCache();
  renderAll();

  const payload = {
    action: 'completeVisit',
    store_id: store.id,
    user_id: me.id,
    user_name: me.name,
  };
  const label = `Посещение: ${store.name}`;

  const timer = setTimeout(() => {
    commitPendingVisitCompletion(store.id);
  }, 4000);

  pendingVisitCompletions[store.id] = {
    timer,
    storeId: store.id,
    prevStoreState,
    hadPromptForStore,
    payload,
    label
  };

  showToast(remainingOpen > 0
    ? 'Посещение завершено · открытые дела сохранены'
    : 'Посещение завершено', {
    duration: 4000,
    actionText: 'Отменить',
    onAction: () => undoCompleteStoreVisit(store.id)
  });
}

function completeStoreVisit(storeId, e) {
  if (e) e.stopPropagation();
  if (isActionDebounced('complete_visit_' + storeId, 500)) return;
  const store = state.stores.find(s => s.id === storeId);
  if (!store) return;

  const me = getCurrentUser();
  if (!me.id || me.accessStatus !== 'ok') return;

  const urgentOpenCount = state.openTasks.filter(t =>
    t.store_id === store.id && t.status === 'open' && t.urgent
  ).length;

  if (urgentOpenCount > 0) {
    haptic('light');
    confirmDialog(
      `В магазине «${store.name}» остались срочные проблемы (${urgentOpenCount}). Всё равно завершить посещение?`,
      () => executeCompleteStoreVisit(store.id),
      { okText: 'Завершить' }
    );
    return;
  }

  executeCompleteStoreVisit(store.id);
}

function reopenStoreVisit(storeId, e) {
  if (e) e.stopPropagation();
  if (isActionDebounced('reopen_visit_' + storeId, 400)) return;
  if (pendingVisitCompletions[storeId]) {
    hideToast();
    undoCompleteStoreVisit(storeId);
    return;
  }

  const store = state.stores.find(s => s.id === storeId);
  if (!store) return;

  const me = getCurrentUser();
  if (!me.id) return;

  haptic('light');
  store.route_done = false;
  store.route_done_at = '';

  saveCache();
  renderAll();
  showToast(offlineToast('Магазин возвращён в маршрут'));

  queueAction({
    action: 'reopenVisit',
    store_id: store.id,
    user_id: me.id
  }, `Возврат: ${store.name}`);
}

function toggleStoreRoute(storeId, e, fromPicker = false) {
  if (e) e.stopPropagation();
  if (isActionDebounced('toggle_route_' + storeId, fromPicker ? 220 : 400)) return;
  const store = state.stores.find(s => s.id === storeId);
  if (!store) return;

  const me = getCurrentUser();
  if (!me.id || me.accessStatus !== 'ok') {
    showToast('Сначала нужно назначить город');
    return;
  }

  const deferSync = Boolean(fromPicker && routePickerInitialMine);
  const route = getStoreRouteMeta(store);

  if (!route.inRoute) {
    haptic('medium');
    applyLocalAddToRoute(store, deferSync);
    return;
  }

  if (route.isMine) {
    haptic('light');
    applyLocalRemoveFromRoute(store, deferSync);
    return;
  }

  haptic('light');
  confirmDialog(
    `«${store.name}» в маршруте у ${route.ownerName}. Перенести в твой маршрут?`,
    () => {
      haptic('medium');
      applyLocalAddToRoute(store, deferSync);
    },
    { okText: 'Перенести' }
  );
}

let pendingReorderTimer = null;
let pendingReorderIds = null;
let routePickerQuery = '';
let routeEditMode = false;

const routeDrag = {
  active: false,
  pointerType: '',
  storeId: '',
  listEl: null,
  sourceEl: null,
  ghostEl: null,
  startY: 0,
  lastClientY: 0,
  baseTop: 0,
  autoScrollRaf: 0
};

function cancelRouteDrag() {
  if (!routeDrag.active) return;
  if (routeDrag.autoScrollRaf) {
    cancelAnimationFrame(routeDrag.autoScrollRaf);
    routeDrag.autoScrollRaf = 0;
  }
  if (routeDrag.ghostEl && routeDrag.ghostEl.parentNode) {
    routeDrag.ghostEl.parentNode.removeChild(routeDrag.ghostEl);
  }
  if (routeDrag.sourceEl) {
    routeDrag.sourceEl.classList.remove('is-drag-placeholder');
  }
  document.body.classList.remove('is-route-dragging');
  routeDrag.active = false;
  routeDrag.pointerType = '';
  routeDrag.storeId = '';
  routeDrag.listEl = null;
  routeDrag.sourceEl = null;
  routeDrag.ghostEl = null;
}

function toggleRouteEditMode() {
  haptic('light');
  cancelRouteDrag();
  routeEditMode = !routeEditMode;
  if (!routeEditMode) {
    flushPendingRouteReorder();
  }
  renderRouteView();
}

function getAllRouteStoresTodayRaw() {
  const todayIso = getActiveTodayIso();
  if (!todayIso) return [];
  return state.stores.filter(s => s.route_date === todayIso && String(s.route_user_id || '').trim() !== '');
}

function getMyRouteStoresRaw() {
  const me = getCurrentUser();
  const todayIso = getActiveTodayIso();
  if (!me.id || !todayIso) return [];
  return state.stores
    .filter(s => s.route_date === todayIso && String(s.route_user_id || '') === String(me.id))
    .sort((a, b) => {
      if (Boolean(a.route_done) !== Boolean(b.route_done)) return Number(a.route_done) - Number(b.route_done);
      const oa = Number(a.route_order) || 9999;
      const ob = Number(b.route_order) || 9999;
      if (oa !== ob) return oa - ob;
      return String(a.name || '').localeCompare(String(b.name || ''), 'ru');
    });
}

function getColleagueRouteStoresRaw() {
  const me = getCurrentUser();
  const todayIso = getActiveTodayIso();
  if (!todayIso) return [];
  return state.stores
    .filter(s =>
      s.route_date === todayIso &&
      String(s.route_user_id || '').trim() !== '' &&
      String(s.route_user_id || '') !== String(me.id || '')
    )
    .sort((a, b) => {
      if (Boolean(a.route_done) !== Boolean(b.route_done)) return Number(a.route_done) - Number(b.route_done);
      const oa = Number(a.route_order) || 9999;
      const ob = Number(b.route_order) || 9999;
      if (oa !== ob) return oa - ob;
      return String(a.name || '').localeCompare(String(b.name || ''), 'ru');
    });
}

function pluralStops(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} точка`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} точки`;
  return `${n} точек`;
}

function flushPendingRouteReorder() {
  if (!pendingReorderTimer) return;
  clearTimeout(pendingReorderTimer);
  pendingReorderTimer = null;
  const ids = pendingReorderIds;
  pendingReorderIds = null;
  if (!ids || !ids.length) return;
  const me = getCurrentUser();
  if (!me.id) return;
  queueAction({
    action: 'reorderRoute',
    store_ids: ids,
    user_id: me.id
  }, 'Порядок маршрута');
}

function scheduleRouteReorderSync(orderedIds) {
  pendingReorderIds = [...orderedIds];
  if (pendingReorderTimer) clearTimeout(pendingReorderTimer);
  pendingReorderTimer = setTimeout(() => {
    flushPendingRouteReorder();
  }, 550);
}

function applyReorderedFilteredActiveIds(newFilteredActiveIds) {
  const allMine = getMyRouteStoresRaw();
  const allActive = allMine.filter(s => !s.route_done);
  const allDone = allMine.filter(s => s.route_done);
  const filteredSet = new Set(newFilteredActiveIds.map(String));

  let cursor = 0;
  const mergedActiveIds = allActive.map(s => {
    if (filteredSet.has(String(s.id))) {
      const nextId = newFilteredActiveIds[cursor++];
      return nextId || s.id;
    }
    return s.id;
  });

  const fullIds = [...mergedActiveIds, ...allDone.map(s => s.id)];
  fullIds.forEach((sid, i) => {
    const st = state.stores.find(x => x.id === sid);
    if (st) st.route_order = i + 1;
  });

  saveCache();
  scheduleRouteReorderSync(fullIds);
}

function moveRouteStore(storeId, delta, e) {
  if (e) e.stopPropagation();
  const allMine = getMyRouteStoresRaw();
  const allActive = allMine.filter(s => !s.route_done);
  const filteredActive = getFilteredStores(allActive);

  const idx = filteredActive.findIndex(s => s.id === storeId);
  const swapIdx = idx + delta;
  if (idx === -1 || swapIdx < 0 || swapIdx >= filteredActive.length) return;

  const ids = filteredActive.map(s => s.id);
  const tmp = ids[idx];
  ids[idx] = ids[swapIdx];
  ids[swapIdx] = tmp;

  haptic('light');
  applyReorderedFilteredActiveIds(ids);
  renderRouteView();
}

function updateDragStepNumbers() {
  if (!routeDrag.listEl) return;
  const cards = routeDrag.listEl.querySelectorAll('.route-edit-card');
  cards.forEach((el, idx) => {
    const numEl = el.querySelector('.route-order-num');
    if (numEl) numEl.textContent = String(idx + 1);
  });
}

function updateRouteDragPosition(clientY) {
  if (!routeDrag.active || !routeDrag.ghostEl || !routeDrag.listEl || !routeDrag.sourceEl) return;
  routeDrag.lastClientY = clientY;
  const dy = clientY - routeDrag.startY;
  routeDrag.ghostEl.style.transform = `translate3d(0, ${dy}px, 0) scale(1.02)`;

  const siblings = Array.from(routeDrag.listEl.querySelectorAll('.route-edit-card'));
  for (let i = 0; i < siblings.length; i++) {
    const sib = siblings[i];
    if (sib === routeDrag.sourceEl) continue;
    const rect = sib.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    const srcIdx = siblings.indexOf(routeDrag.sourceEl);
    if (srcIdx < i && clientY > midY) {
      routeDrag.listEl.insertBefore(routeDrag.sourceEl, sib.nextSibling);
      haptic('light');
      updateDragStepNumbers();
      break;
    } else if (srcIdx > i && clientY < midY) {
      routeDrag.listEl.insertBefore(routeDrag.sourceEl, sib);
      haptic('light');
      updateDragStepNumbers();
      break;
    }
  }
}

function runRouteDragAutoScroll() {
  if (!routeDrag.active) return;
  const edge = 78;
  const vh = window.innerHeight || 640;
  let delta = 0;
  if (routeDrag.lastClientY < edge) {
    delta = -Math.ceil(((edge - routeDrag.lastClientY) / edge) * 9);
  } else if (routeDrag.lastClientY > vh - edge) {
    delta = Math.ceil(((routeDrag.lastClientY - (vh - edge)) / edge) * 9);
  }
  if (delta !== 0) {
    window.scrollBy(0, delta);
    updateRouteDragPosition(routeDrag.lastClientY);
  }
  routeDrag.autoScrollRaf = requestAnimationFrame(runRouteDragAutoScroll);
}

function finishRouteDrag() {
  if (!routeDrag.active) return;
  const listEl = routeDrag.listEl;
  const beforeIds = getFilteredStores(getMyRouteStoresRaw().filter(s => !s.route_done)).map(s => String(s.id));
  const afterIds = listEl
    ? Array.from(listEl.querySelectorAll('.route-edit-card')).map(el => String(el.getAttribute('data-store-id') || '')).filter(Boolean)
    : [];

  cancelRouteDrag();

  const changed = afterIds.length === beforeIds.length && afterIds.some((id, idx) => id !== beforeIds[idx]);
  if (changed) {
    haptic('medium');
    applyReorderedFilteredActiveIds(afterIds);
  }
  renderRouteView();
}

function startRouteDrag(handleEl, clientY, pointerType) {
  if (!routeEditMode || routeDrag.active) return;
  const cardEl = handleEl && handleEl.closest('.route-edit-card');
  const listEl = document.getElementById('routeDragList');
  if (!cardEl || !listEl) return;

  const rect = cardEl.getBoundingClientRect();
  const ghost = cardEl.cloneNode(true);
  ghost.classList.add('route-drag-ghost');
  ghost.style.width = `${rect.width}px`;
  ghost.style.left = `${rect.left}px`;
  ghost.style.top = `${rect.top}px`;
  document.body.appendChild(ghost);

  cardEl.classList.add('is-drag-placeholder');
  document.body.classList.add('is-route-dragging');

  routeDrag.active = true;
  routeDrag.pointerType = pointerType;
  routeDrag.storeId = String(cardEl.getAttribute('data-store-id') || '');
  routeDrag.listEl = listEl;
  routeDrag.sourceEl = cardEl;
  routeDrag.ghostEl = ghost;
  routeDrag.startY = clientY;
  routeDrag.lastClientY = clientY;
  routeDrag.baseTop = rect.top;

  haptic('medium');
  routeDrag.autoScrollRaf = requestAnimationFrame(runRouteDragAutoScroll);
}

function bindRouteDragHandlers() {
  const listEl = document.getElementById('routeDragList');
  if (!listEl || listEl.dataset.dragBound === '1') return;
  listEl.dataset.dragBound = '1';

  listEl.addEventListener('touchstart', e => {
    if (!routeEditMode || e.touches.length !== 1) return;
    const handle = e.target && e.target.closest('.route-drag-handle');
    if (!handle) return;
    e.preventDefault();
    startRouteDrag(handle, e.touches[0].clientY, 'touch');
  }, { passive: false });

  listEl.addEventListener('mousedown', e => {
    if (!routeEditMode || e.button !== 0) return;
    const handle = e.target && e.target.closest('.route-drag-handle');
    if (!handle) return;
    e.preventDefault();
    startRouteDrag(handle, e.clientY, 'mouse');
  });
}

document.addEventListener('touchmove', e => {
  if (!routeDrag.active || routeDrag.pointerType !== 'touch') return;
  if (!e.touches.length) return;
  e.preventDefault();
  updateRouteDragPosition(e.touches[0].clientY);
}, { passive: false });

document.addEventListener('touchend', () => {
  if (routeDrag.active && routeDrag.pointerType === 'touch') {
    finishRouteDrag();
  }
});

document.addEventListener('touchcancel', () => {
  if (routeDrag.active && routeDrag.pointerType === 'touch') {
    finishRouteDrag();
  }
});

document.addEventListener('mousemove', e => {
  if (!routeDrag.active || routeDrag.pointerType !== 'mouse') return;
  e.preventDefault();
  updateRouteDragPosition(e.clientY);
});

document.addEventListener('mouseup', () => {
  if (routeDrag.active && routeDrag.pointerType === 'mouse') {
    finishRouteDrag();
  }
});

function buildRoutePreviewTagsHtml(sortedTasks) {
  if (!sortedTasks.length) return '';
  const MAX_ROUTE_TAGS = 3;
  const previewTags = [];
  sortedTasks.slice(0, MAX_ROUTE_TAGS).forEach(t => {
    const imgCount = getTaskMedia(t).length;
    const mediaIcon = imgCount ? `<span class="part-tag-media">${CAM_ICON}${imgCount > 1 ? imgCount : ''}</span>` : '';
    const isAdminTask = t.kind === 'admin';
    const tagClass = t.urgent ? 'part-tag-urgent' : (isAdminTask ? 'part-tag-admin' : '');
    const prefix = isAdminTask ? 'Задача · ' : '';
    previewTags.push(`<span class="part-tag ${tagClass}">${prefix}${esc(t.part)}${mediaIcon}</span>`);
  });
  if (sortedTasks.length > MAX_ROUTE_TAGS) {
    previewTags.push(`<span class="part-tag part-tag-more">+${sortedTasks.length - MAX_ROUTE_TAGS}</span>`);
  }
  return `<div class="store-preview">${previewTags.join('')}</div>`;
}

function renderRouteFocusCardHtml(s, stepNumber, totalStops, tasks) {
  const sortedTasks = [...(tasks || [])].sort((a, b) => Number(b.urgent) - Number(a.urgent));
  const hasUrgent = sortedTasks.some(t => t.urgent);
  const hasAddress = Boolean((s.address || '').trim());
  const storeNote = String(s.note || '').trim();
  const isMissingCity = canSwitchCities() && !s.city;
  const showCityChip = canSwitchCities() && ((state.selectedCity === 'all' && Boolean(s.city)) || isMissingCity);

  const cityChipHtml = isMissingCity
    ? '<span class="store-city-chip is-missing">Без города</span>'
    : (showCityChip ? `<span class="store-city-chip">${esc(shortCityLabel(s.city))}</span>` : '');

  const noteSnippetHtml = storeNote
    ? `<div class="route-focus-note">${NOTE_ICON}<span>${esc(storeNote)}</span></div>`
    : '';

  const previewHtml = buildRoutePreviewTagsHtml(sortedTasks);

  const navBtnHtml = hasAddress
    ? `<button type="button" class="route-focus-nav-btn" data-action="open-yandex-maps" data-store-id="${esc(s.id)}">
         ${NAV_ICON}
         <span>Навигатор</span>
       </button>`
    : `<button type="button" class="route-focus-nav-btn is-open-only" data-action="open-store-detail" data-store-id="${esc(s.id)}">
         <span>Открыть</span>
       </button>`;

  const urgentPillHtml = hasUrgent
    ? '<span class="route-focus-urgent-pill">Срочно</span>'
    : '';

  const readyToFinishHtml = (sortedTasks.length === 0 && promptCompleteVisitStoreIds.has(String(s.id)))
    ? `<div class="route-focus-ready-hint">${CHECK_ICON}<span>Все дела закрыты — можно завершить посещение</span></div>`
    : '';

  return `
    <div class="card route-focus-card ${hasUrgent ? 'card-urgent' : ''}">
      <div class="route-focus-head" data-action="open-store-detail" data-store-id="${esc(s.id)}">
        <div class="route-focus-eyebrow">
          <span class="route-focus-badge">Следующая · ${stepNumber} из ${totalStops}</span>
          ${urgentPillHtml}
        </div>
        <div class="route-focus-title">${esc(s.name)}</div>
        ${(cityChipHtml || hasAddress) ? `<div class="route-focus-addr">${cityChipHtml}${hasAddress ? esc(s.address) : ''}</div>` : ''}
        ${noteSnippetHtml}
        ${previewHtml}
        ${readyToFinishHtml}
      </div>
      <div class="route-focus-actions">
        ${navBtnHtml}
        <button type="button" class="route-focus-cam-btn" data-action="trigger-photo-start" data-store-id="${esc(s.id)}" title="Фото-старт проблемы" aria-label="Создать проблему с фото">${CAM_ICON}</button>
        <button type="button" class="route-focus-done-btn" data-action="complete-store-visit" data-store-id="${esc(s.id)}" title="Завершить посещение">
          ${CHECK_ICON}
          <span>Завершить</span>
        </button>
      </div>
    </div>
  `;
}

function renderRouteCardHtml(s, index, activeTotal, tasks) {
  const sortedTasks = [...(tasks || [])].sort((a, b) => Number(b.urgent) - Number(a.urgent));
  const hasUrgent = sortedTasks.some(t => t.urgent);
  const hasAddress = Boolean((s.address || '').trim());
  const hasNote = Boolean((s.note || '').trim());
  const isDone = Boolean(s.route_done);
  const isMissingCity = canSwitchCities() && !s.city;
  const showCityChip = canSwitchCities() && ((state.selectedCity === 'all' && Boolean(s.city)) || isMissingCity);

  const cityChipHtml = isMissingCity
    ? '<span class="store-city-chip is-missing">Без города</span>'
    : (showCityChip ? `<span class="store-city-chip">${esc(shortCityLabel(s.city))}</span>` : '');

  const noteIconHtml = hasNote
    ? `<span class="note-indicator" title="Есть заметка по магазину">${NOTE_ICON}</span>`
    : '';

  const previewHtml = buildRoutePreviewTagsHtml(sortedTasks);
  const mapBtnHtml = hasAddress
    ? `<button type="button" class="map-circle-btn" data-action="open-yandex-maps" data-store-id="${esc(s.id)}" title="Открыть в Яндекс Картах">${YMAP_PIN_ICON}</button>`
    : '';

  if (isDone) {
    const doneTime = extractTimeShort(s.route_done_at);
    const doneLabel = doneTime ? `Посещение завершено в ${doneTime}` : 'Посещение завершено';
    return `
      <div class="card route-card is-done">
        <div class="route-card-main" data-action="open-store-detail" data-store-id="${esc(s.id)}">
          <div class="route-order-num is-done" title="Посещение завершено">${CHECK_ICON}</div>
          <div class="store-info">
            <div class="store-title">${esc(s.name)}${noteIconHtml}</div>
            ${(cityChipHtml || hasAddress) ? `<div class="store-sub">${cityChipHtml}${hasAddress ? esc(s.address) : ''}</div>` : ''}
            <div class="route-done-time">${esc(doneLabel)}</div>
            ${previewHtml}
          </div>
          <button type="button" class="btn-sm btn-ghost" data-action="reopen-store-visit" data-store-id="${esc(s.id)}">Вернуть</button>
        </div>
      </div>
    `;
  }

  if (routeEditMode) {
    const moveBtnsHtml = activeTotal > 1
      ? `<button type="button" class="route-ctrl-btn" data-action="move-route-store" data-store-id="${esc(s.id)}" data-delta="-1" ${index === 0 ? 'disabled' : ''} title="Поднять выше" aria-label="Поднять выше">${UP_ICON}</button>
         <button type="button" class="route-ctrl-btn" data-action="move-route-store" data-store-id="${esc(s.id)}" data-delta="1" ${index === activeTotal - 1 ? 'disabled' : ''} title="Опустить ниже" aria-label="Опустить ниже">${DOWN_ICON}</button>`
      : '';
    return `
      <div class="card route-card route-edit-card ${hasUrgent ? 'card-urgent' : ''}" data-store-id="${esc(s.id)}">
        <div class="route-edit-row">
          ${activeTotal > 1 ? `<div class="route-drag-handle" title="Перетащить" aria-label="Перетащить">${GRIP_ICON}</div>` : ''}
          <div class="route-order-num">${index + 1}</div>
          <div class="store-info" data-action="open-store-detail" data-store-id="${esc(s.id)}">
            <div class="store-title">${esc(s.name)}</div>
            ${(cityChipHtml || hasAddress) ? `<div class="store-sub">${cityChipHtml}${hasAddress ? esc(s.address) : ''}</div>` : ''}
          </div>
          <div class="route-edit-actions">
            ${moveBtnsHtml}
            <button type="button" class="route-ctrl-btn is-icon-remove" data-action="toggle-store-route" data-store-id="${esc(s.id)}" title="Убрать из маршрута" aria-label="Убрать из маршрута">×</button>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="card route-card route-upcoming-card ${hasUrgent ? 'card-urgent' : ''}" data-action="open-store-detail" data-store-id="${esc(s.id)}">
      <div class="route-card-main">
        <div class="route-order-num">${index + 1}</div>
        <div class="store-info">
          <div class="store-title">${esc(s.name)}${noteIconHtml}</div>
          ${(cityChipHtml || hasAddress) ? `<div class="store-sub">${cityChipHtml}${hasAddress ? esc(s.address) : ''}</div>` : ''}
          ${previewHtml}
        </div>
        ${mapBtnHtml}
      </div>
    </div>
  `;
}

function getTodayDatePrefixRu() {
  const iso = getActiveTodayIso();
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}.${m[2]}.${m[1]}`;
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

function renderShiftSummaryHtml(doneStops) {
  const me = getCurrentUser();
  const todayRu = getTodayDatePrefixRu();
  const doneStoreIds = new Set(doneStops.map(s => String(s.id)));

  const replacedTodayCount = state.archive.filter(t => {
    const repAt = String(t.replaced_at || '').trim();
    if (!todayRu || !repAt.startsWith(todayRu)) return false;
    const byId = String(t.replaced_by_id || '').trim();
    if (byId && me.id) return byId === String(me.id);
    return doneStoreIds.has(String(t.store_id || ''));
  }).length;

  let latestTime = '';
  let latestMs = 0;
  doneStops.forEach(s => {
    const parsed = parseStoreDateParts(s.route_done_at);
    if (parsed && parsed.tsMs >= latestMs) {
      latestMs = parsed.tsMs;
      latestTime = parsed.timeStr || '';
    }
  });

  const subText = latestTime
    ? `Последнее посещение закрыто в ${latestTime}`
    : 'Все запланированные магазины на сегодня закрыты';

  return `
    <div class="shift-summary-card">
      <div class="shift-summary-top">
        <div class="shift-summary-icon" aria-hidden="true">${CHECK_ICON}</div>
        <div class="shift-summary-head">
          <div class="shift-summary-title">Смена завершена</div>
          <div class="shift-summary-sub">${esc(subText)}</div>
        </div>
      </div>

      <div class="shift-summary-stats">
        <div class="shift-stat-box">
          <span class="shift-stat-val">${doneStops.length}</span>
          <span class="shift-stat-label">Магазинов</span>
        </div>
        <div class="shift-stat-box">
          <span class="shift-stat-val">${replacedTodayCount}</span>
          <span class="shift-stat-label">Закрыто дел</span>
        </div>
      </div>

      <div class="shift-summary-actions">
        <button type="button" class="shift-summary-copy-btn" data-action="copy-shift-summary">
          ${COPY_ICON}
          <span>Скопировать итог</span>
        </button>
        <button type="button" class="shift-summary-cta" data-action="open-route-picker">
          ${PLUS_ICON}
          <span>Ещё магазин</span>
        </button>
      </div>
    </div>
  `;
}

function renderColleagueTechGroupHtml(techName, stops, tasksByStore, showCityOnStop) {
  const doneCount = stops.filter(s => s.route_done).length;
  const allDone = stops.length > 0 && doneCount === stops.length;
  const progressText = doneCount > 0 ? `${doneCount} / ${stops.length}` : pluralStops(stops.length);

  const rowsHtml = stops.map(s => {
    const ts = (tasksByStore[s.id] || []).sort((a, b) => Number(b.urgent) - Number(a.urgent));
    const hasUrgent = ts.some(t => t.urgent);
    const isDone = Boolean(s.route_done);
    const hasAddress = Boolean((s.address || '').trim());
    const cityChip = showCityOnStop && s.city ? `<span class="store-city-chip">${esc(shortCityLabel(s.city))}</span>` : '';

    const dotClass = isDone ? 'is-done' : (hasUrgent ? 'is-urgent' : '');
    const tagsHtml = ts.length
      ? `<div class="colleague-stop-tags">${ts.slice(0, 3).map(t =>
          `<span class="picker-mini-tag ${t.urgent ? 'is-urgent' : ''}">${esc(t.part)}</span>`
        ).join('')}${ts.length > 3 ? `<span class="picker-mini-tag is-other">+${ts.length - 3}</span>` : ''}</div>`
      : '';

    const rightHtml = isDone
      ? `<span class="colleague-done-pill">Пройден</span>`
      : `<button type="button" class="btn-take-stop" data-action="toggle-store-route" data-store-id="${esc(s.id)}">Забрать</button>`;

    return `
      <div class="colleague-stop-row ${isDone ? 'is-done' : ''}" data-action="open-store-detail" data-store-id="${esc(s.id)}">
        <div class="colleague-stop-main">
          <span class="colleague-stop-dot ${dotClass}"></span>
          <div class="colleague-stop-info">
            <div class="colleague-stop-name">${esc(s.name)}</div>
            ${(cityChip || hasAddress) ? `<div class="colleague-stop-sub">${cityChip}${hasAddress ? esc(s.address) : ''}</div>` : ''}
            ${tagsHtml}
          </div>
        </div>
        ${rightHtml}
      </div>
    `;
  }).join('');

  return `
    <div class="colleague-group-card">
      <div class="colleague-group-header">
        <div class="colleague-person">
          <div class="colleague-avatar">${esc(getUserInitials(techName))}</div>
          <div class="colleague-name">${esc(techName)}</div>
        </div>
        <span class="colleague-progress ${allDone ? 'is-all-done' : ''}">${esc(progressText)}</span>
      </div>
      <div>${rowsHtml}</div>
    </div>
  `;
}

function renderColleaguesRouteSectionHtml(colleagueStores, tasksByStore, isTop = false) {
  if (!colleagueStores.length) return '';

  const groupByTech = list => {
    const map = {};
    list.forEach(s => {
      const uid = String(s.route_user_id || '');
      const name = String(s.route_user_name || '').trim() || 'СПВ';
      if (!map[uid]) map[uid] = { name, stores: [] };
      map[uid].stores.push(s);
    });
    return Object.values(map).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  };

  const multiCityView = canSwitchCities() && state.selectedCity === 'all';
  const distinctCities = [...new Set(colleagueStores.map(s => s.city || 'Без города'))];
  let bodyHtml = '';

  if (multiCityView && distinctCities.length > 1) {
    const cityOrder = [...getAllowedCities()];
    distinctCities.forEach(c => {
      if (!cityOrder.includes(c)) cityOrder.push(c);
    });
    cityOrder.forEach(cityName => {
      const cityStops = colleagueStores.filter(s => (s.city || 'Без города') === cityName);
      if (!cityStops.length) return;
      const techGroups = groupByTech(cityStops);
      bodyHtml += `
        <div class="colleague-city-heading">${esc(cityName)}</div>
        ${techGroups.map(g => renderColleagueTechGroupHtml(g.name, g.stores, tasksByStore, false)).join('')}
      `;
    });
  } else {
    const techGroups = groupByTech(colleagueStores);
    bodyHtml = techGroups.map(g =>
      renderColleagueTechGroupHtml(g.name, g.stores, tasksByStore, multiCityView)
    ).join('');
  }

  if (isTop) {
    return `
      <div class="colleagues-section is-top">
        <div class="section-label">
          <span>У коллег сегодня</span>
          <span class="section-label-count">${colleagueStores.length}</span>
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  const isOpen = Boolean(colleaguesRouteExpanded);
  return `
    <div class="colleagues-section">
      <button type="button" class="colleagues-toggle-btn ${isOpen ? 'is-open' : ''}" data-action="toggle-colleagues-route" aria-expanded="${isOpen ? 'true' : 'false'}">
        <span class="colleagues-toggle-left">
          ${USER_ICON}
          <span>У коллег сегодня</span>
        </span>
        <span class="colleagues-toggle-right">
          <span class="colleagues-toggle-count">${colleagueStores.length}</span>
          <span class="colleagues-toggle-chevron">${DOWN_ICON}</span>
        </span>
      </button>
      ${isOpen ? bodyHtml : ''}
    </div>
  `;
}

function renderRouteView() {
  const container = document.getElementById('routeList');
  const countEl = document.getElementById('countRoute');
  if (!container) return;

  if (routeDrag.active) cancelRouteDrag();

  if (renderAccessBlockedEmpty(container)) {
    if (countEl) countEl.classList.add('hidden');
    return;
  }

  const allMine = getMyRouteStoresRaw();
  const list = getFilteredStores(allMine);
  const activeStops = list.filter(s => !s.route_done);
  const doneStops = list.filter(s => s.route_done);
  const colleagueStops = getFilteredStores(getColleagueRouteStoresRaw());

  if (countEl) {
    if (list.length === 0) {
      countEl.classList.add('hidden');
      countEl.classList.remove('is-done');
    } else {
      countEl.textContent = doneStops.length > 0 ? `${doneStops.length}/${list.length}` : String(list.length);
      countEl.classList.remove('hidden');
      countEl.classList.toggle('is-done', activeStops.length === 0);
    }
  }

  const tasksByStore = {};
  state.openTasks.forEach(t => {
    if (!tasksByStore[t.store_id]) tasksByStore[t.store_id] = [];
    tasksByStore[t.store_id].push(t);
  });

  const colleaguesHtml = renderColleaguesRouteSectionHtml(colleagueStops, tasksByStore, !list.length);

  if (!list.length) {
    routeEditMode = false;
    if (colleagueStops.length > 0) {
      container.innerHTML = `
        <button type="button" class="route-quick-start-btn" data-action="open-route-picker">
          <span class="route-quick-start-left">
            <span class="route-quick-start-icon">${PLUS_ICON}</span>
            <span class="route-quick-start-text">
              <span class="route-quick-start-title">Собрать свой маршрут</span>
              <span class="route-quick-start-sub">Выбрать магазины на сегодня</span>
            </span>
          </span>
          <svg class="settings-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
        ${colleaguesHtml}
      `;
      return;
    }

    const activeCityLabel = isEmulatingTechnician() ? getEffectiveTechCity() : state.selectedCity;
    const subText = (activeCityLabel && activeCityLabel !== 'all' && activeCityLabel !== '__none__')
      ? `В городе ${activeCityLabel} магазины на сегодня ещё не выбраны`
      : 'Отметь магазины для объезда — коллеги увидят их у себя';
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon-circle">${EMPTY_ICONS.route}</div>
        <div class="empty-title">Маршрут на сегодня не собран</div>
        <div class="empty-sub">${esc(subText)}</div>
        <button type="button" class="empty-action-btn" data-action="open-route-picker">
          ${PLUS_ICON}
          <span>Выбрать магазины</span>
        </button>
      </div>
    `;
    return;
  }

  if (activeStops.length <= 1 && routeEditMode) {
    routeEditMode = false;
  }

  const headerTitle = doneStops.length > 0
    ? (activeStops.length === 0
      ? `Смена · ${pluralStores(list.length)}`
      : `Пройдено ${doneStops.length} из ${list.length}`)
    : `Сегодня · ${pluralStores(list.length)}`;

  const progressPct = list.length ? Math.round((doneStops.length / list.length) * 100) : 0;
  const progressBarHtml = doneStops.length > 0
    ? `<div class="route-progress-track"><div class="route-progress-fill" style="width:${progressPct}%"></div></div>`
    : '';

  const modeBtnLabel = routeEditMode ? 'Готово' : 'Порядок';
  const modeBtnHtml = activeStops.length > 1
    ? `<button type="button" class="btn-route-mode ${routeEditMode ? 'is-active' : ''}" data-action="toggle-route-edit-mode">
         ${routeEditMode ? CHECK_ICON : ORDER_ICON}
         <span>${modeBtnLabel}</span>
       </button>`
    : '';

  const pickBtnHtml = !routeEditMode && activeStops.length > 0
    ? `<button type="button" class="btn-route-pick-inline" data-action="open-route-picker">
         ${PLUS_ICON}
         <span>Выбрать</span>
       </button>`
    : '';

  let activeSectionHtml = '';
  if (activeStops.length === 0) {
    activeSectionHtml = renderShiftSummaryHtml(doneStops);
  } else if (routeEditMode) {
    const editHint = activeStops.length > 1
      ? '<div class="route-edit-hint">Тяни за ⋮⋮ слева или нажимай стрелки, чтобы поменять порядок</div>'
      : '';
    activeSectionHtml = `
      ${editHint}
      <div class="route-drag-list" id="routeDragList">
        ${activeStops.map((s, idx) => renderRouteCardHtml(s, idx, activeStops.length, tasksByStore[s.id])).join('')}
      </div>
    `;
  } else {
    const focusStop = activeStops[0];
    const focusHtml = renderRouteFocusCardHtml(focusStop, doneStops.length + 1, list.length, tasksByStore[focusStop.id]);
    const restStops = activeStops.slice(1);
    const restHtml = restStops.length
      ? `<div class="section-label">
           <span>Далее по маршруту</span>
           <span class="section-label-count">${restStops.length}</span>
         </div>
         ${restStops.map((s, idx) => renderRouteCardHtml(s, idx + 1, activeStops.length, tasksByStore[s.id])).join('')}`
      : '';
    activeSectionHtml = `${focusHtml}${restHtml}`;
  }

  const doneHtml = doneStops.length
    ? `<div class="section-label">
         <span>Пройдено</span>
         <span class="section-label-count">${doneStops.length}</span>
       </div>
       ${doneStops.map((s, idx) => renderRouteCardHtml(s, idx, 0, tasksByStore[s.id])).join('')}`
    : '';

  container.innerHTML = `
    <div class="route-header-bar">
      <div class="route-header-title">${esc(headerTitle)}</div>
      <div class="route-header-actions">
        ${modeBtnHtml}
        ${pickBtnHtml}
      </div>
    </div>
    ${progressBarHtml}
    ${activeSectionHtml}
    ${doneHtml}
    ${colleaguesHtml}
  `;

  if (routeEditMode) {
    bindRouteDragHandlers();
  }
}

function openRoutePickerModal() {
  const me = getCurrentUser();
  if (me.accessStatus !== 'ok') {
    showToast('Сначала нужно назначить город');
    return;
  }
  haptic('light');
  routePickerInitialMine = new Set(getMyRouteStoresRaw().map(s => String(s.id)));
  routePickerQuery = '';
  const searchEl = document.getElementById('routePickerSearch');
  if (searchEl) searchEl.value = '';
  renderRoutePickerList();
  openSheetModal('routePickerModal');
}

function handleRoutePickerSearch(el) {
  routePickerQuery = String(el?.value || '').trim().toLowerCase();
  renderRoutePickerList();
}

function renderRoutePickerList() {
  const listEl = document.getElementById('routePickerList');
  const countEl = document.getElementById('routePickerCount');
  const searchEl = document.getElementById('routePickerSearch');
  if (!listEl) return;

  const baseStores = getFilteredStores(state.stores);
  const myCount = getFilteredStores(getMyRouteStoresRaw()).length;
  if (countEl) {
    countEl.textContent = `Выбрано: ${myCount}`;
  }
  if (searchEl) {
    searchEl.classList.toggle('hidden', baseStores.length < 6 && !routePickerQuery);
  }

  const tasksByStore = {};
  state.openTasks.forEach(t => {
    if (!tasksByStore[t.store_id]) tasksByStore[t.store_id] = [];
    tasksByStore[t.store_id].push(t);
  });

  let filtered = baseStores;
  if (routePickerQuery) {
    filtered = baseStores.filter(s => {
      const hay = `${s.name || ''} ${s.address || ''} ${s.city || ''}`.toLowerCase();
      return hay.indexOf(routePickerQuery) !== -1;
    });
  }

  if (!filtered.length) {
    listEl.innerHTML = `<div class="picker-empty">${routePickerQuery ? 'Ничего не найдено' : 'Нет доступных магазинов'}</div>`;
    return;
  }

  const withTasks = filtered
    .filter(s => (tasksByStore[s.id] || []).length > 0)
    .sort((a, b) => {
      const aTasks = tasksByStore[a.id] || [];
      const bTasks = tasksByStore[b.id] || [];
      const aUrgent = aTasks.some(t => t.urgent) ? 1 : 0;
      const bUrgent = bTasks.some(t => t.urgent) ? 1 : 0;
      if (bUrgent !== aUrgent) return bUrgent - aUrgent;
      if (bTasks.length !== aTasks.length) return bTasks.length - aTasks.length;
      return String(a.name || '').localeCompare(String(b.name || ''), 'ru');
    });

  const withoutTasks = filtered
    .filter(s => (tasksByStore[s.id] || []).length === 0)
    .sort(compareStoresByVisitStaleness);

  const sorted = [...withTasks, ...withoutTasks];

  const renderItem = s => {
    const ts = tasksByStore[s.id] || [];
    const hasUrgent = ts.some(t => t.urgent);
    const route = getStoreRouteMeta(s);
    const visit = getStoreVisitInfo(s);
    const hasAddress = Boolean((s.address || '').trim());
    const showCityChip = canSwitchCities() && state.selectedCity === 'all' && Boolean(s.city);
    const cityChipHtml = showCityChip ? `<span class="store-city-chip">${esc(shortCityLabel(s.city))}</span>` : '';

    let itemClass = 'route-picker-item';
    let checkIcon = '';
    if (route.inRoute && route.isMine) {
      itemClass += ' is-selected';
      checkIcon = CHECK_ICON;
    } else if (route.inRoute && !route.isMine) {
      itemClass += ' is-other';
      checkIcon = USER_ICON;
    }

    const tags = [];
    if (ts.length) {
      tags.push(`<span class="picker-mini-tag ${hasUrgent ? 'is-urgent' : ''}">${hasUrgent ? 'Срочно · ' : 'Проблемы: '}${ts.length}</span>`);
    }
    if (route.inRoute && !route.isMine) {
      tags.push(`<span class="picker-mini-tag ${route.isDone ? 'is-done' : 'is-other'}">${route.isDone ? 'Посещено' : 'Сегодня'} · ${esc(route.ownerName)}</span>`);
    } else if (route.inRoute && route.isMine && route.isDone) {
      tags.push(`<span class="picker-mini-tag is-done">Посещение завершено</span>`);
    }
    const visitTagClass = visit.tone === 'is-fresh'
      ? 'is-visit-fresh'
      : (visit.tone === 'is-stale' ? 'is-visit-stale' : 'is-visit');
    tags.push(`<span class="picker-mini-tag ${visitTagClass}">${CLOCK_ICON}${esc(visit.shortLabel)}</span>`);

    return `
      <button type="button" class="${itemClass}" data-action="toggle-store-route" data-store-id="${esc(s.id)}" data-from-picker="1">
        <span class="route-picker-check">${checkIcon}</span>
        <span class="route-picker-info">
          <div class="route-picker-name">${esc(s.name)}</div>
          ${(cityChipHtml || hasAddress) ? `<div class="route-picker-sub">${cityChipHtml}${hasAddress ? esc(s.address) : ''}</div>` : ''}
          ${tags.length ? `<div class="route-picker-tags">${tags.join('')}</div>` : ''}
        </span>
      </button>
    `;
  };

  if (withTasks.length > 0 && withoutTasks.length > 0) {
    listEl.innerHTML = `
      <div class="picker-section-label">Есть проблемы (${withTasks.length})</div>
      ${withTasks.map(renderItem).join('')}
      <div class="picker-section-label">Остальные (${withoutTasks.length})</div>
      ${withoutTasks.map(renderItem).join('')}
    `;
    return;
  }

  listEl.innerHTML = sorted.map(renderItem).join('');
}

function getFilteredStores(sourceList) {
  if (isRealAdmin()) {
    if (isEmulatingTechnician()) {
      const effCity = getEffectiveTechCity();
      return sourceList.filter(s => s.city === effCity);
    }
    if (state.selectedCity === 'all') return sourceList;
    if (state.selectedCity === '__none__') return sourceList.filter(s => !s.city);
    return sourceList.filter(s => s.city === state.selectedCity);
  }
  if (!canSwitchCities() || state.selectedCity === 'all') {
    return sourceList;
  }
  if (state.selectedCity === '__none__') {
    return sourceList.filter(s => !s.city);
  }
  return sourceList.filter(s => s.city === state.selectedCity);
}

function selectStoresFilter(filterKey) {
  const next = (filterKey === 'urgent' || filterKey === 'need' || filterKey === 'stale') ? filterKey : 'all';
  if (state.storesFilter === next) return;
  haptic('light');
  state.storesFilter = next;
  renderStores();
}

function openStoresSearch() {
  haptic('light');
  storesSearchOpen = true;
  syncStoresSearchUI();
  const input = document.getElementById('storesSearchInput');
  if (input) {
    setTimeout(() => input.focus(), 40);
  }
}

function closeStoresSearch() {
  haptic('light');
  storesSearchOpen = false;
  storesSearchQuery = '';
  const input = document.getElementById('storesSearchInput');
  if (input) {
    input.value = '';
    input.blur();
  }
  renderStores();
}

function clearStoresSearch(keepFocus = false) {
  haptic('light');
  storesSearchQuery = '';
  const input = document.getElementById('storesSearchInput');
  if (input) {
    input.value = '';
    if (keepFocus) input.focus();
  }
  renderStores();
}

function handleStoresSearchInput(el) {
  storesSearchQuery = String(el?.value || '').trim();
  renderStores();
}

function syncStoresSearchUI(cityStoreCount) {
  const barEl = document.getElementById('storesHeaderBar');
  const searchBarEl = document.getElementById('storesSearchBar');
  const searchBtnEl = document.getElementById('storesSearchBtn');
  const clearBtnEl = document.getElementById('storesSearchClearBtn');

  const onStoresTab = state.tab === 'stores' && !state.selectedStoreId && getCurrentUser().accessStatus === 'ok';
  const count = typeof cityStoreCount === 'number'
    ? cityStoreCount
    : getFilteredStores(state.stores).length;
  const showBar = onStoresTab && (storesSearchOpen || Boolean(storesSearchQuery));

  if (barEl) barEl.classList.toggle('hidden', !showBar);
  if (searchBarEl) searchBarEl.classList.toggle('hidden', !showBar);
  if (searchBtnEl) {
    searchBtnEl.classList.toggle('hidden', !onStoresTab || (count < 6 && !showBar));
    searchBtnEl.classList.toggle('is-active-search', showBar);
  }
  if (clearBtnEl) clearBtnEl.classList.toggle('hidden', !storesSearchQuery);
}

function openArchiveSearch() {
  haptic('light');
  archiveSearchOpen = true;
  syncArchiveSearchUI();
  const input = document.getElementById('archiveSearchInput');
  if (input) {
    setTimeout(() => input.focus(), 40);
  }
}

function closeArchiveSearch() {
  haptic('light');
  archiveSearchOpen = false;
  archiveSearchQuery = '';
  const input = document.getElementById('archiveSearchInput');
  if (input) {
    input.value = '';
    input.blur();
  }
  renderArchivedStores();
}

function clearArchiveSearch(keepFocus = false) {
  haptic('light');
  archiveSearchQuery = '';
  const input = document.getElementById('archiveSearchInput');
  if (input) {
    input.value = '';
    if (keepFocus) input.focus();
  }
  renderArchivedStores();
}

function handleArchiveSearchInput(el) {
  archiveSearchQuery = String(el?.value || '').trim();
  renderArchivedStores();
}

function syncArchiveSearchUI(archivedCount) {
  const searchBarEl = document.getElementById('archiveSearchBar');
  const searchBtnEl = document.getElementById('archiveSearchBtn');
  const clearBtnEl = document.getElementById('archiveSearchClearBtn');

  const count = typeof archivedCount === 'number'
    ? archivedCount
    : getFilteredStores(state.archivedStores).length;
  const showBar = archiveSearchOpen || Boolean(archiveSearchQuery);

  if (searchBarEl) searchBarEl.classList.toggle('hidden', !showBar);
  if (searchBtnEl) {
    searchBtnEl.classList.toggle('hidden', count < 6 && !showBar);
    searchBtnEl.classList.toggle('is-active-search', showBar);
  }
  if (clearBtnEl) clearBtnEl.classList.toggle('hidden', !archiveSearchQuery);
}

function storeMatchesSearch(store, tasksList, queryLower) {
  if (!queryLower) return true;
  const baseHay = `${store.name || ''} ${store.address || ''} ${store.city || ''} ${store.note || ''}`.toLowerCase();
  if (baseHay.indexOf(queryLower) !== -1) return true;
  if (Array.isArray(tasksList) && tasksList.length) {
    for (let i = 0; i < tasksList.length; i++) {
      const t = tasksList[i];
      const taskHay = `${t.part || ''} ${t.note || ''}`.toLowerCase();
      if (taskHay.indexOf(queryLower) !== -1) return true;
    }
  }
  return false;
}

function renderStoresHeaderBar(visible, cityStoreCount) {
  const bar = document.getElementById('storesHeaderBar');
  const archBtn = document.getElementById('storesArchiveBtn');
  const badgeEl = document.getElementById('storesArchiveBadge');
  const fabBtn = document.getElementById('storesFabBtn');

  const me = getCurrentUser();
  const isStoresActive = Boolean(visible && me.accessStatus === 'ok' && state.tab === 'stores' && !state.selectedStoreId);

  if (fabBtn) fabBtn.classList.toggle('hidden', !isStoresActive);
  if (archBtn) archBtn.classList.toggle('hidden', !isStoresActive);

  if (!isStoresActive) {
    if (bar) bar.classList.add('hidden');
    document.getElementById('storesSearchBtn')?.classList.add('hidden');
    return;
  }

  syncStoresSearchUI(cityStoreCount);
  if (badgeEl) {
    const archCount = getFilteredStores(state.archivedStores).length;
    badgeEl.textContent = archCount;
    badgeEl.classList.toggle('hidden', archCount === 0);
  }
}

function renderStoresFilterBar(totalCount, urgentCount, needCount, staleCount) {
  const bar = document.getElementById('storesFilterBar');
  if (!bar) return;

  if (totalCount === 0) {
    bar.classList.add('hidden');
    bar.innerHTML = '';
    return;
  }

  const urgentDot = urgentCount > 0 ? '<span class="city-pill-dot is-urgent"></span>' : '';
  const needDot = needCount > 0 ? '<span class="city-pill-dot"></span>' : '';

  bar.innerHTML = `
    <button type="button" class="store-filter-pill ${state.storesFilter === 'all' ? 'active' : ''}" data-action="select-stores-filter" data-filter="all">
      Все <span class="store-filter-count">${totalCount}</span>
    </button>
    <button type="button" class="store-filter-pill is-urgent-filter ${state.storesFilter === 'urgent' ? 'active' : ''}" data-action="select-stores-filter" data-filter="urgent">
      ${urgentDot}Срочные <span class="store-filter-count">${urgentCount}</span>
    </button>
    <button type="button" class="store-filter-pill ${state.storesFilter === 'need' ? 'active' : ''}" data-action="select-stores-filter" data-filter="need">
      ${needDot}Проблемы <span class="store-filter-count">${needCount}</span>
    </button>
    <button type="button" class="store-filter-pill ${state.storesFilter === 'stale' ? 'active' : ''}" data-action="select-stores-filter" data-filter="stale">
      7+ дн. <span class="store-filter-count">${staleCount}</span>
    </button>
  `;
  bar.classList.remove('hidden');
}

function renderStores() {
  const container = document.getElementById('storesList');
  const filterBar = document.getElementById('storesFilterBar');
  if (renderAccessBlockedEmpty(container)) {
    renderStoresHeaderBar(false);
    if (filterBar) { filterBar.classList.add('hidden'); filterBar.innerHTML = ''; }
    return;
  }

  const tasksByStore = {};
  state.openTasks.forEach(t => {
    if (!tasksByStore[t.store_id]) tasksByStore[t.store_id] = [];
    tasksByStore[t.store_id].push(t);
  });

  const cityStores = getFilteredStores(state.stores);
  renderStoresHeaderBar(true, cityStores.length);

  if (!cityStores.length) {
    renderStoresFilterBar(0, 0, 0, 0);
    const activeCityLabel = isEmulatingTechnician() ? getEffectiveTechCity() : state.selectedCity;
    if (activeCityLabel === '__none__') {
      container.innerHTML = renderEmpty('store', 'Пока нет магазинов', 'У всех магазинов уже указан город');
    } else {
      const emptySub = (activeCityLabel && activeCityLabel !== 'all')
        ? `В городе ${activeCityLabel} пока нет магазинов`
        : 'Добавь первый магазин, чтобы вести проблемы и маршруты';
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon-circle">${EMPTY_ICONS.store}</div>
          <div class="empty-title">Пока нет магазинов</div>
          <div class="empty-sub">${esc(emptySub)}</div>
          <button type="button" class="empty-action-btn" data-action="open-store-modal">
            ${PLUS_ICON}
            <span>Добавить магазин</span>
          </button>
        </div>
      `;
    }
    return;
  }

  const queryLower = storesSearchQuery.toLowerCase();
  const filteredStores = queryLower
    ? cityStores.filter(s => storeMatchesSearch(s, tasksByStore[s.id], queryLower))
    : cityStores;

  if (queryLower && !filteredStores.length) {
    renderStoresFilterBar(0, 0, 0, 0);
    container.innerHTML = renderEmpty(
      'search',
      'Ничего не найдено',
      `По запросу «${storesSearchQuery}» магазинов не нашлось`,
      false,
      { text: 'Сбросить поиск', action: 'clear-stores-search', subtle: true }
    );
    return;
  }

  const withTasks = filteredStores
    .filter(s => (tasksByStore[s.id] || []).some(isPriorityTask))
    .sort((a, b) => {
      const aTasks = (tasksByStore[a.id] || []).filter(isPriorityTask);
      const bTasks = (tasksByStore[b.id] || []).filter(isPriorityTask);
      const aUrgent = aTasks.some(t => t.urgent) ? 1 : 0;
      const bUrgent = bTasks.some(t => t.urgent) ? 1 : 0;
      if (bUrgent !== aUrgent) return bUrgent - aUrgent;
      if (bTasks.length !== aTasks.length) return bTasks.length - aTasks.length;
      return String(a.name || '').localeCompare(String(b.name || ''), 'ru');
    });

  const urgentStores = filteredStores
    .filter(s => (tasksByStore[s.id] || []).some(t => t.urgent))
    .sort((a, b) => {
      const aUrg = (tasksByStore[a.id] || []).filter(t => t.urgent).length;
      const bUrg = (tasksByStore[b.id] || []).filter(t => t.urgent).length;
      if (bUrg !== aUrg) return bUrg - aUrg;
      return String(a.name || '').localeCompare(String(b.name || ''), 'ru');
    });

  const withoutTasks = filteredStores
    .filter(s => !(tasksByStore[s.id] || []).some(isPriorityTask))
    .sort(compareStoresByVisitStaleness);

  const staleStores = filteredStores
    .filter(s => getStoreVisitInfo(s).daysAgo >= 7)
    .sort(compareStoresByVisitStaleness);

  renderStoresFilterBar(filteredStores.length, urgentStores.length, withTasks.length, staleStores.length);

  const showAllAction = {
    text: queryLower ? `Показать все (${filteredStores.length})` : 'Показать все',
    action: 'select-stores-filter',
    filter: 'all',
    subtle: true
  };

  if (state.storesFilter === 'urgent') {
    if (!urgentStores.length) {
      container.innerHTML = renderEmpty(
        queryLower ? 'search' : 'check',
        queryLower ? 'В срочных не найдено' : 'Срочных проблем нет',
        queryLower ? `По запросу «${storesSearchQuery}» найдено в других разделах: ${filteredStores.length}` : 'Все срочные дела закрыты',
        !queryLower,
        showAllAction
      );
      return;
    }
    container.innerHTML = urgentStores.map(s => renderStoreCardHtml(s, tasksByStore[s.id])).join('');
    return;
  }

  if (state.storesFilter === 'need') {
    if (!withTasks.length) {
      container.innerHTML = renderEmpty(
        queryLower ? 'search' : 'check',
        queryLower ? 'В проблемах не найдено' : 'Проблем нет',
        queryLower ? `По запросу «${storesSearchQuery}» найдено в других разделах: ${filteredStores.length}` : 'Во всех магазинах всё в порядке',
        !queryLower,
        showAllAction
      );
      return;
    }
    container.innerHTML = withTasks.map(s => renderStoreCardHtml(s, tasksByStore[s.id])).join('');
    return;
  }

  if (state.storesFilter === 'stale') {
    if (!staleStores.length) {
      container.innerHTML = renderEmpty(
        queryLower ? 'search' : 'check',
        queryLower ? 'В 7+ дн. не найдено' : 'Застоявшихся магазинов нет',
        queryLower ? `По запросу «${storesSearchQuery}» найдено в других разделах: ${filteredStores.length}` : 'Все магазины посещали за последние 7 дней',
        !queryLower,
        showAllAction
      );
      return;
    }
    container.innerHTML = staleStores.map(s => renderStoreCardHtml(s, tasksByStore[s.id])).join('');
    return;
  }

  if (withTasks.length > 0 && withoutTasks.length > 0) {
    container.innerHTML = `
      <div class="section-label">
        <span>Есть проблемы</span>
        <span class="section-label-count">${withTasks.length}</span>
      </div>
      ${withTasks.map(s => renderStoreCardHtml(s, tasksByStore[s.id])).join('')}
      <div class="section-label">
        <span>Остальные</span>
        <span class="section-label-count">${withoutTasks.length}</span>
      </div>
      ${withoutTasks.map(s => renderStoreCardHtml(s, tasksByStore[s.id])).join('')}
    `;
    return;
  }

  if (withTasks.length > 0) {
    container.innerHTML = `
      <div class="section-label">
        <span>Есть проблемы</span>
        <span class="section-label-count">${withTasks.length}</span>
      </div>
      ${withTasks.map(s => renderStoreCardHtml(s, tasksByStore[s.id])).join('')}
    `;
    return;
  }

  container.innerHTML = withoutTasks.map(s => renderStoreCardHtml(s, tasksByStore[s.id])).join('');
}

function renderArchivedStores() {
  const box = document.getElementById('archivedStoresList');
  const countEl = document.getElementById('archiveTopbarCount');
  if (renderAccessBlockedEmpty(box)) {
    if (countEl) countEl.classList.add('hidden');
    syncArchiveSearchUI(0);
    return;
  }

  const cityArchived = getFilteredStores(state.archivedStores);
  syncArchiveSearchUI(cityArchived.length);

  if (!cityArchived.length) {
    if (countEl) countEl.classList.add('hidden');
    box.innerHTML = renderEmpty(
      'archive',
      'Архив магазинов пуст',
      'Скрытые магазины и их история появятся здесь'
    );
    return;
  }

  const archiveTasksByStore = {};
  state.archive.forEach(t => {
    if (!archiveTasksByStore[t.store_id]) archiveTasksByStore[t.store_id] = [];
    archiveTasksByStore[t.store_id].push(t);
  });

  const queryLower = archiveSearchQuery.toLowerCase();
  const list = queryLower
    ? cityArchived.filter(s => storeMatchesSearch(s, archiveTasksByStore[s.id], queryLower))
    : cityArchived;

  if (countEl) {
    countEl.textContent = list.length;
    countEl.classList.toggle('hidden', list.length === 0);
  }
  if (!list.length) {
    box.innerHTML = renderEmpty(
      'search',
      'Ничего не найдено',
      `По запросу «${archiveSearchQuery}» в архиве ничего нет`,
      false,
      { text: 'Сбросить поиск', action: 'clear-archive-search', subtle: true }
    );
    return;
  }

  const showCityChip = canSwitchCities() && state.selectedCity === 'all';

  box.innerHTML = list.map(s => {
    const replacedCount = Math.max(state.archive.filter(t => t.store_id === s.id).length, Number((state.archiveTotals || {})[s.id]) || 0);
    const metaParts = [];
    if (s.archived_at) metaParts.push(`С ${s.archived_at}`);
    if (replacedCount) metaParts.push(`В истории: ${replacedCount}`);
    const hasAddr = Boolean((s.address || '').trim());
    const isMissingCity = canSwitchCities() && !s.city;
    const chipHtml = isMissingCity
      ? '<span class="store-city-chip is-missing">Без города</span>'
      : (showCityChip && s.city ? `<span class="store-city-chip">${esc(shortCityLabel(s.city))}</span>` : '');
    const noteHtml = (s.note || '').trim()
      ? `<span class="note-indicator" title="Есть заметка">${NOTE_ICON}</span>`
      : '';

    return `
      <div class="card store-card" data-action="open-store-detail" data-store-id="${esc(s.id)}">
        <div class="store-info">
          <div class="store-title">${esc(s.name)}${noteHtml}</div>
          ${(chipHtml || hasAddr) ? `<div class="store-sub">${chipHtml}${hasAddr ? esc(s.address) : ''}</div>` : ''}
          ${metaParts.length ? `<div class="task-card-date">${esc(metaParts.join(' · '))}</div>` : ''}
        </div>
        <button type="button" class="btn-sm btn-ghost" data-action="restore-store" data-store-id="${esc(s.id)}">Вернуть</button>
      </div>
    `;
  }).join('');
}

function updateDetailBottomBar(archived) {
  const showBar = Boolean(state.selectedStoreId) && !archived && state.storeTab === 'open';
  document.getElementById('detailBottomBar').classList.toggle('hidden', !showBar);
  document.getElementById('viewStoreDetail').classList.toggle('detail-with-bottom-bar', showBar);
}

function openStoreDetail(storeId, initialTab) {
  haptic('light');
  userTouchedTab = true;
  detailNoteExpandedStoreId = null;
  expandedViewersTaskIds.clear();
  state.selectedStoreId = storeId;
  const archived = isStoreArchived(storeId);
  state.storeTab = archived ? 'archive' : (initialTab === 'archive' ? 'archive' : 'open');

  document.getElementById('mainTopbar').classList.add('hidden');
  document.getElementById('mainBottomNav').classList.add('hidden');
  document.getElementById('archiveTopbar').classList.add('hidden');
  document.getElementById('viewStores').classList.add('hidden');
  document.getElementById('viewRoute').classList.add('hidden');
  document.getElementById('viewAdmin').classList.add('hidden');
  document.getElementById('viewProfile').classList.add('hidden');
  document.getElementById('viewArchive').classList.add('hidden');
  document.getElementById('viewStoreDetail').classList.remove('hidden');

  if (!isTelegramEnv) {
    document.getElementById('detailTopbar').classList.remove('hidden');
    if (!isCapacitorEnv) {
      try { history.pushState({ view: 'store', id: storeId }, ''); } catch (_) {}
    }
  } else {
    tg?.BackButton?.show();
  }

  renderStoreDetail();
  window.scrollTo(0, 0);
  syncDetailTopbarTitle();

  if (!isStoreArchived(storeId)) {
    markStoreTasksViewed(storeId);
  }
}

function syncDetailTopbarTitle() {
  const titleEl = document.getElementById('detailTopbarTitle');
  if (!titleEl) return;
  const visible = Boolean(state.selectedStoreId && !isTelegramEnv && window.scrollY > 42);
  titleEl.classList.toggle('is-visible', visible);
}

window.addEventListener('scroll', syncDetailTopbarTitle, { passive: true });

function openStoreActionsModal() {
  const store = findAnyStore(state.selectedStoreId);
  if (!store) return;
  haptic('light');
  const archived = isStoreArchived(store.id);
  const titleEl = document.getElementById('storeActionsTitle');
  const listEl = document.getElementById('storeActionsList');
  if (titleEl) titleEl.textContent = store.name || 'Магазин';
  if (listEl) {
    const rows = [];
    rows.push(`
      <button type="button" class="settings-row settings-row-btn settings-row-interactive" data-action="store-action-edit">
        <div class="settings-row-icon is-accent" aria-hidden="true">${EDIT_ICON}</div>
        <div class="settings-row-info">
          <div class="settings-row-title">Редактировать магазин</div>
          <div class="settings-row-sub">Название, адрес, город и заметка</div>
        </div>
      </button>
    `);
    if (archived) {
      rows.push(`<div class="settings-divider"></div>`);
      rows.push(`
        <button type="button" class="settings-row settings-row-btn settings-row-interactive" data-action="store-action-restore">
          <div class="settings-row-icon is-ok" aria-hidden="true">${RESTORE_ICON}</div>
          <div class="settings-row-info">
            <div class="settings-row-title">Восстановить магазин</div>
            <div class="settings-row-sub">Вернуть магазин в активный список</div>
          </div>
        </button>
      `);
      if (getCurrentUser().isAdmin) {
        rows.push(`<div class="settings-divider"></div>`);
        rows.push(`
          <button type="button" class="settings-row settings-row-btn settings-row-interactive" data-action="store-action-delete">
            <div class="settings-row-icon is-danger" aria-hidden="true">${TRASH_ICON}</div>
            <div class="settings-row-info">
              <div class="settings-row-title is-danger">Удалить магазин</div>
              <div class="settings-row-sub">Удалить вместе с открытыми делами</div>
            </div>
          </button>
        `);
      }
    } else {
      rows.push(`<div class="settings-divider"></div>`);
      rows.push(`
        <button type="button" class="settings-row settings-row-btn settings-row-interactive" data-action="store-action-archive">
          <div class="settings-row-icon" aria-hidden="true">${ARCHIVE_BOX_ICON}</div>
          <div class="settings-row-info">
            <div class="settings-row-title">В архив</div>
            <div class="settings-row-sub">Скрыть магазин, сохранив историю</div>
          </div>
        </button>
      `);
    }
    listEl.innerHTML = rows.join('');
  }
  openSheetModal('storeActionsModal');
}

function storeActionEdit() {
  closeModal('storeActionsModal');
  openEditStoreModal();
}

function storeActionArchive() {
  closeModal('storeActionsModal');
  archiveCurrentStore();
}

function storeActionRestore() {
  const id = state.selectedStoreId;
  closeModal('storeActionsModal');
  if (id) restoreStore(id);
}

function storeActionDelete() {
  const id = state.selectedStoreId;
  closeModal('storeActionsModal');
  if (id) deleteStorePermanently(id);
}

function closeStoreDetail(fromPopState = false) {
  if (!state.selectedStoreId) return;
  state.selectedStoreId = null;
  detailNoteExpandedStoreId = null;
  expandedViewersTaskIds.clear();

  document.getElementById('viewStoreDetail').classList.add('hidden');
  document.getElementById('detailBottomBar').classList.add('hidden');
  document.getElementById('detailTopbar').classList.add('hidden');
  applyTabUI();
  renderCityFilterBar();
  renderNavBadges();
  renderActiveTabView(false);

  if (!isTelegramEnv && !isCapacitorEnv && !fromPopState && history.state && history.state.view === 'store') {
    try { history.back(); } catch (_) {}
  }
}

function switchStoreTab(tab) {
  haptic('light');
  state.storeTab = tab;
  renderStoreDetail();
}

function renderMediaGridHtml(task) {
  const media = getTaskMedia(task);
  if (!media.length) return '';

  const gridClass = media.length === 1 ? 'count-1' : (media.length === 2 ? 'count-2' : 'count-3');
  const tiles = media.map((m, idx) => {
    const thumbSrc = localThumbUrls[m.id] || m.thumb || m.url;
    const uploadStatus = getMediaOutboxStatus(m.id);
    const statusOverlay = uploadStatus === 'failed'
      ? '<span class="media-tile-status failed">!</span>'
      : (uploadStatus === 'pending' ? '<span class="media-tile-status">↑</span>' : '');

    return `
      <div class="media-tile" data-action="open-lightbox" data-task-id="${esc(task.id)}" data-index="${idx}">
        <img src="${esc(thumbSrc)}" referrerpolicy="no-referrer" alt="${esc(task.part)}" loading="lazy" />
        ${statusOverlay}
      </div>
    `;
  }).join('');

  return `<div class="media-grid ${gridClass}">${tiles}</div>`;
}

function copyTextToClipboard(textToCopy, okMsg = 'Скопировано') {
  const clean = String(textToCopy || '');
  if (!clean) return;
  haptic('light');
  const fallbackCopy = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = clean;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(okMsg);
    } catch (_) {
      showToast('Не удалось скопировать');
    }
  };

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(clean)
      .then(() => showToast(okMsg))
      .catch(fallbackCopy);
  } else {
    fallbackCopy();
  }
}

function copyStoreAddress(storeId, e) {
  if (e) e.stopPropagation();
  const store = findAnyStore(storeId);
  const addr = String(store?.address || '').trim();
  if (!addr) return;

  const textToCopy = (/^https?:\/\//i.test(addr) || /^-?\d+\.\d+\s*,\s*-?\d+\.\d+$/.test(addr))
    ? addr
    : formatAddressWithCity(addr, store?.city);

  copyTextToClipboard(textToCopy, 'Адрес скопирован');
}

function buildTodayShiftSummaryData() {
  const me = getCurrentUser();
  const todayRu = getTodayDatePrefixRu();
  if (!todayRu) return { stores: [], tasks: [], dateRu: '' };

  const myRouteDone = getFilteredStores(getMyRouteStoresRaw()).filter(s => s.route_done);
  const visitedMap = {};
  const visitedStores = [];

  myRouteDone.forEach(s => {
    visitedMap[String(s.id)] = true;
    visitedStores.push({
      id: String(s.id),
      name: s.name || 'Магазин',
      time: extractTimeShort(s.route_done_at) || extractTimeShort(s.last_visit_at)
    });
  });

  // Добавляем магазины, где сегодня отмечен визит текущим пользователем вне маршрута
  getFilteredStores(state.stores).forEach(s => {
    if (visitedMap[String(s.id)]) return;
    const lvAt = String(s.last_visit_at || '').trim();
    if (!lvAt.startsWith(todayRu)) return;
    if (me.id && String(s.last_visit_by_id || '').trim() !== String(me.id)) return;
    visitedMap[String(s.id)] = true;
    visitedStores.push({
      id: String(s.id),
      name: s.name || 'Магазин',
      time: extractTimeShort(lvAt)
    });
  });

  const closedToday = state.archive.filter(t => {
    const repAt = String(t.replaced_at || '').trim();
    if (!repAt.startsWith(todayRu)) return false;
    const byId = String(t.replaced_by_id || '').trim();
    if (byId && me.id) return byId === String(me.id);
    return Boolean(visitedMap[String(t.store_id || '')]);
  });

  return {
    dateRu: todayRu,
    actor: me.name || '',
    stores: visitedStores,
    tasks: closedToday
  };
}

function copyShiftSummary() {
  const info = buildTodayShiftSummaryData();
  if (!info.stores.length && !info.tasks.length) {
    showToast('Сегодня ещё нет закрытых посещений или дел');
    return;
  }

  const cleanText = str => String(str || '').replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\s+/g, ' ').trim();
  const groupedOrder = [];
  const groupedByStore = {};

  const ensureGroup = (storeId, storeName) => {
    const key = String(storeId || '').trim() || storeName;
    if (!groupedByStore[key]) {
      groupedByStore[key] = { name: storeName || 'Магазин', items: [], hasPhotoReport: false };
      groupedOrder.push(key);
    }
    return groupedByStore[key];
  };

  [...info.tasks].reverse().forEach(t => {
    const st = findAnyStore(t.store_id);
    const stName = cleanText((st && st.name) || t.store_name) || 'Магазин';
    const grp = ensureGroup(t.store_id, stName);

    if (isVisitReportTask(t)) {
      const note = cleanText(t.resolution_note);
      if (note) {
        if (!grp.items.includes(note)) grp.items.push(note);
      } else {
        grp.hasPhotoReport = true;
      }
    } else {
      const part = cleanText(t.part);
      const note = cleanText(t.resolution_note);
      const piece = (part && note) ? `${part} (${note})` : (part || note);
      if (piece && !grp.items.includes(piece)) {
        grp.items.push(piece);
      }
    }
  });

  info.stores.forEach(s => {
    const stName = cleanText(s.name) || 'Магазин';
    ensureGroup(s.id, stName);
  });

  const joinItems = items => items.map((item, idx) => {
    if (idx === items.length - 1) return item;
    return /[.!?]$/.test(item) ? item : `${item}.`;
  }).join(' ');

  const lines = ['Обслужены сегодня:'];
  groupedOrder.forEach(key => {
    const grp = groupedByStore[key];
    if (grp.items.length) {
      lines.push(`• ${grp.name}: ${joinItems(grp.items)}`);
    } else if (grp.hasPhotoReport) {
      lines.push(`• ${grp.name}: Фотоотчёт`);
    } else {
      lines.push(`• ${grp.name}`);
    }
  });

  copyTextToClipboard(lines.join('\n'), 'Итог дня скопирован');
}

function renderProfileStats() {
  const sec = document.getElementById('profileStatsSection');
  if (!sec) return;
  const me = getCurrentUser();
  if (me.accessStatus !== 'ok') {
    sec.classList.add('hidden');
    return;
  }

  const todayMs = getTodayUtcMs();
  const isWithin7Days = dateStr => {
    const parsed = parseStoreDateParts(dateStr);
    if (!parsed) return false;
    const diff = Math.round((todayMs - parsed.dayUtcMs) / 86400000);
    return diff >= 0 && diff < 7;
  };

  const closed7d = state.archive.filter(t => {
    if (!isWithin7Days(t.replaced_at)) return false;
    if (me.id) return String(t.replaced_by_id || '').trim() === String(me.id);
    return true;
  }).length;

  const allKnownStores = [...state.stores, ...state.archivedStores];
  const visited7d = allKnownStores.filter(s => {
    if (!isWithin7Days(s.last_visit_at)) return false;
    if (me.id) return String(s.last_visit_by_id || '').trim() === String(me.id);
    return true;
  }).length;

  const scopedStores = getFilteredStores(state.stores);
  const freshStores = scopedStores.filter(s => getStoreVisitInfo(s).daysAgo < 7).length;
  const freshPct = scopedStores.length ? Math.round((freshStores / scopedStores.length) * 100) : null;

  const elClosed = document.getElementById('statClosed7d');
  const elVisited = document.getElementById('statVisited7d');
  const elFresh = document.getElementById('statFreshPct');
  const elFreshSub = document.getElementById('statFreshSub');
  if (elClosed) {
    elClosed.textContent = closed7d;
    elClosed.classList.toggle('is-zero', closed7d === 0);
  }
  if (elVisited) {
    elVisited.textContent = visited7d;
    elVisited.classList.toggle('is-zero', visited7d === 0);
  }
  if (elFresh) {
    elFresh.textContent = freshPct !== null ? `${freshPct}%` : '—';
    elFresh.className = 'profile-stat-val' + (freshPct === null ? ' is-zero' : (freshPct >= 80 ? ' is-ok' : ' is-warn'));
  }
  if (elFreshSub) {
    elFreshSub.textContent = scopedStores.length ? `До 7 дн. (${freshStores}/${scopedStores.length})` : 'До 7 дн.';
  }

  const copyBtn = document.getElementById('profileCopyShiftBtn');
  const copyTxt = document.getElementById('profileCopyShiftText');
  if (copyBtn && copyTxt) {
    const todayInfo = buildTodayShiftSummaryData();
    const hasToday = todayInfo.stores.length > 0 || todayInfo.tasks.length > 0;
    copyBtn.classList.toggle('hidden', !hasToday);
    if (hasToday) {
      copyTxt.textContent = `Скопировать итог дня (${todayInfo.stores.length} т. · ${todayInfo.tasks.length} дел)`;
    }
  }

  sec.classList.remove('hidden');
}

// === КОРОТКИЙ ОНБОРДИНГ ДЛЯ НОВИЧКОВ (3 СЛАЙДА) ===

const ONBOARDING_SLIDES = [
  {
    icon: ROUTE_ICON,
    tone: 'is-accent',
    title: 'Маршрут и магазины',
    points: [
      'Отмечай точки дня во вкладке <b>Маршрут</b> — коллеги сразу увидят, куда ты едешь.',
      'В <b>Магазинах</b> сверху всегда показаны срочные и проблемные, а фильтр <b>7+ дн.</b> выделяет точки без посещения больше недели.',
      'Кнопка <b>+</b> внизу справа быстро добавляет новый магазин.'
    ]
  },
  {
    icon: CAM_ICON,
    tone: 'is-ok',
    title: 'Проблемы, «Отчёт» и Фото-старт',
    points: [
      '<b>Решено</b> закрывает проблему в 1 тап (есть 4 секунды на отмену).',
      'Кнопка <b>Отчёт</b> внизу карточки сохраняет отчёт о посещении с фото в историю — даже если проблем нет.',
      'Нажми значок <b>камеры</b> в карточке магазина или на точке маршрута — снимок сразу откроет форму новой проблемы.'
    ]
  },
  {
    icon: EMPTY_ICONS.wifi,
    tone: 'is-warn',
    title: 'Без связи и на ярком солнце',
    points: [
      'Если пропал интернет, работай как обычно — капсула <b>В очереди</b> сохранит посещения, отчёты и фото и отправит их при появлении сети.',
      'В <b>Профиле</b> можно вручную включить <b>Светлую</b> тему для работы днём на улице.',
      'Фото в галерее закрываются свайпом вниз, а ошибочный снимок можно удалить кнопкой корзины.'
    ]
  }
];

let onboardingIndex = 0;

function isOnboardingDone() {
  try { return localStorage.getItem(ONBOARDING_DONE_KEY) === '1'; } catch (_) { return true; }
}

function markOnboardingDone() {
  try { localStorage.setItem(ONBOARDING_DONE_KEY, '1'); } catch (_) {}
}

function maybeShowOnboarding() {
  if (isOnboardingDone()) return;
  const me = getCurrentUser();
  if (!me.id || me.accessStatus !== 'ok') return;
  if (needsStandaloneLogin() || isAnyOverlayOpen()) return;
  setTimeout(() => {
    if (!isOnboardingDone() && !needsStandaloneLogin() && !isAnyOverlayOpen()) {
      openOnboardingModal(false);
    }
  }, 450);
}

function openOnboardingModal(fromProfile = false) {
  if (fromProfile) haptic('light');
  onboardingIndex = 0;
  renderOnboardingSlide();
  openSheetModal('onboardingModal');
}

function renderOnboardingSlide() {
  const slide = ONBOARDING_SLIDES[onboardingIndex] || ONBOARDING_SLIDES[0];
  const total = ONBOARDING_SLIDES.length;

  const pillEl = document.getElementById('onbStepPill');
  const bodyEl = document.getElementById('onbSlideBody');
  const dotsEl = document.getElementById('onbDots');
  const prevBtn = document.getElementById('onbPrevBtn');
  const nextBtn = document.getElementById('onbNextBtn');

  if (pillEl) pillEl.textContent = `${onboardingIndex + 1} из ${total}`;
  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="onb-icon-circle ${slide.tone}" aria-hidden="true">${slide.icon}</div>
      <div class="onb-title">${esc(slide.title)}</div>
      <ul class="onb-points">
        ${slide.points.map(p => `<li>${p}</li>`).join('')}
      </ul>
    `;
  }
  if (dotsEl) {
    dotsEl.innerHTML = ONBOARDING_SLIDES.map((_, idx) =>
      `<span class="onb-dot ${idx === onboardingIndex ? 'active' : ''}"></span>`
    ).join('');
  }
  if (prevBtn) prevBtn.classList.toggle('hidden', onboardingIndex === 0);
  if (nextBtn) nextBtn.textContent = onboardingIndex === total - 1 ? 'Понятно' : 'Далее';
}

function stepOnboarding(delta) {
  haptic('light');
  const next = onboardingIndex + delta;
  if (next < 0) return;
  if (next >= ONBOARDING_SLIDES.length) {
    finishOnboarding();
    return;
  }
  onboardingIndex = next;
  renderOnboardingSlide();
}

function finishOnboarding() {
  haptic('light');
  markOnboardingDone();
  closeSheetModal('onboardingModal', false);
}

function closeOnboardingModal(e) {
  if (!e || e.target.id === 'onboardingModal') {
    finishOnboarding();
  }
}

function handleDetailVisitAction() {
  const store = findAnyStore(state.selectedStoreId);
  if (!store || isStoreArchived(store.id)) return;
  const route = getStoreRouteMeta(store);
  if (route.inRoute && route.isMine && !route.isDone) {
    completeStoreVisit(store.id);
  } else {
    markStoreVisit(store.id);
  }
}

function renderStoreDetail() {
  const store = findAnyStore(state.selectedStoreId);
  if (!store) { closeStoreDetail(); return; }

  const archived = isStoreArchived(store.id);
  const hasAddress = Boolean((store.address || '').trim());
  const storeNote = (store.note || '').trim();
  const route = getStoreRouteMeta(store);
  const visit = getStoreVisitInfo(store);
  const openTasks = state.openTasks
    .filter(t => t.store_id === store.id)
    .sort((a, b) => Number(b.urgent) - Number(a.urgent));
  const storeArchive = state.archive.filter(t => t.store_id === store.id);

  const topbarTitleEl = document.getElementById('detailTopbarTitle');
  if (topbarTitleEl) topbarTitleEl.textContent = store.name || '';

  const topbarCityEl = document.getElementById('detailTopbarCity');
  if (topbarCityEl) {
    if (store.city) {
      topbarCityEl.textContent = shortCityLabel(store.city);
      topbarCityEl.classList.remove('hidden');
    } else {
      topbarCityEl.classList.add('hidden');
    }
  }

  document.getElementById('detailArchivedBanner').classList.toggle('hidden', !archived);
  document.getElementById('detailName').textContent = store.name;

  const subParts = [];
  if (store.city && canSwitchCities() && isTelegramEnv) subParts.push(store.city);
  subParts.push(hasAddress ? store.address : 'Адрес не указан');
  const detailSubEl = document.getElementById('detailSub');
  if (detailSubEl) {
    if (hasAddress) {
      detailSubEl.innerHTML = `
        <div class="detail-address-row">
          <button type="button" class="detail-address-pill" data-action="open-yandex-maps" data-store-id="${esc(store.id)}" title="Открыть в Яндекс Картах">
            <span class="detail-address-pin" aria-hidden="true">${YMAP_PIN_ICON}</span>
            <span class="detail-address-text">${esc(subParts.join(' · '))}</span>
            <span class="detail-address-ext" aria-hidden="true">${EXT_ARROW_ICON}</span>
          </button>
          <button type="button" class="detail-address-copy-btn" data-action="copy-store-address" data-store-id="${esc(store.id)}" title="Скопировать адрес" aria-label="Скопировать адрес">${COPY_ICON}</button>
        </div>
      `;
    } else {
      detailSubEl.innerHTML = `<span class="detail-address-empty">Адрес не указан</span>`;
    }
  }

  // Строка последнего визита под названием (разделяем закрытие дела и завершённый визит по маршруту)
  const visitLineEl = document.getElementById('detailVisitLine');
  if (visitLineEl) {
    if (archived) {
      visitLineEl.classList.add('hidden');
      visitLineEl.innerHTML = '';
    } else if (route.inRoute && route.isMine && !route.isDone && visit.hasVisit && visit.daysAgo === 0) {
      const timeOnly = extractTimeShort(store.last_visit_at);
      const pendingText = timeOnly
        ? `Активность сегодня в ${timeOnly} · посещение по маршруту не завершено`
        : 'Активность сегодня · посещение по маршруту не завершено';
      visitLineEl.className = 'detail-visit-line is-route-pending';
      visitLineEl.innerHTML = `${CLOCK_ICON}<span>${esc(pendingText)}</span>`;
      visitLineEl.classList.remove('hidden');
    } else {
      const visitText = visit.byName ? `${visit.detailMain} · ${visit.byName}` : visit.detailMain;
      visitLineEl.className = `detail-visit-line ${visit.tone}`;
      visitLineEl.innerHTML = `${CLOCK_ICON}<span>${esc(visitText)}</span>`;
      visitLineEl.classList.remove('hidden');
    }
  }

  const noteBox = document.getElementById('detailStoreNote');
  const noteTextEl = document.getElementById('detailStoreNoteText');
  const noteChevron = document.getElementById('detailStoreNoteChevron');
  if (storeNote && noteBox && noteTextEl) {
    noteTextEl.textContent = storeNote;
    noteBox.classList.remove('hidden', 'is-collapsible', 'is-collapsed');
    noteBox.classList.add('is-collapsed');
    const isLongNote = noteTextEl.clientHeight > 0
      ? (noteTextEl.scrollHeight > noteTextEl.clientHeight + 2)
      : (storeNote.split(/\r?\n/).length > 2 || storeNote.length > 95);
    const isExpanded = detailNoteExpandedStoreId === store.id;
    noteBox.classList.toggle('is-collapsible', isLongNote);
    noteBox.classList.toggle('is-collapsed', isLongNote && !isExpanded);
    if (noteChevron) noteChevron.classList.toggle('hidden', !isLongNote);
  } else if (noteBox) {
    noteBox.classList.add('hidden');
    noteBox.classList.remove('is-collapsible', 'is-collapsed');
    if (noteChevron) noteChevron.classList.add('hidden');
  }

  // Единая компактная панель смены: Визит + Маршрут в одну строку
  const shiftBar = document.getElementById('detailShiftBar');
  if (shiftBar) {
    if (archived) {
      shiftBar.classList.add('hidden');
      shiftBar.innerHTML = '';
    } else if (route.inRoute && route.isMine && route.isDone) {
      const doneTime = extractTimeShort(store.route_done_at);
      const doneText = doneTime ? `Посещение в ${doneTime}` : 'Посещение завершено';
      shiftBar.innerHTML = `
        <div class="shift-main-status is-done">
          ${CHECK_ICON}
          <span>${esc(doneText)}</span>
        </div>
        <button type="button" class="shift-route-btn is-done" data-action="reopen-store-visit" data-store-id="${esc(store.id)}">
          <span>Вернуть</span>
        </button>
      `;
      shiftBar.classList.remove('hidden');
    } else if (route.inRoute && route.isMine) {
      shiftBar.innerHTML = `
        <button type="button" class="shift-main-btn is-primary" data-action="detail-visit-action">
          ${CHECK_ICON}
          <span>Завершить посещение</span>
        </button>
        <button type="button" class="shift-route-btn is-mine" data-action="toggle-store-route" data-store-id="${esc(store.id)}" title="Убрать из маршрута">
          ${ROUTE_ICON}
          <span>В маршруте</span>
        </button>
      `;
      shiftBar.classList.remove('hidden');
    } else {
      const isTodayVisit = visit.hasVisit && visit.daysAgo === 0;
      const visitBtnClass = isTodayVisit ? 'shift-main-btn is-subtle' : 'shift-main-btn is-visit';
      const visitLabel = isTodayVisit ? 'Обновить посещение' : 'Отметить посещение';

      let routeBtnClass = 'shift-route-btn is-plan';
      let routeBtnIcon = ROUTE_ICON;
      let routeBtnLabel = 'В маршрут';
      let routeBtnTitle = 'Добавить в маршрут на сегодня';

      if (route.inRoute && !route.isMine) {
        const shortOwner = String(route.ownerName || 'СПВ').trim().split(/\s+/)[0] || route.ownerName;
        routeBtnClass = route.isDone ? 'shift-route-btn is-other-done' : 'shift-route-btn is-other';
        routeBtnIcon = USER_ICON;
        routeBtnLabel = shortOwner;
        routeBtnTitle = route.isDone
          ? `Сегодня посетил: ${route.ownerName} — нажми, чтобы забрать`
          : `Сегодня в маршруте: ${route.ownerName} — нажми, чтобы забрать`;
      }

      shiftBar.innerHTML = `
        <button type="button" class="${visitBtnClass}" data-action="detail-visit-action">
          ${CHECK_ICON}
          <span>${esc(visitLabel)}</span>
        </button>
        <button type="button" class="${routeBtnClass}" data-action="toggle-store-route" data-store-id="${esc(store.id)}" title="${esc(routeBtnTitle)}">
          ${routeBtnIcon}
          <span>${esc(routeBtnLabel)}</span>
        </button>
      `;
      shiftBar.classList.remove('hidden');
    }
  }

  document.getElementById('storeTabOpen').textContent = `Активные (${openTasks.length})`;
  const totalStoreArchive = Math.max(storeArchive.length, Number((state.archiveTotals || {})[store.id]) || 0);
  document.getElementById('storeTabArchive').textContent = `История (${totalStoreArchive})`;
  document.getElementById('storeTabOpen').classList.toggle('active', state.storeTab === 'open');
  document.getElementById('storeTabArchive').classList.toggle('active', state.storeTab === 'archive');
  document.getElementById('storeOpenView').classList.toggle('hidden', state.storeTab !== 'open');
  document.getElementById('storeArchiveView').classList.toggle('hidden', state.storeTab !== 'archive');
  updateDetailBottomBar(archived);

  const tasksBox = document.getElementById('detailTasks');
  if (!openTasks.length) {
    const showFinishPrompt = Boolean(
      !archived &&
      promptCompleteVisitStoreIds.has(String(store.id)) &&
      route.inRoute &&
      route.isMine &&
      !route.isDone
    );
    if (showFinishPrompt) {
      tasksBox.innerHTML = `
        <div class="visit-finish-prompt">
          <div class="visit-finish-prompt-head">
            <div class="visit-finish-prompt-icon">${CHECK_ICON}</div>
            <div class="visit-finish-prompt-info">
              <div class="visit-finish-prompt-title">Все дела закрыты</div>
              <div class="visit-finish-prompt-sub">Если осмотр закончен — можно завершить посещение</div>
            </div>
            <button type="button" class="visit-finish-dismiss" data-action="dismiss-visit-finish" title="Скрыть" aria-label="Скрыть">×</button>
          </div>
          <button type="button" class="visit-finish-cta" data-action="complete-store-visit" data-store-id="${esc(store.id)}">
            ${CHECK_ICON}
            <span>Завершить посещение</span>
          </button>
        </div>
      `;
    } else {
      tasksBox.innerHTML = renderEmpty(
        'check',
        'Проблем нет',
        archived ? '' : 'Можешь оставить отчёт о посещении или сообщить о проблеме кнопками внизу',
        true
      );
    }
  } else {
    tasksBox.innerHTML = openTasks.map(t => {
      const viewers = Array.isArray(t.viewed_by) ? t.viewed_by : [];
      const syncStatus = getTaskOutboxStatus(t.id);
      const syncBadge = syncStatus === 'failed'
        ? `<div class="task-sync-flag">Не отправлено — проверь связь</div>`
        : (syncStatus === 'pending' ? `<div class="task-sync-flag pending">Отправляется...</div>` : '');

      const mediaGridHtml = renderMediaGridHtml(t);

      const canEditTask = t.kind !== 'admin' || getCurrentUser().isAdmin;
      const headerActionsHtml = !archived
        ? `<div class="task-header-actions">
             <button type="button" class="icon-btn" data-action="trigger-existing-task-media" data-task-id="${esc(t.id)}" title="Добавить фото" aria-label="Добавить фото">${CAM_ICON}</button>
             ${canEditTask ? `<button type="button" class="icon-btn" data-action="open-edit-task" data-task-id="${esc(t.id)}" title="${t.kind === 'admin' ? 'Изменить задачу' : 'Изменить проблему'}" aria-label="${t.kind === 'admin' ? 'Изменить задачу' : 'Изменить проблему'}">${EDIT_ICON}</button>` : ''}
           </div>`
        : '';

      const pillParts = [];
      if (t.urgent) pillParts.push('<span class="status-pill is-urgent">Срочно</span>');
      if (t.kind === 'admin') pillParts.push('<span class="status-pill is-admin-task">Задача</span>');
      const urgentPillHtml = pillParts.length ? `<div class="status-pills-row">${pillParts.join('')}</div>` : '';

      let viewersInlineHtml = '';
      if (!viewers.length) {
        viewersInlineHtml = `<span class="task-viewers-inline is-unseen">${EYE_ICON}<span>Не просмотрено</span></span>`;
      } else if (viewers.length === 1) {
        viewersInlineHtml = `<span class="task-viewers-inline">${EYE_ICON}<span>${esc(viewers[0].name)}</span></span>`;
      } else if (expandedViewersTaskIds.has(t.id)) {
        viewersInlineHtml = `<button type="button" class="task-viewers-btn" data-action="toggle-task-viewers" data-task-id="${esc(t.id)}">${EYE_ICON}<span>${esc(viewers.map(v => v.name).join(', '))}</span></button>`;
      } else {
        const myUid = String(getCurrentUser().id || '').trim();
        const colleagues = myUid ? viewers.filter(v => String(v.id || '').trim() !== myUid) : viewers;
        const primaryViewer = colleagues.length ? colleagues[colleagues.length - 1] : viewers[0];
        const firstName = String(primaryViewer.name || '').trim().split(/\s+/)[0] || primaryViewer.name;
        const restCount = viewers.length - 1;
        viewersInlineHtml = `<button type="button" class="task-viewers-btn" data-action="toggle-task-viewers" data-task-id="${esc(t.id)}">${EYE_ICON}<span>${esc(firstName)} <span class="viewers-more-hint">и ещё ${restCount}</span></span></button>`;
      }

      const actionsHtml = !archived
        ? `<div class="task-actions">
             <button type="button" class="btn-confirm" data-action="complete-task" data-task-id="${esc(t.id)}">${t.kind === 'admin' ? 'Выполнено' : 'Решено'}</button>
             <button type="button" class="btn-complete-report" data-action="open-complete-report" data-task-id="${esc(t.id)}" title="Закрыть с фото и комментарием">${REPORT_ICON}<span>Отчёт</span></button>
           </div>`
        : '';

      return `
        <div class="card task-card ${t.urgent ? 'card-urgent' : ''}" id="taskCard_${esc(t.id)}">
          <div class="task-card-header">
            <div class="task-card-info">
              ${urgentPillHtml}
              <div class="task-card-title">${esc(t.part)}</div>
              ${t.note ? `<div class="task-card-note">${esc(t.note)}</div>` : ''}
              <div class="task-meta-line">
                <span>${esc(t.created_at)}</span>
                ${viewersInlineHtml}
              </div>
              ${syncBadge}
            </div>
            ${headerActionsHtml}
          </div>
          ${mediaGridHtml}
          ${actionsHtml}
        </div>
      `;
    }).join('');
  }

  const archiveBox = document.getElementById('detailArchive');
  if (!storeArchive.length) {
    archiveBox.innerHTML = renderEmpty('archive', 'История пуста', 'Отчёты о посещениях, решённые проблемы и задачи появятся здесь');
  } else {
    archiveBox.innerHTML = storeArchive.map(t => {
      const media = getTaskMedia(t);
      let thumbHtml = '';
      const isRep = isVisitReportTask(t);
      if (media.length) {
        const resultIdx = media.findIndex(m => m.role === 'result');
        const showIdx = resultIdx !== -1 ? resultIdx : 0;
        const shown = media[showIdx];
        const src = localThumbUrls[shown.id] || shown.thumb || shown.url;
        const roleBadgeHtml = (!isRep && resultIdx !== -1)
          ? '<span class="archive-media-role">После</span>'
          : '';
        thumbHtml = `
          <div class="archive-thumb-wrap" data-action="open-lightbox" data-task-id="${esc(t.id)}" data-index="${showIdx}">
            <img src="${esc(src)}" referrerpolicy="no-referrer" alt="Фото" />
            ${roleBadgeHtml}
            ${media.length > 1 ? `<span class="archive-media-count">+${media.length - 1}</span>` : ''}
          </div>
        `;
      }

      const doneBy = t.replaced_by_name || '';
      const metaParts = [t.replaced_at];
      if (doneBy) metaParts.push(doneBy);

      if (isRep) {
        const reportText = t.resolution_note || t.part || 'Отчёт о посещении';
        return `
          <div class="card archive-row">
            ${thumbHtml}
            <div class="store-info">
              <span class="status-pill is-report">Отчёт</span>
              <div class="task-card-title" style="font-size: 15px;">${esc(reportText)}</div>
              <div class="task-card-date">${esc(metaParts.filter(Boolean).join(' · '))}</div>
            </div>
            ${!archived ? `<button type="button" class="btn-sm btn-ghost" data-action="delete-visit-report" data-task-id="${esc(t.id)}">Удалить</button>` : ''}
          </div>
        `;
      }

      const resNoteHtml = t.resolution_note
        ? `<div class="archive-resolution-note"><span>Итог:</span> ${esc(t.resolution_note)}</div>`
        : '';

      return `
        <div class="card archive-row">
          ${thumbHtml}
          <div class="store-info">
            <span class="status-pill is-done">${t.kind === 'admin' ? 'Выполнено' : 'Решено'}</span>
            <div class="task-card-title" style="font-size: 15px;">${esc(t.part)}</div>
            ${t.note ? `<div class="task-card-note">${esc(t.note)}</div>` : ''}
            ${resNoteHtml}
            <div class="task-card-date">${esc(metaParts.filter(Boolean).join(' · '))}</div>
          </div>
          ${!archived ? `<button type="button" class="btn-sm btn-ghost" data-action="restore-task" data-task-id="${esc(t.id)}">Вернуть</button>` : ''}
        </div>
      `;
    }).join('');

    const missingCount = totalStoreArchive - storeArchive.length;
    if (missingCount > 0 && !loadedFullArchiveStoreIds.has(store.id)) {
      const isLoadingThis = loadingStoreArchiveId === store.id;
      archiveBox.innerHTML += `
        <button type="button" class="btn-load-more-archive" data-action="load-full-archive" data-store-id="${esc(store.id)}" ${isLoadingThis ? 'disabled' : ''}>
          ${isLoadingThis ? 'Загружаю историю...' : `Показать всю историю (ещё ${missingCount})`}
        </button>
      `;
    }
  }


}

let loadingStoreArchiveId = null;

async function loadFullStoreArchive(storeId) {
  if (!storeId || loadingStoreArchiveId) return;
  haptic('light');
  loadingStoreArchiveId = storeId;
  renderStoreDetail();

  try {
    const me = getCurrentUser();
    const authFields = getAuthPayloadFields();
    if (!authFields.init_data && !authFields.session_token && me.id) {
      authFields.user_id = me.id;
    }
    const res = await fetchWithTimeout(API_URL, {
      method: 'POST',
      body: JSON.stringify({
        action: 'storeArchive',
        store_id: storeId,
        ...authFields
      })
    }, 18000);
    const data = await res.json();
    if (data && data.auth_required) {
      handleServerAuthRequired(data.error);
      return;
    }
    if (data && data.ok && Array.isArray(data.archive)) {
      const incoming = data.archive.map(normalizeTask);
      const otherStores = state.archive.filter(t => String(t.store_id) !== String(storeId));
      state.archive = [...incoming, ...otherStores];
      if (!state.archiveTotals) state.archiveTotals = {};
      state.archiveTotals[storeId] = incoming.length;
      loadedFullArchiveStoreIds.add(storeId);
      saveCache();
    } else {
      showToast((data && data.error) ? data.error : 'Не удалось загрузить историю');
    }
  } catch (_) {
    showToast('Нет связи — не удалось загрузить историю');
  } finally {
    loadingStoreArchiveId = null;
    if (state.selectedStoreId === storeId) renderStoreDetail();
  }
}

function canDeleteTaskMediaItem(taskId, mediaItem) {
  if (!taskId || !mediaItem || !mediaItem.id) return false;
  const task = state.openTasks.find(t => t.id === taskId) || state.archive.find(t => t.id === taskId);
  if (!task) return false;
  if (isStoreArchived(task.store_id)) return false;
  if (task.kind === 'admin' && mediaItem.role !== 'result' && !getCurrentUser().isAdmin) return false;
  return true;
}

function deleteTaskSingleMedia(taskId, mediaId) {
  if (isActionDebounced('del_media_' + mediaId, 500)) return;
  const task = state.openTasks.find(t => t.id === taskId) || state.archive.find(t => t.id === taskId);
  if (!task || !mediaId) return;
  const curMedia = getTaskMedia(task);
  const targetItem = curMedia.find(m => String(m.id) === String(mediaId));
  if (!targetItem || !canDeleteTaskMediaItem(taskId, targetItem)) return;

  haptic('medium');
  const nextMedia = curMedia.filter(m => String(m.id) !== String(mediaId));
  task.media = nextMedia;
  task.photo_url = nextMedia.length ? nextMedia[0].url : '';
  delete localThumbUrls[mediaId];

  // Если фото ещё ждёт отправки в outbox — убираем прямо из очереди
  const outIdx = outbox.findIndex(item => item.payload && item.payload.action === 'addTaskMedia' && String(item.payload.media_id) === String(mediaId));
  if (outIdx !== -1) {
    outbox.splice(outIdx, 1);
    saveOutbox();
    saveCache();
    renderAll();
    showToast('Фото удалено');
    return;
  }

  // Если фото было в отложенном Undo-закрытии — убираем из extraActions
  if (pendingCompletions[taskId] && Array.isArray(pendingCompletions[taskId].extraActions)) {
    const beforeLen = pendingCompletions[taskId].extraActions.length;
    pendingCompletions[taskId].extraActions = pendingCompletions[taskId].extraActions.filter(
      ex => !(ex && ex.payload && String(ex.payload.media_id) === String(mediaId))
    );
    if (pendingCompletions[taskId].extraActions.length !== beforeLen) {
      saveCache();
      renderAll();
      showToast('Фото удалено');
      return;
    }
  }

  saveCache();
  renderAll();
  showToast('Фото удалено');
  queueAction({
    action: 'removeTaskMedia',
    task_id: taskId,
    media_id: mediaId
  }, `Удаление фото: ${task.part}`);
}

// === МОДАЛКИ МАГАЗИНА ===

function renderModalCityPicker() {
  const wrap = document.getElementById('storeCityWrap');
  const box = document.getElementById('storeCityPills');
  if (!wrap || !box) return;

  if (!canSwitchCities()) {
    wrap.classList.add('hidden');
    box.innerHTML = '';
    return;
  }

  const cities = getAllowedCities();
  if (!modalSelectedCity || !cities.includes(modalSelectedCity)) {
    modalSelectedCity = cities[0] || DEFAULT_CITIES[0];
  }

  box.innerHTML = cities.map(c => `
    <button type="button" class="city-choice-btn ${modalSelectedCity === c ? 'active' : ''}" data-action="pick-modal-city" data-city="${esc(c)}">
      ${esc(c)}
    </button>
  `).join('');
  wrap.classList.remove('hidden');
}

function pickModalCity(city) {
  haptic('light');
  modalSelectedCity = city;
  renderModalCityPicker();
}

function openStoreModal() {
  const me = getCurrentUser();
  if (me.accessStatus !== 'ok') {
    showToast('Сначала нужно назначить город');
    return;
  }

  haptic('light');
  storeModalMode = 'add';
  const cities = getAllowedCities();
  if (canSwitchCities()) {
    modalSelectedCity = (state.selectedCity !== 'all' && cities.includes(state.selectedCity))
      ? state.selectedCity
      : (cities[0] || DEFAULT_CITIES[0]);
  } else {
    modalSelectedCity = me.city || '';
  }

  document.getElementById('storeModalTitle').textContent = 'Новый магазин';
  document.getElementById('saveStoreBtn').textContent = 'Сохранить магазин';
  document.getElementById('storeNameInput').value = '';
  document.getElementById('storeAddrInput').value = '';
  document.getElementById('storeNoteInput').value = '';
  document.getElementById('modalArchiveWrap').classList.add('hidden');
  renderModalCityPicker();
  captureModalSnapshot('storeModal');

  openSheetModal('storeModal');
  setTimeout(() => {
    if (document.getElementById('storeModal')?.classList.contains('open')) {
      document.getElementById('storeNameInput')?.focus();
    }
  }, 280);
}

function openEditStoreModal() {
  const store = findAnyStore(state.selectedStoreId);
  if (!store) return;
  haptic('light');
  storeModalMode = 'edit';
  const me = getCurrentUser();
  modalSelectedCity = store.city || (canSwitchCities() ? (getAllowedCities()[0] || DEFAULT_CITIES[0]) : me.city);

  document.getElementById('storeModalTitle').textContent = 'Редактировать магазин';
  document.getElementById('saveStoreBtn').textContent = 'Сохранить изменения';
  document.getElementById('storeNameInput').value = store.name || '';
  document.getElementById('storeAddrInput').value = store.address || '';
  document.getElementById('storeNoteInput').value = store.note || '';
  document.getElementById('modalArchiveWrap').classList.toggle('hidden', isStoreArchived(store.id));
  renderModalCityPicker();
  captureModalSnapshot('storeModal');

  openSheetModal('storeModal');
}

function requestCloseModal(modalId, fromSwipe = false) {
  if (isModalDirty(modalId)) {
    const bg = document.getElementById(modalId);
    const modal = bg && bg.querySelector('.modal');
    if (bg) bg.style.background = '';
    if (modal) modal.style.transform = '';
    confirmDialog('Закрыть без сохранения изменений?', () => {
      delete modalInitialSnapshots[modalId];
      closeSheetModal(modalId, false);
    }, { okText: 'Закрыть', danger: true });
    return;
  }
  delete modalInitialSnapshots[modalId];
  closeSheetModal(modalId, fromSwipe);
  if (modalId === 'routePickerModal') {
    flushPendingRoutePicker();
  }
}

function closeModal(modalId, e, fromSwipe = false) {
  if (e) {
    if (e.target.id !== modalId) return;
    requestCloseModal(modalId, false);
    return;
  }
  if (fromSwipe) {
    requestCloseModal(modalId, true);
    return;
  }
  delete modalInitialSnapshots[modalId];
  closeSheetModal(modalId, false);
  if (modalId === 'routePickerModal') {
    flushPendingRoutePicker();
  }
}

function saveStore() {
  if (isActionDebounced('save_store', 500)) return;
  const name = document.getElementById('storeNameInput').value.trim();
  const address = document.getElementById('storeAddrInput').value.trim();
  const note = document.getElementById('storeNoteInput').value.trim();
  if (!name) { showToast('Введи название магазина'); return; }

  const me = getCurrentUser();
  const city = canSwitchCities() ? modalSelectedCity : (me.city || '');

  haptic('medium');
  closeModal('storeModal');

  if (storeModalMode === 'edit') {
    const id = state.selectedStoreId;
    const target = findAnyStore(id);
    if (target) {
      target.name = name;
      target.address = address;
      target.note = note;
      if (city) target.city = city;
      saveCache();
      renderAll();
    }
    showToast(offlineToast('Изменения сохранены'));
    queueAction({ action: 'editStore', store_id: id, name, address, city, note }, `Магазин: ${name}`);
  } else {
    const id = makeId('st');
    state.stores.push({
      id,
      name,
      address,
      city,
      note,
      created_at: nowLocalStr(),
      status: 'active',
      archived_at: ''
    });
    saveCache();
    showToast(offlineToast('Магазин добавлен'));
    openStoreDetail(id);
    queueAction({ action: 'addStore', id, name, address, city, note }, `Новый магазин: ${name}`);
  }
}

function archiveCurrentStore() {
  const store = findAnyStore(state.selectedStoreId);
  if (!store) return;
  const msg = `Перенести «${store.name}» в архив? Его история сохранится.`;

  confirmDialog(msg, () => {
    haptic('medium');
    const id = store.id;
    closeModal('storeModal');
    state.stores = state.stores.filter(s => s.id !== id);
    state.archivedStores.unshift({
      ...store,
      status: 'archived',
      archived_at: nowLocalStr(),
      route_date: '',
      route_user_id: '',
      route_user_name: '',
      route_order: 0,
      route_done: false,
      route_done_at: ''
    });
    saveCache();
    closeStoreDetail();
    showToast('Магазин перенесён в архив');
    queueAction({ action: 'archiveStore', store_id: id }, `В архив: ${store.name}`);
  }, { okText: 'В архив' });
}

function restoreStore(storeId, e) {
  if (e) e.stopPropagation();
  if (isActionDebounced('restore_store_' + storeId, 500)) return;
  const store = state.archivedStores.find(s => s.id === storeId);
  if (!store) return;

  haptic('medium');
  state.archivedStores = state.archivedStores.filter(s => s.id !== storeId);
  state.stores.push({ ...store, status: 'active', archived_at: '' });
  saveCache();
  if (state.selectedStoreId === storeId) state.storeTab = 'open';
  renderAll();
  showToast('Магазин восстановлен');
  queueAction({ action: 'restoreStore', store_id: storeId }, `Восстановление: ${store.name}`);
}

function deleteStorePermanently(storeId) {
  if (!getCurrentUser().isAdmin) {
    showToast('Только администратор может удалять магазины');
    return;
  }
  const store = findAnyStore(storeId);
  const msg = `Удалить «${store ? store.name : 'магазин'}» навсегда?`;
  confirmDialog(msg, () => {
    haptic('heavy');
    closeStoreDetail();
    state.archivedStores = state.archivedStores.filter(s => s.id !== storeId);
    state.openTasks = state.openTasks.filter(t => t.store_id !== storeId);
    saveCache();
    renderAll();
    showToast('Магазин удалён');
    queueAction({ action: 'deleteStore', store_id: storeId }, `Удаление: ${store ? store.name : 'магазин'}`);
  }, { okText: 'Удалить', danger: true });
}

// === МОДАЛКА ЗАЯВКИ (ДОБАВИТЬ / РЕДАКТИРОВАТЬ) ===

function renderModalMediaGrid() {
  const grid = document.getElementById('taskMediaGrid');
  if (!grid) return;

  if (!modalMediaItems.length) {
    grid.classList.add('hidden');
    grid.innerHTML = '';
    return;
  }

  grid.classList.remove('hidden');
  grid.innerHTML = modalMediaItems.map((m, idx) => {
    const thumbSrc = localThumbUrls[m.id] || m.thumb || m.url;
    return `
      <div class="modal-media-item">
        <img src="${esc(thumbSrc)}" referrerpolicy="no-referrer" alt="Фото" />
        <button type="button" class="modal-media-remove" data-action="remove-modal-media" data-index="${idx}">×</button>
      </div>
    `;
  }).join('');
}

function removeModalMedia(idx) {
  haptic('light');
  modalMediaItems.splice(idx, 1);
  renderModalMediaGrid();
}

// === ЕДИНЫЙ ВЫБОР ФОТО: КАМЕРА ИЛИ ГАЛЕРЕЯ ===

function pickMedia(kind, source, id = '') {
  haptic('light');
  activeMediaPickTarget = { kind, id: String(id || '') };
  let inputId = 'unifiedGalleryMultiInput';
  if (source === 'camera') {
    inputId = 'unifiedCameraInput';
  } else if (kind === 'bulk') {
    inputId = 'unifiedGallerySingleInput';
  }
  const input = document.getElementById(inputId);
  if (!input) return;
  input.value = '';
  input.click();
}

function openPhotoSourceModal(target, opts = {}) {
  haptic('light');
  photoSourcePendingTarget = target;
  const titleEl = document.getElementById('photoSourceTitle');
  const subEl = document.getElementById('photoSourceSub');
  const camSubEl = document.getElementById('photoSourceCamSub');
  const galSubEl = document.getElementById('photoSourceGalSub');

  if (titleEl) titleEl.textContent = opts.title || 'Добавить фото';
  if (subEl) {
    const subText = String(opts.sub || '').trim();
    subEl.textContent = subText;
    subEl.classList.toggle('hidden', !subText);
  }
  if (camSubEl) camSubEl.textContent = opts.camSub || 'Открыть камеру и снять сейчас';
  if (galSubEl) galSubEl.textContent = opts.galSub || 'Загрузить готовые фото с телефона';

  openSheetModal('photoSourceModal');
}

function closePhotoSourceModal(e) {
  if (!e || e.target.id === 'photoSourceModal') {
    photoSourcePendingTarget = null;
    closeSheetModal('photoSourceModal', false);
  }
}

function choosePhotoSource(source) {
  const target = photoSourcePendingTarget;
  photoSourcePendingTarget = null;
  closeSheetModal('photoSourceModal', false);
  if (!target) return;
  // Синхронный вызов внутри клика — обязателен для Android WebView / iOS Safari / Telegram
  pickMedia(target.kind, source, target.id);
}

async function handleUnifiedMediaInputChange(e) {
  const files = e.target.files ? Array.from(e.target.files) : [];
  e.target.value = '';
  const target = activeMediaPickTarget;
  activeMediaPickTarget = null;
  if (!files.length || !target) return;

  if (target.kind === 'task') {
    await handleTaskMediaFiles(files);
  } else if (target.kind === 'complete') {
    await handleCompleteMediaFiles(files);
  } else if (target.kind === 'visitReport') {
    await handleVisitReportMediaFiles(files);
  } else if (target.kind === 'bulk') {
    await handleBulkPhotoFiles(files);
  } else if (target.kind === 'existing') {
    await handleExistingTaskMediaFiles(target.id, files);
  } else if (target.kind === 'photoStart') {
    await handlePhotoStartFiles(target.id, files);
  }
}

function triggerPhotoStart(storeId, e) {
  if (e) e.stopPropagation();
  const targetId = storeId || state.selectedStoreId;
  if (!targetId) return;
  const st = findAnyStore(targetId);
  openPhotoSourceModal(
    { kind: 'photoStart', id: String(targetId) },
    {
      title: 'Фото-старт проблемы',
      sub: (st && String(targetId) !== String(state.selectedStoreId || '')) ? st.name : '',
      camSub: 'Снять сейчас и сразу описать проблему',
      galSub: 'Прикрепить готовые снимки с телефона'
    }
  );
}

async function handlePhotoStartFiles(targetStoreId, files) {
  const sid = targetStoreId || state.selectedStoreId;
  if (!files || !files.length || !sid) return;

  const takeCount = Math.min(files.length, MAX_TASK_MEDIA);
  showToast(takeCount > 1 ? `Сжимаю фото (${takeCount})...` : 'Сжимаю фото...');
  const added = await preparePhotoFiles(files, MAX_TASK_MEDIA);
  if (!added.length) return;

  openAddTaskModal({ storeId: sid, initialMedia: added });
}

function openAddTaskModal(options = null) {
  haptic('light');
  taskModalMode = 'add';
  editingTaskId = null;
  taskModalTargetStoreId = (options && options.storeId) ? options.storeId : state.selectedStoreId;
  modalMediaItems = [];

  const targetStore = findAnyStore(taskModalTargetStoreId);
  const storeSubEl = document.getElementById('taskModalStoreSub');
  if (storeSubEl) {
    const showStoreSub = Boolean(targetStore && String(taskModalTargetStoreId) !== String(state.selectedStoreId || ''));
    storeSubEl.textContent = showStoreSub ? targetStore.name : '';
    storeSubEl.classList.toggle('hidden', !showStoreSub);
  }

  document.getElementById('taskModalTitle').textContent = 'Новая проблема';
  document.getElementById('saveTaskBtn').textContent = 'Добавить';
  document.getElementById('partInput').placeholder = 'Что случилось или что нужно? *';
  document.getElementById('partInput').value = '';
  document.getElementById('noteInput').value = '';
  document.getElementById('urgentInput').checked = false;
  document.getElementById('modalDeleteTaskWrap').classList.add('hidden');

  // Снимаем снапшот до прикрепления фото из «Фото-старта», чтобы случайный свайп не потерял снимок
  captureModalSnapshot('taskModal');
  if (options && Array.isArray(options.initialMedia) && options.initialMedia.length) {
    modalMediaItems = [...options.initialMedia];
  }
  renderModalMediaGrid();

  openSheetModal('taskModal');
  setTimeout(() => {
    if (document.getElementById('taskModal')?.classList.contains('open')) {
      document.getElementById('partInput')?.focus();
    }
  }, 280);
}

function openEditTaskModal(taskId) {
  const task = state.openTasks.find(t => t.id === taskId);
  if (!task) return;
  const isTask = task.kind === 'admin';
  if (isTask && !getCurrentUser().isAdmin) {
    showToast('Только администратор может изменять задачи руководителя');
    return;
  }
  haptic('light');
  taskModalMode = 'edit';
  editingTaskId = taskId;
  modalMediaItems = getTaskMedia(task).map(m => ({ ...m, isNew: false }));

  document.getElementById('taskModalStoreSub')?.classList.add('hidden');
  document.getElementById('taskModalTitle').textContent = isTask ? 'Изменить задачу' : 'Изменить проблему';
  document.getElementById('saveTaskBtn').textContent = 'Сохранить';
  document.getElementById('partInput').placeholder = isTask ? 'Что нужно сделать? *' : 'Что случилось или что нужно? *';
  document.getElementById('partInput').value = task.part || '';
  document.getElementById('noteInput').value = task.note || '';
  document.getElementById('urgentInput').checked = Boolean(task.urgent);
  const delBtn = document.getElementById('deleteTaskBtn');
  if (delBtn) delBtn.textContent = isTask ? 'Удалить задачу' : 'Удалить проблему';
  document.getElementById('modalDeleteTaskWrap').classList.remove('hidden');
  renderModalMediaGrid();
  captureModalSnapshot('taskModal');

  openSheetModal('taskModal');
}

async function handleTaskMediaFiles(files) {
  if (!files || !files.length) return;
  const remaining = MAX_TASK_MEDIA - modalMediaItems.length;
  if (remaining <= 0) {
    showToast(`Максимум ${MAX_TASK_MEDIA} фото на проблему`);
    return;
  }

  const takeCount = Math.min(files.length, remaining);
  showToast(takeCount > 1 ? `Сжимаю фото (${takeCount})...` : 'Сжимаю фото...');
  await withMediaCompressingLock('saveTaskBtn', async () => {
    const added = await preparePhotoFiles(files, remaining);
    if (added.length) {
      modalMediaItems.push(...added);
      renderModalMediaGrid();
    }
  });
}

function saveTask() {
  if (mediaCompressingCount > 0) { showToast('Дождись сжатия фото...'); return; }
  if (isActionDebounced('save_task', 500)) return;
  const part = document.getElementById('partInput').value.trim();
  if (!part) { showToast('Опиши проблему'); return; }

  const note = document.getElementById('noteInput').value.trim();
  const urgent = document.getElementById('urgentInput').checked;
  const newMedia = modalMediaItems.filter(m => m.isNew);
  const keepExistingIds = modalMediaItems.filter(m => !m.isNew).map(m => m.id);
  const me = getCurrentUser();

  const uiMediaList = modalMediaItems.map(m => ({
    id: m.id,
    type: 'image',
    url: m.url,
    thumb: m.thumb,
    file_id: m.file_id || ''
  }));

  closeModal('taskModal');
  haptic('medium');

  let targetTaskId = editingTaskId;

  if (taskModalMode === 'edit' && editingTaskId) {
    const task = state.openTasks.find(t => t.id === editingTaskId);
    if (task) {
      task.part = part;
      task.note = note;
      task.urgent = urgent;
      task.media = uiMediaList;
      task.photo_url = uiMediaList.length ? uiMediaList[0].url : '';
      saveCache();
      renderAll();
    }

    queueAction({
      action: 'editTask',
      task_id: editingTaskId,
      part,
      note,
      urgent,
      keep_media_ids: keepExistingIds,
      user_id: me.id,
      user_name: me.name
    }, `Правка: ${part}`);

    showToast(offlineToast(newMedia.length ? `Сохраняю и загружаю фото (${newMedia.length})...` : 'Изменения сохранены'));
  } else {
    const storeId = taskModalTargetStoreId || state.selectedStoreId;
    if (!storeId) { showToast('Не выбран магазин'); return; }
    targetTaskId = makeId('tk');
    const store = findAnyStore(storeId);
    const ts = nowLocalStr();

    state.openTasks.push({
      id: targetTaskId,
      store_id: storeId,
      store_name: store ? store.name : '',
      part,
      note,
      urgent,
      status: 'open',
      created_at: ts,
      photo_url: uiMediaList.length ? uiMediaList[0].url : '',
      media: uiMediaList,
      viewed_by: me.id ? [{ id: me.id, name: me.name || 'СПВ', at: ts }] : [],
      replaced_by_id: '',
      replaced_by_name: ''
    });
    promptCompleteVisitStoreIds.delete(String(storeId));
    if (state.selectedStoreId === storeId) {
      state.storeTab = 'open';
    }
    saveCache();
    renderAll();

    queueAction({
      action: 'addTask',
      id: targetTaskId,
      store_id: storeId,
      store_name: store ? store.name : '',
      part,
      note,
      urgent,
      user_id: me.id,
      user_name: me.name
    }, `Проблема: ${part}`);

    showToast(offlineToast(newMedia.length ? `Добавлено, загружаю фото (${newMedia.length})...` : 'Проблема добавлена'));
  }

  newMedia.forEach((m, idx) => {
    queueAction({
      action: 'addTaskMedia',
      task_id: targetTaskId,
      media_id: m.id,
      media_type: 'image',
      mime_type: m.mime_type,
      file_base64: m.file_base64
    }, `Фото ${idx + 1}: ${part}`);
  });

  modalMediaItems = [];
  editingTaskId = null;
  taskModalTargetStoreId = null;
}

function deleteCurrentTask() {
  if (!editingTaskId) return;
  const taskId = editingTaskId;
  const task = state.openTasks.find(t => t.id === taskId);
  const isTask = Boolean(task && task.kind === 'admin');
  if (isTask && !getCurrentUser().isAdmin) {
    showToast('Только администратор может удалять задачи руководителя');
    return;
  }
  const msg = isTask
    ? 'Удалить задачу без сохранения в историю?'
    : 'Удалить проблему без сохранения в историю?';

  confirmDialog(msg, () => {
    haptic('heavy');
    closeModal('taskModal');
    editingTaskId = null;
    modalMediaItems = [];
    state.openTasks = state.openTasks.filter(t => t.id !== taskId);
    saveCache();
    renderAll();
    showToast(isTask ? 'Задача удалена' : 'Проблема удалена');
    queueAction({ action: 'deleteTask', task_id: taskId }, `Удаление: ${task ? task.part : (isTask ? 'задача' : 'проблема')}`);
  }, { okText: 'Удалить', danger: true });
}

function triggerExistingTaskMedia(taskId) {
  if (!taskId) return;
  const task = state.openTasks.find(t => t.id === taskId);
  openPhotoSourceModal(
    { kind: 'existing', id: String(taskId) },
    {
      title: 'Добавить фото',
      sub: task ? task.part : '',
      camSub: 'Открыть камеру и снять сейчас',
      galSub: 'Загрузить готовые снимки с телефона'
    }
  );
}

async function handleExistingTaskMediaFiles(taskId, files) {
  if (!files || !files.length || !taskId) return;
  const existingTask = state.openTasks.find(t => t.id === taskId);
  const currentCount = existingTask ? getTaskMedia(existingTask).length : 0;
  const remaining = MAX_TASK_MEDIA - currentCount;
  if (remaining <= 0) {
    showToast(`Максимум ${MAX_TASK_MEDIA} фото на проблему`);
    return;
  }

  const takeCount = Math.min(files.length, remaining);
  showToast(takeCount > 1 ? `Сжимаю фото (${takeCount})...` : 'Сжимаю фото...');
  const added = await preparePhotoFiles(files, remaining);
  if (!added.length) return;

  const task = state.openTasks.find(t => t.id === taskId);
  if (task) {
    if (!Array.isArray(task.media)) task.media = getTaskMedia(task);
    added.forEach(m => {
      task.media.push({
        id: m.id,
        type: 'image',
        url: m.url,
        thumb: m.thumb,
        file_id: ''
      });
    });
    if (!task.photo_url && task.media.length) task.photo_url = task.media[0].url;
    saveCache();
    renderAll();
  }

  added.forEach((m, idx) => {
    queueAction({
      action: 'addTaskMedia',
      task_id: taskId,
      media_id: m.id,
      media_type: 'image',
      mime_type: m.mime_type,
      file_base64: m.file_base64
    }, `Фото ${idx + 1}: ${task ? task.part : 'проблема'}`);
  });
}

function undoCompleteTask(taskId) {
  const entry = pendingCompletions[taskId];
  if (!entry) return;

  clearTimeout(entry.timer);
  delete pendingCompletions[taskId];
  haptic('light');

  const hadInArchive = state.archive.some(t => t.id === taskId);
  state.archive = state.archive.filter(t => t.id !== taskId);
  if (hadInArchive && state.archiveTotals && state.archiveTotals[entry.originalTask.store_id] > 0) {
    state.archiveTotals[entry.originalTask.store_id]--;
  }
  if (!state.openTasks.some(t => t.id === taskId)) {
    const insertIdx = Math.min(entry.originalIndex, state.openTasks.length);
    state.openTasks.splice(insertIdx, 0, entry.originalTask);
  }
  promptCompleteVisitStoreIds.delete(String(entry.originalTask.store_id));
  if (entry.prevVisit) {
    const parentStore = state.stores.find(s => s.id === entry.originalTask.store_id);
    if (parentStore) {
      parentStore.last_visit_at = entry.prevVisit.last_visit_at;
      parentStore.last_visit_by_id = entry.prevVisit.last_visit_by_id;
      parentStore.last_visit_by_name = entry.prevVisit.last_visit_by_name;
    }
  }

  saveCache();
  renderAll();
  showToast('Отменено');
}

function renderCompleteMediaGrid() {
  const grid = document.getElementById('completeMediaGrid');
  if (!grid) return;

  if (!completeReportMediaItems.length) {
    grid.classList.add('hidden');
    grid.innerHTML = '';
    return;
  }
  grid.classList.remove('hidden');
  grid.innerHTML = completeReportMediaItems.map((m, idx) => {
    const thumbSrc = localThumbUrls[m.id] || m.thumb || m.url;
    return `
      <div class="modal-media-item">
        <img src="${esc(thumbSrc)}" referrerpolicy="no-referrer" alt="Фото результата" />
        <button type="button" class="modal-media-remove" data-action="remove-complete-media" data-index="${idx}">×</button>
      </div>
    `;
  }).join('');
}

function removeCompleteMedia(idx) {
  haptic('light');
  completeReportMediaItems.splice(idx, 1);
  renderCompleteMediaGrid();
}

function renderVisitReportMediaGrid() {
  const grid = document.getElementById('visitReportMediaGrid');
  if (!grid) return;

  if (!visitReportMediaItems.length) {
    grid.classList.add('hidden');
    grid.innerHTML = '';
    return;
  }

  grid.classList.remove('hidden');
  grid.innerHTML = visitReportMediaItems.map((m, idx) => {
    const thumbSrc = localThumbUrls[m.id] || m.thumb || m.url;
    return `
      <div class="modal-media-item">
        <img src="${esc(thumbSrc)}" referrerpolicy="no-referrer" alt="Фото отчёта" />
        <button type="button" class="modal-media-remove" data-action="remove-visit-report-media" data-index="${idx}">×</button>
      </div>
    `;
  }).join('');
}

function removeVisitReportMedia(idx) {
  haptic('light');
  visitReportMediaItems.splice(idx, 1);
  renderVisitReportMediaGrid();
}

function openVisitReportModal(storeId) {
  const targetStoreId = storeId || state.selectedStoreId;
  const store = findAnyStore(targetStoreId);
  if (!store || isStoreArchived(store.id)) return;
  haptic('light');

  visitReportStoreId = store.id;
  visitReportMediaItems = [];

  const nameEl = document.getElementById('visitReportStoreName');
  const noteEl = document.getElementById('visitReportNoteInput');
  const routeWrap = document.getElementById('visitReportCompleteRouteWrap');
  const routeInput = document.getElementById('visitReportCompleteRouteInput');

  if (nameEl) nameEl.textContent = store.name || '';
  if (noteEl) noteEl.value = '';

  const route = getStoreRouteMeta(store);
  const canCompleteRoute = Boolean(route.inRoute && route.isMine && !route.isDone);
  if (routeWrap) routeWrap.classList.toggle('hidden', !canCompleteRoute);
  if (routeInput) routeInput.checked = canCompleteRoute;

  renderVisitReportMediaGrid();
  captureModalSnapshot('visitReportModal');
  openSheetModal('visitReportModal');
  setTimeout(() => {
    if (document.getElementById('visitReportModal')?.classList.contains('open')) {
      noteEl?.focus();
    }
  }, 260);
}

async function handleVisitReportMediaFiles(files) {
  if (!files || !files.length) return;
  const remaining = MAX_TASK_MEDIA - visitReportMediaItems.length;
  if (remaining <= 0) {
    showToast(`Максимум ${MAX_TASK_MEDIA} фото в отчёте`);
    return;
  }

  const takeCount = Math.min(files.length, remaining);
  showToast(takeCount > 1 ? `Сжимаю фото (${takeCount})...` : 'Сжимаю фото...');
  await withMediaCompressingLock('visitReportSubmitBtn', async () => {
    const added = await preparePhotoFiles(files, remaining);
    if (added.length) {
      added.forEach(m => { m.role = 'result'; });
      visitReportMediaItems.push(...added);
      renderVisitReportMediaGrid();
    }
  });
}

function submitVisitReport() {
  if (mediaCompressingCount > 0) { showToast('Дождись сжатия фото...'); return; }
  if (isActionDebounced('submit_visit_report', 500)) return;
  const storeId = visitReportStoreId || state.selectedStoreId;
  const store = findAnyStore(storeId);
  if (!store) return;

  const noteText = String(document.getElementById('visitReportNoteInput')?.value || '').trim();
  const reportMedia = [...visitReportMediaItems];
  if (!noteText && !reportMedia.length) {
    showToast('Напиши, что сделали, или прикрепи фото');
    return;
  }

  const route = getStoreRouteMeta(store);
  const routeCheckEl = document.getElementById('visitReportCompleteRouteInput');
  const shouldCompleteRoute = Boolean(route.inRoute && route.isMine && !route.isDone && routeCheckEl && routeCheckEl.checked);

  visitReportStoreId = null;
  visitReportMediaItems = [];
  closeModal('visitReportModal');
  haptic('medium');

  const me = getCurrentUser();
  const ts = nowLocalStr();
  const reportId = makeId('vr');

  const uiMedia = reportMedia.map(m => ({
    id: m.id,
    type: 'image',
    url: m.url,
    thumb: m.thumb,
    file_id: '',
    role: 'result'
  }));

  if (!state.archiveTotals) state.archiveTotals = {};
  state.archiveTotals[store.id] = (Number(state.archiveTotals[store.id]) || 0) + 1;
  state.archive.unshift({
    id: reportId,
    store_id: store.id,
    store_name: store.name || '',
    part: 'Отчёт о посещении',
    note: '',
    urgent: false,
    status: 'replaced',
    created_at: ts,
    replaced_at: ts,
    photo_url: uiMedia.length ? uiMedia[0].url : '',
    media: uiMedia,
    viewed_by: me.id ? [{ id: me.id, name: me.name || 'СПВ', at: ts }] : [],
    replaced_by_id: me.id || '',
    replaced_by_name: me.name || '',
    kind: 'part',
    batch_id: '',
    resolution_note: noteText
  });

  store.last_visit_at = ts;
  store.last_visit_by_id = me.id || '';
  store.last_visit_by_name = me.name || '';
  if (shouldCompleteRoute) {
    store.route_done = true;
    store.route_done_at = ts;
    promptCompleteVisitStoreIds.delete(String(store.id));
  }

  if (state.selectedStoreId === store.id) {
    state.storeTab = 'archive';
  }
  saveCache();
  renderAll();

  showToast(offlineToast(
    reportMedia.length
      ? `Отчёт сохранён, загружаю фото (${reportMedia.length})...`
      : (shouldCompleteRoute ? 'Отчёт сохранён · посещение завершено' : 'Отчёт сохранён')
  ));

  // addTask + completeTask (+ completeVisit) склеиваются в один batch-запрос на сервере
  queueAction({
    action: 'addTask',
    id: reportId,
    store_id: store.id,
    store_name: store.name || '',
    part: 'Отчёт о посещении',
    note: '',
    urgent: false,
    user_id: me.id,
    user_name: me.name
  }, `Отчёт: ${store.name}`);

  queueAction({
    action: 'completeTask',
    task_id: reportId,
    resolution_note: noteText,
    user_id: me.id,
    user_name: me.name
  }, `Отчёт: ${store.name}`);

  if (shouldCompleteRoute) {
    queueAction({
      action: 'completeVisit',
      store_id: store.id,
      user_id: me.id,
      user_name: me.name
    }, `Посещение: ${store.name}`);
  }

  reportMedia.forEach((m, idx) => {
    queueAction({
      action: 'addTaskMedia',
      task_id: reportId,
      media_id: m.id,
      file_base64: m.file_base64,
      role: 'result',
      user_id: me.id,
      user_name: me.name
    }, `Фото отчёта ${idx + 1}: ${store.name}`);
  });
}

function deleteVisitReport(reportId) {
  if (!reportId || isActionDebounced('del_vr_' + reportId, 400)) return;
  const idx = state.archive.findIndex(t => t.id === reportId);
  if (idx === -1) return;
  const report = state.archive[idx];
  confirmDialog('Удалить этот отчёт о посещении из истории?', () => {
    haptic('heavy');
    const curIdx = state.archive.findIndex(t => t.id === reportId);
    if (curIdx !== -1) {
      state.archive.splice(curIdx, 1);
      if (state.archiveTotals && state.archiveTotals[report.store_id] > 0) {
        state.archiveTotals[report.store_id]--;
      }
    }
    saveCache();
    renderAll();
    showToast('Отчёт удалён');
    queueAction({ action: 'deleteTask', task_id: reportId }, 'Удаление отчёта');
  }, { okText: 'Удалить', danger: true });
}

function openCompleteReportModal(taskId) {
  const task = state.openTasks.find(t => t.id === taskId);
  if (!task) return;
  haptic('light');

  completeReportTaskId = taskId;
  completeReportMediaItems = [];
  const isLeaderTask = task.kind === 'admin';

  const titleEl = document.getElementById('completeReportTitle');
  const nameEl = document.getElementById('completeReportTaskName');
  const noteEl = document.getElementById('completeNoteInput');
  const submitBtn = document.getElementById('completeReportSubmitBtn');

  if (titleEl) titleEl.textContent = 'Закрыть с отчётом';
  if (nameEl) nameEl.textContent = task.part || '';
  if (noteEl) noteEl.value = '';
  if (submitBtn) submitBtn.textContent = isLeaderTask ? 'Выполнено' : 'Решено';

  renderCompleteMediaGrid();
  captureModalSnapshot('completeReportModal');
  openSheetModal('completeReportModal');
}

async function handleCompleteMediaFiles(files) {
  if (!files || !files.length) return;
  const remaining = MAX_TASK_MEDIA - completeReportMediaItems.length;
  if (remaining <= 0) {
    showToast(`Максимум ${MAX_TASK_MEDIA} фото в отчёте`);
    return;
  }

  const takeCount = Math.min(files.length, remaining);
  showToast(takeCount > 1 ? `Сжимаю фото (${takeCount})...` : 'Сжимаю фото...');
  await withMediaCompressingLock('completeReportSubmitBtn', async () => {
    const added = await preparePhotoFiles(files, remaining);
    if (added.length) {
      added.forEach(m => { m.role = 'result'; });
      completeReportMediaItems.push(...added);
      renderCompleteMediaGrid();
    }
  });
}

function submitCompleteReport() {
  if (mediaCompressingCount > 0) { showToast('Дождись сжатия фото...'); return; }
  if (isActionDebounced('submit_report', 500)) return;
  const taskId = completeReportTaskId;
  if (!taskId) return;

  const resolutionNote = String(document.getElementById('completeNoteInput')?.value || '').trim();
  const resultMedia = [...completeReportMediaItems];

  completeReportTaskId = null;
  completeReportMediaItems = [];
  closeModal('completeReportModal');

  completeTask(taskId, null, { resolutionNote, resultMedia });
}

function completeTask(taskId, btnEl, reportOptions = null) {
  if (completingTaskIds.has(taskId)) return;
  const idx = state.openTasks.findIndex(t => t.id === taskId);
  if (idx === -1) return;

  completingTaskIds.add(taskId);
  Object.keys(pendingCompletions).forEach(otherId => {
    if (otherId !== taskId) commitPendingCompletion(otherId);
  });

  const me = getCurrentUser();
  const isLeaderTask = state.openTasks[idx]?.kind === 'admin';
  const resolutionNote = reportOptions && reportOptions.resolutionNote
    ? String(reportOptions.resolutionNote).trim()
    : '';
  const resultMedia = (reportOptions && Array.isArray(reportOptions.resultMedia))
    ? reportOptions.resultMedia
    : [];

  haptic('medium');

  if (btnEl) {
    btnEl.classList.add('is-done');
    btnEl.textContent = isLeaderTask ? '✓ Выполнено' : '✓ Решено';
    btnEl.disabled = true;
  }

  const cardEl = document.getElementById('taskCard_' + taskId);
  if (cardEl) {
    cardEl.style.maxHeight = cardEl.offsetHeight + 'px';
    cardEl.offsetHeight;
    cardEl.classList.add('is-completing');
  }

  setTimeout(() => {
    completingTaskIds.delete(taskId);
    const curIdx = state.openTasks.findIndex(t => t.id === taskId);
    if (curIdx === -1) return;

    const originalTask = {
      ...state.openTasks[curIdx],
      media: getTaskMedia(state.openTasks[curIdx]).map(m => ({ ...m }))
    };
    state.openTasks.splice(curIdx, 1);

    const doneAt = nowLocalStr();
    const combinedMedia = [
      ...originalTask.media,
      ...resultMedia.map(m => ({
        id: m.id,
        type: 'image',
        url: m.url,
        thumb: m.thumb,
        file_id: '',
        role: 'result'
      }))
    ];

    if (!state.archiveTotals) state.archiveTotals = {};
    state.archiveTotals[originalTask.store_id] = (Number(state.archiveTotals[originalTask.store_id]) || 0) + 1;
    state.archive.unshift({
      ...originalTask,
      status: 'replaced',
      replaced_at: doneAt,
      replaced_by_id: me.id,
      replaced_by_name: me.name || '',
      resolution_note: resolutionNote,
      media: combinedMedia,
      photo_url: combinedMedia.length ? combinedMedia[0].url : ''
    });

    const parentStore = state.stores.find(s => s.id === originalTask.store_id);
    let prevVisit = null;
    if (parentStore) {
      prevVisit = {
        last_visit_at: parentStore.last_visit_at || '',
        last_visit_by_id: parentStore.last_visit_by_id || '',
        last_visit_by_name: parentStore.last_visit_by_name || ''
      };
      parentStore.last_visit_at = doneAt;
      parentStore.last_visit_by_id = me.id;
      parentStore.last_visit_by_name = me.name || '';

      const remainingOpenForStore = state.openTasks.filter(t => t.store_id === parentStore.id).length;
      const parentRoute = getStoreRouteMeta(parentStore);
      if (remainingOpenForStore === 0 && parentRoute.inRoute && parentRoute.isMine && !parentRoute.isDone) {
        promptCompleteVisitStoreIds.add(String(parentStore.id));
      }
    }

    saveCache();
    renderAll();

    const payload = {
      action: 'completeTask',
      task_id: taskId,
      user_id: me.id,
      user_name: me.name,
      resolution_note: resolutionNote
    };
    const label = `Выполнено: ${originalTask.part}`;
    const extraActions = resultMedia.map((m, mIdx) => ({
      payload: {
        action: 'addTaskMedia',
        task_id: taskId,
        media_id: m.id,
        media_type: 'image',
        mime_type: m.mime_type || 'image/jpeg',
        role: 'result',
        file_base64: m.file_base64
      },
      label: `Фото итога ${mIdx + 1}: ${originalTask.part}`
    }));

    const timer = setTimeout(() => {
      commitPendingCompletion(taskId);
    }, 4000);

    pendingCompletions[taskId] = {
      timer,
      originalTask,
      originalIndex: curIdx,
      prevVisit,
      payload,
      label,
      extraActions
    };

    const baseMsg = originalTask.kind === 'admin' ? 'Задача выполнена' : 'Проблема решена';
    const toastMsg = resultMedia.length
      ? `${baseMsg} · фото загрузится`
      : baseMsg;

    showToast(toastMsg, {
      duration: 4000,
      actionText: 'Отменить',
      onAction: () => undoCompleteTask(taskId)
    });
  }, 220);
}

function restoreTask(taskId) {
  if (isActionDebounced('restore_task_' + taskId, 500)) return;
  if (pendingCompletions[taskId]) {
    hideToast();
    undoCompleteTask(taskId);
    return;
  }

  const idx = state.archive.findIndex(t => t.id === taskId);
  if (idx === -1) return;

  const task = state.archive[idx];
  haptic('light');
  promptCompleteVisitStoreIds.delete(String(task.store_id));
  state.archive.splice(idx, 1);
  if (state.archiveTotals && state.archiveTotals[task.store_id] > 0) {
    state.archiveTotals[task.store_id]--;
  }
  const cleanedMedia = getTaskMedia(task).filter(m => m.role !== 'result');
  state.openTasks.push({
    ...task,
    status: 'open',
    replaced_at: '',
    replaced_by_id: '',
    replaced_by_name: '',
    resolution_note: '',
    media: cleanedMedia,
    photo_url: cleanedMedia.length ? cleanedMedia[0].url : ''
  });
  saveCache();
  renderAll();
  showToast(offlineToast('Возвращено в активные'));

  queueAction({ action: 'restoreTask', task_id: taskId }, `Возврат: ${task.part}`);
}

// === PULL-TO-REFRESH (ПОТЯНУТЬ ВНИЗ ДЛЯ ОБНОВЛЕНИЯ) ===

const ptr = {
  startY: 0,
  pulling: false,
  ready: false,
  refreshing: false,
  threshold: 64
};

const ptrWrap = document.getElementById('ptrWrap');
const ptrIcon = document.getElementById('ptrIcon');
const ptrText = document.getElementById('ptrText');

function isAnyOverlayOpen() {
  return (
    needsStandaloneLogin() ||
    document.getElementById('photoLightbox').classList.contains('open') ||
    document.getElementById('photoSourceModal').classList.contains('open') ||
    document.getElementById('storeActionsModal').classList.contains('open') ||
    document.getElementById('storeModal').classList.contains('open') ||
    document.getElementById('visitReportModal').classList.contains('open') ||
    document.getElementById('completeReportModal').classList.contains('open') ||
    document.getElementById('taskModal').classList.contains('open') ||
    document.getElementById('citySwitchModal').classList.contains('open') ||
    document.getElementById('teamModal').classList.contains('open') ||
    document.getElementById('bulkDetailModal').classList.contains('open') ||
    document.getElementById('bulkTaskModal').classList.contains('open') ||
    document.getElementById('routePickerModal').classList.contains('open') ||
    document.getElementById('onboardingModal').classList.contains('open') ||
    document.getElementById('confirmModal').classList.contains('open')
  );
}

document.addEventListener('touchstart', e => {
  if (ptr.refreshing || routeDrag.active || isAnyOverlayOpen() || e.touches.length !== 1) return;
  if (window.scrollY <= 1) {
    ptr.startY = e.touches[0].clientY;
    ptr.pulling = true;
    ptr.ready = false;
  }
}, { passive: true });

document.addEventListener('touchmove', e => {
  if (!ptr.pulling || ptr.refreshing || e.touches.length !== 1) return;
  if (window.scrollY > 1) {
    ptr.pulling = false;
    ptrWrap.className = 'ptr-wrap';
    ptrWrap.style.height = '0px';
    return;
  }

  const dy = e.touches[0].clientY - ptr.startY;
  if (dy <= 6) {
    ptrWrap.style.height = '0px';
    ptrWrap.classList.remove('is-visible', 'is-ready');
    return;
  }

  const damped = Math.min(82, Math.pow(dy, 0.85));
  ptrWrap.classList.add('is-pulling', 'is-visible');
  ptrWrap.style.height = `${damped}px`;
  ptrIcon.innerHTML = PTR_ARROW_SVG;

  const nowReady = damped >= ptr.threshold;
  if (nowReady !== ptr.ready) {
    ptr.ready = nowReady;
    ptrWrap.classList.toggle('is-ready', nowReady);
    ptrText.textContent = nowReady ? 'Отпусти, чтобы обновить' : 'Потяни для обновления';
    if (nowReady) haptic('light');
  }
}, { passive: true });

document.addEventListener('touchend', async () => {
  if (!ptr.pulling) return;
  ptr.pulling = false;
  ptrWrap.classList.remove('is-pulling');

  if (ptr.ready) {
    ptr.ready = false;
    ptr.refreshing = true;
    ptrWrap.classList.remove('is-ready');
    ptrWrap.classList.add('is-visible', 'is-refreshing');
    ptrWrap.style.height = '54px';
    ptrIcon.innerHTML = PTR_SPIN_SVG;
    ptrText.textContent = 'Обновляю...';

    try {
      flushPendingRouteReorder();
      if (hasPendingCompletions()) flushAllPendingCompletions();
      if (outbox.length > 0) {
        await flushOutbox(true);
      } else {
        await loadData(true);
      }
    } finally {
      setTimeout(() => {
        ptr.refreshing = false;
        ptrWrap.className = 'ptr-wrap';
        ptrWrap.style.height = '0px';
        ptrIcon.innerHTML = PTR_ARROW_SVG;
        ptrText.textContent = 'Потяни для обновления';
      }, 260);
    }
  } else {
    ptrWrap.className = 'ptr-wrap';
    ptrWrap.style.height = '0px';
  }
});

// === СВАЙП ВНИЗ ДЛЯ ЗАКРЫТИЯ ШТОРОК И БЛОКИРОВКА СКРОЛЛА ФОНА ===

function initModalSwipeToClose() {
  const modalBgs = document.querySelectorAll('.modal-bg');
  if (!modalBgs.length) return;

  modalBgs.forEach(bg => {
    const modal = bg.querySelector('.modal');
    if (!modal) return;

    // Запрет прокрутки фона при касании затемнённой области
    bg.addEventListener('touchmove', e => {
      if (bg.classList.contains('open') && e.target === bg) {
        e.preventDefault();
      }
    }, { passive: false });

    let startX = 0;
    let startY = 0;
    let currentDy = 0;
    let startTime = 0;
    let tracking = false;
    let dragging = false;
    let startedOnHandle = false;

    modal.addEventListener('touchstart', e => {
      if (!bg.classList.contains('open') || e.touches.length !== 1) return;

      const target = e.target;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        tracking = false;
        return;
      }
      const innerList = target && target.closest('.route-picker-list, .bulk-scroll-body');
      if (innerList && innerList.scrollTop > 1) {
        tracking = false;
        return;
      }

      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      currentDy = 0;
      startTime = Date.now();
      startedOnHandle = Boolean(target && target.closest('.sheet-handle, h3'));
      tracking = true;
      dragging = false;
    }, { passive: true });

    modal.addEventListener('touchmove', e => {
      if (!tracking || !bg.classList.contains('open') || e.touches.length !== 1) return;

      const touch = e.touches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;

      if (!dragging) {
        const innerList = e.target && e.target.closest('.route-picker-list, .bulk-scroll-body');
        const canInnerScroll = Boolean(innerList && innerList.scrollHeight > innerList.clientHeight + 2);
        const canModalScroll = canInnerScroll || modal.scrollHeight > modal.clientHeight + 2;
        if (!canModalScroll && dy < -6 && Math.abs(dy) > Math.abs(dx)) {
          e.preventDefault();
          return;
        }

        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
          tracking = false;
          return;
        }

        const atTop = modal.scrollTop <= 1 && (!innerList || innerList.scrollTop <= 1);
        if (dy > 8 && Math.abs(dy) > Math.abs(dx) * 1.15 && (atTop || startedOnHandle)) {
          dragging = true;
          modal.classList.add('is-dragging');
          bg.classList.add('is-dragging');
        } else {
          return;
        }
      }

      e.preventDefault();
      currentDy = Math.max(0, dy);
      modal.style.transform = `translateY(${currentDy}px)`;

      const modalH = Math.max(220, modal.offsetHeight || 320);
      const progress = Math.min(1, currentDy / modalH);
      const alpha = (0.56 * (1 - progress * 0.72)).toFixed(3);
      bg.style.background = `rgba(8, 12, 20, ${alpha})`;
    }, { passive: false });

    const finishDrag = () => {
      if (!tracking) return;
      tracking = false;

      if (!dragging) return;
      dragging = false;

      modal.classList.remove('is-dragging');
      bg.classList.remove('is-dragging');

      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = currentDy / elapsed;
      const modalH = modal.offsetHeight || 320;
      const shouldClose = currentDy > 78 || (currentDy > 34 && velocity > 0.38) || currentDy > modalH * 0.26;

      if (shouldClose) {
        haptic('light');
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }

        if (bg.id === 'confirmModal') {
          modal.style.transform = 'translateY(100%)';
          closeConfirmModal(null, true);
        } else if (bg.id === 'onboardingModal') {
          modal.style.transform = 'translateY(100%)';
          markOnboardingDone();
          closeSheetModal('onboardingModal', true);
        } else if (bg.id === 'photoSourceModal') {
          modal.style.transform = 'translateY(100%)';
          photoSourcePendingTarget = null;
          closeSheetModal('photoSourceModal', true);
        } else if (isModalDirty(bg.id)) {
          modal.style.transform = '';
          bg.style.background = '';
          requestCloseModal(bg.id, false);
        } else {
          modal.style.transform = 'translateY(100%)';
          closeModal(bg.id, null, true);
        }
      } else {
        modal.style.transform = '';
        bg.style.background = '';
      }

      currentDy = 0;
    };

    modal.addEventListener('touchend', finishDrag, { passive: true });
    modal.addEventListener('touchcancel', finishDrag, { passive: true });
  });
}

function handleAppActiveState(isActive) {
  if (!isActive) {
    stopAutoSync();
    return;
  }
  if (needsStandaloneLogin()) return;
  if (hasRenderedData) {
    const todayIso = getActiveTodayIso();
    const hasExpired = state.stores.some(s => s.route_date && s.route_date !== todayIso);
    if (hasExpired) {
      state.stores = state.stores.map(normalizeStore);
      saveCache();
      renderAll();
    }
  }
  startAutoSync();
  triggerResumeSync();
}

document.addEventListener('visibilitychange', () => {
  handleAppActiveState(document.visibilityState === 'visible');
});

if (isCapacitorEnv && window.Capacitor?.Plugins?.App?.addListener) {
  window.Capacitor.Plugins.App.addListener('appStateChange', stateObj => {
    handleAppActiveState(Boolean(stateObj && stateObj.isActive));
  });
}

function initViewportKeyboardSync() {
  const applyVvh = () => {
    const vv = window.visualViewport;
    const h = vv ? Math.min(window.innerHeight || vv.height, vv.height) : window.innerHeight;
    if (h && h > 160) {
      document.documentElement.style.setProperty('--vvh', `${Math.round(h)}px`);
    }
  };
  applyVvh();
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', applyVvh);
  }
  window.addEventListener('resize', applyVvh);

  document.addEventListener('focusin', e => {
    const el = e.target;
    if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
    if (!el.closest('.modal')) return;
    setTimeout(() => {
      applyVvh();
      try {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } catch (_) {}
    }, 260);
  });
}

// Запуск приложения
(async function initApp() {
  initViewportKeyboardSync();
  initModalSwipeToClose();
  await loadOutbox();
  if (needsStandaloneLogin()) {
    if (hasLegacyStandaloneSession()) {
      if (outbox.length > 0) {
        await flushOutbox(true, { allowLegacyMigration: true });
      }
      showAuthScreen('Обновление безопасности ReCon — запроси новый код командой /code в боте');
    } else {
      showAuthScreen();
    }
    return;
  }

  hideAuthScreen();
  loadCache();
  renderOutboxBanner();
  if (outbox.length > 0) {
    flushOutbox(true);
  } else {
    loadData(false);
  }
  startAutoSync();
  initPushNotifications(false);
})();
