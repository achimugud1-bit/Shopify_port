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
const lightboxCaption = imageLightbox?.querySelector('.lightbox-caption');

document.querySelectorAll('.image-open').forEach((button) => {
  button.addEventListener('click', () => {
    if (!imageLightbox || !lightboxImage) return;
    const fullImage = button.dataset.fullImage;
    const imageAlt = button.dataset.imageAlt || button.querySelector('img')?.alt || 'Project screenshot';
    if (!fullImage) return;
    lightboxImage.src = fullImage;
    lightboxImage.alt = imageAlt;
    if (lightboxCaption) lightboxCaption.textContent = imageAlt;
    imageLightbox.showModal();
  });
});

if (imageLightbox) {
  imageLightbox.addEventListener('click', (event) => {
    if (event.target === imageLightbox) imageLightbox.close();
  });

  imageLightbox.addEventListener('close', () => {
    if (lightboxImage) lightboxImage.removeAttribute('src');
  });
}
