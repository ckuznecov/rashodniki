// === ЕДИНОЕ ДЕЛЕГИРОВАНИЕ СОБЫТИЙ ReCon (v2.4.4) ===

import {
  closeConfirmModal, closeSheetModal, flushAllPendingCompletions, flushOutbox,
  getActiveTodayIso, haptic, hasPendingCompletions, hasRunnableOutboxItems,
  isCapacitorEnv, isTelegramEnv, loadData, needsStandaloneLogin,
  normalizeStore, saveCache, showToast, startAutoSync,
  state, stopAutoSync, syncRuntime, triggerResumeSync
} from './sync.js?v=2.4.4';
import { PTR_ARROW_SVG, PTR_SPIN_SVG, isAnyOverlayOpen, ui } from './ui-state.js?v=2.4.4';
import { closeLightbox } from './lightbox.js?v=2.4.4';
import {
  closeArchiveSearchBar, closeArchiveView, closeModal, closePhotoSourceDialog,
  closeStoreDetailView, closeStoresSearchBar, finishOnboardingFlow, flushRouteReorder,
  isModalDirty, isRouteDragRunning, markOnboardingCompleted, renderAll,
  renderRouteScreen, requestCloseModal
} from './router.js?v=2.4.4';

function initGlobalEventDelegation(actions) {
  if (window.__reconEventsBound) return;
  window.__reconEventsBound = true;

  const a = actions || {};

  // Защита панели зума в Lightbox от фоновых touchstart-слушателей
  const lbZoomControls = document.getElementById('lbZoomControls');
  if (lbZoomControls) {
    lbZoomControls.addEventListener('touchstart', e => {
      e.stopPropagation();
    }, { passive: true });
  }

  // 1. Клики: закрытие шторок по фону + единый диспетчер [data-action]
  document.addEventListener('click', e => {
    const target = e.target;
    if (!target || target.nodeType !== 1) return;

    const backdropType = target.dataset ? target.dataset.backdropClose : '';
    if (backdropType) {
      if (backdropType === 'modal') a.closeModal?.(target.id, e);
      else if (backdropType === 'photo-source') a.closePhotoSourceModal?.(e);
      else if (backdropType === 'onboarding') a.closeOnboardingModal?.(e);
      else if (backdropType === 'confirm') a.closeConfirmModal?.(e);
      return;
    }

    const el = target.closest('[data-action]');
    if (!el) return;
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;

    const d = el.dataset;
    const action = d.action;

    switch (action) {
      // Вход и синхронизация
      case 'submit-login': a.submitLoginCode?.(); break;
      case 'load-data-fresh': a.loadData?.(true); break;
      case 'retry-outbox': a.retryOutbox?.(); break;
      case 'discard-outbox': a.discardOutbox?.(); break;

      // Навигация и вкладки
      case 'switch-tab': a.switchTab?.(d.tab); break;
      case 'switch-store-tab': a.switchStoreTab?.(d.tab); break;
      case 'open-archive-view': a.openArchiveView?.(); break;
      case 'close-archive-view': a.closeArchiveView?.(); break;
      case 'open-store-detail': a.openStoreDetail?.(d.storeId, d.storeTab || undefined); break;
      case 'close-store-detail': a.closeStoreDetail?.(); break;
      case 'close-modal': a.requestCloseModal?.(d.modalId); break;

      // Поиск и фильтры
      case 'open-stores-search': a.openStoresSearch?.(); break;
      case 'close-stores-search': a.closeStoresSearch?.(); break;
      case 'clear-stores-search': a.clearStoresSearch?.(true); break;
      case 'open-archive-search': a.openArchiveSearch?.(); break;
      case 'close-archive-search': a.closeArchiveSearch?.(); break;
      case 'clear-archive-search': a.clearArchiveSearch?.(true); break;
      case 'select-stores-filter': a.selectStoresFilter?.(d.filter); break;
      case 'select-city-filter': a.selectCityFilter?.(d.city); break;
      case 'open-city-switch': a.openCitySwitchModal?.(); break;
      case 'pick-topbar-city': a.pickTopbarCity?.(d.city); break;
      case 'pick-modal-city': a.pickModalCity?.(d.city); break;

      // Управление и команда
      case 'open-admin-kpi': a.openAdminKpiTarget?.(d.target); break;
      case 'set-admin-mode': a.setAdminViewMode?.(d.mode); break;
      case 'toggle-admin-feed': a.toggleAdminFeedExpanded?.(); break;
      case 'open-team-modal': a.openTeamModal?.(); break;
      case 'approve-user': a.approveUser?.(d.userId); break;
      case 'toggle-user-blocked': a.toggleUserBlocked?.(d.userId, d.blocked === '1'); break;

      // Массовые задачи
      case 'open-bulk-task-modal': a.openBulkTaskModal?.(); break;
      case 'select-bulk-scope': a.selectBulkScope?.(d.scope); break;
      case 'toggle-bulk-store': a.toggleBulkStore?.(d.storeId); break;
      case 'clear-bulk-photo': a.clearBulkPhoto?.(); break;
      case 'submit-bulk-task': a.submitBulkTask?.(); break;
      case 'open-bulk-detail': a.openBulkDetailModal?.(d.batchId); break;
      case 'start-bulk-detail-edit': a.startBulkDetailEdit?.(); break;
      case 'cancel-bulk-detail-edit': a.cancelBulkDetailEdit?.(); break;
      case 'save-bulk-detail-edit': a.saveBulkDetailEdit?.(); break;
      case 'delete-bulk-batch': a.deleteBulkTaskBatch?.(d.batchId); break;
      case 'open-bulk-detail-store': a.openBulkDetailStore?.(d.storeId, d.storeTab); break;

      // Профиль, график и настройки
      case 'open-schedule-modal': a.openScheduleModal?.(); break;
      case 'step-schedule-month': a.stepScheduleMonth?.(Number(d.delta)); break;
      case 'jump-schedule-today': a.jumpScheduleToday?.(); break;
      case 'start-schedule-edit': a.startScheduleEdit?.(); break;
      case 'cancel-schedule-edit': a.cancelScheduleEdit?.(); break;
      case 'save-schedule-edit': a.saveScheduleEdit?.(); break;
      case 'toggle-schedule-day': a.toggleScheduleDay?.(d.date); break;
      case 'select-schedule-day': a.selectScheduleDay?.(d.date); break;
      case 'open-schedule-visit-store': a.openScheduleVisitStore?.(d.storeId, d.storeTab); break;
      case 'open-telemost': a.openYandexTelemost?.(); break;
      case 'copy-shift-summary': a.copyShiftSummary?.(); break;
      case 'pick-theme': a.pickThemePref?.(d.theme); break;
      case 'refresh-profile': a.refreshFromProfile?.(); break;
      case 'enable-push': a.enablePushFromModal?.(); break;
      case 'open-onboarding': a.openOnboardingModal?.(true); break;
      case 'finish-onboarding': a.finishOnboarding?.(); break;
      case 'step-onboarding': a.stepOnboarding?.(Number(d.delta)); break;
      case 'logout': a.logoutAccount?.(); break;

      // Маршрут и посещения
      case 'open-route-picker': a.openRoutePickerModal?.(); break;
      case 'toggle-route-edit-mode': a.toggleRouteEditMode?.(); break;
      case 'toggle-colleagues-route': a.toggleColleaguesRoute?.(); break;
      case 'toggle-store-route': a.toggleStoreRoute?.(d.storeId, e, d.fromPicker === '1'); break;
      case 'move-route-store': a.moveRouteStore?.(d.storeId, Number(d.delta), e); break;
      case 'complete-store-visit': a.completeStoreVisit?.(d.storeId, e); break;
      case 'reopen-store-visit': a.reopenStoreVisit?.(d.storeId, e); break;
      case 'detail-visit-action': a.handleDetailVisitAction?.(); break;
      case 'dismiss-visit-finish': a.dismissVisitFinishPrompt?.(); break;
      case 'open-yandex-maps': a.openYandexMaps?.(d.storeId, e); break;
      case 'copy-store-address': a.copyStoreAddress?.(d.storeId, e); break;

      // Магазины
      case 'open-store-modal': a.openStoreModal?.(); break;
      case 'save-store': a.saveStore?.(); break;
      case 'archive-current-store': a.archiveCurrentStore?.(); break;
      case 'restore-store': a.restoreStore?.(d.storeId, e); break;
      case 'open-store-actions': a.openStoreActionsModal?.(); break;
      case 'store-action-edit': a.storeActionEdit?.(); break;
      case 'store-action-restore': a.storeActionRestore?.(); break;
      case 'store-action-delete': a.storeActionDelete?.(); break;
      case 'store-action-archive': a.storeActionArchive?.(); break;
      case 'toggle-detail-note': a.toggleDetailStoreNote?.(); break;
      case 'load-full-archive': a.loadFullStoreArchive?.(d.storeId); break;

      // Проблемы, задачи, отчёты и фото
      case 'open-add-task': a.openAddTaskModal?.(); break;
      case 'open-edit-task': a.openEditTaskModal?.(d.taskId); break;
      case 'save-task': a.saveTask?.(); break;
      case 'delete-current-task': a.deleteCurrentTask?.(); break;
      case 'complete-task': a.completeTask?.(d.taskId, el); break;
      case 'restore-task': a.restoreTask?.(d.taskId); break;
      case 'toggle-task-viewers': a.toggleTaskViewers?.(d.taskId, e); break;
      case 'open-complete-report': a.openCompleteReportModal?.(d.taskId); break;
      case 'submit-complete-report': a.submitCompleteReport?.(); break;
      case 'open-visit-report': a.openVisitReportModal?.(); break;
      case 'submit-visit-report': a.submitVisitReport?.(); break;
      case 'delete-visit-report': a.deleteVisitReport?.(d.taskId); break;
      case 'trigger-photo-start': a.triggerPhotoStart?.(d.storeId || undefined, e); break;
      case 'trigger-existing-task-media': a.triggerExistingTaskMedia?.(d.taskId); break;
      case 'pick-media': a.pickMedia?.(d.kind, d.source); break;
      case 'choose-photo-source': a.choosePhotoSource?.(d.source); break;
      case 'close-photo-source': a.closePhotoSourceModal?.(); break;
      case 'remove-modal-media': a.removeModalMedia?.(Number(d.index)); break;
      case 'remove-complete-media': a.removeCompleteMedia?.(Number(d.index)); break;
      case 'remove-visit-report-media': a.removeVisitReportMedia?.(Number(d.index)); break;

      // Подтверждения и галерея фото (Lightbox)
      case 'close-confirm': a.closeConfirmModal?.(); break;
      case 'accept-confirm': a.acceptConfirmModal?.(); break;
      case 'open-lightbox': a.openMediaLightbox?.(d.taskId, Number(d.index)); break;
      case 'lb-delete': a.deleteCurrentLightboxMedia?.(); break;
      case 'lb-close': a.closeLightbox?.(); break;
      case 'lb-step-slide': a.stepLightboxSlide?.(Number(d.delta)); break;
      case 'lb-zoom': a.stepLightboxZoom?.(Number(d.delta)); break;
      case 'lb-zoom-reset': a.resetLightboxZoom?.(true); break;
    }
  });

  // 2. Поля ввода [data-input]
  document.addEventListener('input', e => {
    const el = e.target && e.target.nodeType === 1 ? e.target.closest('[data-input]') : null;
    if (!el) return;
    switch (el.dataset.input) {
      case 'auth-code': a.handleAuthCodeInput?.(el); break;
      case 'stores-search': a.handleStoresSearchInput?.(el); break;
      case 'archive-search': a.handleArchiveSearchInput?.(el); break;
      case 'route-picker-search': a.handleRoutePickerSearch?.(el); break;
    }
  });

  // 3. Чекбоксы и выбор файлов [data-change]
  document.addEventListener('change', e => {
    const el = e.target && e.target.nodeType === 1 ? e.target.closest('[data-change]') : null;
    if (!el) return;
    switch (el.dataset.change) {
      case 'toggle-tg-notify': a.toggleTgNotify?.(el); break;
      case 'unified-media': a.handleUnifiedMediaInputChange?.(e); break;
      case 'haptic-light': a.haptic?.('light'); break;
    }
  });

  // 4. Клавиатурные клавиши Enter / Escape [data-keydown]
  document.addEventListener('keydown', e => {
    const el = e.target && e.target.nodeType === 1 ? e.target.closest('[data-keydown]') : null;
    if (!el) return;
    switch (el.dataset.keydown) {
      case 'submit-login':
        if (e.key === 'Enter') a.submitLoginCode?.();
        break;
      case 'close-stores-search':
        if (e.key === 'Escape') a.closeStoresSearch?.();
        break;
      case 'close-archive-search':
        if (e.key === 'Escape') a.closeArchiveSearch?.();
        break;
      case 'focus-next':
        if (e.key === 'Enter') {
          e.preventDefault();
          const targetId = el.dataset.focusTarget;
          if (targetId) document.getElementById(targetId)?.focus();
        }
        break;
      case 'save-task-enter':
        if (e.key === 'Enter') {
          e.preventDefault();
          a.saveTask?.();
        }
        break;
      case 'blur-enter':
        if (e.key === 'Enter') {
          e.preventDefault();
          el.blur();
        }
        break;
    }
  });
}

