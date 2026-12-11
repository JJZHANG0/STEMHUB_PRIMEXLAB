import { $, all } from './shared.js';
import { initLibrary } from './library/index.js';
import { initFilterBar } from './library/filter-bar.js';
import { initSelects, syncSelects } from './controls/select.js';
import { initPlanner, startCustom } from './planner/index.js';

const views = { library: '工程项目库', customize: '教学方案', guide: '使用指南' };
const nav = document.querySelector('.nav');
let currentView;

function renderView(view) {
  if (!(view in views) || (view === 'customize' && $('customNav').disabled)) view = 'library';
  if (view === 'customize') syncSelects($('customForm'));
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
  if (view === 'guide') requestAnimationFrame(updateGuideLink);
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
initSelects();
initFilterBar();
nav.addEventListener('click', event => {
  const button = event.target.closest('[data-view]');
  if (button) navigate(button.dataset.view);
});
window.addEventListener('hashchange', () => renderView(viewFromHash()));
window.addEventListener('popstate', () => renderView(viewFromHash()));
renderView(viewFromHash());

const guideLinks = all('.guide-nav a');
function updateGuideLink() {
  if (currentView !== 'guide') return;
  const active = guideLinks.filter(link =>
    document.querySelector(link.hash).getBoundingClientRect().top <= 100
  ).at(-1) || guideLinks[0];
  const atBottom = Math.ceil(window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 1;
  const current = atBottom ? guideLinks.at(-1) : active;
  for (const link of guideLinks) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateGuideLink, { passive: true });
window.addEventListener('hashchange', updateGuideLink);
updateGuideLink();
