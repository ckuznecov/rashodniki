// === РОУТЕР, НАВИГАЦИЯ, МОДАЛКИ И РЕЕСТР ЭКРАНОВ ReCon (v2.4.4) ===

import {
  canSwitchCities, cleanupLocalThumbUrls, closeSheetModal, confirmDialog, esc,
  getAllowedCities, getCurrentUser, haptic, isCapacitorEnv,
  isEmulatingTechnician, isRealAdmin, isTelegramEnv, needsStandaloneLogin,
  renderOutboxBanner, shortCityLabel, state, tg
} from './sync.js?v=2.4.4';
import { getFilteredStores, getMyRouteStoresRaw } from './domain.js?v=2.4.4';
import {
  EMPTY_ICONS, dirtyViews, markAllViewsDirty, renderEmpty,
  resetSearchQueries, ui
} from './ui-state.js?v=2.4.4';

const screenHandlers = {};

function registerScreenHandlers(handlers) {
  Object.assign(screenHandlers, handlers || {});
}

// Безопасные диспетчеры кросс-экранных действий (0 прямых импортов экранов)
function openStoreDetailView(storeId, preferredTab) {
  return screenHandlers.openStoreDetail?.(storeId, preferredTab);
}

function closeStoreDetailView(fromPopState = false) {
  return screenHandlers.closeStoreDetail?.(fromPopState);
}

function refreshStoreDetailView() {
  return screenHandlers.renderStoreDetail?.();
}

function flushRouteReorder() {
  return screenHandlers.flushPendingRouteReorder?.();
}

function isRouteDragRunning() {
  return Boolean(screenHandlers.isRouteDragActive?.());
}

function renderRouteScreen() {
  return screenHandlers.renderRouteView?.();
}

function handleBulkPhotoSelection(files) {
  return screenHandlers.handleBulkPhotoFiles?.(files);
}

function triggerCompleteStoreVisit(storeId, e) {
  return screenHandlers.completeStoreVisit?.(storeId, e);
}

function triggerMarkStoreVisit(storeId, e) {
  return screenHandlers.markStoreVisit?.(storeId, e);
}

function openEditStoreDialog() {
  return screenHandlers.openEditStoreModal?.();
}

function triggerArchiveCurrentStore() {
  return screenHandlers.archiveCurrentStore?.();
}

function triggerRestoreStore(storeId) {
  return screenHandlers.restoreStore?.(storeId);
}

function triggerDeleteStorePermanently(storeId) {
  return screenHandlers.deleteStorePermanently?.(storeId);
}

function finishOnboardingFlow() {
  return screenHandlers.finishOnboarding?.();
}

function markOnboardingCompleted() {
  return screenHandlers.markOnboardingDone?.();
}

function closePhotoSourceDialog(e) {
  return screenHandlers.closePhotoSourceModal?.(e);
}

function closeStoresSearchBar() {
  return screenHandlers.closeStoresSearch?.();
}

function closeArchiveSearchBar() {
  return screenHandlers.closeArchiveSearch?.();
}

// === НАВИГАЦИЯ, ФИЛЬТР ГОРОДОВ И ТОЧЕЧНЫЙ РЕНДЕР ===

