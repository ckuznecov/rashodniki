// === ПРОБЛЕМЫ, ЗАДАЧИ, ОТЧЁТЫ И ЕДИНЫЙ ВЫБОР ФОТО ReCon (v2.4.4) ===

import {
  MAX_TASK_MEDIA, cancelUnsentTaskInOutbox, cleanupLocalThumbUrls, closeSheetModal,
  commitPendingCompletion, confirmDialog, esc, findAnyStore,
  getActiveTodayIso, getCurrentUser, getTaskMedia, haptic,
  hideToast, isStoreArchived, localThumbUrls, makeId,
  needsStandaloneLogin, nowLocalStr, offlineToast, openSheetModal,
  pendingCompletions, preparePhotoFiles, queueAction, recordLocalVisit,
  removeLocalVisit, removeUnsentMediaFromOutbox, ruDateToIso, saveCache,
  showToast, state, syncRuntime
} from './sync.js?v=2.4.4';
import { getStoreRouteMeta } from './domain.js?v=2.4.4';
import {
  completingTaskIds, isActionDebounced, promptCompleteVisitStoreIds, ui,
  withMediaCompressingLock
} from './ui-state.js?v=2.4.4';
import { captureModalSnapshot, closeModal, handleBulkPhotoSelection, renderAll } from './router.js?v=2.4.4';

// === ЕДИНЫЙ ВЫБОР ФОТО (КАМЕРА / ГАЛЕРЕЯ) И ФОТО-СТАРТ ===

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
  const removed = ui.modalMediaItems.splice(idx, 1);
  if (removed.length && removed[0] && removed[0].isNew && removed[0].id) {
    delete localThumbUrls[removed[0].id];
  }
  cleanupLocalThumbUrls();
  renderModalMediaGrid();
}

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
    await handleBulkPhotoSelection(files);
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
  if (!files || !files.length || !sid || needsStandaloneLogin()) return;

  const epoch = syncRuntime.sessionEpoch;
  const takeCount = Math.min(files.length, MAX_TASK_MEDIA);
  showToast(takeCount > 1 ? `Сжимаю фото (${takeCount})...` : 'Сжимаю фото...');
  const added = await withMediaCompressingLock(null, () => preparePhotoFiles(files, MAX_TASK_MEDIA));
  if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) {
    cleanupLocalThumbUrls();
    return;
  }
  if (!added.length) return;

  openAddTaskModal({ storeId: sid, initialMedia: added });
}

