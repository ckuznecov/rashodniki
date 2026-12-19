// === ТОЧКА ВХОДА И СВЯЗЫВАНИЕ МОДУЛЕЙ ReCon (v1.9.7) ===

import {
  acceptConfirmModal, closeConfirmModal, discardOutbox, flushOutbox,
  haptic, hasLegacyStandaloneSession, initPushNotifications, loadCache,
  loadData, loadOutbox, needsStandaloneLogin, openYandexMaps,
  openYandexTelemost, registerUiHooks, renderOutboxBanner, retryOutbox,
  startAutoSync, syncRuntime
} from './sync.js?v=1.9.7';
import { renderEmpty, renderSkeletons } from './ui-state.js?v=1.9.7';
import {
  closeLightbox, deleteCurrentLightboxMedia, openMediaLightbox, registerLightboxHooks,
  resetLightboxZoom, stepLightboxSlide, stepLightboxZoom
} from './lightbox.js?v=1.9.7';
import {
  applySmartStartTab, applyTabUI, approveUser, archiveCurrentStore,
  canDeleteTaskMediaItem, cancelBulkDetailEdit, choosePhotoSource, clearArchiveSearch,
  clearBulkPhoto, clearStoresSearch, closeArchiveSearch, closeArchiveView,
  closeModal, closeOnboardingModal, closePhotoSourceModal, closeStoreDetail,
  closeStoresSearch, completeStoreVisit, completeTask, copyShiftSummary,
  copyStoreAddress, deleteBulkTaskBatch, deleteCurrentTask, deleteTaskSingleMedia,
  deleteVisitReport, dismissVisitFinishPrompt, enablePushFromModal, finishOnboarding,
  flushPendingRoutePicker, flushPendingRouteReorder, handleArchiveSearchInput, handleAuthCodeInput,
  handleDetailVisitAction, handleRoutePickerSearch, handleStoresSearchInput, handleSystemBack,
  handleUnifiedMediaInputChange, hideAuthScreen, initModalSwipeToClose, initViewportKeyboardSync,
  isRoutePickerOpen, loadFullStoreArchive, logoutAccount, maybeShowOnboarding,
  moveRouteStore, openAddTaskModal, openAdminKpiTarget, openArchiveSearch,
  openArchiveView, openBulkDetailModal, openBulkDetailStore, openBulkTaskModal,
  openCitySwitchModal, openCompleteReportModal, openEditTaskModal, openOnboardingModal,
  openRoutePickerModal, openStoreActionsModal, openStoreDetail, openStoreModal,
  openStoresSearch, openTeamModal, openVisitReportModal, pickMedia,
  pickModalCity, pickThemePref, pickTopbarCity, refreshFromProfile,
  removeCompleteMedia, removeModalMedia, removeVisitReportMedia, renderAll,
  renderProfileSyncStatus, renderPushStatusInModal, renderStoreDetail, renderThemeSwitcher,
  reopenStoreVisit, restoreStore, restoreTask, saveBulkDetailEdit,
  saveStore, saveTask, selectBulkScope, selectCityFilter,
  selectStoresFilter, setAdminViewMode, showAuthScreen, startBulkDetailEdit,
  stepOnboarding, storeActionArchive, storeActionDelete, storeActionEdit,
  storeActionRestore, submitBulkTask, submitCompleteReport, submitLoginCode,
  submitVisitReport, switchStoreTab, switchTab, toggleAdminFeedExpanded,
  toggleBulkStore, toggleColleaguesRoute, toggleDetailStoreNote, toggleRouteEditMode,
  toggleStoreRoute, toggleTaskViewers, toggleTgNotify, toggleUserBlocked,
  triggerExistingTaskMedia, triggerPhotoStart
} from './app.js?v=1.9.7';
import { initGlobalEventDelegation } from './events.js?v=1.9.7';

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
