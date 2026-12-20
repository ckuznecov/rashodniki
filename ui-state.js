// === ИКОНКИ, ОБЩЕЕ UI-СОСТОЯНИЕ И БАЗОВЫЕ ХЕЛПЕРЫ ReCon (v2.2.1) ===

import { esc, getActiveTodayIso, needsStandaloneLogin } from './sync.js?v=2.2.1';

const YMAP_PIN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
const EDIT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
const CAM_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
const NOTE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
const EYE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
const USER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
const ROUTE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2.6"/><path d="M9 19h7.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="2.6"/></svg>';
const CHECK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
const UP_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
const DOWN_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
const PLUS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
const CLOCK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>';
const ORDER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15l5 5 5-5"/><path d="M7 9l5-5 5 5"/></svg>';
const EXT_ARROW_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>';
const ARCHIVE_BOX_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5" rx="1"/><line x1="10" y1="12" x2="14" y2="12"/></svg>';
const TRASH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
const RESTORE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>';
const GRIP_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
const NAV_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>';
const COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const REPORT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>';
const STORE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l2-4h14l2 4"/><path d="M3 9v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9"/><path d="M9 21v-6h6v6"/></svg>';
const WIFI_OFF_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>';
const ADMIN_GRID_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>';


const EMPTY_ICONS = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l2-4h14l2 4"/><path d="M3 9v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9"/><path d="M9 21v-6h6v6"/></svg>',
  archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5" rx="1"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
  wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  route: ROUTE_ICON,
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>'
};

const PTR_ARROW_SVG = '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>';
const PTR_SPIN_SVG = '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>';

// Единый контейнер изменяемого UI-состояния (подготовка к ES-модулям)
const ui = {
  storeModalMode: 'add',
  modalSelectedCity: '',
  taskModalMode: 'add',
  editingTaskId: null,
  taskModalTargetStoreId: null,
  modalMediaItems: [],
  activeMediaPickTarget: null,
  photoSourcePendingTarget: null,
  mediaCompressingCount: 0,

  completeReportTaskId: null,
  completeReportMediaItems: [],
  visitReportStoreId: null,
  visitReportMediaItems: [],

  lastExitBackTs: 0,
  userTouchedTab: false,
  initialSmartStartDone: false,
  detailNoteExpandedStoreId: null,
  colleaguesRouteExpanded: false,
  storesSearchOpen: false,
  storesSearchQuery: '',
  archiveSearchOpen: false,
  archiveSearchQuery: '',
  adminFeedExpanded: false,

  authSubmitting: false,
  bulkTaskScope: 'all', // 'all' | 'city:<name>' | 'custom'
  bulkSelectedStoreIds: new Set(),
  bulkPhotoBase64: '',
  activeBulkDetailId: '',
  bulkDetailEditing: false,
  tgNotifySaving: false,

  routePickerInitialMine: null,
  pendingReorderTimer: null,
  pendingReorderIds: null,
  routePickerQuery: '',
  routeEditMode: false,

  onboardingIndex: 0,
  loadingStoreArchiveId: null
};

const promptCompleteVisitStoreIds = new Set();
const expandedViewersTaskIds = new Set();
const completingTaskIds = new Set();
const actionDebounceMap = {};
const modalInitialSnapshots = {};
const dirtyViews = new Set(['stores', 'route', 'admin', 'profile', 'archive']);

function markAllViewsDirty() {
  dirtyViews.add('stores');
  dirtyViews.add('route');
  dirtyViews.add('admin');
  dirtyViews.add('profile');
  dirtyViews.add('archive');
}

function isVisitReportTask(t) {
  return Boolean(t && (String(t.id || '').startsWith('vr_') || t.kind === 'report'));
}

function isPriorityTask(t) {
  return Boolean(t && (t.urgent || t.kind !== 'admin'));
}

