// === УПРАВЛЕНИЕ, ГОРОДА В ШАПКЕ, КОМАНДА И МАССОВЫЕ ЗАДАЧИ ReCon (v2.4.1) ===

import {
  canSwitchCities, cancelUnsentBulkTaskInOutbox, cleanupLocalThumbUrls, confirmDialog,
  esc, findAnyStore, getAllAdminCities, getAllowedCities,
  getCurrentUser, getEffectiveTechCity, haptic, isEmulatingTechnician,
  isRealAdmin, isRealLeader, isStoreInRouteToday, makeId,
  needsStandaloneLogin, nowLocalStr, offlineToast, openSheetModal,
  preparePhotoFiles, queueAction, saveAdminPrefs, saveCache,
  shortCityLabel, showToast, state, syncRuntime
} from './sync.js?v=2.4.1';
import {
  getFilteredStores, getStoreVisitInfo, getTodayDatePrefixRu, getUserInitials,
  isVisitReportTask, parseStoreDateParts, pluralStores
} from './domain.js?v=2.4.1';
import {
  CHECK_ICON, EDIT_ICON, PLUS_ICON, TRASH_ICON,
  dirtyViews, isActionDebounced, resetSearchQueries, ui,
  withMediaCompressingLock
} from './ui-state.js?v=2.4.1';
import {
  captureModalSnapshot, closeModal, isModalDirty, modalInitialSnapshots,
  openStoreDetailView, renderAll, switchTab
} from './router.js?v=2.4.1';

