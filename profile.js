// === АВТОРИЗАЦИЯ, ПРОФИЛЬ, СТАТИСТИКА, КОПИРОВАНИЕ И ОНБОРДИНГ ReCon (v2.4.4) ===

import {
  API_URL, CACHE_KEY, ONBOARDING_DONE_KEY, applyServerData,
  bumpSessionEpoch, cleanupLocalThumbUrls, clearAdminPrefs, clearAllPendingTimers,
  clearPushTokenOnServer, closeConfirmModal, closeSheetModal, confirmDialog, esc,
  fetchWithTimeout, findAnyStore, flushAllPendingCompletions, flushOutbox,
  formatAddressWithCity, getActiveTodayIso, getAuthPayloadFields, getCurrentUser,
  getPushPlugin, getSavedAuthToken, getSavedAuthUserId, getThemePref,
  getUserScheduleDates, handleServerAuthRequired, haptic,
  hasFailedOutboxItems, hasPendingCompletions, hasRunnableOutboxItems, hasValidTelemostUrl,
  hideToast, initPushNotifications, isCapacitorEnv, isRealAdmin,
  isTelegramEnv, loadData, loadedFullArchiveStoreIds, localThumbUrls,
  needsStandaloneLogin, openSheetModal, saveCache, saveOutbox,
  sentViewTaskIds, setAuthExpiredFlag, setSavedAuthToken, setSavedAuthUserId, setThemePref,
  showToast, startAutoSync, state, stopAutoSync,
  syncBodyModalLock, syncRuntime
} from './sync.js?v=2.4.4';
import {
  extractTimeShort, getFilteredStores, getMonthWorkDaysCount, getMyRouteStoresRaw,
  getStoreVisitInfo, getTodayDatePrefixRu, getTodayUtcMs, getUserInitials,
  isVisitReportTask, isWorkDayIso, parseStoreDateParts, pluralShifts
} from './domain.js?v=2.4.4';
import {
  ADMIN_GRID_ICON, CAM_ICON, CHECK_ICON, EMPTY_ICONS,
  PTR_SPIN_SVG, ROUTE_ICON, STORE_ICON, WIFI_OFF_ICON,
  completingTaskIds, expandedViewersTaskIds, isAnyOverlayOpen, markAllViewsDirty,
  promptCompleteVisitStoreIds, ui
} from './ui-state.js?v=2.4.4';
import { applyTabUI, flushRouteReorder } from './router.js?v=2.4.4';

// === ВХОД ПО КОДУ (APK / БРАУЗЕР) ===