// === СИСТЕМНАЯ КНОПКА «НАЗАД» (ANDROID / CAPACITOR / TELEGRAM) ===

function handleSystemBack() {
  if (document.getElementById('confirmModal')?.classList.contains('open')) {
    closeConfirmModal();
    return;
  }
  if (document.getElementById('photoSourceModal')?.classList.contains('open')) {
    closePhotoSourceDialog();
    return;
  }
  if (document.getElementById('onboardingModal')?.classList.contains('open')) {
    finishOnboardingFlow();
    return;
  }
  if (document.getElementById('bulkDetailModal')?.classList.contains('open')) {
    requestCloseModal('bulkDetailModal');
    return;
  }
  if (document.getElementById('bulkTaskModal')?.classList.contains('open')) {
    requestCloseModal('bulkTaskModal');
    return;
  }
  if (document.getElementById('scheduleModal')?.classList.contains('open')) {
    requestCloseModal('scheduleModal');
    return;
  }
  if (document.getElementById('teamModal')?.classList.contains('open')) {
    closeModal('teamModal');
    return;
  }
  if (document.getElementById('citySwitchModal')?.classList.contains('open')) {
    closeModal('citySwitchModal');
    return;
  }
  if (document.getElementById('routePickerModal')?.classList.contains('open')) {
    closeModal('routePickerModal');
    return;
  }
  if (document.getElementById('photoLightbox')?.classList.contains('open')) {
    closeLightbox();
    return;
  }
  if (document.getElementById('visitReportModal')?.classList.contains('open')) {
    requestCloseModal('visitReportModal');
    return;
  }
  if (document.getElementById('completeReportModal')?.classList.contains('open')) {
    requestCloseModal('completeReportModal');
    return;
  }
  if (document.getElementById('taskModal')?.classList.contains('open')) {
    requestCloseModal('taskModal');
    return;
  }
  if (document.getElementById('storeActionsModal')?.classList.contains('open')) {
    closeModal('storeActionsModal');
    return;
  }
  if (document.getElementById('storeModal')?.classList.contains('open')) {
    requestCloseModal('storeModal');
    return;
  }
  if (state.selectedStoreId) {
    closeStoreDetailView();
    return;
  }
  if (state.tab === 'stores' && !state.selectedStoreId && ui.storesSearchOpen) {
    closeStoresSearchBar();
    return;
  }
  if (state.tab === 'archive' && !state.selectedStoreId && ui.archiveSearchOpen) {
    closeArchiveSearchBar();
    return;
  }
  if (state.tab === 'route' && !state.selectedStoreId && ui.routeEditMode) {
    ui.routeEditMode = false;
    flushRouteReorder();
    renderRouteScreen();
    return;
  }
  if (state.tab === 'archive' && !needsStandaloneLogin()) {
    closeArchiveView();
    return;
  }

  if (isCapacitorEnv && window.Capacitor?.Plugins?.App?.exitApp) {
    const now = Date.now();
    if (now - ui.lastExitBackTs < 2000) {
      flushAllPendingCompletions();
      window.Capacitor.Plugins.App.exitApp();
    } else {
      ui.lastExitBackTs = now;
      showToast('Нажми «Назад» ещё раз для выхода', { duration: 2000 });
    }
  }
}

