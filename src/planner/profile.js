import { $ } from '../shared.js';
export function profile() {
  const regions = [...document.querySelectorAll('input[name="region"]:checked')].map(x => x.value);
  return {
    regions,
    region: regions.join('、'),
    major: $('planMajor').value,
    curriculum: $('curriculum').value,
    grade: $('grade').value ? +$('grade').value : null,
    hours: +$('hours').value,
    goal: $('goal').value,
    purpose: $('purpose').value,
    coding: +$('coding').value,
    student: $('studentName').value.trim(),
    schools: $('schools').value.trim(),
    notes: $('studentNotes').value.trim(),
    route: $('route').value
  };
}

export function restoreProfile(saved) {
  const fields = {
    hours: saved.hours || 36,
    planMajor: saved.major ?? '',
    studentName: saved.student || '',
    schools: saved.schools || '',
    curriculum: saved.curriculum || '',
    grade: saved.grade ?? '',
    coding: saved.coding ?? -1,
    goal: saved.goal || '',
    purpose: saved.purpose || 'general',
    studentNotes: saved.notes || '',
    route: saved.route ?? 'auto'
  };
  for (const [id, value] of Object.entries(fields)) $(id).value = String(value);
  for (const input of document.querySelectorAll('input[name="region"]')) {
    input.checked = (saved.regions || []).includes(input.value);
  }
}
