// === ТОЧКА ВХОДА И СВЯЗЫВАНИЕ МОДУЛЕЙ ReCon (v1.9.9) ===

import {
  acceptConfirmModal, closeConfirmModal, discardOutbox, flushOutbox,
  haptic, hasLegacyStandaloneSession, initPushNotifications, loadCache,
  loadData, loadOutbox, needsStandaloneLogin, openYandexMaps,
  openYandexTelemost, registerUiHooks, renderOutboxBanner, retryOutbox,
  startAutoSync, syncRuntime
} from './sync.js?v=1.9.9';
import { renderEmpty, renderSkeletons } from './ui-state.js?v=1.9.9';
import {
  closeLightbox, deleteCurrentLightboxMedia, openMediaLightbox, registerLightboxHooks,
  resetLightboxZoom, stepLightboxSlide, stepLightboxZoom
} from './lightbox.js?v=1.9.9';
import {
  closeOnboardingModal, copyShiftSummary, copyStoreAddress, enablePushFromModal,
  finishOnboarding, handleAuthCodeInput, hideAuthScreen, logoutAccount,
  maybeShowOnboarding, openOnboardingModal, pickThemePref, refreshFromProfile,
  renderProfileSyncStatus, renderPushStatusInModal, renderThemeSwitcher, showAuthScreen,
  stepOnboarding, submitLoginCode, toggleTgNotify
} from './profile.js?v=1.9.9';
import {
  approveUser, cancelBulkDetailEdit, clearBulkPhoto, deleteBulkTaskBatch,
  openAdminKpiTarget, openBulkDetailModal, openBulkDetailStore, openBulkTaskModal,
  openCitySwitchModal, openTeamModal, pickTopbarCity, saveBulkDetailEdit,
  selectBulkScope, setAdminViewMode, startBulkDetailEdit, submitBulkTask,
  toggleAdminFeedExpanded, toggleBulkStore, toggleUserBlocked
} from './admin.js?v=1.9.9';
import {
  applySmartStartTab, applyTabUI, archiveCurrentStore, canDeleteTaskMediaItem,
  choosePhotoSource, clearArchiveSearch, clearStoresSearch, closeArchiveSearch,
  closeArchiveView, closeModal, closePhotoSourceModal, closeStoreDetail,
  closeStoresSearch, completeStoreVisit, completeTask, deleteCurrentTask,
  deleteTaskSingleMedia, deleteVisitReport, dismissVisitFinishPrompt, flushPendingRoutePicker,
  flushPendingRouteReorder, handleArchiveSearchInput, handleDetailVisitAction, handleRoutePickerSearch,
  handleStoresSearchInput, handleSystemBack, handleUnifiedMediaInputChange, initModalSwipeToClose,
  initViewportKeyboardSync, isRoutePickerOpen, loadFullStoreArchive, moveRouteStore,
  openAddTaskModal, openArchiveSearch, openArchiveView, openCompleteReportModal,
  openEditTaskModal, openRoutePickerModal, openStoreActionsModal, openStoreDetail,
  openStoreModal, openStoresSearch, openVisitReportModal, pickMedia,
  pickModalCity, removeCompleteMedia, removeModalMedia, removeVisitReportMedia,
  renderAll, renderStoreDetail, reopenStoreVisit, restoreStore,
  restoreTask, saveStore, saveTask, selectCityFilter,
  selectStoresFilter, storeActionArchive, storeActionDelete, storeActionEdit,
  storeActionRestore, submitCompleteReport, submitVisitReport, switchStoreTab,
  switchTab, toggleColleaguesRoute, toggleDetailStoreNote, toggleRouteEditMode,
  toggleStoreRoute, toggleTaskViewers, triggerExistingTaskMedia, triggerPhotoStart
} from './app.js?v=1.9.9';
import { initGlobalEventDelegation } from './events.js?v=1.9.9';

// 1. Связываем UI-хуки для sync.js и lightbox.js
registerUiHooks({
  showAuthScreen,
  renderThemeSwitcher,
  handleSystemBack,
  renderProfileSyncStatus,
  isRoutePickerOpen,
  flushPendingRoutePicker,
  flushPendingRouteReorder,
  applySmartStartTab,
  applyTabUI,
  renderAll,
  maybeShowOnboarding,
  openStoreDetail,
  renderStoreDetail,
  renderSkeletons,
  renderEmpty,
  renderPushStatusInModal
});

