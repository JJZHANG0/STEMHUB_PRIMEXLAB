import { IMAGES, MAJORS, MAJOR_ORDER } from '../data/catalog.js';
import { $, esc, projectMap } from '../shared.js';
import { planContent } from './content.js';
import { makePlan } from './plan.js';
import { profile, restoreProfile } from './profile.js';
import { initRecords, markModified, resetRecord } from './records.js';
import { exportReport } from './report.js';

let project;
let navigateTo;

function render() {
  if (!project) return;
  const current = profile();
  $('planPreview').innerHTML = planContent(makePlan(project, current), current);
}

function selectProject(next) {
  project = next;
  $('chosenProject').innerHTML = `<img src="${esc(IMAGES[next.image])}" alt="">
    <div><b>${esc(next.title)}</b><span class="muted">${esc(next.id)} · ${esc(next.setting)}</span></div>`;
  $('route').replaceChildren(new Option('自动匹配', 'auto'));
  next.routes.forEach((route, index) => $('route').add(new Option(route.name, String(index))));
  $('customNav').disabled = false;
  $('exportStatus').textContent = '';
  document.dispatchEvent(new CustomEvent('planner:select', { detail: next.id }));
}

export function startCustom(id, hours = 36) {
  const next = projectMap.get(id);
  if (!next) return;
  if (next !== project) {
    const candidate = [$('major').value, $('planMajor').value].find(major => next.majors.includes(major));
    $('planMajor').value = candidate || next.majors[0];
  }
  selectProject(next);
  $('hours').value = String(hours);
  $('purpose').value = 'general';
  resetRecord();
  render();
  navigateTo('customize');
}

export function initPlanner({ navigate }) {
  navigateTo = navigate;
  MAJOR_ORDER.forEach(code => $('planMajor').add(new Option(MAJORS[code], code)));
  initRecords(() => ({ project, profile: profile() }), (next, saved) => {
    selectProject(next);
    restoreProfile(saved);
    render();
    navigateTo('customize');
  });
  const form = $('customForm');
  form.addEventListener('submit', event => event.preventDefault());
  // All supported controls, including selects and checkboxes, emit input.
  form.addEventListener('input', () => {
    markModified();
    $('exportStatus').textContent = '';
    render();
  });
  $('backToLibrary').addEventListener('click', () => navigate('library'));
  $('editCurrentPlan').addEventListener('click', () => {
    ($('planMajor-trigger') || $('planMajor')).focus();
  });
  $('plannerJumps').addEventListener('click', event => {
    const button = event.target.closest('[data-plan-jump]');
    if (!button) return;
    const panel = $(button.dataset.planJump);
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'start' });
  });
  for (const [button, action] of [['previewReport', 'preview'], ['printReport', 'print'], ['downloadReport', 'download']]) {
    $(button).addEventListener('click', () => {
      if (!project) return;
      const current = profile();
      exportReport(action, makePlan(project, current), current);
    });
  }
}
