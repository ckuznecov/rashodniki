// === МАРШРУТ, ВИЗИТЫ, DRAG-AND-DROP И ВЫБОР ТОЧЕК ReCon (v2.2.1) ===

import {
  canSwitchCities, commitPendingVisitCompletion, confirmDialog, esc,
  getActiveTodayIso, getAllowedCities, getCurrentUser, getEffectiveTechCity,
  getTaskMedia, haptic, hideToast, isEmulatingTechnician,
  isStoreInRouteToday, needsStandaloneLogin, nowLocalStr, offlineToast,
  openSheetModal, pendingVisitCompletions, queueAction, saveCache,
  shortCityLabel, showToast, state
} from './sync.js?v=2.2.1';
import {
  CAM_ICON, CHECK_ICON, CLOCK_ICON, COPY_ICON,
  DOWN_ICON, EMPTY_ICONS, GRIP_ICON, NAV_ICON,
  NOTE_ICON, ORDER_ICON, PLUS_ICON, UP_ICON,
  USER_ICON, YMAP_PIN_ICON, debounce, extractTimeShort,
  formatStoreTitleHtml, getTodayDatePrefixRu, getTodayUtcMs, getUserInitials,
  isActionDebounced, parseStoreDateParts, promptCompleteVisitStoreIds, ui
} from './ui-state.js?v=2.2.1';
import { pluralStores } from './admin.js?v=2.2.1';
import { getFilteredStores, renderAccessBlockedEmpty, renderAll } from './stores.js?v=2.2.1';
import { renderStoreDetail } from './store-detail.js?v=2.2.1';

// === БЫСТРЫЕ ПЕРЕКЛЮЧАТЕЛИ И УМНЫЙ СТАРТ ===

function toggleColleaguesRoute() {
  haptic('light');
  ui.colleaguesRouteExpanded = !ui.colleaguesRouteExpanded;
  renderRouteView();
}

function dismissVisitFinishPrompt(storeId) {
  haptic('light');
  const sid = storeId || state.selectedStoreId;
  if (sid) promptCompleteVisitStoreIds.delete(String(sid));
  if (state.selectedStoreId) renderStoreDetail();
  if (state.tab === 'route') renderRouteView();
}

function applySmartStartTab(source) {
  if (ui.userTouchedTab || state.selectedStoreId || state.tab === 'archive' || state.tab === 'profile' || state.tab === 'admin' || needsStandaloneLogin()) {
    return;
  }
  if (source === 'server' && ui.initialSmartStartDone) {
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
    ui.initialSmartStartDone = true;
  }
}

// === ДАВНОСТЬ ВИЗИТОВ И СТАТУС МАРШРУТА ===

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

// === ОПЕРАЦИИ С МАРШРУТОМ И ЗАВЕРШЕНИЕМ ВИЗИТОВ ===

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
  if (!ui.routePickerInitialMine) return;
  const initialSet = ui.routePickerInitialMine;
  ui.routePickerInitialMine = null;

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

  const deferSync = Boolean(fromPicker && ui.routePickerInitialMine);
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

// === СОРТИРОВКА И DRAG-AND-DROP МАРШРУТА ===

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

