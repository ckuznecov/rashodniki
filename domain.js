// === ДОМЕННАЯ ЛОГИКА, СЕЛЕКТОРЫ СОСТОЯНИЯ И ЧИСТЫЕ УТИЛИТЫ ReCon (v2.4.0) ===

import {
  canSwitchCities, getActiveTodayIso, getCurrentUser, getEffectiveTechCity,
  isEmulatingTechnician, isRealAdmin, isStoreInRouteToday, state
} from './sync.js?v=2.4.0';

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

export {
  compareStoresByVisitStaleness, extractTimeShort, getColleagueRouteStoresRaw, getFilteredStores,
  getMyRouteStoresRaw, getStoreRouteMeta, getStoreVisitInfo, getTodayDatePrefixRu,
  getTodayUtcMs, getUserInitials, isPriorityTask, isVisitReportTask,
  parseStoreDateParts, pluralStores
};
