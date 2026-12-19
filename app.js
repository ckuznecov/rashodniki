// === ОСНОВНАЯ ЛОГИКА ЭКРАНОВ И МОДАЛОК ReCon (v1.9.10) ===

import {
  API_URL, DEFAULT_CITIES, MAX_TASK_MEDIA, canSwitchCities,
  closeConfirmModal, closeSheetModal, commitPendingCompletion, confirmDialog,
  esc, fetchWithTimeout, findAnyStore, flushAllPendingCompletions,
  flushOutbox, getActiveTodayIso, getAllowedCities, getAuthPayloadFields,
  getCurrentUser, getEffectiveTechCity, getMediaOutboxStatus, getTaskMedia,
  getTaskOutboxStatus, handleServerAuthRequired, haptic, hasPendingCompletions,
  hideToast, isCapacitorEnv, isEmulatingTechnician, isRealAdmin,
  isStoreArchived, isTelegramEnv, loadData, loadedFullArchiveStoreIds,
  localThumbUrls, makeId, markStoreTasksViewed, needsStandaloneLogin,
  normalizeStore, normalizeTask, nowLocalStr, offlineToast,
  openSheetModal, pendingCompletions, preparePhotoFiles, queueAction,
  renderOutboxBanner, saveCache, saveOutbox, shortCityLabel,
  showToast, startAutoSync, state, stopAutoSync,
  syncRuntime, tg, triggerResumeSync
} from './sync.js?v=1.9.10';
import {
  ARCHIVE_BOX_ICON, CAM_ICON, CHECK_ICON, CLOCK_ICON,
  COPY_ICON, EDIT_ICON, EMPTY_ICONS, EXT_ARROW_ICON,
  EYE_ICON, NOTE_ICON, PLUS_ICON, PTR_ARROW_SVG,
  PTR_SPIN_SVG, REPORT_ICON, RESTORE_ICON, ROUTE_ICON,
  TRASH_ICON, USER_ICON, YMAP_PIN_ICON, captureModalSnapshot,
  completingTaskIds, dirtyViews, expandedViewersTaskIds, extractTimeShort,
  isActionDebounced, isAnyOverlayOpen, isModalDirty, isPriorityTask,
  isVisitReportTask, markAllViewsDirty, modalInitialSnapshots, promptCompleteVisitStoreIds,
  renderEmpty, resetSearchQueries, ui, withMediaCompressingLock
} from './ui-state.js?v=1.9.10';
import { closeLightbox } from './lightbox.js?v=1.9.10';
import { finishOnboarding, markOnboardingDone, renderProfileSyncStatus, renderProfileView } from './profile.js?v=1.9.10';
import {
  handleBulkPhotoFiles, renderAdminView, renderBulkDetailModalContent, renderBulkTaskModalContent,
  renderCitySwitchModal, renderTeamModalContent, updateTopbarBrandUI
} from './admin.js?v=1.9.10';
import {
  compareStoresByVisitStaleness, completeStoreVisit, flushPendingRoutePicker, flushPendingRouteReorder,
  getMyRouteStoresRaw, getStoreRouteMeta, getStoreVisitInfo, isRouteDragActive,
  markStoreVisit, renderRoutePickerList, renderRouteView
} from './route.js?v=1.9.10';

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
  if (ui.detailNoteExpandedStoreId === state.selectedStoreId) {
    ui.detailNoteExpandedStoreId = null;
    noteBox.classList.add('is-collapsed');
  } else {
    ui.detailNoteExpandedStoreId = state.selectedStoreId;
    noteBox.classList.remove('is-collapsed');
  }
}

