// === ГАЛЕРЕЯ LIGHTBOX (ФОТО С ЗУМОМ, БЕЙДЖАМИ «ДО/ПОСЛЕ» И СВАЙПОМ ЗАКРЫТИЯ) ===

import {
  confirmDialog, getTaskMedia, haptic, localThumbUrls,
  state, syncBodyModalLock
} from './sync.js?v=1.9.11';

// Реестр колбэков для отвязки lightbox.js от глобальных функций app.js (v1.9.11)
const lightboxHooks = {};

function registerLightboxHooks(hooks) {
  Object.assign(lightboxHooks, hooks || {});
}

const lb = {
  taskId: '',
  items: [],
  index: 0,
  scale: 1,
  x: 0,
  y: 0,
  minScale: 1,
  maxScale: 5,
  isPinching: false,
  isPanning: false,
  isSwiping: false,
  isClosingSwipe: false,
  swipeAxis: '',
  swipeStartX: 0,
  swipeStartY: 0,
  swipeDx: 0,
  swipeDy: 0,
  moved: false,
  pinchDist: 0,
  pinchScale: 1,
  pinchMidX: 0,
  pinchMidY: 0,
  pinchStartX: 0,
  pinchStartY: 0,
  panStartX: 0,
  panStartY: 0,
  lastTapTime: 0,
  lastTapX: 0,
  lastTapY: 0,
  mouseDown: false
};

const lbOverlay = document.getElementById('photoLightbox');
const lbStage = document.getElementById('lightboxStage');
const lbImg = document.getElementById('lightboxImg');
const lbLabel = document.getElementById('lbZoomLabel');
const lbCounter = document.getElementById('lbCounter');
const lbRoleBadge = document.getElementById('lbRoleBadge');
const lbPrevBtn = document.getElementById('lbPrevBtn');
const lbNextBtn = document.getElementById('lbNextBtn');
const lbDeleteBtn = document.getElementById('lbDeleteBtn');

function getHighResPhotoUrl(url) {
  if (!url) return '';
  if (url.includes('drive.google.com/thumbnail') && url.includes('sz=w')) {
    return url.replace(/sz=w\d+/, 'sz=w2000');
  }
  return url;
}

function renderLightboxSlide() {
  const item = lb.items[lb.index];
  if (!item) return;

  resetLightboxZoom(false);
  lbOverlay.style.background = '';

  const multi = lb.items.length > 1;
  lbCounter.textContent = `${lb.index + 1} / ${lb.items.length}`;
  lbCounter.classList.toggle('hidden', !multi);
  lbPrevBtn.classList.toggle('hidden', !multi || lb.index === 0);
  lbNextBtn.classList.toggle('hidden', !multi || lb.index === lb.items.length - 1);

  if (lbRoleBadge) {
    const isVisitRep = String(lb.taskId || '').startsWith('vr_');
    const hasResult = lb.items.some(m => m && m.role === 'result');
    const hasBefore = lb.items.some(m => m && m.role !== 'result');
    if (isVisitRep) {
      lbRoleBadge.textContent = 'Отчёт';
      lbRoleBadge.className = 'lb-role-badge is-report';
    } else if (item.role === 'result') {
      lbRoleBadge.textContent = 'После';
      lbRoleBadge.className = 'lb-role-badge is-result';
    } else if (hasResult && hasBefore) {
      lbRoleBadge.textContent = 'До';
      lbRoleBadge.className = 'lb-role-badge is-before';
    } else {
      lbRoleBadge.textContent = '';
      lbRoleBadge.className = 'lb-role-badge hidden';
    }
  }

  if (lbDeleteBtn) {
    const canDel = Boolean(lightboxHooks.canDeleteTaskMediaItem?.(lb.taskId, item));
    lbDeleteBtn.classList.toggle('hidden', !canDel);
  }

  lbImg.src = getHighResPhotoUrl(localThumbUrls[item.id] || item.url);
}

function deleteCurrentLightboxMedia() {
  const item = lb.items[lb.index];
  if (!item || !lb.taskId) return;
  if (lightboxHooks.canDeleteTaskMediaItem && !lightboxHooks.canDeleteTaskMediaItem(lb.taskId, item)) return;
  haptic('light');
  const taskId = lb.taskId;
  const mediaId = item.id;
  confirmDialog('Удалить это фото? Остальные фото и текст сохранятся.', () => {
    lightboxHooks.deleteTaskSingleMedia?.(taskId, mediaId);
    lb.items = lb.items.filter(m => String(m.id) !== String(mediaId));
    if (!lb.items.length) {
      closeLightbox();
      return;
    }
    if (lb.index >= lb.items.length) lb.index = lb.items.length - 1;
    renderLightboxSlide();
  }, { okText: 'Удалить', danger: true });
}

