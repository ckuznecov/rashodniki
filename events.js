// === ЕДИНОЕ ДЕЛЕГИРОВАНИЕ СОБЫТИЙ ReCon (v1.9.3) ===

(function initGlobalEventDelegation() {
  if (window.__reconEventsBound) return;
  window.__reconEventsBound = true;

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
      if (backdropType === 'modal') closeModal(target.id, e);
      else if (backdropType === 'photo-source') closePhotoSourceModal(e);
      else if (backdropType === 'onboarding') closeOnboardingModal(e);
      else if (backdropType === 'confirm') closeConfirmModal(e);
      return;
    }

    const el = target.closest('[data-action]');
    if (!el) return;
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;

    const d = el.dataset;
    const action = d.action;

    switch (action) {
      // Вход и синхронизация
      case 'submit-login': submitLoginCode(); break;
      case 'load-data-fresh': loadData(true); break;
      case 'retry-outbox': retryOutbox(); break;
      case 'discard-outbox': discardOutbox(); break;

      // Навигация и вкладки
      case 'switch-tab': switchTab(d.tab); break;
      case 'switch-store-tab': switchStoreTab(d.tab); break;
      case 'open-archive-view': openArchiveView(); break;
      case 'close-archive-view': closeArchiveView(); break;
      case 'open-store-detail': openStoreDetail(d.storeId, d.storeTab || undefined); break;
      case 'close-store-detail': closeStoreDetail(); break;
      case 'close-modal': closeModal(d.modalId); break;

      // Поиск и фильтры
      case 'open-stores-search': openStoresSearch(); break;
      case 'close-stores-search': closeStoresSearch(); break;
      case 'clear-stores-search': clearStoresSearch(true); break;
      case 'open-archive-search': openArchiveSearch(); break;
      case 'close-archive-search': closeArchiveSearch(); break;
      case 'clear-archive-search': clearArchiveSearch(true); break;
      case 'select-stores-filter': selectStoresFilter(d.filter); break;
      case 'select-city-filter': selectCityFilter(d.city); break;
      case 'open-city-switch': openCitySwitchModal(); break;
      case 'pick-topbar-city': pickTopbarCity(d.city); break;
      case 'pick-modal-city': pickModalCity(d.city); break;

      // Управление и команда
      case 'open-admin-kpi': openAdminKpiTarget(d.target); break;
      case 'set-admin-mode': setAdminViewMode(d.mode); break;
      case 'toggle-admin-feed': toggleAdminFeedExpanded(); break;
      case 'open-team-modal': openTeamModal(); break;
      case 'approve-user': approveUser(d.userId); break;
      case 'toggle-user-blocked': toggleUserBlocked(d.userId, d.blocked === '1'); break;

      // Массовые задачи
      case 'open-bulk-task-modal': openBulkTaskModal(); break;
      case 'select-bulk-scope': selectBulkScope(d.scope); break;
      case 'toggle-bulk-store': toggleBulkStore(d.storeId); break;
      case 'clear-bulk-photo': clearBulkPhoto(); break;
      case 'submit-bulk-task': submitBulkTask(); break;
      case 'open-bulk-detail': openBulkDetailModal(d.batchId); break;
      case 'start-bulk-detail-edit': startBulkDetailEdit(); break;
      case 'cancel-bulk-detail-edit': cancelBulkDetailEdit(); break;
      case 'save-bulk-detail-edit': saveBulkDetailEdit(); break;
      case 'delete-bulk-batch': deleteBulkTaskBatch(d.batchId); break;
      case 'open-bulk-detail-store': openBulkDetailStore(d.storeId, d.storeTab); break;

      // Профиль и настройки
      case 'open-telemost': openYandexTelemost(); break;
      case 'copy-shift-summary': copyShiftSummary(); break;
      case 'pick-theme': pickThemePref(d.theme); break;
      case 'refresh-profile': refreshFromProfile(); break;
      case 'enable-push': enablePushFromModal(); break;
      case 'open-onboarding': openOnboardingModal(true); break;
      case 'finish-onboarding': finishOnboarding(); break;
      case 'step-onboarding': stepOnboarding(Number(d.delta)); break;
      case 'logout': logoutAccount(); break;

      // Маршрут и посещения
      case 'open-route-picker': openRoutePickerModal(); break;
      case 'toggle-route-edit-mode': toggleRouteEditMode(); break;
      case 'toggle-colleagues-route': toggleColleaguesRoute(); break;
      case 'toggle-store-route': toggleStoreRoute(d.storeId, e, d.fromPicker === '1'); break;
      case 'move-route-store': moveRouteStore(d.storeId, Number(d.delta), e); break;
      case 'complete-store-visit': completeStoreVisit(d.storeId, e); break;
      case 'reopen-store-visit': reopenStoreVisit(d.storeId, e); break;
      case 'detail-visit-action': handleDetailVisitAction(); break;
      case 'dismiss-visit-finish': dismissVisitFinishPrompt(); break;
      case 'open-yandex-maps': openYandexMaps(d.storeId, e); break;
      case 'copy-store-address': copyStoreAddress(d.storeId, e); break;

      // Магазины
      case 'open-store-modal': openStoreModal(); break;
      case 'save-store': saveStore(); break;
      case 'archive-current-store': archiveCurrentStore(); break;
      case 'restore-store': restoreStore(d.storeId, e); break;
      case 'open-store-actions': openStoreActionsModal(); break;
      case 'store-action-edit': storeActionEdit(); break;
      case 'store-action-restore': storeActionRestore(); break;
      case 'store-action-delete': storeActionDelete(); break;
      case 'store-action-archive': storeActionArchive(); break;
      case 'toggle-detail-note': toggleDetailStoreNote(); break;
      case 'load-full-archive': loadFullStoreArchive(d.storeId); break;

      // Проблемы, задачи, отчёты и фото
      case 'open-add-task': openAddTaskModal(); break;
      case 'open-edit-task': openEditTaskModal(d.taskId); break;
      case 'save-task': saveTask(); break;
      case 'delete-current-task': deleteCurrentTask(); break;
      case 'complete-task': completeTask(d.taskId, el); break;
      case 'restore-task': restoreTask(d.taskId); break;
      case 'toggle-task-viewers': toggleTaskViewers(d.taskId, e); break;
      case 'open-complete-report': openCompleteReportModal(d.taskId); break;
      case 'submit-complete-report': submitCompleteReport(); break;
      case 'open-visit-report': openVisitReportModal(); break;
      case 'submit-visit-report': submitVisitReport(); break;
      case 'delete-visit-report': deleteVisitReport(d.taskId); break;
      case 'trigger-photo-start': triggerPhotoStart(d.storeId || undefined, e); break;
      case 'trigger-existing-task-media': triggerExistingTaskMedia(d.taskId); break;
      case 'pick-media': pickMedia(d.kind, d.source); break;
      case 'choose-photo-source': choosePhotoSource(d.source); break;
      case 'close-photo-source': closePhotoSourceModal(); break;
      case 'remove-modal-media': removeModalMedia(Number(d.index)); break;
      case 'remove-complete-media': removeCompleteMedia(Number(d.index)); break;
      case 'remove-visit-report-media': removeVisitReportMedia(Number(d.index)); break;

      // Подтверждения и галерея фото (Lightbox)
      case 'close-confirm': closeConfirmModal(); break;
      case 'accept-confirm': acceptConfirmModal(); break;
      case 'open-lightbox': openMediaLightbox(d.taskId, Number(d.index)); break;
      case 'lb-delete': deleteCurrentLightboxMedia(); break;
      case 'lb-close': closeLightbox(); break;
      case 'lb-step-slide': stepLightboxSlide(Number(d.delta)); break;
      case 'lb-zoom': stepLightboxZoom(Number(d.delta)); break;
      case 'lb-zoom-reset': resetLightboxZoom(true); break;
    }
  });

  // 2. Поля ввода [data-input]
  document.addEventListener('input', e => {
    const el = e.target && e.target.nodeType === 1 ? e.target.closest('[data-input]') : null;
    if (!el) return;
    switch (el.dataset.input) {
      case 'auth-code': handleAuthCodeInput(el); break;
      case 'stores-search': handleStoresSearchInput(el); break;
      case 'archive-search': handleArchiveSearchInput(el); break;
      case 'route-picker-search': handleRoutePickerSearch(el); break;
    }
  });

  // 3. Чекбоксы и выбор файлов [data-change]
  document.addEventListener('change', e => {
    const el = e.target && e.target.nodeType === 1 ? e.target.closest('[data-change]') : null;
    if (!el) return;
    switch (el.dataset.change) {
      case 'toggle-tg-notify': toggleTgNotify(el); break;
      case 'unified-media': handleUnifiedMediaInputChange(e); break;
      case 'haptic-light': haptic('light'); break;
    }
  });

  // 4. Клавиатурные клавиши Enter / Escape [data-keydown]
  document.addEventListener('keydown', e => {
    const el = e.target && e.target.nodeType === 1 ? e.target.closest('[data-keydown]') : null;
    if (!el) return;
    switch (el.dataset.keydown) {
      case 'submit-login':
        if (e.key === 'Enter') submitLoginCode();
        break;
      case 'close-stores-search':
        if (e.key === 'Escape') closeStoresSearch();
        break;
      case 'close-archive-search':
        if (e.key === 'Escape') closeArchiveSearch();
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
          saveTask();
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
})();
