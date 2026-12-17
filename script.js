const navButtons = document.querySelectorAll('[data-section]');
const panels = document.querySelectorAll('[data-panel]');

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