// === ШАПКА, ПЕРЕКЛЮЧАТЕЛЬ ГОРОДОВ И ДАШБОРД УПРАВЛЕНИЯ ===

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
    const showArchCity = canPickCity && (realAdmin || emulTech || (state.selectedCity && state.selectedCity !== 'all'));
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

  const isArchiveCtx = state.tab === 'archive' && !state.selectedStoreId;
  const sourceStores = isArchiveCtx ? state.archivedStores : state.stores;
  const tasksByStore = {};
  if (!isArchiveCtx) {
    state.openTasks.forEach(t => {
      if (!tasksByStore[t.store_id]) tasksByStore[t.store_id] = [];
      tasksByStore[t.store_id].push(t);
    });
  }

  const rows = [];
  if (!emulTech) {
    const isAllActive = activeCity === 'all';
    rows.push(`
      <button type="button" class="admin-city-row ${isAllActive ? 'active' : ''}" data-action="pick-topbar-city" data-city="all">
        <span class="admin-city-left">
          <span class="admin-city-name">Все города</span>
        </span>
        <span class="admin-city-right">
          <span class="admin-city-count">${sourceStores.length}</span>
          ${isAllActive ? `<span class="admin-city-check">${CHECK_ICON}</span>` : ''}
        </span>
      </button>
    `);
  }

  cities.forEach(city => {
    const cityStores = sourceStores.filter(s => s.city === city);
    let hasNeed = false;
    let hasUrgent = false;
    if (!isArchiveCtx) {
      cityStores.forEach(s => {
        const ts = tasksByStore[s.id] || [];
        if (ts.length) hasNeed = true;
        if (ts.some(t => t.urgent)) hasUrgent = true;
      });
    }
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

  const unassignedCount = sourceStores.filter(s => !s.city).length;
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
  ui.adminFeedExpanded = false;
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
      bulkListEl.innerHTML = '<div class="admin-bulk-group">' + batches.map(b => {
        const total = b.openCount + b.doneCount;
        const pct = total > 0 ? Math.round((b.doneCount / total) * 100) : 0;
        return `
          <div class="admin-bulk-card is-clickable" data-action="open-bulk-detail" data-batch-id="${esc(b.batch_id)}">
            <div class="bulk-batch-top">
              <div class="store-info">
                ${b.urgent ? '<span class="status-pill is-urgent bulk-urgent-pill">Срочно</span>' : ''}
                <div class="bulk-batch-title">${esc(b.part)}</div>
                ${b.note ? `<div class="bulk-batch-note">${esc(b.note)}</div>` : ''}
              </div>
              <svg class="settings-chevron bulk-card-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
      }).join('') + '</div>';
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
  ui.adminFeedExpanded = !ui.adminFeedExpanded;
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
  const visible = ui.adminFeedExpanded ? events : events.slice(0, LIMIT);
  const showCity = state.selectedCity === 'all' && !isEmulatingTechnician();

  const rowsHtml = visible.map(ev => {
    const metaParts = [];
    if (ev.actor) metaParts.push(ev.actor);
    if (ev.storeName) metaParts.push(ev.storeName);
    const cityChip = (showCity && ev.city)
      ? `<span class="store-city-chip">${esc(shortCityLabel(ev.city))}</span>`
      : '';

    const chevronHtml = ev.storeId
      ? `<svg class="settings-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>`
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
         ${ui.adminFeedExpanded ? 'Свернуть' : `Показать все (${events.length})`}
       </button>`
    : '';

  listEl.innerHTML = `
    <div class="settings-group profile-settings-group admin-feed-card">
      ${rowsHtml}
      ${toggleBtnHtml}
    </div>
  `;
}

// === УПРАВЛЕНИЕ КОМАНДОЙ (ОДОБРЕНИЕ И БЛОКИРОВКА) ===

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
  if (isActionDebounced('block_user_' + targetId, 500)) return;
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

function openBulkTaskModal() {
  if (!isRealAdmin()) return;
  haptic('light');

  ui.bulkTaskScope = (state.selectedCity && state.selectedCity !== 'all' && state.selectedCity !== '__none__')
    ? ('city:' + state.selectedCity)
    : 'all';
  ui.bulkSelectedStoreIds = new Set();
  ui.bulkPhotoBase64 = '';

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
  ui.bulkTaskScope = scope;
  renderBulkTaskModalContent();
}

function toggleBulkStore(storeId) {
  haptic('light');
  if (ui.bulkSelectedStoreIds.has(storeId)) ui.bulkSelectedStoreIds.delete(storeId);
  else ui.bulkSelectedStoreIds.add(storeId);
  renderBulkTaskModalContent();
}

function renderBulkPhotoUI() {
  const prev = document.getElementById('bulkPhotoPreview');
  const img = document.getElementById('bulkPhotoImg');
  if (!prev || !img) return;
  if (ui.bulkPhotoBase64) {
    img.src = ui.bulkPhotoBase64;
    prev.classList.remove('hidden');
  } else {
    img.src = '';
    prev.classList.add('hidden');
  }
}

function clearBulkPhoto() {
  haptic('light');
  ui.bulkPhotoBase64 = '';
  cleanupLocalThumbUrls();
  renderBulkPhotoUI();
}

async function handleBulkPhotoFiles(files) {
  if (!files || !files.length || needsStandaloneLogin()) return;
  const epoch = syncRuntime.sessionEpoch;
  showToast('Сжимаю фото...');
  await withMediaCompressingLock('bulkSubmitBtn', async () => {
    const added = await preparePhotoFiles([files[0]], 1);
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) {
      cleanupLocalThumbUrls();
      return;
    }
    if (added.length) {
      ui.bulkPhotoBase64 = added[0].file_base64;
      cleanupLocalThumbUrls();
      renderBulkPhotoUI();
    }
  });
}

function getBulkTargetStores() {
  if (ui.bulkTaskScope === 'all') return [...state.stores];
  if (ui.bulkTaskScope.startsWith('city:')) {
    const c = ui.bulkTaskScope.slice(5);
    return state.stores.filter(s => s.city === c);
  }
  return state.stores.filter(s => ui.bulkSelectedStoreIds.has(s.id));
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
      `<button type="button" class="city-choice-btn ${ui.bulkTaskScope === 'all' ? 'active' : ''}" data-action="select-bulk-scope" data-scope="all">Все города (${state.stores.length})</button>`
    ];
    cities.forEach(c => {
      const cnt = state.stores.filter(s => s.city === c).length;
      const key = 'city:' + c;
      pills.push(`<button type="button" class="city-choice-btn ${ui.bulkTaskScope === key ? 'active' : ''}" data-action="select-bulk-scope" data-scope="${esc(key)}">${esc(shortCityLabel(c))} (${cnt})</button>`);
    });
    pills.push(`<button type="button" class="city-choice-btn ${ui.bulkTaskScope === 'custom' ? 'active' : ''}" data-action="select-bulk-scope" data-scope="custom">Выборочно${ui.bulkTaskScope === 'custom' ? ' (' + ui.bulkSelectedStoreIds.size + ')' : ''}</button>`);
    pillsEl.innerHTML = pills.join('');
  }

  // Custom checklist
  const checkEl = document.getElementById('bulkStoresChecklist');
  if (checkEl) {
    if (ui.bulkTaskScope !== 'custom') {
      checkEl.classList.add('hidden');
      checkEl.innerHTML = '';
    } else {
      const sorted = [...state.stores].sort((a, b) => {
        if (a.city !== b.city) return String(a.city || '').localeCompare(String(b.city || ''), 'ru');
        return String(a.name || '').localeCompare(String(b.name || ''), 'ru');
      });
      checkEl.innerHTML = sorted.map(s => {
        const selected = ui.bulkSelectedStoreIds.has(s.id);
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
  if (ui.mediaCompressingCount > 0) { showToast('Дождись сжатия фото...'); return; }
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
  const photo = ui.bulkPhotoBase64;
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

function openBulkDetailModal(batchId) {
  if (!isRealAdmin() || !batchId) return;
  haptic('light');
  ui.activeBulkDetailId = String(batchId);
  ui.bulkDetailEditing = false;
  delete modalInitialSnapshots['bulkDetailModal'];
  renderBulkDetailModalContent();
  openSheetModal('bulkDetailModal');
}

function startBulkDetailEdit() {
  if (!isRealAdmin() || !ui.activeBulkDetailId) return;
  haptic('light');
  ui.bulkDetailEditing = true;
  renderBulkDetailModalContent();
  captureModalSnapshot('bulkDetailModal');
  setTimeout(() => {
    document.getElementById('bulkEditPartInput')?.focus();
  }, 120);
}

function cancelBulkDetailEdit() {
  haptic('light');
  ui.bulkDetailEditing = false;
  delete modalInitialSnapshots['bulkDetailModal'];
  renderBulkDetailModalContent();
}

function saveBulkDetailEdit() {
  if (!isRealAdmin() || !ui.activeBulkDetailId) return;
  if (isActionDebounced('edit_bulk_' + ui.activeBulkDetailId, 500)) return;
  const part = String(document.getElementById('bulkEditPartInput')?.value || '').trim();
  const note = String(document.getElementById('bulkEditNoteInput')?.value || '').trim();
  const urgent = Boolean(document.getElementById('bulkEditUrgentInput')?.checked);
  if (!part) { showToast('Напиши текст задачи'); return; }

  const batchId = ui.activeBulkDetailId;
  haptic('medium');
  ui.bulkDetailEditing = false;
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
  const proceed = () => {
    ui.bulkDetailEditing = false;
    delete modalInitialSnapshots['bulkDetailModal'];
    closeModal('bulkDetailModal');
    openStoreDetailView(storeId, targetTab || 'open');
  };
  if (isModalDirty('bulkDetailModal')) {
    confirmDialog('Закрыть без сохранения изменений?', proceed, { okText: 'Закрыть', danger: true });
    return;
  }
  proceed();
}

function renderBulkDetailModalContent() {
  const bodyEl = document.getElementById('bulkDetailBody');
  const pillEl = document.getElementById('bulkDetailProgressPill');
  const footerEl = document.getElementById('bulkDetailFooter');
  if (!bodyEl || !ui.activeBulkDetailId) return;

  const batchId = ui.activeBulkDetailId;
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
  if (ui.bulkDetailEditing) {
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
        <svg class="settings-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
    footerEl.classList.toggle('hidden', ui.bulkDetailEditing);
  }
}

function deleteBulkTaskBatch(batchId) {
  if (!isRealAdmin() || !batchId) return;
  confirmDialog('Удалить эту задачу со всех оставшихся магазинов?', () => {
    haptic('heavy');
    state.openTasks = state.openTasks.filter(t => String(t.batch_id || '') !== String(batchId));
    if (ui.activeBulkDetailId === String(batchId)) {
      ui.bulkDetailEditing = false;
      delete modalInitialSnapshots['bulkDetailModal'];
      closeModal('bulkDetailModal');
    }
    const canceledLocally = cancelUnsentBulkTaskInOutbox(batchId);
    if (!canceledLocally) {
      cleanupLocalThumbUrls();
    }
    saveCache();
    renderAll();
    showToast('Задача удалена');
    if (!canceledLocally) {
      queueAction({ action: 'deleteBulkTask', batch_id: batchId }, 'Удаление задачи');
    }
  }, { okText: 'Удалить', danger: true });
}

export {
  approveUser, cancelBulkDetailEdit, clearBulkPhoto, deleteBulkTaskBatch,
  handleBulkPhotoFiles, openAdminKpiTarget, openBulkDetailModal, openBulkDetailStore,
  openBulkTaskModal, openCitySwitchModal, openTeamModal, pickTopbarCity,
  renderAdminView, renderBulkDetailModalContent, renderBulkTaskModalContent, renderCitySwitchModal,
  renderTeamModalContent, saveBulkDetailEdit, selectBulkScope, setAdminViewMode,
  startBulkDetailEdit, submitBulkTask, toggleAdminFeedExpanded, toggleBulkStore,
  toggleUserBlocked, updateTopbarBrandUI
};