function openArchiveView() {
  if (needsStandaloneLogin()) return;
  ui.userTouchedTab = true;
  if (ui.routeEditMode) {
    ui.routeEditMode = false;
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
  ui.archiveSearchOpen = false;
  ui.archiveSearchQuery = '';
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
  if (state.tab === 'stores' && !state.selectedStoreId && ui.storesSearchOpen) {
    closeStoresSearch();
    return;
  }
  if (state.tab === 'archive' && !state.selectedStoreId && ui.archiveSearchOpen) {
    closeArchiveSearch();
    return;
  }
  if (state.tab === 'archive' && !needsStandaloneLogin()) {
    closeArchiveView();
    return;
  }

  if (isCapacitorEnv && window.Capacitor?.Plugins?.App?.exitApp) {
    const now = Date.now();
    if (now - ui.lastExitBackTs < 2000) {
      flushAllPendingCompletions();
      window.Capacitor.Plugins.App.exitApp();
    } else {
      ui.lastExitBackTs = now;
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
  if (document.getElementById('bulkDetailModal')?.classList.contains('open') && !ui.bulkDetailEditing) {
    renderBulkDetailModalContent();
  }
  renderOutboxBanner();
}

function switchTab(tab) {
  if (tab === 'admin' && !isRealAdmin()) return;
  haptic('light');
  ui.userTouchedTab = true;
  if (tab !== 'route' && ui.routeEditMode) {
    ui.routeEditMode = false;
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
  ui.storesSearchOpen = true;
  syncStoresSearchUI();
  const input = document.getElementById('storesSearchInput');
  if (input) {
    setTimeout(() => input.focus(), 40);
  }
}

function closeStoresSearch() {
  haptic('light');
  ui.storesSearchOpen = false;
  ui.storesSearchQuery = '';
  const input = document.getElementById('storesSearchInput');
  if (input) {
    input.value = '';
    input.blur();
  }
  renderStores();
}

function clearStoresSearch(keepFocus = false) {
  haptic('light');
  ui.storesSearchQuery = '';
  const input = document.getElementById('storesSearchInput');
  if (input) {
    input.value = '';
    if (keepFocus) input.focus();
  }
  renderStores();
}

function handleStoresSearchInput(el) {
  ui.storesSearchQuery = String(el?.value || '').trim();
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
  const showBar = onStoresTab && (ui.storesSearchOpen || Boolean(ui.storesSearchQuery));

  if (barEl) barEl.classList.toggle('hidden', !showBar);
  if (searchBarEl) searchBarEl.classList.toggle('hidden', !showBar);
  if (searchBtnEl) {
    searchBtnEl.classList.toggle('hidden', !onStoresTab || (count < 6 && !showBar));
    searchBtnEl.classList.toggle('is-active-search', showBar);
  }
  if (clearBtnEl) clearBtnEl.classList.toggle('hidden', !ui.storesSearchQuery);
}

function openArchiveSearch() {
  haptic('light');
  ui.archiveSearchOpen = true;
  syncArchiveSearchUI();
  const input = document.getElementById('archiveSearchInput');
  if (input) {
    setTimeout(() => input.focus(), 40);
  }
}

function closeArchiveSearch() {
  haptic('light');
  ui.archiveSearchOpen = false;
  ui.archiveSearchQuery = '';
  const input = document.getElementById('archiveSearchInput');
  if (input) {
    input.value = '';
    input.blur();
  }
  renderArchivedStores();
}

function clearArchiveSearch(keepFocus = false) {
  haptic('light');
  ui.archiveSearchQuery = '';
  const input = document.getElementById('archiveSearchInput');
  if (input) {
    input.value = '';
    if (keepFocus) input.focus();
  }
  renderArchivedStores();
}

function handleArchiveSearchInput(el) {
  ui.archiveSearchQuery = String(el?.value || '').trim();
  renderArchivedStores();
}

function syncArchiveSearchUI(archivedCount) {
  const searchBarEl = document.getElementById('archiveSearchBar');
  const searchBtnEl = document.getElementById('archiveSearchBtn');
  const clearBtnEl = document.getElementById('archiveSearchClearBtn');

  const count = typeof archivedCount === 'number'
    ? archivedCount
    : getFilteredStores(state.archivedStores).length;
  const showBar = ui.archiveSearchOpen || Boolean(ui.archiveSearchQuery);

  if (searchBarEl) searchBarEl.classList.toggle('hidden', !showBar);
  if (searchBtnEl) {
    searchBtnEl.classList.toggle('hidden', count < 6 && !showBar);
    searchBtnEl.classList.toggle('is-active-search', showBar);
  }
  if (clearBtnEl) clearBtnEl.classList.toggle('hidden', !ui.archiveSearchQuery);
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

  const queryLower = ui.storesSearchQuery.toLowerCase();
  const filteredStores = queryLower
    ? cityStores.filter(s => storeMatchesSearch(s, tasksByStore[s.id], queryLower))
    : cityStores;

  if (queryLower && !filteredStores.length) {
    renderStoresFilterBar(0, 0, 0, 0);
    container.innerHTML = renderEmpty(
      'search',
      'Ничего не найдено',
      `По запросу «${ui.storesSearchQuery}» магазинов не нашлось`,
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
        queryLower ? `По запросу «${ui.storesSearchQuery}» найдено в других разделах: ${filteredStores.length}` : 'Все срочные дела закрыты',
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
        queryLower ? `По запросу «${ui.storesSearchQuery}» найдено в других разделах: ${filteredStores.length}` : 'Во всех магазинах всё в порядке',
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
        queryLower ? `По запросу «${ui.storesSearchQuery}» найдено в других разделах: ${filteredStores.length}` : 'Все магазины посещали за последние 7 дней',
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

  const queryLower = ui.archiveSearchQuery.toLowerCase();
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
      `По запросу «${ui.archiveSearchQuery}» в архиве ничего нет`,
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
  ui.userTouchedTab = true;
  ui.detailNoteExpandedStoreId = null;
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
  ui.detailNoteExpandedStoreId = null;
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
    const isExpanded = ui.detailNoteExpandedStoreId === store.id;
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
      const isLoadingThis = ui.loadingStoreArchiveId === store.id;
      archiveBox.innerHTML += `
        <button type="button" class="btn-load-more-archive" data-action="load-full-archive" data-store-id="${esc(store.id)}" ${isLoadingThis ? 'disabled' : ''}>
          ${isLoadingThis ? 'Загружаю историю...' : `Показать всю историю (ещё ${missingCount})`}
        </button>
      `;
    }
  }


}

async function loadFullStoreArchive(storeId) {
  if (!storeId || ui.loadingStoreArchiveId) return;
  haptic('light');
  ui.loadingStoreArchiveId = storeId;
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
    ui.loadingStoreArchiveId = null;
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
  const outIdx = syncRuntime.outbox.findIndex(item => item.payload && item.payload.action === 'addTaskMedia' && String(item.payload.media_id) === String(mediaId));
  if (outIdx !== -1) {
    syncRuntime.outbox.splice(outIdx, 1);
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
  if (!ui.modalSelectedCity || !cities.includes(ui.modalSelectedCity)) {
    ui.modalSelectedCity = cities[0] || DEFAULT_CITIES[0];
  }

  box.innerHTML = cities.map(c => `
    <button type="button" class="city-choice-btn ${ui.modalSelectedCity === c ? 'active' : ''}" data-action="pick-modal-city" data-city="${esc(c)}">
      ${esc(c)}
    </button>
  `).join('');
  wrap.classList.remove('hidden');
}

function pickModalCity(city) {
  haptic('light');
  ui.modalSelectedCity = city;
  renderModalCityPicker();
}

function openStoreModal() {
  const me = getCurrentUser();
  if (me.accessStatus !== 'ok') {
    showToast('Сначала нужно назначить город');
    return;
  }

  haptic('light');
  ui.storeModalMode = 'add';
  const cities = getAllowedCities();
  if (canSwitchCities()) {
    ui.modalSelectedCity = (state.selectedCity !== 'all' && cities.includes(state.selectedCity))
      ? state.selectedCity
      : (cities[0] || DEFAULT_CITIES[0]);
  } else {
    ui.modalSelectedCity = me.city || '';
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
  ui.storeModalMode = 'edit';
  const me = getCurrentUser();
  ui.modalSelectedCity = store.city || (canSwitchCities() ? (getAllowedCities()[0] || DEFAULT_CITIES[0]) : me.city);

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
  const city = canSwitchCities() ? ui.modalSelectedCity : (me.city || '');

  haptic('medium');
  closeModal('storeModal');

  if (ui.storeModalMode === 'edit') {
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

  if (!ui.modalMediaItems.length) {
    grid.classList.add('hidden');
    grid.innerHTML = '';
    return;
  }

  grid.classList.remove('hidden');
  grid.innerHTML = ui.modalMediaItems.map((m, idx) => {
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
  ui.modalMediaItems.splice(idx, 1);
  renderModalMediaGrid();
}

// === ЕДИНЫЙ ВЫБОР ФОТО: КАМЕРА ИЛИ ГАЛЕРЕЯ ===

function pickMedia(kind, source, id = '') {
  haptic('light');
  ui.activeMediaPickTarget = { kind, id: String(id || '') };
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
  ui.photoSourcePendingTarget = target;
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
    ui.photoSourcePendingTarget = null;
    closeSheetModal('photoSourceModal', false);
  }
}

function choosePhotoSource(source) {
  const target = ui.photoSourcePendingTarget;
  ui.photoSourcePendingTarget = null;
  closeSheetModal('photoSourceModal', false);
  if (!target) return;
  // Синхронный вызов внутри клика — обязателен для Android WebView / iOS Safari / Telegram
  pickMedia(target.kind, source, target.id);
}

async function handleUnifiedMediaInputChange(e) {
  const files = e.target.files ? Array.from(e.target.files) : [];
  e.target.value = '';
  const target = ui.activeMediaPickTarget;
  ui.activeMediaPickTarget = null;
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
  ui.taskModalMode = 'add';
  ui.editingTaskId = null;
  ui.taskModalTargetStoreId = (options && options.storeId) ? options.storeId : state.selectedStoreId;
  ui.modalMediaItems = [];

  const targetStore = findAnyStore(ui.taskModalTargetStoreId);
  const storeSubEl = document.getElementById('taskModalStoreSub');
  if (storeSubEl) {
    const showStoreSub = Boolean(targetStore && String(ui.taskModalTargetStoreId) !== String(state.selectedStoreId || ''));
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
    ui.modalMediaItems = [...options.initialMedia];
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
  ui.taskModalMode = 'edit';
  ui.editingTaskId = taskId;
  ui.modalMediaItems = getTaskMedia(task).map(m => ({ ...m, isNew: false }));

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
  const remaining = MAX_TASK_MEDIA - ui.modalMediaItems.length;
  if (remaining <= 0) {
    showToast(`Максимум ${MAX_TASK_MEDIA} фото на проблему`);
    return;
  }

  const takeCount = Math.min(files.length, remaining);
  showToast(takeCount > 1 ? `Сжимаю фото (${takeCount})...` : 'Сжимаю фото...');
  await withMediaCompressingLock('saveTaskBtn', async () => {
    const added = await preparePhotoFiles(files, remaining);
    if (added.length) {
      ui.modalMediaItems.push(...added);
      renderModalMediaGrid();
    }
  });
}

function saveTask() {
  if (ui.mediaCompressingCount > 0) { showToast('Дождись сжатия фото...'); return; }
  if (isActionDebounced('save_task', 500)) return;
  const part = document.getElementById('partInput').value.trim();
  if (!part) { showToast('Опиши проблему'); return; }

  const note = document.getElementById('noteInput').value.trim();
  const urgent = document.getElementById('urgentInput').checked;
  const newMedia = ui.modalMediaItems.filter(m => m.isNew);
  const keepExistingIds = ui.modalMediaItems.filter(m => !m.isNew).map(m => m.id);
  const me = getCurrentUser();

  const uiMediaList = ui.modalMediaItems.map(m => ({
    id: m.id,
    type: 'image',
    url: m.url,
    thumb: m.thumb,
    file_id: m.file_id || ''
  }));

  closeModal('taskModal');
  haptic('medium');

  let targetTaskId = ui.editingTaskId;

  if (ui.taskModalMode === 'edit' && ui.editingTaskId) {
    const task = state.openTasks.find(t => t.id === ui.editingTaskId);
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
      task_id: ui.editingTaskId,
      part,
      note,
      urgent,
      keep_media_ids: keepExistingIds,
      user_id: me.id,
      user_name: me.name
    }, `Правка: ${part}`);

    showToast(offlineToast(newMedia.length ? `Сохраняю и загружаю фото (${newMedia.length})...` : 'Изменения сохранены'));
  } else {
    const storeId = ui.taskModalTargetStoreId || state.selectedStoreId;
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

  ui.modalMediaItems = [];
  ui.editingTaskId = null;
  ui.taskModalTargetStoreId = null;
}

function deleteCurrentTask() {
  if (!ui.editingTaskId) return;
  const taskId = ui.editingTaskId;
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
    ui.editingTaskId = null;
    ui.modalMediaItems = [];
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

  if (!ui.completeReportMediaItems.length) {
    grid.classList.add('hidden');
    grid.innerHTML = '';
    return;
  }
  grid.classList.remove('hidden');
  grid.innerHTML = ui.completeReportMediaItems.map((m, idx) => {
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
  ui.completeReportMediaItems.splice(idx, 1);
  renderCompleteMediaGrid();
}

function renderVisitReportMediaGrid() {
  const grid = document.getElementById('visitReportMediaGrid');
  if (!grid) return;

  if (!ui.visitReportMediaItems.length) {
    grid.classList.add('hidden');
    grid.innerHTML = '';
    return;
  }

  grid.classList.remove('hidden');
  grid.innerHTML = ui.visitReportMediaItems.map((m, idx) => {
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
  ui.visitReportMediaItems.splice(idx, 1);
  renderVisitReportMediaGrid();
}

function openVisitReportModal(storeId) {
  const targetStoreId = storeId || state.selectedStoreId;
  const store = findAnyStore(targetStoreId);
  if (!store || isStoreArchived(store.id)) return;
  haptic('light');

  ui.visitReportStoreId = store.id;
  ui.visitReportMediaItems = [];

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
  const remaining = MAX_TASK_MEDIA - ui.visitReportMediaItems.length;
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
      ui.visitReportMediaItems.push(...added);
      renderVisitReportMediaGrid();
    }
  });
}

function submitVisitReport() {
  if (ui.mediaCompressingCount > 0) { showToast('Дождись сжатия фото...'); return; }
  if (isActionDebounced('submit_visit_report', 500)) return;
  const storeId = ui.visitReportStoreId || state.selectedStoreId;
  const store = findAnyStore(storeId);
  if (!store) return;

  const noteText = String(document.getElementById('visitReportNoteInput')?.value || '').trim();
  const reportMedia = [...ui.visitReportMediaItems];
  if (!noteText && !reportMedia.length) {
    showToast('Напиши, что сделали, или прикрепи фото');
    return;
  }

  const route = getStoreRouteMeta(store);
  const routeCheckEl = document.getElementById('visitReportCompleteRouteInput');
  const shouldCompleteRoute = Boolean(route.inRoute && route.isMine && !route.isDone && routeCheckEl && routeCheckEl.checked);

  ui.visitReportStoreId = null;
  ui.visitReportMediaItems = [];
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

  ui.completeReportTaskId = taskId;
  ui.completeReportMediaItems = [];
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
  const remaining = MAX_TASK_MEDIA - ui.completeReportMediaItems.length;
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
      ui.completeReportMediaItems.push(...added);
      renderCompleteMediaGrid();
    }
  });
}

function submitCompleteReport() {
  if (ui.mediaCompressingCount > 0) { showToast('Дождись сжатия фото...'); return; }
  if (isActionDebounced('submit_report', 500)) return;
  const taskId = ui.completeReportTaskId;
  if (!taskId) return;

  const resolutionNote = String(document.getElementById('completeNoteInput')?.value || '').trim();
  const resultMedia = [...ui.completeReportMediaItems];

  ui.completeReportTaskId = null;
  ui.completeReportMediaItems = [];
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

document.addEventListener('touchstart', e => {
  if (ptr.refreshing || isRouteDragActive() || isAnyOverlayOpen() || e.touches.length !== 1) return;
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
      if (syncRuntime.outbox.length > 0) {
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
          ui.photoSourcePendingTarget = null;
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
  if (syncRuntime.hasRenderedData) {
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

export {
  applyTabUI, archiveCurrentStore, canDeleteTaskMediaItem, choosePhotoSource,
  clearArchiveSearch, clearStoresSearch, closeArchiveSearch, closeArchiveView,
  closeModal, closePhotoSourceModal, closeStoreDetail, closeStoresSearch,
  completeTask, deleteCurrentTask, deleteTaskSingleMedia, deleteVisitReport,
  getFilteredStores, handleArchiveSearchInput, handleDetailVisitAction, handleStoresSearchInput,
  handleSystemBack, handleUnifiedMediaInputChange, initModalSwipeToClose, initViewportKeyboardSync,
  loadFullStoreArchive, openAddTaskModal, openArchiveSearch, openArchiveView,
  openCompleteReportModal, openEditTaskModal, openStoreActionsModal, openStoreDetail,
  openStoreModal, openStoresSearch, openVisitReportModal, pickMedia,
  pickModalCity, removeCompleteMedia, removeModalMedia, removeVisitReportMedia,
  renderAccessBlockedEmpty, renderAll, renderStoreDetail, restoreStore,
  restoreTask, saveStore, saveTask, selectCityFilter,
  selectStoresFilter, storeActionArchive, storeActionDelete, storeActionEdit,
  storeActionRestore, submitCompleteReport, submitVisitReport, switchStoreTab,
  switchTab, toggleDetailStoreNote, toggleTaskViewers, triggerExistingTaskMedia,
  triggerPhotoStart
};