function stepLightboxSlide(delta) {
  const next = lb.index + delta;
  if (next < 0 || next >= lb.items.length) return;
  haptic('light');
  lb.index = next;
  renderLightboxSlide();
}

function clampLightbox() {
  const imgW = lbImg.offsetWidth || 0;
  const imgH = lbImg.offsetHeight || 0;
  const maxX = Math.max(0, (imgW * lb.scale - window.innerWidth) / 2);
  const maxY = Math.max(0, (imgH * lb.scale - window.innerHeight) / 2);
  lb.x = Math.min(maxX, Math.max(-maxX, lb.x));
  lb.y = Math.min(maxY, Math.max(-maxY, lb.y));
}

function applyLightboxTransform(animate = false) {
  clampLightbox();
  lbImg.style.transition = animate ? 'transform 0.18s ease-out' : 'none';
  lbImg.style.transform = `translate3d(${lb.x}px, ${lb.y}px, 0) scale(${lb.scale})`;
  lbLabel.textContent = `${Math.round(lb.scale * 100)}%`;
}

function resetLightboxZoom(animate = false) {
  lb.scale = 1;
  lb.x = 0;
  lb.y = 0;
  lbOverlay.style.background = '';
  applyLightboxTransform(animate);
}

function stepLightboxZoom(delta) {
  haptic('light');
  const next = Math.min(lb.maxScale, Math.max(lb.minScale, +(lb.scale + delta).toFixed(2)));
  if (next <= 1.02) {
    resetLightboxZoom(true);
    return;
  }
  const ratio = next / lb.scale;
  lb.scale = next;
  lb.x *= ratio;
  lb.y *= ratio;
  applyLightboxTransform(true);
}

function getTouchDist(t1, t2) {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
}

lbStage.addEventListener('touchstart', e => {
  if (!lbOverlay.classList.contains('open')) return;

  if (e.touches.length === 2) {
    e.preventDefault();
    lb.isPinching = true;
    lb.isPanning = false;
    lb.isSwiping = false;
    lb.isClosingSwipe = false;
    lb.swipeAxis = '';
    lb.moved = true;
    lb.pinchDist = getTouchDist(e.touches[0], e.touches[1]);
    lb.pinchScale = lb.scale;
    lb.pinchMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
    lb.pinchMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
    lb.pinchStartX = lb.x;
    lb.pinchStartY = lb.y;
    return;
  }

  if (e.touches.length === 1) {
    const t = e.touches[0];
    const now = Date.now();
    const isDoubleTap = (now - lb.lastTapTime < 280) && Math.hypot(t.clientX - lb.lastTapX, t.clientY - lb.lastTapY) < 36;

    if (isDoubleTap) {
      e.preventDefault();
      lb.lastTapTime = 0;
      lb.isSwiping = false;
      lb.isClosingSwipe = false;
      lb.swipeAxis = '';
      lb.moved = true;
      haptic('light');
      if (lb.scale > 1.05) {
        resetLightboxZoom(true);
      } else {
        const targetScale = 2.5;
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        lb.scale = targetScale;
        lb.x = -(t.clientX - cx) * (targetScale - 1);
        lb.y = -(t.clientY - cy) * (targetScale - 1);
        applyLightboxTransform(true);
      }
      return;
    }

    lb.lastTapTime = now;
    lb.lastTapX = t.clientX;
    lb.lastTapY = t.clientY;
    lb.isPanning = lb.scale > 1.02;
    lb.isSwiping = lb.scale <= 1.02;
    lb.isClosingSwipe = false;
    lb.swipeAxis = '';
    lb.swipeStartX = t.clientX;
    lb.swipeStartY = t.clientY;
    lb.swipeDx = 0;
    lb.swipeDy = 0;
    lb.moved = false;
    lb.panStartX = t.clientX - lb.x;
    lb.panStartY = t.clientY - lb.y;
  }
}, { passive: false });

