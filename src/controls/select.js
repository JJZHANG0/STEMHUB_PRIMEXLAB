// The native select owns the value and remains in its form for persistence and resets.
const controls = new WeakMap();
const searchThreshold = 12;
let openMenu;
let sequence = 0;

function element(tag, className) {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}

function selectNodes(root) {
  return root instanceof HTMLSelectElement ? [root] : root.querySelectorAll('select');
}

function closeMenu(restoreFocus = false) {
  if (!openMenu) return;
  const { trigger, panel, listeners } = openMenu;
  openMenu = null;
  listeners.abort();
  panel.remove();
  trigger.setAttribute('aria-expanded', 'false');
  trigger.removeAttribute('aria-controls');
  if (restoreFocus) trigger.focus({ preventScroll: true });
}

function positionMenu(menu) {
  const { trigger, panel } = menu;
  const box = trigger.getBoundingClientRect();
  if (!box.width || !box.height) return closeMenu();
  const viewport = window.visualViewport;
  const left = viewport?.offsetLeft ?? 0;
  const top = viewport?.offsetTop ?? 0;
  const width = viewport?.width ?? document.documentElement.clientWidth;
  const height = viewport?.height ?? window.innerHeight;
  const gutter = 8;
  const gap = 5;
  const bottom = top + height;
  if (box.bottom <= top || box.top >= bottom || box.right <= left || box.left >= left + width) {
    return closeMenu();
  }
  const above = box.top - top - gutter - gap;
  const below = bottom - box.bottom - gutter - gap;
  const panelWidth = Math.min(width - gutter * 2, Math.max(menu.search ? 280 : 210, box.width));
  panel.style.width = panelWidth + 'px';
  panel.style.left = Math.max(left + gutter, Math.min(box.left, left + width - panelWidth - gutter)) + 'px';

  // Choose a side from the full contents, even when the previous placement clipped the list.
  const desired = Math.min(370, menu.list.scrollHeight + menu.empty.offsetHeight + (menu.search?.parentElement.offsetHeight || 0) + 12);
  const upward = below < desired && above > below;
  const room = Math.max(above, below) < 145 ? height - 2 * gutter : (upward ? above : below);
  panel.style.maxHeight = Math.min(370, room, height - 2 * gutter) + 'px';
  const y = upward ? box.top - panel.offsetHeight - gap : box.bottom + gap;
  panel.style.top = Math.max(top + gutter, Math.min(y, bottom - panel.offsetHeight - gutter)) + 'px';
}

function setActive(menu, row, scroll = true) {
  menu.active?.classList.remove('is-active');
  menu.active = row;
  const target = document.activeElement === menu.search ? menu.search : menu.list;
  for (const node of [menu.list, menu.search]) node?.removeAttribute('aria-activedescendant');
  if (!row) return;
  row.classList.add('is-active');
  target.setAttribute('aria-activedescendant', row.id);
  if (scroll) {
    const rowBox = row.getBoundingClientRect();
    const area = menu.list.getBoundingClientRect();
    if (rowBox.top < area.top) menu.list.scrollTop += rowBox.top - area.top;
    else if (rowBox.bottom > area.bottom) menu.list.scrollTop += rowBox.bottom - area.bottom;
  }
}

function renderOptions(menu) {
  const { select, list, search, empty } = menu;
  const query = (search?.value || '').trim().toLocaleLowerCase();
  const fragment = document.createDocumentFragment();
  for (const option of select.options) {
    if (option.hidden || !option.label.toLocaleLowerCase().includes(query)) continue;
    const row = element('div', 'select-option');
    row.dataset.index = option.index;
    row.id = select.id + '-option-' + option.index;
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', String(option.selected));
    if (option.matches(':disabled')) row.setAttribute('aria-disabled', 'true');
    row.textContent = option.label;
    fragment.append(row);
  }
  list.replaceChildren(fragment);
  menu.rows = [...list.querySelectorAll('[role="option"]:not([aria-disabled="true"])')];
  empty.hidden = list.childElementCount > 0;
  positionMenu(menu);
  setActive(menu, menu.rows.find(row => row.getAttribute('aria-selected') === 'true') || menu.rows[0]);
}