function openArchiveView() {
  if (needsStandaloneLogin()) return;
  ui.userTouchedTab = true;
  if (ui.routeEditMode) {
    ui.routeEditMode = false;
    screenHandlers.flushPendingRouteReorder?.();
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

  const addBtn = document.getElementById('storesAddBtn');
  const meAccessOk = getCurrentUser().accessStatus === 'ok';

  if (state.selectedStoreId) {
    if (mainTopbar) mainTopbar.classList.add('hidden');
    if (mainBottomNav) mainBottomNav.classList.add('hidden');
    if (archiveTopbar) archiveTopbar.classList.add('hidden');
    if (addBtn) addBtn.classList.add('hidden');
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
  if (addBtn) addBtn.classList.toggle('hidden', !(isStores && meAccessOk));
  if (!isStores) {
    document.getElementById('storesSearchBtn')?.classList.add('hidden');
    document.getElementById('storesArchiveBtn')?.classList.add('hidden');
    document.getElementById('storesAddBtn')?.classList.add('hidden');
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

  screenHandlers.updateTopbarBrandUI?.();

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
      screenHandlers.renderStoresHeaderBar?.(me.accessStatus === 'ok', getFilteredStores(state.stores).length);
    } else if (tab === 'profile') {
      screenHandlers.renderProfileSyncStatus?.();
    }
    return;
  }

  dirtyViews.delete(tab);
  if (tab === 'archive') {
    screenHandlers.renderArchivedStores?.();
  } else if (tab === 'route') {
    screenHandlers.renderRouteView?.();
  } else if (tab === 'admin') {
    screenHandlers.renderAdminView?.();
  } else if (tab === 'profile') {
    screenHandlers.renderProfileView?.();
  } else {
    screenHandlers.renderStores?.();
  }
}

function renderAll() {
  if (needsStandaloneLogin()) return;
  markAllViewsDirty();
  applyTabUI();
  renderCityFilterBar();
  renderNavBadges();

  if (state.selectedStoreId) {
    screenHandlers.renderStoreDetail?.();
  } else {
    renderActiveTabView(true);
  }

  if (document.getElementById('routePickerModal')?.classList.contains('open')) {
    screenHandlers.renderRoutePickerList?.();
  }
  if (document.getElementById('citySwitchModal')?.classList.contains('open')) {
    screenHandlers.renderCitySwitchModal?.();
  }
  if (document.getElementById('teamModal')?.classList.contains('open')) {
    screenHandlers.renderTeamModalContent?.();
  }
  if (document.getElementById('bulkTaskModal')?.classList.contains('open')) {
    screenHandlers.renderBulkTaskModalContent?.();
  }
  if (document.getElementById('bulkDetailModal')?.classList.contains('open') && !ui.bulkDetailEditing) {
    screenHandlers.renderBulkDetailModalContent?.();
  }
  if (document.getElementById('scheduleModal')?.classList.contains('open') && !ui.scheduleEditMode) {
    screenHandlers.renderScheduleModalContent?.();
  }
  renderOutboxBanner();
}

function switchTab(tab) {
  if (tab === 'admin' && !isRealAdmin()) return;
  haptic('light');
  ui.userTouchedTab = true;
  if (tab !== 'route' && ui.routeEditMode) {
    ui.routeEditMode = false;
    screenHandlers.flushPendingRouteReorder?.();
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

// === СНАПШОТЫ, DIRTY-CHECK И ЗАКРЫТИЕ МОДАЛОК ===

const modalInitialSnapshots = {};

function captureModalSnapshot(modalId) {
  if (modalId === 'storeModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      name: String(document.getElementById('storeNameInput')?.value || ''),
      addr: String(document.getElementById('storeAddrInput')?.value || ''),
      note: String(document.getElementById('storeNoteInput')?.value || ''),
      city: String(ui.modalSelectedCity || '')
    });
  } else if (modalId === 'taskModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      part: String(document.getElementById('partInput')?.value || ''),
      note: String(document.getElementById('noteInput')?.value || ''),
      urgent: Boolean(document.getElementById('urgentInput')?.checked),
      mediaIds: ui.modalMediaItems.map(m => m.id)
    });
  } else if (modalId === 'bulkTaskModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      part: String(document.getElementById('bulkPartInput')?.value || ''),
      note: String(document.getElementById('bulkNoteInput')?.value || ''),
      urgent: Boolean(document.getElementById('bulkUrgentInput')?.checked),
      hasPhoto: Boolean(ui.bulkPhotoBase64),
      customIds: Array.from(ui.bulkSelectedStoreIds).sort()
    });
  } else if (modalId === 'completeReportModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      note: String(document.getElementById('completeNoteInput')?.value || ''),
      mediaIds: ui.completeReportMediaItems.map(m => m.id)
    });
  } else if (modalId === 'visitReportModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      note: String(document.getElementById('visitReportNoteInput')?.value || ''),
      mediaIds: ui.visitReportMediaItems.map(m => m.id)
    });
  } else if (modalId === 'bulkDetailModal') {
    modalInitialSnapshots[modalId] = JSON.stringify({
      part: String(document.getElementById('bulkEditPartInput')?.value || ''),
      note: String(document.getElementById('bulkEditNoteInput')?.value || ''),
      urgent: Boolean(document.getElementById('bulkEditUrgentInput')?.checked)
    });
  } else if (modalId === 'scheduleModal') {
    const draft = ui.scheduleDraftDates || {};
    modalInitialSnapshots[modalId] = JSON.stringify(Object.keys(draft).filter(k => draft[k]).sort());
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
      city: String(ui.modalSelectedCity || '')
    });
  } else if (modalId === 'taskModal') {
    cur = JSON.stringify({
      part: String(document.getElementById('partInput')?.value || ''),
      note: String(document.getElementById('noteInput')?.value || ''),
      urgent: Boolean(document.getElementById('urgentInput')?.checked),
      mediaIds: ui.modalMediaItems.map(m => m.id)
    });
  } else if (modalId === 'bulkTaskModal') {
    cur = JSON.stringify({
      part: String(document.getElementById('bulkPartInput')?.value || ''),
      note: String(document.getElementById('bulkNoteInput')?.value || ''),
      urgent: Boolean(document.getElementById('bulkUrgentInput')?.checked),
      hasPhoto: Boolean(ui.bulkPhotoBase64),
      customIds: Array.from(ui.bulkSelectedStoreIds).sort()
    });
  } else if (modalId === 'completeReportModal') {
    cur = JSON.stringify({
      note: String(document.getElementById('completeNoteInput')?.value || ''),
      mediaIds: ui.completeReportMediaItems.map(m => m.id)
    });
  } else if (modalId === 'visitReportModal') {
    cur = JSON.stringify({
      note: String(document.getElementById('visitReportNoteInput')?.value || ''),
      mediaIds: ui.visitReportMediaItems.map(m => m.id)
    });
  } else if (modalId === 'bulkDetailModal') {
    if (!ui.bulkDetailEditing) return false;
    cur = JSON.stringify({
      part: String(document.getElementById('bulkEditPartInput')?.value || ''),
      note: String(document.getElementById('bulkEditNoteInput')?.value || ''),
      urgent: Boolean(document.getElementById('bulkEditUrgentInput')?.checked)
    });
  } else if (modalId === 'scheduleModal') {
    if (!ui.scheduleEditMode) return false;
    const draft = ui.scheduleDraftDates || {};
    cur = JSON.stringify(Object.keys(draft).filter(k => draft[k]).sort());
  } else {
    return false;
  }
  return cur !== base;
}

