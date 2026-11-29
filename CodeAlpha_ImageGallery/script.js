const filterButtons = document.querySelectorAll('.filter-btn');
const cards = Array.from(document.querySelectorAll('.card'));

const lightbox = document.getElementById('lightbox');
const lbImage = document.getElementById('lbImage');
const lbTitle = document.getElementById('lbTitle');
const lbCounter = document.getElementById('lbCounter');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');

let visibleCards = [...cards];
let activeIndex = 0;

function applyFilter(category) {
  cards.forEach((card) => {
    const match = category === 'all' || card.dataset.category === category;
    card.classList.toggle('hidden', !match);
  });
  visibleCards = cards.filter((card) => !card.classList.contains('hidden'));
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    applyFilter(btn.dataset.filter);
  });
});

function renderLightbox(index) {
  if (!visibleCards.length) return;
  activeIndex = (index + visibleCards.length) % visibleCards.length;
  const card = visibleCards[activeIndex];
  const img = card.querySelector('img');
  const title = card.querySelector('.title').textContent;

  lbImage.src = img.src;
  lbImage.alt = img.alt;
  lbTitle.textContent = title;
  lbCounter.textContent = `${activeIndex + 1} / ${visibleCards.length}`;
}

function openLightbox(card) {
  const index = visibleCards.indexOf(card);
  if (index === -1) return;
  renderLightbox(index);
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
}

cards.forEach((card) => {
  card.addEventListener('click', () => openLightbox(card));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLightbox(card);
    }
  });
});

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => renderLightbox(activeIndex - 1));
lbNext.addEventListener('click', () => renderLightbox(activeIndex + 1));

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') renderLightbox(activeIndex - 1);
  if (e.key === 'ArrowRight') renderLightbox(activeIndex + 1);
});