// === ДОБАВЛЕНИЕ, ПРАВКА И УДАЛЕНИЕ ПРОБЛЕМ ===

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

  const epoch = syncRuntime.sessionEpoch;
  const takeCount = Math.min(files.length, remaining);
  showToast(takeCount > 1 ? `Сжимаю фото (${takeCount})...` : 'Сжимаю фото...');
  await withMediaCompressingLock('saveTaskBtn', async () => {
    const added = await preparePhotoFiles(files, remaining);
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) {
      cleanupLocalThumbUrls();
      return;
    }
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
  const modalMode = ui.taskModalMode;
  const editTaskId = ui.editingTaskId;
  const modalTargetStoreId = ui.taskModalTargetStoreId;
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

  let targetTaskId = editTaskId;

  if (modalMode === 'edit' && editTaskId) {
    const task = state.openTasks.find(t => t.id === editTaskId);
    const keepIdSet = new Set(keepExistingIds.map(String));
    const removedMediaIds = task
      ? getTaskMedia(task).map(m => String(m.id || '')).filter(id => id && !keepIdSet.has(id))
      : [];
    if (task) {
      task.part = part;
      task.note = note;
      task.urgent = urgent;
      task.media = uiMediaList;
      task.photo_url = uiMediaList.length ? uiMediaList[0].url : '';
      removedMediaIds.forEach(mid => {
        delete localThumbUrls[mid];
        removeUnsentMediaFromOutbox(mid);
      });
      cleanupLocalThumbUrls();
      saveCache();
      renderAll();
    }

    queueAction({
      action: 'editTask',
      task_id: editTaskId,
      part,
      note,
      urgent,
      keep_media_ids: keepExistingIds,
      user_id: me.id,
      user_name: me.name
    }, `Правка: ${part}`);

    showToast(offlineToast(newMedia.length ? `Сохраняю и загружаю фото (${newMedia.length})...` : 'Изменения сохранены'));
  } else {
    const storeId = modalTargetStoreId || state.selectedStoreId;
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
    const canceledLocally = cancelUnsentTaskInOutbox(taskId);
    if (!canceledLocally) {
      cleanupLocalThumbUrls();
    }
    saveCache();
    renderAll();
    showToast(isTask ? 'Задача удалена' : 'Проблема удалена');
    if (!canceledLocally) {
      queueAction({ action: 'deleteTask', task_id: taskId }, `Удаление: ${task ? task.part : (isTask ? 'задача' : 'проблема')}`);
    }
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
  if (!files || !files.length || !taskId || needsStandaloneLogin()) return;
  const existingTask = state.openTasks.find(t => t.id === taskId);
  const currentCount = existingTask ? getTaskMedia(existingTask).length : 0;
  const remaining = MAX_TASK_MEDIA - currentCount;
  if (remaining <= 0) {
    showToast(`Максимум ${MAX_TASK_MEDIA} фото на проблему`);
    return;
  }

  const epoch = syncRuntime.sessionEpoch;
  const takeCount = Math.min(files.length, remaining);
  showToast(takeCount > 1 ? `Сжимаю фото (${takeCount})...` : 'Сжимаю фото...');
  const added = await withMediaCompressingLock(null, () => preparePhotoFiles(files, remaining));
  if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) {
    cleanupLocalThumbUrls();
    return;
  }
  if (!added.length) return;

  const task = state.openTasks.find(t => t.id === taskId);
  if (!task) {
    cleanupLocalThumbUrls();
    return;
  }
  {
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

// === ЗАКРЫТИЕ ПРОБЛЕМ, ОТЧЁТЫ О ПОСЕЩЕНИИ И ВОЗВРАТ ===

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
  removeLocalVisit(entry.originalTask.store_id, { dateIso: entry.visitDateIso, source: `task:${taskId}` });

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
  const removed = ui.completeReportMediaItems.splice(idx, 1);
  if (removed.length && removed[0] && removed[0].id) {
    delete localThumbUrls[removed[0].id];
  }
  cleanupLocalThumbUrls();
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
  const removed = ui.visitReportMediaItems.splice(idx, 1);
  if (removed.length && removed[0] && removed[0].id) {
    delete localThumbUrls[removed[0].id];
  }
  cleanupLocalThumbUrls();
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

  const epoch = syncRuntime.sessionEpoch;
  const takeCount = Math.min(files.length, remaining);
  showToast(takeCount > 1 ? `Сжимаю фото (${takeCount})...` : 'Сжимаю фото...');
  await withMediaCompressingLock('visitReportSubmitBtn', async () => {
    const added = await preparePhotoFiles(files, remaining);
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) {
      cleanupLocalThumbUrls();
      return;
    }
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
  recordLocalVisit(store, { at: ts, source: `report:${reportId}`, userId: me.id });
  if (shouldCompleteRoute) {
    store.route_done = true;
    store.route_done_at = ts;
    promptCompleteVisitStoreIds.delete(String(store.id));
    recordLocalVisit(store, { at: ts, source: 'route', userId: me.id });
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
    removeLocalVisit(report.store_id, { at: report.replaced_at, source: `report:${reportId}` });
    const canceledLocally = cancelUnsentTaskInOutbox(reportId);
    if (!canceledLocally) {
      cleanupLocalThumbUrls();
    }
    saveCache();
    renderAll();
    showToast('Отчёт удалён');
    if (!canceledLocally) {
      queueAction({ action: 'deleteTask', task_id: reportId }, 'Удаление отчёта');
    }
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

  const epoch = syncRuntime.sessionEpoch;
  const takeCount = Math.min(files.length, remaining);
  showToast(takeCount > 1 ? `Сжимаю фото (${takeCount})...` : 'Сжимаю фото...');
  await withMediaCompressingLock('completeReportSubmitBtn', async () => {
    const added = await preparePhotoFiles(files, remaining);
    if (epoch !== syncRuntime.sessionEpoch || needsStandaloneLogin()) {
      cleanupLocalThumbUrls();
      return;
    }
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

    recordLocalVisit(parentStore || originalTask.store_id, {
      at: doneAt,
      source: `task:${taskId}`,
      userId: me.id,
      storeName: originalTask.store_name
    });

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
      visitDateIso: ruDateToIso(doneAt) || getActiveTodayIso(),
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
  removeLocalVisit(task.store_id, { at: task.replaced_at, source: `task:${taskId}` });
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

export {
  choosePhotoSource, closePhotoSourceModal, completeTask, deleteCurrentTask,
  deleteVisitReport, handleUnifiedMediaInputChange, openAddTaskModal, openCompleteReportModal,
  openEditTaskModal, openVisitReportModal, pickMedia, removeCompleteMedia,
  removeModalMedia, removeVisitReportMedia, restoreTask, saveTask,
  submitCompleteReport, submitVisitReport, triggerExistingTaskMedia, triggerPhotoStart
};
