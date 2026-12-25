// === ТОЧКА ВХОДА И СВЯЗЫВАНИЕ МОДУЛЕЙ ReCon (v2.4.4) ===

import {
  acceptConfirmModal, closeConfirmModal, discardOutbox, flushOutbox,
  haptic, hasLegacyStandaloneSession, hasRunnableOutboxItems, initPushNotifications,
  loadCache, loadData, loadOutbox, needsStandaloneLogin,
  openYandexMaps, openYandexTelemost, registerUiHooks, renderOutboxBanner,
  retryOutbox, startAutoSync, syncRuntime
} from './sync.js?v=2.4.4';
import { renderEmpty, renderSkeletons } from './ui-state.js?v=2.4.4';
import {
  closeLightbox, deleteCurrentLightboxMedia, openMediaLightbox, registerLightboxHooks,
  resetLightboxZoom, stepLightboxSlide, stepLightboxZoom
} from './lightbox.js?v=2.4.4';
import {
  applyTabUI, closeArchiveView, closeModal, openArchiveView,
  registerScreenHandlers, renderAll, requestCloseModal, selectCityFilter,
  switchTab
} from './router.js?v=2.4.4';
import { handleSystemBack, initGlobalEventDelegation, initModalSwipeToClose, initViewportKeyboardSync } from './events.js?v=2.4.4';
import {
  archiveCurrentStore, clearArchiveSearch, clearStoresSearch, closeArchiveSearch,
  closeStoresSearch, deleteStorePermanently, handleArchiveSearchInput, handleStoresSearchInput,
  openArchiveSearch, openEditStoreModal, openStoreModal, openStoresSearch,
  pickModalCity, renderArchivedStores, renderStores, renderStoresHeaderBar,
  restoreStore, saveStore, selectStoresFilter
} from './stores.js?v=2.4.4';
import {
  canDeleteTaskMediaItem, closeStoreDetail, deleteTaskSingleMedia, handleDetailVisitAction,
  loadFullStoreArchive, openStoreActionsModal, openStoreDetail, renderStoreDetail,
  storeActionArchive, storeActionDelete, storeActionEdit, storeActionRestore,
  switchStoreTab, toggleDetailStoreNote, toggleTaskViewers
} from './store-detail.js?v=2.4.4';
import {
  applySmartStartTab, completeStoreVisit, dismissVisitFinishPrompt, flushPendingRoutePicker,
  flushPendingRouteReorder, handleRoutePickerSearch, isRouteDragActive, isRoutePickerOpen,
  markStoreVisit, moveRouteStore, openRoutePickerModal, renderRoutePickerList,
  renderRouteView, reopenStoreVisit, toggleColleaguesRoute, toggleRouteEditMode,
  toggleStoreRoute
} from './route.js?v=2.4.4';
import {
  choosePhotoSource, closePhotoSourceModal, completeTask, deleteCurrentTask,
  deleteVisitReport, handleUnifiedMediaInputChange, openAddTaskModal, openCompleteReportModal,
  openEditTaskModal, openVisitReportModal, pickMedia, removeCompleteMedia,
  removeModalMedia, removeVisitReportMedia, restoreTask, saveTask,
  submitCompleteReport, submitVisitReport, triggerExistingTaskMedia, triggerPhotoStart
} from './tasks.js?v=2.4.4';
import {
  approveUser, cancelBulkDetailEdit, clearBulkPhoto, deleteBulkTaskBatch,
  handleBulkPhotoFiles, openAdminKpiTarget, openBulkDetailModal, openBulkDetailStore,
  openBulkTaskModal, openCitySwitchModal, openTeamModal, pickTopbarCity,
  renderAdminView, renderBulkDetailModalContent, renderBulkTaskModalContent, renderCitySwitchModal,
  renderTeamModalContent, saveBulkDetailEdit, selectBulkScope, setAdminViewMode,
  startBulkDetailEdit, submitBulkTask, toggleAdminFeedExpanded, toggleBulkStore,
  toggleUserBlocked, updateTopbarBrandUI
} from './admin.js?v=2.4.4';
import {
  closeOnboardingModal, copyShiftSummary, copyStoreAddress, enablePushFromModal,
  finishOnboarding, handleAuthCodeInput, hideAuthScreen, logoutAccount,
  markOnboardingDone, maybeShowOnboarding, openOnboardingModal, pickThemePref,
  refreshFromProfile, renderProfileSyncStatus, renderProfileView, renderPushStatusInModal,
  renderThemeSwitcher, showAuthScreen, stepOnboarding, submitLoginCode,
  toggleTgNotify
} from './profile.js?v=2.4.4';
import {
  cancelScheduleEdit, jumpScheduleToday, openScheduleModal, openScheduleVisitStore,
  renderScheduleModalContent, saveScheduleEdit, selectScheduleDay, startScheduleEdit,
  stepScheduleMonth, toggleScheduleDay
} from './schedule.js?v=2.4.4';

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

registerScreenHandlers({
  renderStores,
  renderStoresHeaderBar,
  renderArchivedStores,
  closeStoresSearch,
  closeArchiveSearch,
  openEditStoreModal,
  archiveCurrentStore,
  restoreStore,
  deleteStorePermanently,
  openStoreDetail,
  closeStoreDetail,
  renderStoreDetail,
  renderRouteView,
  renderRoutePickerList,
  flushPendingRouteReorder,
  flushPendingRoutePicker,
  isRouteDragActive,
  completeStoreVisit,
  markStoreVisit,
  renderAdminView,
  renderCitySwitchModal,
  renderTeamModalContent,
  renderBulkTaskModalContent,
  renderBulkDetailModalContent,
  updateTopbarBrandUI,
  handleBulkPhotoFiles,
  renderProfileView,
  renderProfileSyncStatus,
  renderScheduleModalContent,
  finishOnboarding,
  markOnboardingDone,
  closePhotoSourceModal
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
  cancelScheduleEdit,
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
  jumpScheduleToday,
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
  openScheduleModal,
  openScheduleVisitStore,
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
  requestCloseModal,
  resetLightboxZoom,
  restoreStore,
  restoreTask,
  retryOutbox,
  saveBulkDetailEdit,
  saveScheduleEdit,
  saveStore,
  saveTask,
  selectBulkScope,
  selectCityFilter,
  selectScheduleDay,
  selectStoresFilter,
  setAdminViewMode,
  startBulkDetailEdit,
  startScheduleEdit,
  stepLightboxSlide,
  stepLightboxZoom,
  stepOnboarding,
  stepScheduleMonth,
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
  toggleScheduleDay,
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
  const hasCache = loadCache();
  renderOutboxBanner();
  if (hasRunnableOutboxItems()) {
    const bootEpoch = syncRuntime.sessionEpoch;
    flushOutbox(false).then(() => {
      if (!hasCache && bootEpoch === syncRuntime.sessionEpoch && !hasRunnableOutboxItems() && !needsStandaloneLogin()) {
        loadData(true);
      }
    });
  } else {
    loadData(false);
  }
  startAutoSync();
  initPushNotifications(false);
}

initApp();
