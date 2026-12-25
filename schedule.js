// === ЛИЧНЫЙ ГРАФИК И ПОСЕЩЁННЫЕ ТОЧКИ ПО ДНЯМ ReCon (v2.4.4) ===

import {
  canSwitchCities, confirmDialog, esc, getActiveTodayIso,
  getCurrentUser, getUserScheduleDates, haptic, openSheetModal,
  saveUserScheduleDates, shortCityLabel, showToast
} from './sync.js?v=2.4.4';
import {
  getMonthVisitedDateSet, getMonthWorkDaysCount, getVisitedStoresForDate, pluralShifts
} from './domain.js?v=2.4.4';
import { CHECK_ICON, CLOCK_ICON, ui } from './ui-state.js?v=2.4.4';
import {
  captureModalSnapshot, closeModal, isModalDirty, modalInitialSnapshots,
  openStoreDetailView, renderAll
} from './router.js?v=2.4.4';

const MONTHS_NOM = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const MONTHS_GEN = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
];

const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

function parseIsoYmd(isoStr) {
  const m = String(isoStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() };
  }
  return { year: Number(m[1]), month: Number(m[2]) - 1, day: Number(m[3]) };
}

function buildIsoYmd(year, monthIndex, day) {
  const pad = n => String(n).padStart(2, '0');
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

function formatDayHeadingRu(isoStr) {
  const m = String(isoStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  const day = Number(m[3]);
  const monthIdx = Number(m[2]) - 1;
  return `${day} ${MONTHS_GEN[monthIdx] || ''}`;
}

function pluralCount(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} ${few}`;
  return `${n} ${many}`;
}

function getActiveScheduleMap() {
  if (ui.scheduleEditMode && ui.scheduleDraftDates) {
    return ui.scheduleDraftDates;
  }
  return getUserScheduleDates();
}

function openScheduleModal() {
  const me = getCurrentUser();
  if (me.accessStatus !== 'ok') {
    showToast('Сначала нужно назначить город');
    return;
  }
  haptic('light');
  const today = parseIsoYmd(getActiveTodayIso());
  ui.scheduleYear = today.year;
  ui.scheduleMonth = today.month;
  ui.scheduleEditMode = false;
  ui.scheduleDraftDates = null;
  ui.scheduleSelectedDate = '';
  delete modalInitialSnapshots['scheduleModal'];
  renderScheduleModalContent();
  openSheetModal('scheduleModal');
}

function stepScheduleMonth(delta) {
  haptic('light');
  const cur = new Date(Date.UTC(ui.scheduleYear, ui.scheduleMonth + delta, 1));
  ui.scheduleYear = cur.getUTCFullYear();
  ui.scheduleMonth = cur.getUTCMonth();
  ui.scheduleSelectedDate = '';
  renderScheduleModalContent();
}

function jumpScheduleToday() {
  haptic('light');
  const today = parseIsoYmd(getActiveTodayIso());
  ui.scheduleYear = today.year;
  ui.scheduleMonth = today.month;
  ui.scheduleSelectedDate = '';
  renderScheduleModalContent();
}

function startScheduleEdit() {
  haptic('light');
  ui.scheduleDraftDates = { ...getUserScheduleDates() };
  ui.scheduleEditMode = true;
  ui.scheduleSelectedDate = '';
  captureModalSnapshot('scheduleModal');
  renderScheduleModalContent();
}

function cancelScheduleEdit() {
  const discard = () => {
    haptic('light');
    ui.scheduleEditMode = false;
    ui.scheduleDraftDates = null;
    delete modalInitialSnapshots['scheduleModal'];
    renderScheduleModalContent();
  };
  if (isModalDirty('scheduleModal')) {
    confirmDialog('Отменить несохранённые изменения в графике?', discard, { okText: 'Сбросить', danger: true });
    return;
  }
  discard();
}

function saveScheduleEdit() {
  if (!ui.scheduleEditMode || !ui.scheduleDraftDates) return;
  haptic('medium');
  const ok = saveUserScheduleDates(ui.scheduleDraftDates);
  ui.scheduleEditMode = false;
  ui.scheduleDraftDates = null;
  delete modalInitialSnapshots['scheduleModal'];
  if (ok) {
    showToast('График сохранён');
  } else {
    showToast('Не удалось сохранить график на устройстве');
  }
  renderAll();
  renderScheduleModalContent();
}

function toggleScheduleDay(dateIso) {
  if (!ui.scheduleEditMode || !ui.scheduleDraftDates || !dateIso) return;
  haptic('light');
  if (ui.scheduleDraftDates[dateIso]) {
    delete ui.scheduleDraftDates[dateIso];
  } else {
    ui.scheduleDraftDates[dateIso] = true;
  }
  renderScheduleModalContent();
}

function selectScheduleDay(dateIso) {
  if (ui.scheduleEditMode || !dateIso) return;
  const todayIso = getActiveTodayIso();
  const scheduleMap = getUserScheduleDates();
  // Посещённые точки открываются строго по прошедшим (и текущему) рабочим дням
  if (!scheduleMap[dateIso] || (todayIso && dateIso > todayIso)) return;
  haptic('light');
  const nextSelected = ui.scheduleSelectedDate === dateIso ? '' : dateIso;
  ui.scheduleSelectedDate = nextSelected;
  renderScheduleModalContent();
  if (nextSelected) {
    requestAnimationFrame(() => {
      document.getElementById('scheduleDayPanel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
}

function openScheduleVisitStore(storeId, preferredTab = 'open') {
  if (!storeId) return;
  closeModal('scheduleModal');
  openStoreDetailView(storeId, preferredTab === 'archive' ? 'archive' : 'open');
}

function renderSelectedDayVisitsHtml(dateIso) {
  const visits = getVisitedStoresForDate(dateIso);
  const titleText = `Посещённые точки · ${formatDayHeadingRu(dateIso)}`;
  const showCity = canSwitchCities();

  if (!visits.length) {
    return `
      <div class="schedule-day-panel" id="scheduleDayPanel">
        <div class="schedule-day-panel-head">
          <span class="schedule-day-panel-title">${esc(titleText)}</span>
          <span class="schedule-day-count-pill">0</span>
        </div>
        <div class="schedule-day-empty">
          <div class="schedule-day-empty-title">Посещений не зафиксировано</div>
          <div class="schedule-day-empty-sub">Здесь отображаются отметки визитов, завершённые точки маршрута, отчёты и закрытые дела</div>
        </div>
      </div>
    `;
  }

  const rowsHtml = visits.map(v => {
    const metaParts = [];
    if (v.closedTasksCount > 0) metaParts.push(pluralCount(v.closedTasksCount, 'дело', 'дела', 'дел'));
    if (v.reportsCount > 0) metaParts.push(pluralCount(v.reportsCount, 'отчёт', 'отчёта', 'отчётов'));
    if (!metaParts.length && v.hasDirectVisit) metaParts.push('Отмечено посещение');
    if (v.isArchived) metaParts.push('В архиве');

    const cityChip = (showCity && v.city)
      ? `<span class="store-city-chip">${esc(shortCityLabel(v.city))}</span>`
      : '';
    const timeHtml = v.time
      ? `<span class="schedule-visit-time">${CLOCK_ICON}<span>${esc(v.time)}</span></span>`
      : `<span class="schedule-visit-time is-icon-only">${CHECK_ICON}</span>`;

    const targetTab = (v.closedTasksCount > 0 || v.reportsCount > 0) ? 'archive' : 'open';
    const chevronHtml = v.existsInApp
      ? `<svg class="settings-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>`
      : '';

    const innerHtml = `
      ${timeHtml}
      <span class="bulk-detail-store-info">
        <div class="bulk-detail-store-name">${esc(v.name)}</div>
        ${(cityChip || v.address) ? `<div class="bulk-store-sub">${cityChip}${esc(v.address)}</div>` : ''}
        ${metaParts.length ? `<div class="schedule-visit-meta">${esc(metaParts.join(' · '))}</div>` : ''}
      </span>
      ${chevronHtml}
    `;

    if (v.existsInApp) {
      return `
        <button type="button" class="bulk-detail-store-row schedule-visit-row" data-action="open-schedule-visit-store" data-store-id="${esc(v.storeId)}" data-store-tab="${targetTab}">
          ${innerHtml}
        </button>
      `;
    }
    return `<div class="bulk-detail-store-row schedule-visit-row is-static">${innerHtml}</div>`;
  }).join('');

  return `
    <div class="schedule-day-panel" id="scheduleDayPanel">
      <div class="schedule-day-panel-head">
        <span class="schedule-day-panel-title">${esc(titleText)}</span>
        <span class="schedule-day-count-pill is-filled">${visits.length}</span>
      </div>
      <div class="schedule-visits-list">${rowsHtml}</div>
    </div>
  `;
}

