// === ЕДИНОЕ ДЕЛЕГИРОВАНИЕ СОБЫТИЙ ReCon (v1.9.10) ===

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
      case 'close-modal': a.closeModal?.(d.modalId); break;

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

      // Профиль и настройки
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

export { initGlobalEventDelegation };