registerLightboxHooks({
  canDeleteTaskMediaItem,
  deleteTaskSingleMedia
});

// 2. Подключаем единое делегирование событий с явной картой обработчиков
initGlobalEventDelegation({
  acceptConfirmModal,
  approveUser,
  archiveCurrentStore,
  cancelBulkDetailEdit,
  choosePhotoSource,
  clearArchiveSearch,
  clearBulkPhoto,
  clearStoresSearch,
  closeArchiveSearch,
  closeArchiveView,
  closeConfirmModal,
  closeLightbox,
  closeModal,
  closeOnboardingModal,
  closePhotoSourceModal,
  closeStoreDetail,
  closeStoresSearch,
  completeStoreVisit,
  completeTask,
  copyShiftSummary,
  copyStoreAddress,
  deleteBulkTaskBatch,
  deleteCurrentLightboxMedia,
  deleteCurrentTask,
  deleteVisitReport,
  discardOutbox,
  dismissVisitFinishPrompt,
  enablePushFromModal,
  finishOnboarding,
  handleArchiveSearchInput,
  handleAuthCodeInput,
  handleDetailVisitAction,
  handleRoutePickerSearch,
  handleStoresSearchInput,
  handleUnifiedMediaInputChange,
  haptic,
  loadData,
  loadFullStoreArchive,
  logoutAccount,
  moveRouteStore,
  openAddTaskModal,
  openAdminKpiTarget,
  openArchiveSearch,
  openArchiveView,
  openBulkDetailModal,
  openBulkDetailStore,
  openBulkTaskModal,
  openCitySwitchModal,
  openCompleteReportModal,
  openEditTaskModal,
  openMediaLightbox,
  openOnboardingModal,
  openRoutePickerModal,
  openStoreActionsModal,
  openStoreDetail,
  openStoreModal,
  openStoresSearch,
  openTeamModal,
  openVisitReportModal,
  openYandexMaps,
  openYandexTelemost,
  pickMedia,
  pickModalCity,
  pickThemePref,
  pickTopbarCity,
  refreshFromProfile,
  removeCompleteMedia,
  removeModalMedia,
  removeVisitReportMedia,
  reopenStoreVisit,
  resetLightboxZoom,
  restoreStore,
  restoreTask,
  retryOutbox,
  saveBulkDetailEdit,
  saveStore,
  saveTask,
  selectBulkScope,
  selectCityFilter,
  selectStoresFilter,
  setAdminViewMode,
  startBulkDetailEdit,
  stepLightboxSlide,
  stepLightboxZoom,
  stepOnboarding,
  storeActionArchive,
  storeActionDelete,
  storeActionEdit,
  storeActionRestore,
  submitBulkTask,
  submitCompleteReport,
  submitLoginCode,
  submitVisitReport,
  switchStoreTab,
  switchTab,
  toggleAdminFeedExpanded,
  toggleBulkStore,
  toggleColleaguesRoute,
  toggleDetailStoreNote,
  toggleRouteEditMode,
  toggleStoreRoute,
  toggleTaskViewers,
  toggleTgNotify,
  toggleUserBlocked,
  triggerExistingTaskMedia,
  triggerPhotoStart
});

// 3. Запуск приложения
async function initApp() {
  initViewportKeyboardSync();
  initModalSwipeToClose();
  await loadOutbox();
  if (needsStandaloneLogin()) {
    if (hasLegacyStandaloneSession()) {
      if (syncRuntime.outbox.length > 0) {
        await flushOutbox(true, { allowLegacyMigration: true });
      }
      showAuthScreen('Обновление безопасности ReCon — запроси новый код командой /code в боте');
    } else {
      showAuthScreen();
    }
    return;
  }

  hideAuthScreen();
  loadCache();
  renderOutboxBanner();
  if (syncRuntime.outbox.length > 0) {
    flushOutbox(true);
  } else {
    loadData(false);
  }
  startAutoSync();
  initPushNotifications(false);
}

initApp();
