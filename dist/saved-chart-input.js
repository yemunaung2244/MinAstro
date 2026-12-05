import { connectJanmaInputs } from './janma-position.js';
import { janmaAt, myanmarBirthInstant } from './janma.js';
import { yatraNames } from './star-information.js';
import { TOWNS } from './sayar-min-naing/towns.js';
import { cities } from './rahu-kalanala/cities.mjs';

export const savedChartKey = 'nakshatra-saved-calculations-v1';
const digits = '၀၁၂၃၄၅၆၇၈၉';
const ascii = value => String(value ?? '').trim().replace(/[၀-၉]/g, digit => digits.indexOf(digit));
const mm = value => value.replace(/\d/g, digit => digits[Number(digit)]);
const pad = value => String(value).padStart(2, '0');
const prefixes = {
  allchakras: 'all', suriya: 'janma', guru: 'janma', upagraha: 'upa', upagraha28: 'upa',
  tripataki: 'tri', latta: 'latta', dashayoga: 'dasha', jamitra: 'jamitra', meinmamyat: 'mm', akha: 'akha-birth',
};

export function readSavedCharts() {
  try {
    const records = JSON.parse(localStorage.getItem(savedChartKey) ?? '[]');
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

export function savedBirth(record) {
  const prefix = prefixes[record?.type];
  if (!prefix || !Array.isArray(record.fields)) return null;
  const fields = Object.fromEntries(record.fields);
  const [year, month, day, hour, minute, second, period] =
    ['year', 'month', 'day', 'hour', 'minute', 'second', 'period'].map(key => ascii(fields[prefix + '-' + key]));
  if (!/^\d{4}$/.test(year) || ![month, day, hour, minute].every(part => /^\d{1,2}$/.test(part)) ||
      !/^\d{0,2}$/.test(second) || +hour < 1 || +hour > 12 || !['AM', 'PM'].includes(period)) return null;
  const date = [year, pad(month), pad(day)].join('-');
  const time = [pad(+hour % 12 + (period === 'PM' ? 12 : 0)), pad(minute), pad(second || 0)].join(':');
  let star;
  try {
    star = janmaAt(myanmarBirthInstant(date, time)).index;
  } catch (error) {
    if (error instanceof RangeError) return null;
    throw error;
  }
  const name = Object.entries(fields).find(([key]) => key.endsWith('-name'))?.[1]?.trim() ?? '';
  const cityValue = fields[prefix + '-city'];
  const isAll = prefix === 'all';
  const town = /^\d+$/.test(cityValue ?? '') ? (isAll ? cities : TOWNS)[Number(cityValue)] : null;
  return { date, time, star, name, fields, prefix, cityValue,
    townName: record.extra?.townName || town?.[0],
    townRegion: record.extra?.townRegion || town?.[isAll ? 4 : 2] };
}

export function savedBirthStarLabel(birth) {
  return birth ? yatraNames[birth.star] + 'နက္ခတ် စန်းယှဉ်မွေးသည်' : '';
}

const find = id => document.getElementById(id);
const altNames = {
  8:'အဿလိဿ', 10:'ပြုဗ္ဗာဖလဂုဏီ', 11:'ဥတြဖလဂုဏီ', 13:'စိတြ', 17:'ဇေဌ',
  19:'ပြုဗ္ဗာသာန်', 20:'ဥတြသာန်', 23:'သတ္တဘီသ', 24:'ပြုဗ္ဗာဘဒြပိုဒ်', 25:'ဥတြဘဒြပိုဒ်',
};

function fill(target, value) {
  if (!target || target.disabled || target.readOnly) return;
  target.value = value;
  target.dispatchEvent(new Event('input', { bubbles: true }));
  target.dispatchEvent(new Event('change', { bubbles: true }));
}

function selectStar(target, index) {
  const names = [yatraNames[index], altNames[index]].filter(Boolean);
  const option = [...target.options].find(item => item.value && !item.disabled &&
    names.some(name => item.textContent.trim().replace(/^[၀-၉\d]+[။.)\s]+/, '').startsWith(name)));
  if (!option) return false;
  fill(target, option.value);
  return true;
}

function fillTown(target, data) {
  if (!target) return;
  const search = target.id === 'location' ? find('location-search') : find(target.id + '-search');
  if (search?.value) fill(search, '');
  const original = data.cityValue;
  const sameCatalog = target.id.startsWith('all-') === (data.prefix === 'all') &&
    (target.id.startsWith('all-') || Boolean(find('town-data')));
  if (sameCatalog && original && [...target.options].some(option => option.value === original)) {
    fill(target, original);
    return;
  }
  if (!data.townName) {
    fill(target, '');
    return;
  }
  const matches = [...target.options].filter(option => option.value &&
    new RegExp('^' + data.townName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:$|[ (·—/၊])', 'u').test(option.textContent.trim()));
  const regional = matches.find(option => data.townRegion && option.textContent.includes(data.townRegion));
  const option = regional ?? (matches.length === 1 ? matches[0] : null);
  fill(target, option?.value ?? '');
}

function applyBirth(anchor, birth) {
  if (anchor instanceof HTMLSelectElement) return selectStar(anchor, birth.star);
  const [year, month, day] = birth.date.split('-');
  const [hour, minute, second] = birth.time.split(':');
  if (anchor.type === 'datetime-local') {
    if (anchor.dataset.savedMode) fill(find(anchor.dataset.savedMode), 'person');
    fill(anchor, birth.date + 'T' + birth.time.slice(0, anchor.step === '1' ? 8 : 5));
  } else if (anchor.type === 'date') {
    fill(anchor, birth.date);
    if (anchor.dataset.savedTime) fill(find(anchor.dataset.savedTime), birth.time);
  } else if ('savedParts' in anchor.dataset) {
    const prefix = anchor.dataset.savedParts;
    const parts = { year, month, day, hour: pad(+hour % 12 || 12), minute, second, period: +hour >= 12 ? 'PM' : 'AM' };
    for (const [key, value] of Object.entries(parts)) {
      fill(find(prefix + key) ?? (key === 'period' && !prefix ? find('meridiem') : null), value);
    }
  } else {
    fill(anchor, birth.name);
  }

  const { savedName, savedCity, savedGender } = anchor.dataset;
  if (birth.name && savedName) fill(find(savedName), birth.name);
  if (savedGender && birth.fields['all-gender']) fill(find(savedGender), birth.fields['all-gender']);
  fillTown(find(savedCity), birth);
  return true;
}

function reusableBirths() {
  const entries = readSavedCharts().map(savedBirth).filter(Boolean);
  return [...new Map(entries.map(birth => [
    JSON.stringify([birth.name, birth.date, birth.time, birth.townName, birth.townRegion, birth.fields['all-gender']]), birth,
  ])).values()];
}

const anchors = document.querySelectorAll('[data-saved-input]');
const initialBirths = anchors.length ? reusableBirths() : [];
for (const anchor of anchors) {
  const field = document.createElement('label');
  field.className = 'field';
  const label = 'သိမ်းထားသော ဇာတာမှ ရွေးရန်';
  field.textContent = label;
  const picker = document.createElement('select');
  picker.setAttribute('aria-label', label);
  const feedback = document.createElement('small');
  feedback.setAttribute('role', 'status');
  field.append(picker, feedback);
  const insertBefore = anchor.closest('label') ?? anchor;
  insertBefore.before(field);

  let births;
  function refresh(entries) {
    births = entries;
    picker.replaceChildren(new Option(births.length ? 'ဇာတာ ရွေးပါ' : 'သိမ်းထားသော မွေးဇာတာ မရှိသေးပါ', ''));
    births.forEach((birth, index) => picker.add(new Option(
      (birth.name || 'အမည်မထည့်ထားပါ') + ' — ' + yatraNames[birth.star] + 'နက္ခတ် · ' +
      mm(birth.date + ' ' + birth.time), String(index),
    )));
  }

  refresh(initialBirths);
  picker.addEventListener('focus', () => refresh(reusableBirths()));
  picker.addEventListener('change', () => {
    if (picker.value === '') return;
    const added = applyBirth(anchor, births[Number(picker.value)]);
    feedback.textContent = added ? 'ဇာတာအချက်အလက် ဖြည့်ပြီးပါပြီ။' : 'ဒီရွေးစရာစာရင်းမှာ သက်ဆိုင်ရာနက္ခတ် မတွေ့ပါ။';
    picker.value = '';
  });
}

connectJanmaInputs();