if (isCapacitorEnv && window.Capacitor?.Plugins?.App?.addListener) {
  window.Capacitor.Plugins.App.addListener('backButton', () => {
    handleSystemBack();
  });
}

if (!isTelegramEnv && !isCapacitorEnv) {
  window.addEventListener('popstate', e => {
    const nextView = e.state && e.state.view ? e.state.view : '';
    if (isAnyOverlayOpen() && !needsStandaloneLogin()) {
      const hadStoreId = state.selectedStoreId;
      const wasArchive = state.tab === 'archive';
      handleSystemBack();
      if (hadStoreId) {
        try { history.pushState({ view: 'store', id: hadStoreId }, ''); } catch (_) {}
      } else if (wasArchive) {
        try { history.pushState({ view: 'archive' }, ''); } catch (_) {}
      }
      return;
    }
    if (state.selectedStoreId) {
      if (nextView !== 'store') closeStoreDetailView(true);
    } else if (state.tab === 'archive') {
      if (nextView !== 'archive') closeArchiveView(true);
    }
  });
}

// === PULL-TO-REFRESH (ПОТЯНУТЬ ВНИЗ ДЛЯ ОБНОВЛЕНИЯ) ===

const ptr = {
  startY: 0,
  pulling: false,
  ready: false,
  refreshing: false,
  threshold: 64
};