function renderScheduleModalContent() {
  const bodyEl = document.getElementById('scheduleModalBody');
  const pillEl = document.getElementById('scheduleMonthPill');
  const footerEl = document.getElementById('scheduleModalFooter');
  if (!bodyEl || !footerEl) return;

  const todayIso = getActiveTodayIso();
  const todayParts = parseIsoYmd(todayIso);
  if (typeof ui.scheduleYear !== 'number' || typeof ui.scheduleMonth !== 'number') {
    ui.scheduleYear = todayParts.year;
    ui.scheduleMonth = todayParts.month;
  }

  const year = ui.scheduleYear;
  const month = ui.scheduleMonth;
  const isCurrentMonth = year === todayParts.year && month === todayParts.month;
  const scheduleMap = getActiveScheduleMap();
  const monthShifts = getMonthWorkDaysCount(year, month, scheduleMap);
  const visitedDateSet = ui.scheduleEditMode ? new Set() : getMonthVisitedDateSet(year, month);

  if (pillEl) {
    pillEl.textContent = monthShifts > 0 ? pluralShifts(monthShifts) : 'Нет смен';
  }

  const firstDow = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const cells = [];
  for (let i = 0; i < firstDow; i++) {
    cells.push('<span class="schedule-day-empty-cell" aria-hidden="true"></span>');
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = buildIsoYmd(year, month, day);
    const isWork = Boolean(scheduleMap[iso]);
    const isToday = iso === todayIso;
    const isFuture = Boolean(todayIso && iso > todayIso);
    const isSelected = !ui.scheduleEditMode && ui.scheduleSelectedDate === iso;
    const hasVisits = !ui.scheduleEditMode && isWork && !isFuture && visitedDateSet.has(iso);

    const cls = ['schedule-day'];
    if (isWork) cls.push('is-work');
    if (isToday) cls.push('is-today');
    if (isSelected) cls.push('is-selected');
    if (ui.scheduleEditMode) {
      cls.push('is-editing');
    } else if (isWork && !isFuture) {
      cls.push('is-inspectable');
    } else if (isWork && isFuture) {
      cls.push('is-future');
    }

    const dotHtml = hasVisits ? '<span class="schedule-day-dot" aria-hidden="true"></span>' : '';

    if (ui.scheduleEditMode) {
      cells.push(`
        <button type="button" class="${cls.join(' ')}" data-action="toggle-schedule-day" data-date="${iso}" aria-pressed="${isWork ? 'true' : 'false'}">
          <span class="schedule-day-num">${day}</span>
        </button>
      `);
    } else if (isWork && !isFuture) {
      cells.push(`
        <button type="button" class="${cls.join(' ')}" data-action="select-schedule-day" data-date="${iso}" aria-pressed="${isSelected ? 'true' : 'false'}">
          <span class="schedule-day-num">${day}</span>
          ${dotHtml}
        </button>
      `);
    } else {
      cells.push(`
        <span class="${cls.join(' ')} is-locked" aria-disabled="true">
          <span class="schedule-day-num">${day}</span>
        </span>
      `);
    }
  }

  const todayChipHtml = !isCurrentMonth
    ? `<button type="button" class="schedule-today-btn" data-action="jump-schedule-today">Сегодня</button>`
    : '';

  const modeHintHtml = ui.scheduleEditMode
    ? `<div class="schedule-mode-banner is-edit">Режим настройки · нажимай на даты, чтобы отметить рабочие дни</div>`
    : '';

  let bottomHtml = '';
  if (!ui.scheduleEditMode) {
    if (ui.scheduleSelectedDate) {
      bottomHtml = renderSelectedDayVisitsHtml(ui.scheduleSelectedDate);
    } else if (monthShifts === 0) {
      bottomHtml = `
        <div class="schedule-info-hint">
          График на этот месяц ещё не задан. Нажми <b>«Настроить график»</b> ниже, чтобы проставить рабочие дни.
        </div>
      `;
    } else {
      bottomHtml = `
        <div class="schedule-info-hint">
          Нажми на прошедший рабочий день, чтобы посмотреть список посещённых точек.
        </div>
      `;
    }
  }

  bodyEl.innerHTML = `
    <div class="schedule-month-bar">
      <button type="button" class="schedule-nav-btn" data-action="step-schedule-month" data-delta="-1" aria-label="Предыдущий месяц">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <div class="schedule-month-center">
        <span class="schedule-month-title">${esc(MONTHS_NOM[month])} ${year}</span>
        ${todayChipHtml}
      </div>
      <button type="button" class="schedule-nav-btn" data-action="step-schedule-month" data-delta="1" aria-label="Следующий месяц">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
    ${modeHintHtml}
    <div class="schedule-calendar-card">
      <div class="schedule-weekdays">
        ${WEEKDAYS_SHORT.map((d, idx) => `<span class="schedule-weekday ${idx >= 5 ? 'is-weekend' : ''}">${d}</span>`).join('')}
      </div>
      <div class="schedule-grid">
        ${cells.join('')}
      </div>
    </div>
    ${bottomHtml}
  `;

  if (ui.scheduleEditMode) {
    footerEl.innerHTML = `
      <div class="confirm-actions">
        <button type="button" class="btn-modal-secondary" data-action="cancel-schedule-edit">Отмена</button>
        <button type="button" class="btn" data-action="save-schedule-edit">Сохранить</button>
      </div>
    `;
  } else {
    footerEl.innerHTML = `
      <button type="button" class="btn" data-action="start-schedule-edit">Настроить график</button>
    `;
  }
}

export {
  cancelScheduleEdit, jumpScheduleToday, openScheduleModal, openScheduleVisitStore,
  renderScheduleModalContent, saveScheduleEdit, selectScheduleDay, startScheduleEdit,
  stepScheduleMonth, toggleScheduleDay
};
