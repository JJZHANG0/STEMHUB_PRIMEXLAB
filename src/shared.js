import { PROJECTS } from './data/catalog.js';

export const $ = (id) => document.getElementById(id);
export const all = (selector, element = document) => Array.from(element.querySelectorAll(selector));
export const projectMap = new Map(PROJECTS.map(project => [project.id, project]));
export const uniq = (items) => [...new Set(items)];

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => entities[character]);
}

export function gradeText(grade) {
  if (grade === 13) return '大学低年级';
  if (grade === 6) return 'G6及以下';
  return grade ? 'G' + grade : '未指定';
}

export const rangeText = project => gradeText(project.grade[0]) + ' – ' + gradeText(project.grade[1]);

export function chip(label, style = '') {
  return '<span class="chip ' + esc(style) + '">' + esc(label) + '</span>';
}

export const chips = (items, style = '') => items.map(item => chip(item, style)).join('');

export function section(title, content) {
  return '<section class="section"><h3>' + esc(title) + '</h3>' + content + '</section>';
}

export function box(title, content) {
  return '<div class="mini-box"><h4>' + esc(title) + '</h4><p>' + esc(content) + '</p></div>';
}