function showAuthScreen(noticeMsg = '') {
  document.querySelectorAll('.modal-bg.open').forEach(el => {
    if (el.id) closeSheetModal(el.id, false);
  });
  const lb = document.getElementById('photoLightbox');
  if (lb) {
    lb.classList.remove('open');
    lb.style.background = '';
  }
  closeConfirmModal();
  syncBodyModalLock();
  ui.tgNotifySaving = false;
  ui.loadingStoreArchiveId = null;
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
  document.getElementById('storesAddBtn')?.classList.add('hidden');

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

function handleAuthCodeInput(el) {
  el.value = el.value.replace(/\D/g, '').slice(0, 6);
  const errEl = document.getElementById('authError');
  if (errEl) errEl.classList.add('hidden');
  if (el.value.length === 6 && !ui.authSubmitting) {
    el.blur();
    submitLoginCode();
  }
}

async function submitLoginCode() {
  if (ui.authSubmitting) return;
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
  ui.authSubmitting = true;
  btn.disabled = true;
  btn.textContent = 'Проверяю...';

  const epoch = syncRuntime.sessionEpoch;
  try {
    const res = await fetchWithTimeout(API_URL, {
      method: 'POST',
      body: JSON.stringify({ action: 'loginByCode', code, is_apk: isCapacitorEnv })
    }, 15000);
    const data = await res.json();
    if (epoch !== syncRuntime.sessionEpoch) return;

    if (data && data.ok && data.user_id) {
      const prevUid = getSavedAuthUserId();
      const nextUid = String(data.user_id).trim();
      const isSameUser = Boolean(prevUid && prevUid === nextUid);
      const loginEpoch = bumpSessionEpoch();
      if (!isSameUser) {
        clearAllPendingTimers();
        syncRuntime.outbox = [];
        await saveOutbox();
        if (loginEpoch !== syncRuntime.sessionEpoch) return;
        try { localStorage.removeItem(CACHE_KEY); } catch (_) {}
        clearAdminPrefs();
        Object.keys(localThumbUrls).forEach(k => delete localThumbUrls[k]);
        loadedFullArchiveStoreIds.clear();
        sentViewTaskIds.clear();
        state.selectedCity = 'all';
        state.adminViewMode = 'admin';
        state.storesFilter = 'all';
        state.selectedStoreId = null;
        state.dataVer = '';
        state.telemostUrl = '';
        syncRuntime.lastSyncCompletedAt = 0;
      }
      setAuthExpiredFlag(false);
      setSavedAuthUserId(nextUid);
      if (data.session_token) setSavedAuthToken(data.session_token);
      hideAuthScreen();
      applyServerData(data);
      if (isSameUser && syncRuntime.outbox.length > 0) {
        flushOutbox(true).then(() => {
          if (loginEpoch === syncRuntime.sessionEpoch && !hasRunnableOutboxItems() && !needsStandaloneLogin()) {
            loadData(true, { silent: true });
          }
        });
      }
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
    ui.authSubmitting = false;
    btn.disabled = false;
    btn.textContent = 'Войти';
  }
}

// === ПРОФИЛЬ, УВЕДОМЛЕНИЯ, ТЕМА И ВЫХОД ===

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

  if (syncRuntime.pushPermissionState === 'granted' && syncRuntime.currentPushToken) {
    if (syncRuntime.lastSyncedPushKey) {
      textEl.textContent = 'Срочные проблемы и сводки в 09:00';
      if (iconEl) iconEl.classList.add('is-ok');
      if (badgeEl) badgeEl.classList.remove('hidden');
    } else {
      textEl.textContent = 'Подключаются к серверу...';
      textEl.classList.add('is-ok');
      if (iconEl) iconEl.classList.add('is-accent');
    }
    btn.classList.add('hidden');
  } else if (syncRuntime.pushPermissionState === 'denied') {
    textEl.textContent = 'Отключены в настройках Android';
    textEl.classList.add('is-warn');
    if (iconEl) iconEl.classList.add('is-warn');
    btn.classList.remove('hidden');
    btn.textContent = 'Проверить';
  } else if (syncRuntime.pushPermissionState === 'error') {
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
  input.disabled = ui.tgNotifySaving;
  sub.textContent = me.tgNotify
    ? 'Срочные проблемы и сводки в 09:00'
    : 'Только push-уведомления в приложении';

  syncNotifySectionVisibility();
}

async function toggleTgNotify(checkboxEl) {
  const me = getCurrentUser();
  if (!me.id || ui.tgNotifySaving) {
    renderTgNotifyInModal();
    return;
  }

  const enabled = Boolean(checkboxEl && checkboxEl.checked);
  const prev = Boolean(state.currentUser?.tgNotify);

  haptic('light');
  ui.tgNotifySaving = true;
  if (!state.currentUser) state.currentUser = {};
  state.currentUser.tgNotify = enabled;
  saveCache();
  renderTgNotifyInModal();

  const epoch = syncRuntime.sessionEpoch;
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
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    const data = await res.json();
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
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
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    state.currentUser.tgNotify = prev;
    saveCache();
    showToast('Нет связи — не удалось сохранить настройку');
  } finally {
    if (epoch === syncRuntime.sessionEpoch) {
      ui.tgNotifySaving = false;
      if (!needsStandaloneLogin()) {
        renderTgNotifyInModal();
      }
    }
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

  const pendingItems = syncRuntime.outbox.filter(i => i && !i.failed);
  const failedItems = syncRuntime.outbox.filter(i => i && i.failed);
  const rootFailed = failedItems.find(i => !i.blockedByQid) || failedItems[0] || null;
  const hasFailed = failedItems.length > 0;
  const hasPending = pendingItems.length > 0;
  const isOffline = navigator.onLine === false;

  if (queueDot) {
    queueDot.classList.toggle('hidden', !hasFailed && !hasPending && !isOffline);
  }

  if (!iconEl || !titleEl || !subEl || !btnEl) return;

  iconEl.className = 'settings-row-icon';
  subEl.className = 'settings-row-sub';
  btnEl.disabled = false;

  if (syncRuntime.isFlushing || syncRuntime.isLoadingData) {
    const activeItem = syncRuntime.outbox.find(i => i && i.inFlight) || pendingItems[0];
    iconEl.classList.add('is-accent', 'is-spinning');
    iconEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${PTR_SPIN_SVG}</svg>`;
    titleEl.textContent = syncRuntime.isFlushing ? `Отправка (${pendingItems.length || syncRuntime.outbox.length})...` : 'Обновление данных...';
    subEl.textContent = syncRuntime.isFlushing && activeItem ? activeItem.label : 'Связь с сервером';
    btnEl.textContent = 'Ждите...';
    btnEl.disabled = true;
    return;
  }

  if (hasPending) {
    const hasScheduledRetry = !isOffline && syncRuntime.nextRetryAt > Date.now();
    iconEl.classList.add('is-warn');
    iconEl.innerHTML = isOffline
      ? EMPTY_ICONS.wifi
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${PTR_SPIN_SVG}</svg>`;
    titleEl.textContent = `В очереди: ${pendingItems.length}`;
    subEl.textContent = isOffline
      ? `Нет интернета · ${pendingItems[0].label}`
      : (hasScheduledRetry
        ? `Повтор скоро… · ${pendingItems[0].label}`
        : `${syncRuntime.retryReason || 'Ожидает отправки'} · ${pendingItems[0].label}`);
    subEl.classList.add('is-warn');
    btnEl.textContent = 'Отправить';
    return;
  }

  if (hasFailed && rootFailed) {
    iconEl.classList.add('is-warn');
    iconEl.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
    titleEl.textContent = `Не отправлено: ${failedItems.length}`;
    subEl.textContent = `${rootFailed.label} · ${rootFailed.error || 'Ошибка сервера'}`;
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

  iconEl.classList.add('is-ok');
  iconEl.innerHTML = CHECK_ICON;
  const timeStr = formatSyncTimeShort(syncRuntime.lastSyncCompletedAt);
  titleEl.textContent = 'Данные актуальны';
  subEl.textContent = timeStr ? `Последняя синхронизация в ${timeStr}` : 'Очередь отправки пуста';
  btnEl.textContent = 'Обновить';
}

async function refreshFromProfile() {
  haptic('light');
  flushRouteReorder();
  if (hasPendingCompletions()) flushAllPendingCompletions();
  if (hasRunnableOutboxItems() || hasFailedOutboxItems()) {
    await flushOutbox(true);
    if (!hasRunnableOutboxItems()) {
      await loadData(true);
    }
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

  const helpSubEl = document.getElementById('profileHelpSub');
  if (helpSubEl) {
    helpSubEl.textContent = isRealAdmin()
      ? '5 слайдов: магазины, маршрут, отчёты и управление'
      : '4 слайда: магазины, маршрут, отчёты и офлайн';
  }

  renderProfileScheduleRow();
  syncProfileQuickSectionVisibility();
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

function logoutAccount() {
  flushAllPendingCompletions();
  const unsentCount = syncRuntime.outbox.length;
  const msg = unsentCount > 0
    ? `Есть неотправленные изменения (${unsentCount}). Если выйти сейчас, они не сохранятся на сервере.`
    : 'Выйти из аккаунта на этом устройстве?';
  const okText = unsentCount > 0 ? 'Выйти и удалить' : 'Выйти';

  confirmDialog(msg, async () => {
    const prevUid = getCurrentUser().id;
    const prevTok = getSavedAuthToken();
    bumpSessionEpoch();
    stopAutoSync();
    clearAllPendingTimers();
    hideToast();
    syncRuntime.outbox = [];
    await saveOutbox();
    state.dataVer = '';
    state.telemostUrl = '';
    syncRuntime.lastSyncCompletedAt = 0;
    cleanupLocalThumbUrls();
    clearPushTokenOnServer(prevUid, prevTok);
    clearAdminPrefs();
    setAuthExpiredFlag(false);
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
    ui.routeEditMode = false;
    ui.userTouchedTab = false;
    ui.initialSmartStartDone = false;
    promptCompleteVisitStoreIds.clear();
    ui.detailNoteExpandedStoreId = null;
    ui.colleaguesRouteExpanded = false;
    ui.storesSearchOpen = false;
    ui.storesSearchQuery = '';
    ui.archiveSearchOpen = false;
    ui.archiveSearchQuery = '';
    ui.adminFeedExpanded = false;
    const stInp = document.getElementById('storesSearchInput');
    if (stInp) stInp.value = '';
    const arInp = document.getElementById('archiveSearchInput');
    if (arInp) arInp.value = '';
    sentViewTaskIds.clear();
    expandedViewersTaskIds.clear();
    completingTaskIds.clear();
    ui.editingTaskId = null;
    ui.taskModalTargetStoreId = null;
    ui.activeBulkDetailId = '';
    ui.bulkDetailEditing = false;
    ui.visitReportStoreId = null;
    ui.visitReportMediaItems = [];
    ui.completeReportTaskId = null;
    ui.completeReportMediaItems = [];
    ui.modalMediaItems = [];
    ui.bulkPhotoBase64 = '';
    ui.routePickerInitialMine = null;
    ui.routePickerInitialStates = null;
    ui.activeMediaPickTarget = null;
    ui.photoSourcePendingTarget = null;
    ui.scheduleEditMode = false;
    ui.scheduleDraftDates = null;
    ui.scheduleSelectedDate = '';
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
    syncRuntime.hasRenderedData = false;
    showAuthScreen();
  }, { okText, danger: true });
}

// === КОПИРОВАНИЕ, ИТОГ СМЕНЫ И СТАТИСТИКА СПВ ===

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

function renderProfileScheduleRow() {
  const subEl = document.getElementById('profileScheduleSub');
  if (!subEl) return;
  const me = getCurrentUser();
  if (me.accessStatus !== 'ok') {
    subEl.textContent = 'Личный график на месяц';
    return;
  }
  const todayIso = getActiveTodayIso();
  const m = String(todayIso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const now = new Date();
  const year = m ? Number(m[1]) : now.getFullYear();
  const monthIdx = m ? Number(m[2]) - 1 : now.getMonth();
  const scheduleMap = getUserScheduleDates();
  const shiftsCount = getMonthWorkDaysCount(year, monthIdx, scheduleMap);

  if (shiftsCount === 0) {
    subEl.textContent = 'Личный график на месяц не задан';
    return;
  }
  const todayLabel = isWorkDayIso(todayIso, scheduleMap) ? 'Сегодня рабочий' : 'Сегодня выходной';
  subEl.textContent = `${todayLabel} · ${pluralShifts(shiftsCount)} в месяце`;
}

function syncProfileQuickSectionVisibility(hasTodayCopy = null) {
  const sectionEl = document.getElementById('profileQuickSection');
  const scheduleBtn = document.getElementById('profileScheduleBtn');
  const quickDiv1 = document.getElementById('profileQuickDivider1');
  const telemostBtn = document.getElementById('profileTelemostBtn');
  const copyBtnEl = document.getElementById('profileCopyShiftBtn');
  const quickDivEl = document.getElementById('profileQuickDivider');

  const me = getCurrentUser();
  const showSchedule = me.accessStatus === 'ok';
  const showTelemost = hasValidTelemostUrl();
  const showCopy = hasTodayCopy !== null
    ? Boolean(hasTodayCopy)
    : Boolean(copyBtnEl && !copyBtnEl.classList.contains('hidden'));

  if (scheduleBtn) scheduleBtn.classList.toggle('hidden', !showSchedule);
  if (telemostBtn) telemostBtn.classList.toggle('hidden', !showTelemost);
  if (copyBtnEl && hasTodayCopy !== null) copyBtnEl.classList.toggle('hidden', !showCopy);
  if (quickDiv1) quickDiv1.classList.toggle('hidden', !(showSchedule && (showTelemost || showCopy)));
  if (quickDivEl) quickDivEl.classList.toggle('hidden', !(showTelemost && showCopy));
  if (sectionEl) sectionEl.classList.toggle('hidden', !(showSchedule || showTelemost || showCopy));
}

function renderProfileStats() {
  const sec = document.getElementById('profileStatsSection');
  if (!sec) return;
  const me = getCurrentUser();
  if (me.accessStatus !== 'ok') {
    sec.classList.add('hidden');
    syncProfileQuickSectionVisibility(false);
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
  const elFreshDot = document.getElementById('statFreshDot');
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
    elFresh.className = 'profile-stat-val' + (freshPct === null ? ' is-zero' : '');
  }
  if (elFreshDot) {
    elFreshDot.className = 'kpi-dot' + (freshPct === null ? '' : (freshPct >= 80 ? ' is-ok' : ' is-warn'));
  }
  if (elFreshSub) {
    elFreshSub.textContent = scopedStores.length ? `Охват · ${freshStores}/${scopedStores.length}` : 'Охват · —';
  }

  const copyTxt = document.getElementById('profileCopyShiftText');
  const todayInfo = buildTodayShiftSummaryData();
  const hasToday = todayInfo.stores.length > 0 || todayInfo.tasks.length > 0;
  if (copyTxt && hasToday) {
    copyTxt.textContent = 'Скопировать итог дня';
  }
  syncProfileQuickSectionVisibility(hasToday);

  sec.classList.remove('hidden');
}

// === КОРОТКАЯ ПАМЯТКА ПО RECON (4 СЛАЙДА + СЛАЙД ДЛЯ РУКОВОДИТЕЛЕЙ) ===

const ONBOARDING_BASE_SLIDES = [
  {
    icon: STORE_ICON,
    title: 'Магазины и статусы',
    points: [
      'Красная точка у названия означает <b>срочную проблему</b>, янтарная — обычные открытые дела; сверху списка всегда самые приоритетные точки.',
      'Фильтры <b>Срочные</b>, <b>Проблемы</b> и <b>7+ дн.</b> быстро отбирают нужные магазины, а в шапке справа доступны <b>Поиск</b>, <b>Архив</b> и <b>+</b> для добавления новой точки.',
      'Нажми на адрес в карточке магазина, чтобы открыть <b>Яндекс Карты</b>, или на иконку справа — чтобы скопировать его в буфер.'
    ]
  },
  {
    icon: ROUTE_ICON,
    title: 'Маршрут и смена',
    points: [
      'Собирай объезд дня через кнопку <b>+ Точки</b> во вкладке <b>Маршрут</b> — коллеги сразу увидят, кто куда едет.',
      'В режиме <b>Порядок</b> меняй очерёдность перетаскиванием за <b>⋮⋮</b> или стрелками; на верхней карточке «Следующая» доступны <b>Завершить</b>, <b>Навигатор</b> и быстрая <b>камера</b>.',
      'В блоке <b>У коллег сегодня</b> видно чужие точки — любую незавершённую можно перехватить кнопкой <b>Забрать</b>.'
    ]
  },
  {
    icon: CAM_ICON,
    title: 'Проблемы, отчёты и фото',
    points: [
      '<b>Решено</b> (или <b>Выполнено</b> для задач от руководителя) закрывает дело в 1 тап с 4 секундами на отмену; <b>С отчётом</b> добавляет фото «После» и комментарий.',
      'Кнопка <b>Отчёт</b> внизу карточки сохраняет отчёт о посещении с фото в <b>Историю</b>, даже если проблем нет, а значок <b>камеры</b> сразу открывает форму новой проблемы (Фото-старт).',
      'В галерее фото закрываются свайпом вниз, а ошибочный снимок можно удалить кнопкой корзины.'
    ]
  },
  {
    icon: WIFI_OFF_ICON,
    title: 'Офлайн, итог дня и профиль',
    points: [
      'Пропала связь — работай как обычно: капсула <b>В очереди</b> сохранит визиты, задачи и фото и сама отправит их при появлении интернета.',
      'В <b>Профиле</b> собраны <b>Яндекс Телемост</b>, статистика за 7 дней и кнопка <b>Скопировать итог дня</b> с готовой сводкой по смене.',
      'Там же можно переключить тему (<b>Авто / Светлая / Тёмная</b>), принудительно обновить данные и настроить <b>Push / Telegram-уведомления</b>.'
    ]
  }
];

const ONBOARDING_ADMIN_SLIDE = {
  icon: ADMIN_GRID_ICON,
  title: 'Управление и команда',
  points: [
    'Во вкладке <b>Управление</b> собрана KPI-сводка по выбранному городу (<b>Срочные</b>, <b>В поле</b>, <b>7+ дней</b>) — тап по любой цифре открывает нужный список.',
    'Через <b>+ Поставить</b> отправляй массовые задачи на все города, один город или выбранные точки и отслеживай прогресс выполнения.',
    'В разделе <b>Команда</b> одобряй новых сотрудников и управляй доступом, а переключатель <b>Руководитель / СПВ</b> позволяет проверить интерфейс глазами полевого специалиста.'
  ]
};

function getOnboardingSlides() {
  return isRealAdmin()
    ? [...ONBOARDING_BASE_SLIDES, ONBOARDING_ADMIN_SLIDE]
    : ONBOARDING_BASE_SLIDES;
}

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
  ui.onboardingIndex = 0;
  renderOnboardingSlide();
  openSheetModal('onboardingModal');
}

function renderOnboardingSlide() {
  const slides = getOnboardingSlides();
  const total = slides.length;
  if (ui.onboardingIndex >= total) ui.onboardingIndex = Math.max(0, total - 1);
  const slide = slides[ui.onboardingIndex] || slides[0];

  const pillEl = document.getElementById('onbStepPill');
  const bodyEl = document.getElementById('onbSlideBody');
  const dotsEl = document.getElementById('onbDots');
  const prevBtn = document.getElementById('onbPrevBtn');
  const nextBtn = document.getElementById('onbNextBtn');

  if (pillEl) pillEl.textContent = `${ui.onboardingIndex + 1} из ${total}`;
  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="onb-icon-circle" aria-hidden="true">${slide.icon}</div>
      <div class="onb-title">${esc(slide.title)}</div>
      <ul class="onb-points">
        ${slide.points.map(p => `<li>${p}</li>`).join('')}
      </ul>
    `;
  }
  if (dotsEl) {
    dotsEl.innerHTML = slides.map((_, idx) =>
      `<span class="onb-dot ${idx === ui.onboardingIndex ? 'active' : ''}"></span>`
    ).join('');
  }
  if (prevBtn) prevBtn.classList.toggle('hidden', ui.onboardingIndex === 0);
  if (nextBtn) nextBtn.textContent = ui.onboardingIndex === total - 1 ? 'Понятно' : 'Далее';
}

function stepOnboarding(delta) {
  haptic('light');
  const slides = getOnboardingSlides();
  const next = ui.onboardingIndex + delta;
  if (next < 0) return;
  if (next >= slides.length) {
    finishOnboarding();
    return;
  }
  ui.onboardingIndex = next;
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

export {
  closeOnboardingModal, copyShiftSummary, copyStoreAddress, enablePushFromModal,
  finishOnboarding, handleAuthCodeInput, hideAuthScreen, logoutAccount,
  markOnboardingDone, maybeShowOnboarding, openOnboardingModal, pickThemePref,
  refreshFromProfile, renderProfileSyncStatus, renderProfileView, renderPushStatusInModal,
  renderThemeSwitcher, showAuthScreen, stepOnboarding, submitLoginCode,
  toggleTgNotify
};
