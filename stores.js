// === ВКЛАДКИ, СПИСОК МАГАЗИНОВ, ПОИСК, АРХИВ И МОДАЛКИ МАГАЗИНА ReCon (v2.3.0) ===

import {
  DEFAULT_CITIES, canSwitchCities, confirmDialog, esc,
  findAnyStore, getAllowedCities, getCurrentUser, getEffectiveTechCity,
  getTaskMedia, haptic, isEmulatingTechnician, isStoreArchived,
  makeId, nowLocalStr, offlineToast, openSheetModal,
  queueAction, saveCache, shortCityLabel, showToast,
  state
} from './sync.js?v=2.3.0';
import {
  compareStoresByVisitStaleness, getFilteredStores, getStoreRouteMeta, getStoreVisitInfo,
  isPriorityTask
} from './domain.js?v=2.3.0';
import {
  CAM_ICON, CHECK_ICON, CLOCK_ICON, EMPTY_ICONS,
  NOTE_ICON, PLUS_ICON, ROUTE_ICON, USER_ICON,
  YMAP_PIN_ICON, debounce, formatStoreTitleHtml, isActionDebounced,
  renderEmpty, ui
} from './ui-state.js?v=2.3.0';
import {
  captureModalSnapshot, closeModal, closeStoreDetailView, openStoreDetailView,
  renderAccessBlockedEmpty, renderAll
} from './router.js?v=2.3.0';

// === СПИСОК МАГАЗИНОВ, ПОИСК, ФИЛЬТРЫ И АРХИВ ===

