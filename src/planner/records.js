import { $, esc, projectMap } from '../shared.js';

// Preserve the v2 record format so existing same-origin records stay editable.
const storageKey = 'stemhub-engineering-consultation-records-v2';
let records = [];
let selectedId = null;
let memoryOnly = false;

function readRecords() {
  const raw = localStorage.getItem(storageKey);
  const parsed = raw ? JSON.parse(raw) : [];
  if (!Array.isArray(parsed)) throw new Error('Invalid record list');
  return parsed.filter(record => record && typeof record.id === 'string' && record.profile);
}

function updateRecords(change) {
  try {
    // Read the latest list before editing so other tabs' saved work is retained.
    const updated = change(memoryOnly ? records : readRecords());
    records = updated;
    localStorage.setItem(storageKey, JSON.stringify(updated));
    memoryOnly = false;
  } catch {
    records = change(records);
    memoryOnly = true;
  }
  renderRecords();
}

function fallbackName(profile, project) {
  return [profile.student || '未命名学生', project?.title || '工程项目', profile.region || '待定地区', profile.hours + '小时'].join('｜');
}

function renderRecords() {
  const ordered = [...records].sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  $('savedCount').textContent = '（' + ordered.length + '）';
  $('savedPlanList').innerHTML = ordered.map(record => {
    const project = projectMap.get(record.projectId);
    const current = record.id === selectedId;
    return `<article class="saved-item ${current ? 'active' : ''}">
      <div class="saved-item-top"><div>
        <b>${esc(record.name || fallbackName(record.profile, project))}</b>
        <small>${esc(project?.title || record.projectId)} · ${esc(record.profile.student || '未命名学生')} · ${esc(record.profile.hours || 36)} 小时</small>
        <small>最近保存于 ${esc(record.updatedAt ? new Date(record.updatedAt).toLocaleString('zh-CN') : '—')}</small>
      </div>${current ? '<span class="chip">当前</span>' : ''}</div>
      <div class="saved-item-actions">
        <button type="button" data-record-action="edit" data-record-id="${esc(record.id)}">打开并修改</button>
        <button type="button" data-record-action="copy" data-record-id="${esc(record.id)}">复制</button>
        <button type="button" data-record-action="delete" data-record-id="${esc(record.id)}">删除</button>
      </div>
    </article>`;
  }).join('') || '<div class="no-selection">尚无保存的方案。</div>';
}

export function resetRecord() {
  selectedId = null;
  $('recordName').value = '';
  $('recordStatus').textContent = '当前方案尚未保存。';
  renderRecords();
}

export function markModified() {
  $('recordStatus').textContent = selectedId ? '修改尚未保存。保存当前方案可更新这条记录。' : '当前方案尚未保存。';
}

export function initRecords(getCurrentPlan, openRecord) {
  try {
    records = readRecords();
  } catch {
    memoryOnly = true;
    $('recordStatus').textContent = '暂时无法读取本机记录。可下载 HTML 保留本次方案。';
  }
  renderRecords();

  function save(asNew) {
    const { project, profile } = getCurrentPlan();
    if (!project) return;
    const id = (!asNew && selectedId) || 'plan_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
    const name = $('recordName').value.trim() || fallbackName(profile, project);
    const now = new Date().toISOString();
    selectedId = id;
    $('recordName').value = name;
    updateRecords(list => {
      const existing = list.find(item => item.id === id);
      const record = { id, name, projectId: project.id, profile, createdAt: existing?.createdAt || now, updatedAt: now };
      return [...list.filter(item => item.id !== id), record];
    });
    $('recordStatus').textContent = memoryOnly ? '浏览器存储不可用，本次修改暂存于页面。请下载 HTML 留档。' : asNew ? '已另存为新方案。' : '方案已保存到本机。';
  }

  $('savePlan').addEventListener('click', () => save(false));
  $('savePlanAsNew').addEventListener('click', () => save(true));
  $('recordName').addEventListener('input', markModified);
  $('savedPlanList').addEventListener('click', event => {
    const button = event.target.closest('[data-record-action]');
    if (!button) return;
    const record = records.find(item => item.id === button.dataset.recordId);
    if (!record) return;
    const action = button.dataset.recordAction;
    if (action === 'delete') {
      if (!window.confirm('确定删除这条方案记录？')) return;
      if (selectedId === record.id) selectedId = null;
      updateRecords(list => list.filter(item => item.id !== record.id));
      $('recordStatus').textContent = memoryOnly ? '已从本次页面移除记录，浏览器存储不可用。' : '已删除方案记录。';
      return;
    }
    const project = projectMap.get(record.projectId);
    if (!project) {
      $('recordStatus').textContent = '当前项目库中找不到这条记录对应的项目。';
      return;
    }
    const copy = action === 'copy';
    selectedId = copy ? null : record.id;
    const name = record.name || fallbackName(record.profile, project);
    $('recordName').value = copy ? name + '（副本）' : name;
    openRecord(project, record.profile);
    renderRecords();
    $('recordStatus').textContent = copy ? '已打开副本，保存后将新增一条记录。' : '已打开保存记录。';
  });
  window.addEventListener('storage', event => {
    if (memoryOnly || (event.key !== null && event.key !== storageKey)) return;
    try {
      records = readRecords();
      if (!records.some(item => item.id === selectedId)) selectedId = null;
      renderRecords();
    } catch {
      $('recordStatus').textContent = '本机记录暂时无法读取。';
    }
  });
}
