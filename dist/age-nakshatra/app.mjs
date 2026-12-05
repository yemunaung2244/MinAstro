import { janmaAt, myanmarBirthInstant } from '../janma.js';
import { yatraNames, connectStarInformation } from '../star-information.js';
import { rashiNames } from '../jamitra.js';
import { runningAgeAt } from '../tripataki.js';
import { ageNakshatras, cycleYears } from './rules.mjs';

const find = id => document.getElementById(id);
const form = find('age-form');
const result = find('age-result');
const current = find('age-current');
const cycle = find('age-cycle');
const error = find('age-error');
const types = ['သက်ရောက်နက္ခတ်', 'ဒဿာနက္ခတ်'];
const mm = value => String(value).replace(/\d/g, digit => '၀၁၂၃၄၅၆၇၈၉'[Number(digit)]);
const star = position => yatraNames[position.starIndex] + 'နက္ခတ်';
const rashi = position => rashiNames[position.rashiIndex] + 'ရာသီ';
const rashiAndElement = position => rashi(position) + ' · ' + position.rashiElement;

function addRow(body, label, values) {
  const row = body.insertRow();
  const header = document.createElement('th');
  header.scope = 'row';
  header.textContent = label;
  row.append(header);
  for (const value of values) row.insertCell().textContent = value;
  return row;
}

function render(birth, date, completed) {
  find('age-summary').textContent = mm(date.split('-').reverse().join('/')) +
    ' · အသက် ' + mm(completed) + ' နှစ်ပြည့် · ' + mm(completed + 1) +
    ' နှစ်ထဲ · ဇနမ ' + yatraNames[birth.index] + 'နက္ခတ်' + '၊ ပါဒ ' + mm(birth.pada);
  current.replaceChildren();
  ageNakshatras(completed, birth.index).forEach((position, index) => {
    addRow(current, types[index], [
      star(position), mm(position.pada), rashi(position),
      position.rashiElement, position.starElement + 'ဓာတ်',
    ]);
  });

  cycle.replaceChildren();
  const start = completed - completed % cycleYears;
  const end = start + cycleYears;
  find('age-cycle-label').textContent = 'နှစ်အလိုက် ဇယား · အသက် ' + mm(start) + ' မှ ' + mm(end) + ' နှစ်ပြည့်အထိ';
  for (let year = start; year < end; year++) {
    const [ageStar, dashaStar] = ageNakshatras(year, birth.index);
    const row = addRow(cycle, mm(year) + ' → ' + mm(year + 1), [
      mm(ageStar.pada), star(ageStar), rashiAndElement(ageStar),
      star(dashaStar), rashiAndElement(dashaStar),
    ]);
    if (year === completed) row.setAttribute('aria-current', 'true');
  }
}

form.elements.target.value = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Yangon' }).format(new Date());
form.addEventListener('submit', event => {
  event.preventDefault();
  const [date, time] = form.elements.birth.value.split('T');
  const target = form.elements.target.value;
  try {
    const birth = janmaAt(myanmarBirthInstant(date, time));
    myanmarBirthInstant(target, '00:00');
    render(birth, target, runningAgeAt(date, target).completed);
  } catch (cause) {
    if (!(cause instanceof RangeError)) throw cause;
    result.hidden = true;
    error.hidden = false;
    return;
  }
  error.hidden = true;
  result.hidden = false;
  find('age-title').focus();
});

connectStarInformation(result);
