const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');
if (navToggle && mainNav) {
  navToggle.addEventListener('click', () => {
    const shown = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(shown));
  });
}
const tabs = document.querySelectorAll('[data-category]');
const panels = document.querySelectorAll('[data-panel]');
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
  panels.forEach(p => p.classList.remove('active'));
  tab.classList.add('active');
  tab.setAttribute('aria-selected', 'true');
  document.querySelectorAll('[data-panel="' + tab.dataset.category + '"]').forEach(p => p.classList.add('active'));
}));