const ptrWrap = document.getElementById('ptrWrap');

const ptrIcon = document.getElementById('ptrIcon');

const ptrText = document.getElementById('ptrText');

document.addEventListener('touchstart', e => {
  if (ptr.refreshing || isRouteDragRunning() || isAnyOverlayOpen() || e.touches.length !== 1) return;
  if (window.scrollY <= 1) {
    ptr.startY = e.touches[0].clientY;
    ptr.pulling = true;
    ptr.ready = false;
  }
}, { passive: true });

document.addEventListener('touchmove', e => {
  if (!ptr.pulling || ptr.refreshing || e.touches.length !== 1) return;
  if (window.scrollY > 1) {
    ptr.pulling = false;
    ptrWrap.className = 'ptr-wrap';
    ptrWrap.style.height = '0px';
    return;
  }

  const dy = e.touches[0].clientY - ptr.startY;
  if (dy <= 6) {
    ptrWrap.style.height = '0px';
    ptrWrap.classList.remove('is-visible', 'is-ready');
    return;
  }

  const damped = Math.min(82, Math.pow(dy, 0.85));
  ptrWrap.classList.add('is-pulling', 'is-visible');
  ptrWrap.style.height = `${damped}px`;
  ptrIcon.innerHTML = PTR_ARROW_SVG;

  const nowReady = damped >= ptr.threshold;
  if (nowReady !== ptr.ready) {
    ptr.ready = nowReady;
    ptrWrap.classList.toggle('is-ready', nowReady);
    ptrText.textContent = nowReady ? 'Отпусти, чтобы обновить' : 'Потяни для обновления';
    if (nowReady) haptic('light');
  }
}, { passive: true });

