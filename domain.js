// === ДОМЕННАЯ ЛОГИКА, СЕЛЕКТОРЫ СОСТОЯНИЯ И ЧИСТЫЕ УТИЛИТЫ ReCon (v2.4.4) ===

import {
  canSwitchCities, findAnyStore, getActiveTodayIso, getCurrentUser,
  getEffectiveTechCity, getUserScheduleDates, getUserVisitLog, isEmulatingTechnician,
  isRealAdmin, isStoreArchived, isStoreInRouteToday, isoDateToRu,
  ruDateToIso, state
} from './sync.js?v=2.4.4';

// === ДАТЫ, ФОРМАТИРОВАНИЕ И ПРЕДИКАТЫ ЗАДАЧ ===

function isPriorityTask(t) {
  return Boolean(t && (t.urgent || t.kind !== 'admin'));
}

function isVisitReportTask(t) {
  return Boolean(t && (String(t.id || '').startsWith('vr_') || t.kind === 'report'));
}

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

function pluralStores(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} магазин`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} магазина`;
  return `${n} магазинов`;
}

function pluralShifts(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} смена`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} смены`;
  return `${n} смен`;
}

// === СЕЛЕКТОРЫ МАГАЗИНОВ, ВИЗИТОВ И МАРШРУТА ===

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

// === СЕЛЕКТОРЫ ЛИЧНОГО ГРАФИКА И ПОСЕЩЁННЫХ ТОЧЕК ПО ДАТЕ ===

function isWorkDayIso(dateIso, scheduleMap = null) {
  const map = scheduleMap || getUserScheduleDates();
  return Boolean(dateIso && map && map[dateIso]);
}

function getMonthWorkDaysCount(year, monthIndex, scheduleMap = null) {
  const map = scheduleMap || getUserScheduleDates();
  const pad = n => String(n).padStart(2, '0');
  const prefix = `${year}-${pad(monthIndex + 1)}-`;
  let count = 0;
  Object.keys(map).forEach(k => {
    if (k.startsWith(prefix) && map[k]) count++;
  });
  return count;
}

function getMonthVisitedDateSet(year, monthIndex) {
  const me = getCurrentUser();
  const pad = n => String(n).padStart(2, '0');
  const isoPrefix = `${year}-${pad(monthIndex + 1)}-`;
  const ruSuffix = `.${pad(monthIndex + 1)}.${year}`;
  const dates = new Set();

  // 1. Локальный журнал визитов
  const localLog = getUserVisitLog(me.id);
  Object.keys(localLog).forEach(dateKey => {
    if (dateKey.startsWith(isoPrefix) && Array.isArray(localLog[dateKey]) && localLog[dateKey].length > 0) {
      dates.add(dateKey);
    }
  });

  // 2. Закрытые дела и отчёты текущего пользователя в архиве
  state.archive.forEach(t => {
    const repAt = String(t.replaced_at || '').trim();
    if (!repAt || !repAt.slice(0, 10).endsWith(ruSuffix)) return;
    if (me.id && String(t.replaced_by_id || '').trim() !== String(me.id)) return;
    const iso = ruDateToIso(repAt);
    if (iso && iso.startsWith(isoPrefix)) dates.add(iso);
  });

  // 3. Последние визиты и завершённые точки сегодняшнего маршрута
  const allStores = [...state.stores, ...state.archivedStores];
  const todayIso = getActiveTodayIso();
  allStores.forEach(s => {
    const lvAt = String(s.last_visit_at || '').trim();
    if (lvAt && lvAt.slice(0, 10).endsWith(ruSuffix)) {
      if (!me.id || String(s.last_visit_by_id || '').trim() === String(me.id)) {
        const iso = ruDateToIso(lvAt);
        if (iso && iso.startsWith(isoPrefix)) dates.add(iso);
      }
    }
    if (
      todayIso &&
      todayIso.startsWith(isoPrefix) &&
      s.route_done &&
      isStoreInRouteToday(s) &&
      me.id &&
      String(s.route_user_id || '') === String(me.id)
    ) {
      dates.add(todayIso);
    }
  });

  return dates;
}

