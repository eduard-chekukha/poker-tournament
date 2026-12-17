const navButtons = document.querySelectorAll('[data-section]');
const panels = document.querySelectorAll('[data-panel]');
const suitData = {
  '♠': { code: 's', name: 'пик' },
  '♥': { code: 'h', name: 'червей' },
  '♦': { code: 'd', name: 'бубен' },
  '♣': { code: 'c', name: 'треф' },
};
const rankNames = { A: 'Туз', J: 'Валет', Q: 'Дама', K: 'Король', 10: 'Десять' };

document.querySelectorAll('.playing-card, .mini-card').forEach((card) => {
  const rank = card.querySelector('b')?.textContent.trim();
  const suit = card.querySelector('i')?.textContent.trim();
  const suitInfo = suitData[suit];

  if (!rank || !suitInfo) return;

  const image = document.createElement('img');
  image.src = `img/cards/${rank.toLowerCase()}${suitInfo.code}.svg`;
  image.alt = `${rankNames[rank] || rank} ${suitInfo.name}`;
  image.decoding = 'async';
  card.replaceChildren(image);
});

function showSection(sectionId) {
  panels.forEach((panel) => {
    const isCurrent = panel.id === sectionId;
    panel.hidden = !isCurrent;
    panel.classList.toggle('is-visible', isCurrent);
  });

  document.querySelectorAll('.nav-link').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.section === sectionId);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

navButtons.forEach((button) => {
  button.addEventListener('click', () => showSection(button.dataset.section));
});