document.addEventListener('touchend', async () => {
  if (!ptr.pulling) return;
  ptr.pulling = false;
  ptrWrap.classList.remove('is-pulling');

  if (ptr.ready) {
    ptr.ready = false;
    ptr.refreshing = true;
    ptrWrap.classList.remove('is-ready');
    ptrWrap.classList.add('is-visible', 'is-refreshing');
    ptrWrap.style.height = '54px';
    ptrIcon.innerHTML = PTR_SPIN_SVG;
    ptrText.textContent = 'Обновляю...';

    try {
      flushRouteReorder();
      if (hasPendingCompletions()) flushAllPendingCompletions();
      if (hasRunnableOutboxItems()) {
        await flushOutbox(false);
      }
      if (!hasRunnableOutboxItems()) {
        await loadData(true);
      }
    } finally {
      setTimeout(() => {
        ptr.refreshing = false;
        ptrWrap.className = 'ptr-wrap';
        ptrWrap.style.height = '0px';
        ptrIcon.innerHTML = PTR_ARROW_SVG;
        ptrText.textContent = 'Потяни для обновления';
      }, 260);
    }
  } else {
    ptrWrap.className = 'ptr-wrap';
    ptrWrap.style.height = '0px';
  }
});

// === СВАЙП ВНИЗ ДЛЯ ЗАКРЫТИЯ ШТОРОК И ЖИЗНЕННЫЙ ЦИКЛ ПРИЛОЖЕНИЯ ===

