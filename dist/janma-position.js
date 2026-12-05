import { janmaAt, myanmarBirthInstant, suriyaSlot } from './janma.js';
import { nakshatraIndexForName } from './star-information.js';

const digits = '၀၁၂၃၄၅၆၇၈၉';
const mm = value => String(value).replace(/\d/g, digit => digits[Number(digit)]);
const ascii = value => value.trim().replace(/[၀-၉]/g, digit => digits.indexOf(digit));
const pad = value => value.padStart(2, '0');
const find = id => document.getElementById(id);

export function janmaPositionLabel(birthIndex, starIndex) {
  const offset = suriyaSlot(starIndex, birthIndex);
  return offset === 0 ? 'ဇနမ' : 'ဇနမမှ ' + mm(offset + 1) + ' လုံးမြောက်';
}

function readTime(anchor) {
  if (!('savedParts' in anchor.dataset)) return anchor.value;
  const prefix = anchor.dataset.savedParts;
  const part = key => ascii((find(prefix + key) ?? (key === 'period' && !prefix ? find('meridiem') : null))?.value ?? '');
  const [year, month, day, hour, minute, second, period] =
    ['year', 'month', 'day', 'hour', 'minute', 'second', 'period'].map(part);
  if (!/^\d{4}$/.test(year) || ![month, day, hour, minute].every(value => /^\d{1,2}$/.test(value)) ||
      !/^\d{0,2}$/.test(second) || +hour < 1 || +hour > 12 || !['AM', 'PM'].includes(period)) return '';
  const hour24 = String(+hour % 12 + (period === 'PM' ? 12 : 0));
  return [year, pad(month), pad(day)].join('-') + 'T' + [hour24, minute, second || '0'].map(pad).join(':');
}

function readBirth(anchor) {
  if (anchor instanceof HTMLSelectElement) {
    return anchor.value ? nakshatraIndexForName(anchor.selectedOptions[0]?.textContent ?? '') : -1;
  }
  return janmaIndexAtInputTime(readTime(anchor));
}

export function janmaIndexAtInputTime(value) {
  if (!value) return -1;
  try {
    return janmaAt(myanmarBirthInstant(...value.split('T'))).index;
  } catch (error) {
    if (error instanceof RangeError) return -1;
    throw error;
  }
}

function appendPosition(anchor, index, birthIndex) {
  if (index === birthIndex && [...(anchor.parentElement?.closest('td')?.querySelectorAll('.pill') ?? [])]
    .some(pill => pill.textContent.trim() === '★ ဇနမ')) return;
  const badge = document.createElement('small');
  badge.dataset.janmaOrdinal = index;
  badge.className = 'janma-ordinal';
  badge.textContent = janmaPositionLabel(birthIndex, index);
  anchor.after(badge);
}

function annotate(root, birthIndex) {
  for (const badge of root.querySelectorAll('[data-janma-ordinal]')) {
    badge.hidden = birthIndex < 0;
    if (badge.hidden) continue;
    const label = janmaPositionLabel(birthIndex, Number(badge.dataset.janmaOrdinal));
    if (badge.textContent !== label) badge.textContent = label;
  }
  if (birthIndex < 0) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const candidates = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parent = node.parentElement;
    if (!parent || parent.closest('[data-janma-ordinal], select, input, textarea, script, style, summary, h1, h2, h3, p, .hint') ||
        !parent.closest('td, th, li, dd, strong, [data-star-information]')) continue;
    if (parent.closest('a, button') && !parent.closest('[data-star-information]')) continue;
    candidates.push(node);
  }

  for (const node of candidates) {
    const linked = node.parentElement.closest('[data-star-information]');
    if (linked?.nextElementSibling?.hasAttribute('data-janma-ordinal') ||
        node.previousSibling?.nodeType === Node.ELEMENT_NODE && node.previousSibling.hasAttribute('data-janma-ordinal') ||
        node.nextSibling?.nodeType === Node.ELEMENT_NODE && node.nextSibling.hasAttribute('data-janma-ordinal')) continue;
    if (linked) {
      const index = nakshatraIndexForName(linked.dataset.starInformation);
      if (index >= 0) appendPosition(linked, index, birthIndex);
      continue;
    }
    const parts = node.textContent.split(/(၊\s*|\s*↔\s*)/);
    if (!parts.some(part => nakshatraIndexForName(part) >= 0)) continue;
    const fragment = document.createDocumentFragment();
    for (const part of parts) {
      const text = document.createTextNode(part);
      fragment.append(text);
      const index = nakshatraIndexForName(part);
      if (index >= 0) appendPosition(text, index, birthIndex);
    }
    node.replaceWith(fragment);
  }
}

export function connectJanmaPositions(root, getBirthIndex) {
  if (!root) return;
  const options = { childList: true, subtree: true, characterData: true };
  function update() {
    observer.disconnect();
    annotate(root, getBirthIndex());
    observer.observe(root, options);
  }
  const observer = new MutationObserver(update);
  update();
}

export function connectJanmaInputs() {
  const inputsByResult = new Map();
  for (const input of document.querySelectorAll('[data-janma-result]')) {
    for (const id of input.dataset.janmaResult.split(' ')) {
      const entries = inputsByResult.get(id) ?? [];
      entries.push(input);
      inputsByResult.set(id, entries);
    }
  }
  for (const [id, inputs] of inputsByResult) {
    let active = inputs[0];
    for (const input of inputs) {
      input.form?.addEventListener('submit', () => { active = input; }, true);
    }
    connectJanmaPositions(find(id), () => readBirth(active));
  }
}
