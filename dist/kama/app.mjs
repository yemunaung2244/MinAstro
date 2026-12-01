import { janmaAt, myanmarBirthInstant } from '../janma.js';
import { yatraNames, connectStarInformation } from '../star-information.js';
import { groups, compareStars } from './rules.mjs';

const find = id => document.getElementById(id);
const inputPanels = find('input-panels');
const form = find('chart-form');
const starForm = find('star-form');
const results = find('result-rows');
const tabButtons = [...document.querySelectorAll('[data-kama-tab]')];
const digits = '၀၁၂၃၄၅၆၇၈၉';
const mm = value => String(value).replace(/[0-9]/g, digit => digits[Number(digit)]);
const star = index => yatraNames[index] + 'နက္ခတ်';
const birthStar = value => janmaAt(myanmarBirthInstant(...value.split('T'))).index;
let activeTab = 'birth';

function addRow(body, heading, values) {
  const row = body.insertRow();
  const header = document.createElement('th');
  header.scope = 'row';
  header.textContent = heading;
  row.append(header);
  for (const value of values) row.insertCell().textContent = value;
}

function showTab(tab) {
  activeTab = tab;
  for (const btn of tabButtons) {
    btn.setAttribute('aria-pressed', String(btn.dataset.kamaTab === tab));
  }
  form.hidden = tab !== 'birth';
  starForm.hidden = tab !== 'star';
}

function showPage() {
  const result = location.hash === '#result' && results.rows.length > 0;
  inputPanels.hidden = result;
  find('output').hidden = !result;
  if (result) find('result-title').focus();
  else if (location.hash === '#result') history.replaceState(null, '', '#input');
}

function renderResult(man, woman) {
  const { first, second, reading } = compareStars(man, woman);
  results.replaceChildren();
  addRow(results, 'အမျိုးသား', [star(man), first.name]);
  addRow(results, 'အမျိုးသမီး', [star(woman), second.name]);
  find('reading').textContent = reading;
  if (location.hash === '#result') showPage();
  else location.hash = '#result';
}

for (const select of [starForm.elements.manStar, starForm.elements.womanStar]) {
  select.add(new Option('စန်းစီးနက္ခတ် ရွေးပါ', ''));
  yatraNames.forEach((name, index) => {
    select.add(new Option(`${mm(index + 1)}။ ${name}နက္ခတ်`, String(index)));
  });
}

for (const btn of tabButtons) {
  btn.addEventListener('click', () => showTab(btn.dataset.kamaTab));
}

for (const group of groups) {
  addRow(find('groups'), group.name, [group.stars.map(star).join('၊ ')]);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const error = find('error');
  try {
    const man = birthStar(form.elements.man.value);
    const woman = birthStar(form.elements.woman.value);
    error.hidden = true;
    renderResult(man, woman);
  } catch (cause) {
    if (!(cause instanceof RangeError)) throw cause;
    error.hidden = false;
  }
});

starForm.addEventListener('submit', event => {
  event.preventDefault();
  const error = find('star-error');
  const manVal = starForm.elements.manStar.value;
  const womanVal = starForm.elements.womanStar.value;
  if (manVal === '' || womanVal === '') {
    error.hidden = false;
    return;
  }
  error.hidden = true;
  renderResult(Number(manVal), Number(womanVal));
});

connectStarInformation(document.querySelector('main'));
window.addEventListener('hashchange', showPage);
showTab(activeTab);
showPage();