function isRouteDragActive() {
  return Boolean(routeDrag.active);
}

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
  ui.routeEditMode = !ui.routeEditMode;
  if (!ui.routeEditMode) {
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
  if (!ui.pendingReorderTimer) return;
  clearTimeout(ui.pendingReorderTimer);
  ui.pendingReorderTimer = null;
  const ids = ui.pendingReorderIds;
  ui.pendingReorderIds = null;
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
  ui.pendingReorderIds = [...orderedIds];
  if (ui.pendingReorderTimer) clearTimeout(ui.pendingReorderTimer);
  ui.pendingReorderTimer = setTimeout(() => {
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
  if (!ui.routeEditMode || routeDrag.active) return;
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
    if (!ui.routeEditMode || e.touches.length !== 1) return;
    const handle = e.target && e.target.closest('.route-drag-handle');
    if (!handle) return;
    e.preventDefault();
    startRouteDrag(handle, e.touches[0].clientY, 'touch');
  }, { passive: false });

  listEl.addEventListener('mousedown', e => {
    if (!ui.routeEditMode || e.button !== 0) return;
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

// === РЕНДЕР ВКЛАДКИ «МАРШРУТ», КОЛЛЕГ И ШТОРКИ ВЫБОРА ===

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

  const stepStr = String(stepNumber).padStart(2, '0');
  const totalStr = String(totalStops).padStart(2, '0');

  return `
    <div class="card route-focus-card ${hasUrgent ? 'card-urgent' : ''}">
      <div class="route-focus-head" data-action="open-store-detail" data-store-id="${esc(s.id)}">
        <div class="route-focus-eyebrow">
          <span class="route-focus-badge">Следующая · ${stepStr} / ${totalStr}</span>
          ${urgentPillHtml}
        </div>
        <div class="route-focus-title">${esc(s.name)}</div>
        ${(cityChipHtml || hasAddress) ? `<div class="route-focus-addr">${cityChipHtml}${hasAddress ? esc(s.address) : ''}</div>` : ''}
        ${noteSnippetHtml}
        ${previewHtml}
        ${readyToFinishHtml}
      </div>
      <div class="route-focus-actions">
        <button type="button" class="route-focus-done-btn" data-action="complete-store-visit" data-store-id="${esc(s.id)}" title="Завершить посещение">
          ${CHECK_ICON}
          <span>Завершить</span>
        </button>
        ${navBtnHtml}
        <button type="button" class="route-focus-cam-btn" data-action="trigger-photo-start" data-store-id="${esc(s.id)}" title="Фото-старт проблемы" aria-label="Создать проблему с фото">${CAM_ICON}</button>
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
            <div class="store-title">${formatStoreTitleHtml(s.name, hasNote)}</div>
            ${(cityChipHtml || hasAddress) ? `<div class="store-sub">${cityChipHtml}${hasAddress ? esc(s.address) : ''}</div>` : ''}
            <div class="route-done-time">${esc(doneLabel)}</div>
            ${previewHtml}
          </div>
          <button type="button" class="btn-sm btn-ghost" data-action="reopen-store-visit" data-store-id="${esc(s.id)}">Вернуть</button>
        </div>
      </div>
    `;
  }

  if (ui.routeEditMode) {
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
          <div class="store-title">${formatStoreTitleHtml(s.name, hasNote)}</div>
          ${(cityChipHtml || hasAddress) ? `<div class="store-sub">${cityChipHtml}${hasAddress ? esc(s.address) : ''}</div>` : ''}
          ${previewHtml}
        </div>
        ${mapBtnHtml}
      </div>
    </div>
  `;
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

  const isOpen = Boolean(ui.colleaguesRouteExpanded);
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
    ui.routeEditMode = false;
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
          <svg class="settings-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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

  if (activeStops.length <= 1 && ui.routeEditMode) {
    ui.routeEditMode = false;
  }

  const progressPct = list.length ? Math.round((doneStops.length / list.length) * 100) : 0;
  const headerSub = activeStops.length === 0
    ? 'Все точки закрыты'
    : `Сегодня · ${pluralStores(list.length)}`;

  const progressBarHtml = `<div class="route-progress-track"><div class="route-progress-fill" style="width:${progressPct}%"></div></div>`;

  const modeBtnLabel = ui.routeEditMode ? 'Готово' : 'Порядок';
  const modeBtnHtml = activeStops.length > 1
    ? `<button type="button" class="btn-route-mode ${ui.routeEditMode ? 'is-active' : ''}" data-action="toggle-route-edit-mode">
         ${ui.routeEditMode ? CHECK_ICON : ORDER_ICON}
         <span>${modeBtnLabel}</span>
       </button>`
    : '';

  const pickBtnHtml = !ui.routeEditMode && activeStops.length > 0
    ? `<button type="button" class="btn-route-pick-inline" data-action="open-route-picker">
         ${PLUS_ICON}
         <span>Точки</span>
       </button>`
    : '';

  let activeSectionHtml = '';
  if (activeStops.length === 0) {
    activeSectionHtml = renderShiftSummaryHtml(doneStops);
  } else if (ui.routeEditMode) {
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
         <div class="route-group-list">
           ${restStops.map((s, idx) => renderRouteCardHtml(s, idx + 1, activeStops.length, tasksByStore[s.id])).join('')}
         </div>`
      : '';
    activeSectionHtml = `${focusHtml}${restHtml}`;
  }

  const doneHtml = doneStops.length
    ? `<div class="section-label">
         <span>Пройдено</span>
         <span class="section-label-count">${doneStops.length}</span>
       </div>
       <div class="route-group-list">
         ${doneStops.map((s, idx) => renderRouteCardHtml(s, idx, 0, tasksByStore[s.id])).join('')}
       </div>`
    : '';

  container.innerHTML = `
    <div class="route-header-bar">
      <div class="route-header-meta">
        <span class="route-progress-count">${doneStops.length} / ${list.length}</span>
        <span class="route-header-sub">${esc(headerSub)}</span>
      </div>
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

  if (ui.routeEditMode) {
    bindRouteDragHandlers();
  }
}

const debouncedRenderRoutePickerList = debounce(() => renderRoutePickerList(), 140);

function openRoutePickerModal() {
  const me = getCurrentUser();
  if (me.accessStatus !== 'ok') {
    showToast('Сначала нужно назначить город');
    return;
  }
  haptic('light');
  ui.routePickerInitialMine = new Set(getMyRouteStoresRaw().map(s => String(s.id)));
  ui.routePickerQuery = '';
  const searchEl = document.getElementById('routePickerSearch');
  debouncedRenderRoutePickerList.cancel();
  if (searchEl) searchEl.value = '';
  renderRoutePickerList();
  openSheetModal('routePickerModal');
}

function handleRoutePickerSearch(el) {
  ui.routePickerQuery = String(el?.value || '').trim().toLowerCase();
  if (!ui.routePickerQuery) {
    debouncedRenderRoutePickerList.cancel();
    renderRoutePickerList();
    return;
  }
  debouncedRenderRoutePickerList();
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
    searchEl.classList.toggle('hidden', baseStores.length < 6 && !ui.routePickerQuery);
  }

  const tasksByStore = {};
  state.openTasks.forEach(t => {
    if (!tasksByStore[t.store_id]) tasksByStore[t.store_id] = [];
    tasksByStore[t.store_id].push(t);
  });

  let filtered = baseStores;
  if (ui.routePickerQuery) {
    filtered = baseStores.filter(s => {
      const hay = `${s.name || ''} ${s.address || ''} ${s.city || ''}`.toLowerCase();
      return hay.indexOf(ui.routePickerQuery) !== -1;
    });
  }

  if (!filtered.length) {
    listEl.innerHTML = `<div class="picker-empty">${ui.routePickerQuery ? 'Ничего не найдено' : 'Нет доступных магазинов'}</div>`;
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

export {
  applySmartStartTab, compareStoresByVisitStaleness, completeStoreVisit, dismissVisitFinishPrompt,
  flushPendingRoutePicker, flushPendingRouteReorder, getMyRouteStoresRaw, getStoreRouteMeta,
  getStoreVisitInfo, handleRoutePickerSearch, isRouteDragActive, isRoutePickerOpen,
  markStoreVisit, moveRouteStore, openRoutePickerModal, renderRoutePickerList,
  renderRouteView, reopenStoreVisit, toggleColleaguesRoute, toggleRouteEditMode,
  toggleStoreRoute
};