lbStage.addEventListener('touchmove', e => {
  if (!lbOverlay.classList.contains('open')) return;
  e.preventDefault();

  if (lb.isPinching && e.touches.length === 2) {
    const dist = getTouchDist(e.touches[0], e.touches[1]);
    if (!lb.pinchDist) return;
    const nextScale = Math.min(lb.maxScale, Math.max(lb.minScale, lb.pinchScale * (dist / lb.pinchDist)));
    const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
    const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const ratio = nextScale / lb.pinchScale;

    lb.scale = nextScale;
    lb.x = (midX - cx) - ((lb.pinchMidX - cx) - lb.pinchStartX) * ratio;
    lb.y = (midY - cy) - ((lb.pinchMidY - cy) - lb.pinchStartY) * ratio;
    lb.moved = true;
    applyLightboxTransform(false);
    return;
  }

  if (lb.isPanning && e.touches.length === 1 && lb.scale > 1.02) {
    const t = e.touches[0];
    lb.x = t.clientX - lb.panStartX;
    lb.y = t.clientY - lb.panStartY;
    lb.moved = true;
    applyLightboxTransform(false);
    return;
  }

  if (lb.isSwiping && e.touches.length === 1) {
    const t = e.touches[0];
    const dx = t.clientX - lb.swipeStartX;
    const dy = t.clientY - lb.swipeStartY;

    if (!lb.swipeAxis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
      if (Math.abs(dx) > Math.abs(dy) && lb.items.length > 1) {
        lb.swipeAxis = 'x';
      } else if (dy > 8 && Math.abs(dy) >= Math.abs(dx)) {
        lb.swipeAxis = 'y';
        lb.isClosingSwipe = true;
      }
    }

    if (lb.swipeAxis === 'x') {
      lb.swipeDx = dx;
      lb.moved = true;
      lbImg.style.transition = 'none';
      lbImg.style.transform = `translate3d(${dx * 0.45}px, 0, 0) scale(1)`;
    } else if (lb.swipeAxis === 'y') {
      const clampedDy = Math.max(0, dy);
      lb.swipeDy = clampedDy;
      lb.moved = true;
      const progress = Math.min(1, clampedDy / 260);
      const shrink = (1 - progress * 0.14).toFixed(3);
      const alpha = (0.97 * (1 - progress * 0.65)).toFixed(3);
      lbOverlay.style.background = `rgba(6, 9, 15, ${alpha})`;
      lbImg.style.transition = 'none';
      lbImg.style.transform = `translate3d(0, ${clampedDy}px, 0) scale(${shrink})`;
    }
  }
}, { passive: false });

lbStage.addEventListener('touchend', e => {
  if (e.touches.length < 2) lb.isPinching = false;

  if (lb.isSwiping && e.touches.length === 0) {
    const axis = lb.swipeAxis;
    const dx = lb.swipeDx;
    const dy = lb.swipeDy;
    lb.isSwiping = false;
    lb.isClosingSwipe = false;
    lb.swipeAxis = '';
    lb.swipeDx = 0;
    lb.swipeDy = 0;

    if (axis === 'y') {
      if (dy > 90) {
        haptic('light');
        closeLightbox();
      } else {
        resetLightboxZoom(true);
      }
      return;
    }

    if (axis === 'x') {
      if (dx < -55 && lb.index < lb.items.length - 1) {
        stepLightboxSlide(1);
        return;
      }
      if (dx > 55 && lb.index > 0) {
        stepLightboxSlide(-1);
        return;
      }
    }

    resetLightboxZoom(true);
    return;
  }

  if (e.touches.length === 1 && lb.scale > 1.02) {
    lb.isPanning = true;
    lb.panStartX = e.touches[0].clientX - lb.x;
    lb.panStartY = e.touches[0].clientY - lb.y;
  } else if (e.touches.length === 0) {
    lb.isPanning = false;
    if (lb.scale < 1.03) resetLightboxZoom(true);
  }
});

lbStage.addEventListener('wheel', e => {
  if (!lbOverlay.classList.contains('open')) return;
  e.preventDefault();
  stepLightboxZoom(e.deltaY < 0 ? 0.5 : -0.5);
}, { passive: false });

lbStage.addEventListener('mousedown', e => {
  if (lb.scale <= 1) return;
  lb.mouseDown = true;
  lb.panStartX = e.clientX - lb.x;
  lb.panStartY = e.clientY - lb.y;
});

window.addEventListener('mousemove', e => {
  if (!lb.mouseDown) return;
  lb.x = e.clientX - lb.panStartX;
  lb.y = e.clientY - lb.panStartY;
  applyLightboxTransform(false);
});

window.addEventListener('mouseup', () => { lb.mouseDown = false; });

function openMediaLightbox(taskId, startIndex = 0) {
  const task = state.openTasks.find(t => t.id === taskId) || state.archive.find(t => t.id === taskId);
  const media = getTaskMedia(task);
  if (!media.length) return;

  lb.taskId = String(taskId || '');
  lb.items = [...media];
  lb.index = Math.max(0, Math.min(startIndex, media.length - 1));
  lbOverlay.classList.add('open');
  if (typeof syncBodyModalLock === 'function') syncBodyModalLock();
  renderLightboxSlide();
}

function closeLightbox() {
  lbOverlay.classList.remove('open');
  lbOverlay.style.background = '';
  resetLightboxZoom(false);
  lb.taskId = '';
  lb.items = [];
  if (lbDeleteBtn) lbDeleteBtn.classList.add('hidden');
  if (typeof syncBodyModalLock === 'function') syncBodyModalLock();
}

export {
  closeLightbox, deleteCurrentLightboxMedia, openMediaLightbox, registerLightboxHooks,
  resetLightboxZoom, stepLightboxSlide, stepLightboxZoom
};
