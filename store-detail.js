// === КАРТОЧКА МАГАЗИНА, МЕДИА-СЕТКА И ПОЛНАЯ ИСТОРИЯ ReCon (v2.4.4) ===

import {
  API_URL, canSwitchCities, cleanupLocalThumbUrls, esc,
  fetchWithTimeout, findAnyStore, getAuthPayloadFields, getCurrentUser,
  getMediaOutboxStatus, getTaskMedia, getTaskOutboxStatus, handleServerAuthRequired,
  haptic, isCapacitorEnv, isStoreArchived, isTelegramEnv,
  loadedFullArchiveStoreIds, localThumbUrls, markStoreTasksViewed, needsStandaloneLogin,
  normalizeTask, openSheetModal, pendingCompletions, queueAction,
  removeUnsentMediaFromOutbox, saveCache, shortCityLabel, showToast,
  state, syncRuntime, tg
} from './sync.js?v=2.4.4';
import { extractTimeShort, getStoreRouteMeta, getStoreVisitInfo, isVisitReportTask } from './domain.js?v=2.4.4';
import {
  ARCHIVE_BOX_ICON, CAM_ICON, CHECK_ICON, CLOCK_ICON,
  COPY_ICON, EDIT_ICON, EXT_ARROW_ICON, EYE_ICON,
  REPORT_ICON, RESTORE_ICON, ROUTE_ICON, TRASH_ICON,
  USER_ICON, YMAP_PIN_ICON, expandedViewersTaskIds, isActionDebounced,
  promptCompleteVisitStoreIds, renderEmpty, ui
} from './ui-state.js?v=2.4.4';
import {
  applyTabUI, closeModal, openEditStoreDialog, renderActiveTabView,
  renderAll, renderCityFilterBar, renderNavBadges, triggerArchiveCurrentStore,
  triggerCompleteStoreVisit, triggerDeleteStorePermanently, triggerMarkStoreVisit, triggerRestoreStore
} from './router.js?v=2.4.4';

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
  openEditStoreDialog();
}

function storeActionArchive() {
  closeModal('storeActionsModal');
  triggerArchiveCurrentStore();
}

function storeActionRestore() {
  const id = state.selectedStoreId;
  closeModal('storeActionsModal');
  if (id) triggerRestoreStore(id);
}

function storeActionDelete() {
  const id = state.selectedStoreId;
  closeModal('storeActionsModal');
  if (id) triggerDeleteStorePermanently(id);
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
    triggerCompleteStoreVisit(store.id);
  } else {
    triggerMarkStoreVisit(store.id);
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
             <button type="button" class="btn-confirm" data-action="complete-task" data-task-id="${esc(t.id)}">${CHECK_ICON}<span>${t.kind === 'admin' ? 'Выполнено' : 'Решено'}</span></button>
             <button type="button" class="btn-complete-report" data-action="open-complete-report" data-task-id="${esc(t.id)}" title="Закрыть с фото и комментарием">${REPORT_ICON}<span>С отчётом</span></button>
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
    archiveBox.innerHTML = '<div class="detail-archive-group">' + storeArchive.map(t => {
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
              <div class="task-card-title">${esc(reportText)}</div>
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
            <div class="task-card-title">${esc(t.part)}</div>
            ${t.note ? `<div class="task-card-note">${esc(t.note)}</div>` : ''}
            ${resNoteHtml}
            <div class="task-card-date">${esc(metaParts.filter(Boolean).join(' · '))}</div>
          </div>
          ${!archived ? `<button type="button" class="btn-sm btn-ghost" data-action="restore-task" data-task-id="${esc(t.id)}">Вернуть</button>` : ''}
        </div>
      `;
    }).join('') + '</div>';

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
  if (!storeId || ui.loadingStoreArchiveId || needsStandaloneLogin()) return;
  haptic('light');
  const epoch = syncRuntime.sessionEpoch;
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
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    const data = await res.json();
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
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
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) return;
    showToast('Нет связи — не удалось загрузить историю');
  } finally {
    if (epoch === syncRuntime.sessionEpoch) {
      ui.loadingStoreArchiveId = null;
      if (!needsStandaloneLogin() && state.selectedStoreId === storeId) {
        renderStoreDetail();
      }
    }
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

  // Если фото ещё ждёт отправки в outbox и не в полёте — снимаем по qid без отправки на сервер
  if (removeUnsentMediaFromOutbox(mediaId)) {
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

  cleanupLocalThumbUrls();
  saveCache();
  renderAll();
  showToast('Фото удалено');
  queueAction({
    action: 'removeTaskMedia',
    task_id: taskId,
    media_id: mediaId
  }, `Удаление фото: ${task.part}`);
}

export {
  canDeleteTaskMediaItem, closeStoreDetail, deleteTaskSingleMedia, handleDetailVisitAction,
  loadFullStoreArchive, openStoreActionsModal, openStoreDetail, renderStoreDetail,
  storeActionArchive, storeActionDelete, storeActionEdit, storeActionRestore,
  switchStoreTab, toggleDetailStoreNote, toggleTaskViewers
};
