import { connectJanmaPositions, janmaIndexAtInputTime } from '../janma-position.js';
import '../ravana-samhita/ephemeris.js';
import { janmaAt, myanmarBirthInstant } from '../janma.js';
import { connectStarInformation, yatraNames } from '../star-information.js';
import { planets } from '../janma-nakshatra/advanced.mjs';
import { hasVedha, vedhaPartners } from './rules.mjs';

const find = id => document.getElementById(id);
const form = find('vedha-form');
const storageKey = 'minastro-vedha-input';
const starName = index => yatraNames[index] + 'နက္ခတ်';
const partnerNames = index => vedhaPartners[index].map(starName).join('၊ ');
const comparisonLabel = mode => mode === 'person' ? 'ဒုတိယလူ၏ မွေးရက်နှင့် မွေးချိန်' : 'ကောဇာရက်နှင့် အချိန်';

function addRow(body, heading, values) {
  const row = body.insertRow();
  const header = document.createElement('th');
  header.scope = 'row';
  header.textContent = heading;
  row.append(header);
  for (const value of values) row.insertCell().textContent = value;
  return row;
}

function readInstant(value) {
  return myanmarBirthInstant(...value.split('T'));
}

function positionsAt(instant) {
  const positions = globalThis.RAVANA_EPHEMERIS.planetaryStars(instant, undefined, false);
  return planets.map(([id]) => {
    if (id === 'moon') return janmaAt(instant).index;
    const index = positions[id];
    return index - Number(index > 21);
  });
}

function render(saved) {
  const first = positionsAt(readInstant(saved.birth));
  const second = positionsAt(readInstant(saved.comparison));
  const verdict = hasVedha(first[1], second[1]) ? 'စန်းယှဉ်နက္ခတ် ဝေဒသင့်သည်' : 'စန်းယှဉ်နက္ခတ် ဝေဒမသင့်ပါ';
  find('verdict').textContent = verdict;
  find('comparison-column').textContent = saved.mode === 'person' ? 'ဒုတိယလူ၏ မူလအစီး' : 'ကောဇာအစီး';
  const dateLabel = value => value.replace('T', ' ').replace(/\d/g, digit => '၀၁၂၃၄၅၆၇၈၉'[Number(digit)]);
  find('dates').textContent = 'မူလ ' + dateLabel(saved.birth) + ' · ' +
    comparisonLabel(saved.mode) + ' ' + dateLabel(saved.comparison) + ' (မြန်မာစံတော်ချိန်)';
  const rows = find('comparison-rows');
  for (const index of [1, 0, 2, 3, 4, 5, 6, 7, 8]) {
    const match = hasVedha(first[index], second[index]);
    const row = addRow(rows, planets[index][1], [
      starName(first[index]), partnerNames(first[index]), starName(second[index]),
      match ? 'ဝေဒသင့်သည်' : 'ဝေဒမသင့်ပါ',
    ]);
    row.classList.toggle('vedha-match', match);
  }
  find('result').hidden = false;
}

let saved;
try {
  saved = JSON.parse(sessionStorage.getItem(storageKey));
} catch {
  saved = null;
}

if (form) {
  const { birth, comparison, mode } = form.elements;
  const now = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Yangon' }).slice(0, 16).replace(' ', 'T');
  birth.value = saved?.birth ?? '';
  mode.value = saved?.mode === 'person' ? 'person' : 'transit';
  comparison.value = saved?.comparison ?? now;
  function updateLabel() {
    find('comparison-label').textContent = comparisonLabel(mode.value) + ' (မြန်မာစံတော်ချိန်)';
  }
  mode.addEventListener('change', () => {
    comparison.value = mode.value === 'person' ? '' : now;
    updateLabel();
  });
  updateLabel();
  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = { birth: birth.value, comparison: comparison.value, mode: mode.value };
    try {
      readInstant(values.birth);
      readInstant(values.comparison);
    } catch (cause) {
      if (!(cause instanceof RangeError)) throw cause;
      find('input-error').hidden = false;
      return;
    }
    find('input-error').hidden = true;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(values));
    } catch {
      find('storage-error').hidden = false;
      return;
    }
    location.assign('result.html');
  });
} else {
  const reference = find('reference-rows');
  yatraNames.forEach((_, index) => addRow(reference, starName(index), [partnerNames(index)]));
  try {
    if (!saved?.birth || !saved?.comparison) throw new RangeError('Missing Vedha input');
    render(saved);
    connectJanmaPositions(find('result'), () => janmaIndexAtInputTime(saved.birth));
  } catch (cause) {
    if (!(cause instanceof RangeError)) throw cause;
    find('missing').hidden = false;
  }
  connectStarInformation(document.querySelector('main'));
  find('result-title').focus();
}