function getVisitedStoresForDate(dateIso) {
  const dateRu = isoDateToRu(dateIso);
  if (!dateRu) return [];

  const me = getCurrentUser();
  const byStore = {};

  const ensureEntry = (storeId, fallback = {}) => {
    const sid = String(storeId || '').trim();
    if (!sid) return null;
    if (!byStore[sid]) {
      const liveStore = findAnyStore(sid);
      byStore[sid] = {
        storeId: sid,
        name: String((liveStore && liveStore.name) || fallback.name || 'Магазин').trim(),
        address: String((liveStore && liveStore.address) || fallback.address || '').trim(),
        city: String((liveStore && liveStore.city) || fallback.city || '').trim(),
        time: '',
        closedTasksCount: 0,
        reportsCount: 0,
        hasDirectVisit: false,
        existsInApp: Boolean(liveStore),
        isArchived: Boolean(liveStore && isStoreArchived(sid))
      };
    }
    return byStore[sid];
  };

  const applyTime = (entry, tStr) => {
    if (!entry || !tStr) return;
    if (!entry.time || tStr > entry.time) entry.time = tStr;
  };

  // 1. Локальный журнал визитов
  const localLog = getUserVisitLog(me.id);
  const localItems = Array.isArray(localLog[dateIso]) ? localLog[dateIso] : [];
  localItems.forEach(item => {
    if (!item || !item.store_id) return;
    const entry = ensureEntry(item.store_id, {
      name: item.store_name,
      address: item.address,
      city: item.city
    });
    if (!entry) return;
    applyTime(entry, String(item.time || '').trim());
    const srcs = Array.isArray(item.sources) ? item.sources : [];
    if (srcs.includes('visit') || srcs.includes('route')) {
      entry.hasDirectVisit = true;
    }
  });

  // 2. Закрытые проблемы, задачи и отчёты о посещении за этот день
  state.archive.forEach(t => {
    const repAt = String(t.replaced_at || '').trim();
    if (!repAt.startsWith(dateRu)) return;
    if (me.id && String(t.replaced_by_id || '').trim() !== String(me.id)) return;
    const entry = ensureEntry(t.store_id, { name: t.store_name });
    if (!entry) return;
    if (isVisitReportTask(t)) entry.reportsCount++;
    else entry.closedTasksCount++;
    applyTime(entry, extractTimeShort(repAt));
  });

  // 3. Отметки последнего визита и завершённый маршрут (для сегодняшней даты)
  const todayIso = getActiveTodayIso();
  const allStores = [...state.stores, ...state.archivedStores];
  allStores.forEach(s => {
    const lvAt = String(s.last_visit_at || '').trim();
    if (lvAt.startsWith(dateRu) && (!me.id || String(s.last_visit_by_id || '').trim() === String(me.id))) {
      const entry = ensureEntry(s.id, s);
      if (entry) {
        entry.hasDirectVisit = true;
        applyTime(entry, extractTimeShort(lvAt));
      }
    }
    if (
      dateIso === todayIso &&
      s.route_done &&
      isStoreInRouteToday(s) &&
      me.id &&
      String(s.route_user_id || '') === String(me.id)
    ) {
      const entry = ensureEntry(s.id, s);
      if (entry) {
        entry.hasDirectVisit = true;
        applyTime(entry, extractTimeShort(s.route_done_at) || extractTimeShort(lvAt));
      }
    }
  });

  return Object.values(byStore).sort((a, b) => {
    if (a.time && b.time && a.time !== b.time) return a.time.localeCompare(b.time);
    if (a.time && !b.time) return -1;
    if (!a.time && b.time) return 1;
    return a.name.localeCompare(b.name, 'ru');
  });
}

export {
  compareStoresByVisitStaleness, extractTimeShort, getColleagueRouteStoresRaw, getFilteredStores,
  getMonthVisitedDateSet, getMonthWorkDaysCount, getMyRouteStoresRaw, getStoreRouteMeta,
  getStoreVisitInfo, getTodayDatePrefixRu, getTodayUtcMs, getUserInitials,
  getVisitedStoresForDate, isPriorityTask, isVisitReportTask, isWorkDayIso,
  parseStoreDateParts, pluralShifts, pluralStores
};
