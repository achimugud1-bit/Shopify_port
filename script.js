const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
    });
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();


const imageLightbox = document.querySelector('#image-lightbox');
const lightboxImage = imageLightbox?.querySelector('.lightbox-image');
const lightboxStage = imageLightbox?.querySelector('.lightbox-stage');
const lightboxCaption = imageLightbox?.querySelector('.lightbox-caption');
const zoomLevel = imageLightbox?.querySelector('.zoom-level');
let zoom = 1;
let panX = 0;
let panY = 0;
let dragStart = null;
let pinchStart = null;
const activePointers = new Map();
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

function renderZoom() {
  if (!lightboxImage) return;
  lightboxImage.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
  if (zoomLevel) zoomLevel.value = `${Math.round(zoom * 100)}%`;
  if (lightboxStage) lightboxStage.style.cursor = zoom > 1 ? 'grab' : 'default';
}

function setZoom(nextZoom, originX = 0, originY = 0) {
  const previousZoom = zoom;
  zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
  if (zoom === 1) {
    panX = 0;
    panY = 0;
  } else if (previousZoom !== zoom) {
    const ratio = zoom / previousZoom;
    panX = originX - (originX - panX) * ratio;
    panY = originY - (originY - panY) * ratio;
  }
  renderZoom();
}

function resetZoom() {
  zoom = 1;
  panX = 0;
  panY = 0;
  renderZoom();
}

document.querySelectorAll('.image-open').forEach((button) => {
  button.addEventListener('click', () => {
    if (!imageLightbox || !lightboxImage) return;
    const fullImage = button.dataset.fullImage;
    const imageAlt = button.dataset.imageAlt || button.querySelector('img')?.alt || 'Project screenshot';
    if (!fullImage) return;
    lightboxImage.src = fullImage;
    lightboxImage.alt = imageAlt;
    if (lightboxCaption) lightboxCaption.textContent = imageAlt;
    resetZoom();
    imageLightbox.showModal();
  });
});

imageLightbox?.querySelector('[data-zoom="in"]')?.addEventListener('click', () => setZoom(zoom + 0.25));
imageLightbox?.querySelector('[data-zoom="out"]')?.addEventListener('click', () => setZoom(zoom - 0.25));
imageLightbox?.querySelector('.zoom-reset')?.addEventListener('click', resetZoom);

if (lightboxStage) {
  lightboxStage.addEventListener('wheel', (event) => {
    event.preventDefault();
    const rect = lightboxStage.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    setZoom(zoom * (event.deltaY < 0 ? 1.15 : 1 / 1.15), x, y);
  }, { passive: false });

  lightboxStage.addEventListener('dblclick', (event) => {
    const rect = lightboxStage.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    setZoom(zoom === 1 ? 2 : 1, x, y);
  });

  lightboxStage.addEventListener('pointerdown', (event) => {
    lightboxStage.setPointerCapture(event.pointerId);
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (activePointers.size === 1 && zoom > 1) {
      dragStart = { x: event.clientX - panX, y: event.clientY - panY };
      lightboxStage.classList.add('is-dragging');
    } else if (activePointers.size === 2) {
      const points = [...activePointers.values()];
      pinchStart = {
        distance: Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y),
        zoom
      };
      dragStart = null;
    }
  });

  lightboxStage.addEventListener('pointermove', (event) => {
    if (!activePointers.has(event.pointerId)) return;
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (activePointers.size === 2 && pinchStart) {
      const points = [...activePointers.values()];
      const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      setZoom(pinchStart.zoom * distance / pinchStart.distance);
    } else if (dragStart && zoom > 1) {
      panX = event.clientX - dragStart.x;
      panY = event.clientY - dragStart.y;
      renderZoom();
    }
  });

  const endPointer = (event) => {
    activePointers.delete(event.pointerId);
    if (activePointers.size < 2) pinchStart = null;
    if (activePointers.size === 0) {
      dragStart = null;
      lightboxStage.classList.remove('is-dragging');
    } else if (activePointers.size === 1 && zoom > 1) {
      const point = [...activePointers.values()][0];
      dragStart = { x: point.x - panX, y: point.y - panY };
    }
  };
  lightboxStage.addEventListener('pointerup', endPointer);
  lightboxStage.addEventListener('pointercancel', endPointer);
}

if (imageLightbox) {
  imageLightbox.addEventListener('click', (event) => {
    if (event.target === imageLightbox) imageLightbox.close();
  });

  imageLightbox.addEventListener('close', () => {
    if (lightboxImage) lightboxImage.removeAttribute('src');
    activePointers.clear();
    pinchStart = null;
    dragStart = null;
    resetZoom();
  });
}


// Copy the LumenWick demo-store password.
document.querySelectorAll('.copy-password').forEach((button) => {
  button.addEventListener('click', async () => {
    const password = button.dataset.copyPassword;
    const status = button.parentElement.querySelector('.copy-password-status');
    try {
      await navigator.clipboard.writeText(password);
      button.textContent = 'Copied!';
      if (status) status.textContent = 'Password copied — paste it on the store page.';
    } catch {
      if (status) status.textContent = 'Copy unavailable here. Select the password above and copy it.';
    }
    window.setTimeout(() => {
      button.textContent = 'Copy password';
      if (status) status.textContent = '';
    }, 2500);
  });
});