function renderStoreCardHtml(s, tasks) {
  const sortedTasks = [...(tasks || [])].sort((a, b) => Number(b.urgent) - Number(a.urgent));
  const hasTasks = sortedTasks.length > 0;
  const hasUrgent = sortedTasks.some(t => t.urgent);
  const hasPriority = sortedTasks.some(isPriorityTask);
  const hasAddress = Boolean((s.address || '').trim());
  const hasNote = Boolean((s.note || '').trim());
  const isMissingCity = canSwitchCities() && !s.city;
  const showCityInline = canSwitchCities() && ((state.selectedCity === 'all' && Boolean(s.city)) || isMissingCity);
  const route = getStoreRouteMeta(s);

  const statusDotHtml = hasUrgent
    ? '<span class="store-status-dot is-urgent" aria-hidden="true"></span>'
    : (hasPriority ? '<span class="store-status-dot is-warn" aria-hidden="true"></span>' : '');

  // Ряд 2: лаконичный адрес + тихий маркер города
  const subParts = [];
  if (hasAddress) subParts.push(`<span class="store-addr-text">${esc(s.address)}</span>`);
  if (isMissingCity) {
    subParts.push('<span class="store-city-inline is-missing">Без города</span>');
  } else if (showCityInline) {
    subParts.push(`<span class="store-city-inline">${hasAddress ? '· ' : ''}${esc(shortCityLabel(s.city))}</span>`);
  }
  const subRowHtml = subParts.length ? `<div class="store-sub">${subParts.join('')}</div>` : '';

  // Ряд 3 (левая часть): сдержанные монохромные теги проблем (цвет только у срочных)
  const previewTags = [];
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

  // Ряд 3 (правая часть): сдержанный текстовый статус маршрута или давности визита
  const visit = getStoreVisitInfo(s);
  const visitTitle = visit.byName ? `${visit.detailMain} · ${visit.byName}` : visit.detailMain;
  let statusMetaHtml = '';
  if (route.inRoute) {
    if (route.isDone) {
      statusMetaHtml = `<span class="store-status-meta is-done">${CHECK_ICON}<span>Посещено · ${esc(route.ownerName)}</span></span>`;
    } else if (route.isMine) {
      statusMetaHtml = `<span class="store-status-meta is-route">${ROUTE_ICON}<span>В маршруте</span></span>`;
    } else {
      statusMetaHtml = `<span class="store-status-meta">${USER_ICON}<span>Сегодня · ${esc(route.ownerName)}</span></span>`;
    }
  } else if (visit.hasVisit || state.storesFilter === 'stale') {
    statusMetaHtml = `<span class="store-status-meta store-visit-meta ${visit.tone}" title="${esc(visitTitle)}">${CLOCK_ICON}<span>${esc(visit.shortLabel)}</span></span>`;
  }

  const footerRowHtml = (previewTags.length || statusMetaHtml)
    ? `<div class="store-footer-row">
         ${previewTags.length ? `<div class="store-preview">${previewTags.join('')}</div>` : ''}
         ${statusMetaHtml}
       </div>`
    : '';

  const mapBtnHtml = hasAddress
    ? `<button type="button" class="map-circle-btn" data-action="open-yandex-maps" data-store-id="${esc(s.id)}" title="Открыть в Яндекс Картах" aria-label="Открыть в Яндекс Картах">${YMAP_PIN_ICON}</button>`
    : '';
  const chevronHtml = `<span class="store-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></span>`;

  return `
    <div class="card store-card ${hasUrgent ? 'card-urgent' : ''}" data-action="open-store-detail" data-store-id="${esc(s.id)}">
      <div class="store-info">
        <div class="store-title-row">
          ${statusDotHtml}
          <div class="store-title">${formatStoreTitleHtml(s.name, hasNote)}</div>
        </div>
        ${subRowHtml}
        ${footerRowHtml}
      </div>
      <div class="store-right">${mapBtnHtml}${chevronHtml}</div>
    </div>
  `;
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

const debouncedRenderStores = debounce(() => renderStores(), 140);

function closeStoresSearch() {
  haptic('light');
  debouncedRenderStores.cancel();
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
  debouncedRenderStores.cancel();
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
  const clearBtnEl = document.getElementById('storesSearchClearBtn');
  if (clearBtnEl) clearBtnEl.classList.toggle('hidden', !ui.storesSearchQuery);
  if (!ui.storesSearchQuery) {
    debouncedRenderStores.cancel();
    renderStores();
    return;
  }
  debouncedRenderStores();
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

const debouncedRenderArchivedStores = debounce(() => renderArchivedStores(), 140);

function closeArchiveSearch() {
  haptic('light');
  debouncedRenderArchivedStores.cancel();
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
  debouncedRenderArchivedStores.cancel();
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
  const clearBtnEl = document.getElementById('archiveSearchClearBtn');
  if (clearBtnEl) clearBtnEl.classList.toggle('hidden', !ui.archiveSearchQuery);
  if (!ui.archiveSearchQuery) {
    debouncedRenderArchivedStores.cancel();
    renderArchivedStores();
    return;
  }
  debouncedRenderArchivedStores();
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
  const addBtn = document.getElementById('storesAddBtn');

  const me = getCurrentUser();
  const isStoresActive = Boolean(visible && me.accessStatus === 'ok' && state.tab === 'stores' && !state.selectedStoreId);

  if (addBtn) addBtn.classList.toggle('hidden', !isStoresActive);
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

// === МОДАЛКИ МАГАЗИНА И ЗАКРЫТИЕ ШТОРОК ===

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
    openStoreDetailView(id);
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
    closeStoreDetailView();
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
    closeStoreDetailView();
    state.archivedStores = state.archivedStores.filter(s => s.id !== storeId);
    state.openTasks = state.openTasks.filter(t => t.store_id !== storeId);
    saveCache();
    renderAll();
    showToast('Магазин удалён');
    queueAction({ action: 'deleteStore', store_id: storeId }, `Удаление: ${store ? store.name : 'магазин'}`);
  }, { okText: 'Удалить', danger: true });
}

export {
  archiveCurrentStore, clearArchiveSearch, clearStoresSearch, closeArchiveSearch,
  closeStoresSearch, deleteStorePermanently, handleArchiveSearchInput, handleStoresSearchInput,
  openArchiveSearch, openEditStoreModal, openStoreModal, openStoresSearch,
  pickModalCity, renderArchivedStores, renderStores, renderStoresHeaderBar,
  restoreStore, saveStore, selectStoresFilter
};