function initModalSwipeToClose() {
  const modalBgs = document.querySelectorAll('.modal-bg');
  if (!modalBgs.length) return;

  modalBgs.forEach(bg => {
    const modal = bg.querySelector('.modal');
    if (!modal) return;

    // Запрет прокрутки фона при касании затемнённой области
    bg.addEventListener('touchmove', e => {
      if (bg.classList.contains('open') && e.target === bg) {
        e.preventDefault();
      }
    }, { passive: false });

    let startX = 0;
    let startY = 0;
    let currentDy = 0;
    let startTime = 0;
    let tracking = false;
    let dragging = false;
    let startedOnHandle = false;

    modal.addEventListener('touchstart', e => {
      if (!bg.classList.contains('open') || e.touches.length !== 1) return;

      const target = e.target;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        tracking = false;
        return;
      }
      const innerList = target && target.closest('.route-picker-list, .bulk-scroll-body');
      if (innerList && innerList.scrollTop > 1) {
        tracking = false;
        return;
      }

      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      currentDy = 0;
      startTime = Date.now();
      startedOnHandle = Boolean(target && target.closest('.sheet-handle, h3'));
      tracking = true;
      dragging = false;
    }, { passive: true });

    modal.addEventListener('touchmove', e => {
      if (!tracking || !bg.classList.contains('open') || e.touches.length !== 1) return;

      const touch = e.touches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;

      if (!dragging) {
        const innerList = e.target && e.target.closest('.route-picker-list, .bulk-scroll-body');
        const canInnerScroll = Boolean(innerList && innerList.scrollHeight > innerList.clientHeight + 2);
        const canModalScroll = canInnerScroll || modal.scrollHeight > modal.clientHeight + 2;
        if (!canModalScroll && dy < -6 && Math.abs(dy) > Math.abs(dx)) {
          e.preventDefault();
          return;
        }

        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
          tracking = false;
          return;
        }

        const atTop = modal.scrollTop <= 1 && (!innerList || innerList.scrollTop <= 1);
        if (dy > 8 && Math.abs(dy) > Math.abs(dx) * 1.15 && (atTop || startedOnHandle)) {
          dragging = true;
          const computedBg = window.getComputedStyle(bg).backgroundColor || '';
          const match = computedBg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
          if (match) {
            bg._dragBackdrop = {
              r: Number(match[1]),
              g: Number(match[2]),
              b: Number(match[3]),
              a: match[4] !== undefined ? Number(match[4]) : 1
            };
          } else {
            const isDark = document.documentElement.classList.contains('dark');
            bg._dragBackdrop = isDark
              ? { r: 0, g: 0, b: 0, a: 0.68 }
              : { r: 9, g: 9, b: 11, a: 0.44 };
          }
          modal.classList.add('is-dragging');
          bg.classList.add('is-dragging');
        } else {
          return;
        }
      }

      e.preventDefault();
      currentDy = Math.max(0, dy);
      modal.style.transform = `translateY(${currentDy}px)`;

      const modalH = Math.max(220, modal.offsetHeight || 320);
      const progress = Math.min(1, currentDy / modalH);
      const base = bg._dragBackdrop || { r: 9, g: 9, b: 11, a: 0.44 };
      const alpha = (base.a * (1 - progress * 0.72)).toFixed(3);
      bg.style.background = `rgba(${base.r}, ${base.g}, ${base.b}, ${alpha})`;
    }, { passive: false });

    const finishDrag = () => {
      if (!tracking) return;
      tracking = false;

      if (!dragging) return;
      dragging = false;

      modal.classList.remove('is-dragging');
      bg.classList.remove('is-dragging');

      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = currentDy / elapsed;
      const modalH = modal.offsetHeight || 320;
      const shouldClose = currentDy > 78 || (currentDy > 34 && velocity > 0.38) || currentDy > modalH * 0.26;

      if (shouldClose) {
        haptic('light');
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }

        if (bg.id === 'confirmModal') {
          modal.style.transform = 'translateY(100%)';
          closeConfirmModal(null, true);
        } else if (bg.id === 'onboardingModal') {
          modal.style.transform = 'translateY(100%)';
          markOnboardingCompleted();
          closeSheetModal('onboardingModal', true);
        } else if (bg.id === 'photoSourceModal') {
          modal.style.transform = 'translateY(100%)';
          ui.photoSourcePendingTarget = null;
          closeSheetModal('photoSourceModal', true);
        } else if (isModalDirty(bg.id)) {
          modal.style.transform = '';
          bg.style.background = '';
          requestCloseModal(bg.id, false);
        } else {
          modal.style.transform = 'translateY(100%)';
          closeModal(bg.id, null, true);
        }
      } else {
        modal.style.transform = '';
        bg.style.background = '';
      }

      currentDy = 0;
    };

    modal.addEventListener('touchend', finishDrag, { passive: true });
    modal.addEventListener('touchcancel', finishDrag, { passive: true });
  });
}