async function withMediaCompressingLock(submitBtnId, asyncWork) {
  const btn = submitBtnId ? document.getElementById(submitBtnId) : null;
  if (btn) {
    const prevCount = Number(btn.dataset.compressLocks || 0);
    if (prevCount === 0) {
      btn.dataset.origLabel = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Сжимаю фото...';
    }
    btn.dataset.compressLocks = String(prevCount + 1);
  }
  ui.mediaCompressingCount++;
  try {
    return await asyncWork();
  } finally {
    ui.mediaCompressingCount = Math.max(0, ui.mediaCompressingCount - 1);
    if (btn) {
      const nextCount = Math.max(0, Number(btn.dataset.compressLocks || 1) - 1);
      if (nextCount === 0) {
        btn.disabled = false;
        if (btn.dataset.origLabel !== undefined) {
          btn.textContent = btn.dataset.origLabel;
          delete btn.dataset.origLabel;
        }
        delete btn.dataset.compressLocks;
      } else {
        btn.dataset.compressLocks = String(nextCount);
      }
    }
  }
}

function debounce(fn, delayMs = 140) {
  let timer = null;
  const wrapped = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, delayMs);
  };
  wrapped.cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };
  return wrapped;
}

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
  } else {
    return false;
  }
  return cur !== base;
}

function resetSearchQueries() {
  ui.storesSearchOpen = false;
  ui.storesSearchQuery = '';
  ui.archiveSearchOpen = false;
  ui.archiveSearchQuery = '';
  const stInp = document.getElementById('storesSearchInput');
  if (stInp) stInp.value = '';
  const arInp = document.getElementById('archiveSearchInput');
  if (arInp) arInp.value = '';
}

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
    <div class="skeleton-card" aria-hidden="true">
      <div class="sk-main">
        <div class="sk-row">
          <span class="sk-dot"></span>
          <span class="sk-line w-58"></span>
        </div>
        <div class="sk-line is-sub w-44"></div>
        <div class="sk-tags">
          <span class="sk-chip w-28"></span>
          <span class="sk-chip w-22"></span>
        </div>
      </div>
      <span class="sk-action"></span>
    </div>
  `).join('');
}

// === ОБЩИЕ УТИЛИТЫ ДАТ, ИНИЦИАЛОВ И ОВЕРЛЕЕВ (v1.9.8) ===

function getUserInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'R';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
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

function extractTimeShort(dateTimeStr) {
  const m = String(dateTimeStr || '').match(/(\d{2}:\d{2})$/);
  return m ? m[1] : '';
}

function getTodayDatePrefixRu() {
  const iso = getActiveTodayIso();
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}.${m[2]}.${m[1]}`;
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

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

function formatStoreTitleHtml(name, hasNote) {
  const clean = String(name || '').trim();
  if (!hasNote) return esc(clean);
  const iconHtml = `<span class="note-indicator" title="Есть заметка по магазину">${NOTE_ICON}</span>`;
  const lastSpace = clean.lastIndexOf(' ');
  if (lastSpace === -1) {
    return `<span class="title-tail-nowrap">${esc(clean)}${iconHtml}</span>`;
  }
  const head = clean.slice(0, lastSpace + 1);
  const tail = clean.slice(lastSpace + 1);
  return `${esc(head)}<span class="title-tail-nowrap">${esc(tail)}${iconHtml}</span>`;
}

export {
  ADMIN_GRID_ICON, ARCHIVE_BOX_ICON, CAM_ICON, CHECK_ICON,
  CLOCK_ICON, COPY_ICON, DOWN_ICON, EDIT_ICON,
  EMPTY_ICONS, EXT_ARROW_ICON, EYE_ICON, GRIP_ICON,
  NAV_ICON, NOTE_ICON, ORDER_ICON, PLUS_ICON,
  PTR_ARROW_SVG, PTR_SPIN_SVG, REPORT_ICON, RESTORE_ICON,
  ROUTE_ICON, STORE_ICON, TRASH_ICON, UP_ICON,
  USER_ICON, WIFI_OFF_ICON, YMAP_PIN_ICON, captureModalSnapshot,
  completingTaskIds, debounce, dirtyViews, expandedViewersTaskIds,
  extractTimeShort, formatStoreTitleHtml, getTodayDatePrefixRu, getTodayUtcMs,
  getUserInitials, isActionDebounced, isAnyOverlayOpen, isModalDirty,
  isPriorityTask, isVisitReportTask, markAllViewsDirty, modalInitialSnapshots,
  parseStoreDateParts, promptCompleteVisitStoreIds, renderEmpty, renderSkeletons,
  resetSearchQueries, ui, withMediaCompressingLock
};
