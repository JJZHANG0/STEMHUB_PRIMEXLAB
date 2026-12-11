import { $, all } from './shared.js';
import { initLibrary } from './library/index.js';
import { initPlanner, startCustom } from './planner/index.js';

const views = { library: '工程项目库', customize: '教学方案', guide: '使用指南' };
const nav = document.querySelector('.nav');
let currentView;

function renderView(view) {
  if (!(view in views) || (view === 'customize' && $('customNav').disabled)) view = 'library';
  if (currentView === view) return;
  for (const id of Object.keys(views)) $(id).classList.toggle('hidden', id !== view);
  for (const button of all('[data-view]', nav)) {
    const active = button.dataset.view === view;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  document.title = views[view] + ' · STEMHUB PRIME X LAB';
  if (currentView) $('content').focus({ preventScroll: true });
  currentView = view;
  window.scrollTo(0, 0);
}

function navigate(view) {
  if (location.hash !== '#' + view) history.pushState(null, '', '#' + view);
  renderView(view);
}

function viewFromHash() {
  const hash = location.hash.slice(1);
  if (hash.startsWith('guide-')) return 'guide';
  return Object.hasOwn(views, hash) ? hash : 'library';
}

initPlanner({ navigate });
const library = initLibrary({ startCustom });
$('featuredProject').addEventListener('click', () => library.selectProject('P02'));
const filterToggle = $('toggleFilters');
function updateFilterToggle() {
  const count = all('select', $('filters')).filter(select => select.value).length;
  const expanded = filterToggle.getAttribute('aria-expanded') === 'true';
  filterToggle.textContent = (expanded ? '收起筛选' : '展开筛选') + (count ? '（' + count + '）' : '');
}
filterToggle.addEventListener('click', () => {
  filterToggle.setAttribute('aria-expanded', String(filterToggle.getAttribute('aria-expanded') !== 'true'));
  updateFilterToggle();
});
$('filters').addEventListener('change', updateFilterToggle);
$('filters').addEventListener('reset', () => queueMicrotask(updateFilterToggle));
nav.addEventListener('click', event => {
  const button = event.target.closest('[data-view]');
  if (button) navigate(button.dataset.view);
});
window.addEventListener('hashchange', () => renderView(viewFromHash()));
window.addEventListener('popstate', () => renderView(viewFromHash()));
renderView(viewFromHash());