function handleAppActiveState(isActive) {
  if (!isActive) {
    flushAllPendingCompletions();
    stopAutoSync();
    return;
  }
  if (needsStandaloneLogin()) return;
  if (syncRuntime.hasRenderedData) {
    const todayIso = getActiveTodayIso();
    const hasExpired = state.stores.some(s => s.route_date && s.route_date !== todayIso);
    if (hasExpired) {
      state.stores = state.stores.map(normalizeStore);
      saveCache();
      renderAll();
    }
  }
  startAutoSync();
  triggerResumeSync();
}

document.addEventListener('visibilitychange', () => {
  handleAppActiveState(document.visibilityState === 'visible');
});

if (isCapacitorEnv && window.Capacitor?.Plugins?.App?.addListener) {
  window.Capacitor.Plugins.App.addListener('appStateChange', stateObj => {
    handleAppActiveState(Boolean(stateObj && stateObj.isActive));
  });
}

function initViewportKeyboardSync() {
  const applyVvh = () => {
    const vv = window.visualViewport;
    const h = vv ? Math.min(window.innerHeight || vv.height, vv.height) : window.innerHeight;
    if (h && h > 160) {
      document.documentElement.style.setProperty('--vvh', `${Math.round(h)}px`);
    }
  };
  applyVvh();
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', applyVvh);
  }
  window.addEventListener('resize', applyVvh);

  document.addEventListener('focusin', e => {
    const el = e.target;
    if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
    if (!el.closest('.modal')) return;
    setTimeout(() => {
      applyVvh();
      try {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } catch (_) {}
    }, 260);
  });
}

export { handleSystemBack, initGlobalEventDelegation, initModalSwipeToClose, initViewportKeyboardSync };