function cleanupModalStateOnClose(modalId) {
  delete modalInitialSnapshots[modalId];
  if (modalId === 'bulkDetailModal') {
    ui.bulkDetailEditing = false;
  } else if (modalId === 'taskModal') {
    ui.modalMediaItems = [];
    ui.editingTaskId = null;
    ui.taskModalTargetStoreId = null;
    cleanupLocalThumbUrls();
  } else if (modalId === 'completeReportModal') {
    ui.completeReportTaskId = null;
    ui.completeReportMediaItems = [];
    cleanupLocalThumbUrls();
  } else if (modalId === 'visitReportModal') {
    ui.visitReportStoreId = null;
    ui.visitReportMediaItems = [];
    cleanupLocalThumbUrls();
  } else if (modalId === 'bulkTaskModal') {
    ui.bulkPhotoBase64 = '';
    ui.bulkSelectedStoreIds = new Set();
    cleanupLocalThumbUrls();
  } else if (modalId === 'scheduleModal') {
    ui.scheduleEditMode = false;
    ui.scheduleDraftDates = null;
    ui.scheduleSelectedDate = '';
  }
}

function requestCloseModal(modalId, fromSwipe = false) {
  if (isModalDirty(modalId)) {
    const bg = document.getElementById(modalId);
    const modal = bg && bg.querySelector('.modal');
    if (bg) bg.style.background = '';
    if (modal) modal.style.transform = '';
    confirmDialog('Закрыть без сохранения изменений?', () => {
      cleanupModalStateOnClose(modalId);
      closeSheetModal(modalId, false);
    }, { okText: 'Закрыть', danger: true });
    return;
  }
  cleanupModalStateOnClose(modalId);
  closeSheetModal(modalId, fromSwipe);
  if (modalId === 'routePickerModal') {
    screenHandlers.flushPendingRoutePicker?.();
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
  cleanupModalStateOnClose(modalId);
  closeSheetModal(modalId, false);
  if (modalId === 'routePickerModal') {
    screenHandlers.flushPendingRoutePicker?.();
  }
}

export {
  applyTabUI, captureModalSnapshot, closeArchiveSearchBar, closeArchiveView,
  closeModal, closePhotoSourceDialog, closeStoreDetailView, closeStoresSearchBar,
  finishOnboardingFlow, flushRouteReorder, handleBulkPhotoSelection, isModalDirty,
  isRouteDragRunning, markOnboardingCompleted, modalInitialSnapshots, openArchiveView,
  openEditStoreDialog, openStoreDetailView, refreshStoreDetailView, registerScreenHandlers,
  renderAccessBlockedEmpty, renderActiveTabView, renderAll, renderCityFilterBar,
  renderNavBadges, renderRouteScreen, requestCloseModal, selectCityFilter,
  switchTab, triggerArchiveCurrentStore, triggerCompleteStoreVisit, triggerDeleteStorePermanently,
  triggerMarkStoreVisit, triggerRestoreStore
};
