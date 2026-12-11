import { syncSelects } from '../controls/select.js';
import { $, all } from '../shared.js';

export function initFilterBar() {
  const form = $('filters');
  const fields = all('select', form);
  const chips = $('activeFilters');
  const toggle = $('toggleFilters');

  function update() {
    const selected = fields.filter(select => select.value);
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.querySelector('span').textContent = (expanded ? '收起筛选' : '展开筛选')
      + (selected.length ? '（' + selected.length + '）' : '');
    $('reset').disabled = !selected.length && !$('query').value && $('sort').value === 'match';
    chips.hidden = !selected.length;
    chips.replaceChildren(...selected.map(select => {
      const button = document.createElement('button');
      const label = select.selectedOptions[0].label;
      button.type = 'button';
      button.dataset.removeFilter = select.id;
      button.setAttribute('aria-label', '移除条件：' + label);
      button.textContent = label;
      button.append($('clearQuery').firstElementChild.cloneNode(true));
      return button;
    }));
  }

  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    update();
  });
  chips.addEventListener('click', event => {
    const button = event.target.closest('[data-remove-filter]');
    if (!button) return;
    const select = $(button.dataset.removeFilter);
    select.value = '';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    const next = chips.querySelector('button') || (toggle.offsetWidth ? toggle : $('query'));
    next.focus({ preventScroll: true });
  });
  form.addEventListener('change', update);
  $('sort').addEventListener('change', update);
  $('query').addEventListener('input', update);
  $('clearQuery').addEventListener('click', update);
  form.addEventListener('reset', () => queueMicrotask(() => {
    // Sorting lives outside the filter form and is cleared along with its fields.
    syncSelects($('sort'));
    update();
  }));
  update();
}