function choose(menu, row) {
  if (!row || row.getAttribute('aria-disabled') === 'true') return;
  const { select } = menu;
  const index = Number(row.dataset.index);
  const changed = select.selectedIndex !== index;
  select.selectedIndex = index;
  closeMenu(true);
  if (changed) {
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

function handleMenuKey(event, menu) {
  if (event.isComposing || event.keyCode === 229) return;
  const typing = event.target === menu.search;
  const { key } = event;
  if (key === 'Tab' || key === 'Escape') {
    if (key === 'Escape') event.preventDefault();
    // Restore the original position in the page's Tab order before the default Tab action.
    closeMenu(true);
    return;
  }
  if (key === 'Enter' || (!typing && key === ' ')) {
    event.preventDefault();
    choose(menu, menu.active);
    return;
  }
  const { rows, active } = menu;
  const index = rows.indexOf(active);
  if (key === 'ArrowDown' || key === 'ArrowUp') {
    event.preventDefault();
    const step = key === 'ArrowDown' ? 1 : -1;
    setActive(menu, rows[Math.max(0, Math.min(rows.length - 1, index + step))]);
  } else if (!typing && (key === 'Home' || key === 'End')) {
    event.preventDefault();
    setActive(menu, key === 'Home' ? rows[0] : rows.at(-1));
  } else if (!typing && key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    if (menu.search) {
      menu.search.focus({ preventScroll: true });
      menu.search.value = key;
      renderOptions(menu);
    } else {
      const now = performance.now();
      menu.prefix = (now - menu.lastTyped < 700 ? menu.prefix : '') + key.toLocaleLowerCase();
      menu.lastTyped = now;
      const match = rows.find(row => row.textContent.toLocaleLowerCase().startsWith(menu.prefix));
      if (match) setActive(menu, match);
    }
  }
}

function showMenu(control, initialText = '', keyboard = false) {
  closeMenu();
  const { select, trigger, label } = control;
  const panel = element('div', 'select-panel');
  const list = element('div', 'select-list');
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', label);
  list.id = select.id + '-listbox';
  list.tabIndex = -1;
  const empty = element('p', 'select-empty');
  empty.setAttribute('role', 'status');
  empty.textContent = '没有匹配的选项';
  const menu = { select, trigger, panel, list, empty, listeners: new AbortController(), prefix: '', lastTyped: 0 };
  if (select.options.length >= searchThreshold) {
    const searchBox = element('div', 'select-searchbox');
    const search = element('input', 'select-search');
    search.type = 'search';
    search.autocomplete = 'off';
    search.placeholder = '搜索选项';
    search.setAttribute('role', 'combobox');
    search.setAttribute('aria-label', '搜索' + label);
    search.setAttribute('aria-expanded', 'true');
    search.setAttribute('aria-autocomplete', 'list');
    search.setAttribute('aria-controls', list.id);
    search.value = initialText;
    search.addEventListener('input', () => renderOptions(menu));
    search.addEventListener('focus', () => setActive(menu, menu.active, false));
    searchBox.append(search);
    panel.append(searchBox);
    menu.search = search;
  }
  panel.append(list, empty);
  document.body.append(panel);
  openMenu = menu;
  trigger.setAttribute('aria-expanded', 'true');
  trigger.setAttribute('aria-controls', list.id);
  renderOptions(menu);
  const input = menu.search && (keyboard || !matchMedia('(pointer: coarse)').matches) ? menu.search : list;
  input.focus({ preventScroll: true });
  setActive(menu, menu.active);
  if (initialText && !menu.search) {
    const match = menu.rows.find(row => row.textContent.toLocaleLowerCase().startsWith(initialText.toLocaleLowerCase()));
    if (match) setActive(menu, match);
    menu.prefix = initialText.toLocaleLowerCase();
    menu.lastTyped = performance.now();
  }
  const { signal } = menu.listeners;
  panel.addEventListener('keydown', event => handleMenuKey(event, menu));
  list.addEventListener('click', event => choose(menu, event.target.closest('[role="option"]')));
  const dismiss = event => {
    if (!panel.contains(event.target) && !trigger.contains(event.target)) closeMenu();
  };
  document.addEventListener('pointerdown', dismiss, { capture: true, signal });
  document.addEventListener('focusin', dismiss, { signal });
  const reposition = event => {
    if (!panel.contains(event.target instanceof Node ? event.target : null)) positionMenu(menu);
  };
  window.addEventListener('scroll', reposition, { capture: true, passive: true, signal });
  window.addEventListener('resize', reposition, { signal });
  window.addEventListener('hashchange', () => closeMenu(), { signal });
  window.visualViewport?.addEventListener('resize', reposition, { signal });
  window.visualViewport?.addEventListener('scroll', reposition, { signal });
}

function syncControl(control) {
  const { select, trigger, value } = control;
  value.textContent = select.selectedOptions[0]?.label || '请选择';
  trigger.disabled = select.disabled;
  if (openMenu?.select === select) {
    if (select.disabled) closeMenu();
    else renderOptions(openMenu);
  }
}

export function syncSelects(root = document) {
  for (const select of selectNodes(root)) {
    const control = controls.get(select);
    if (control) syncControl(control);
  }
}

export function initSelects(root = document) {
  for (const select of selectNodes(root)) {
    if (controls.has(select) || select.multiple || select.size > 1) continue;
    if (!select.id) select.id = 'select-control-' + (++sequence);
    const labelElement = select.labels[0];
    const caption = labelElement?.querySelector('span');
    const label = select.getAttribute('aria-label') || caption?.textContent.trim() || '选择选项';
    const trigger = element('button', 'select-trigger');
    trigger.type = 'button';
    trigger.id = select.id + '-trigger';
    trigger.setAttribute('role', 'combobox');
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', label);
    const value = element('span', 'select-value');
    trigger.append(value);
    select.after(trigger);
    select.hidden = true;
    if (labelElement) {
      if (labelElement.contains(select)) labelElement.before(select);
      labelElement.htmlFor = trigger.id;
      const hint = labelElement.querySelector('small');
      if (hint) {
        hint.id ||= select.id + '-hint';
        trigger.setAttribute('aria-describedby', hint.id);
      }
    }
    const control = { select, trigger, label, value };
    controls.set(select, control);
    trigger.addEventListener('click', event => {
      if (openMenu?.select === select) closeMenu(true);
      else showMenu(control, '', event.detail === 0);
    });
    trigger.addEventListener('keydown', event => {
      if (event.altKey && event.key !== 'ArrowDown') return;
      const arrow = ['ArrowDown', 'ArrowUp'].includes(event.key);
      const typeAhead = event.key.length === 1 && event.key !== ' ' && !event.metaKey && !event.ctrlKey;
      if (!arrow && !typeAhead) return;
      event.preventDefault();
      showMenu(control, typeAhead ? event.key : '', true);
    });
    select.addEventListener('input', () => syncControl(control));
    select.addEventListener('change', () => syncControl(control));
    select.form?.addEventListener('reset', () => queueMicrotask(() => syncControl(control)));
    new MutationObserver(() => syncControl(control)).observe(select, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ['disabled', 'label', 'selected', 'hidden'],
    });
    syncControl(control);
  }
}
