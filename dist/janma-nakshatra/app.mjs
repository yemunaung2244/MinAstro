import { janmaAt, myanmarBirthInstant } from '../janma.js';
import { openStarInformation, yatraNames } from '../star-information.js';
import { groups, readings, relativeStarIndex } from './readings.mjs';

import { birthCycle28, compareNameStars, planetPositions, planets, sixReadingRows, stars28, transitRows } from './advanced.mjs';

const find = id => document.getElementById(id);
const form = find('birth-form');
const result = find('result');
const heading = find('birth-result');
const readingList = find('readings');
const groupList = find('groups');
const nameStar = find('name-star');
const planetBase = find('planet-base');
const transitForm = find('transit-form');
let birthIndex;
let natalPositions;
yatraNames.forEach((name, index) => nameStar.add(new Option(name + 'နက္ခတ်', index)));
planets.forEach(([, label, index]) => planetBase.add(new Option(label, index)));

function fillCycle(container, names) {
  container.replaceChildren(...names.map((star, index) => {
    const item = document.createElement('li');
    item.textContent = mm(index + 1) + '။ ' + star;
    return item;
  }));
}

function showPlanetCycle() {
  const start = Number(planetBase.value);
  termList(find('planet-roles'), sixReadingRows(start));
  fillCycle(find('planet-cycle'), yatraNames.map((_, index) => yatraNames[relativeStarIndex(start, index + 1)]));
}
planetBase.addEventListener('change', showPlanetCycle);

function termList(container, entries) {
  container.replaceChildren(...entries.flatMap(([label, value]) => {
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    detail.append(value);
    return [term, detail];
  }));
}

function starButton(name) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.starInformation = name;
  button.setAttribute('aria-haspopup', 'dialog');
  button.textContent = name + 'နက္ခတ်';
  button.addEventListener('click', () => openStarInformation(name));
  return button;
}

function showNameComparison() {
  const output = find('name-comparison');
  if (nameStar.value === '' || birthIndex === undefined) {
    output.textContent = '';
    return;
  }
  const [fromBirth, fromName] = compareNameStars(birthIndex, Number(nameStar.value));
  output.textContent = 'ဇနမ → နာမ — ' + mm(fromBirth) + ' လုံးမြောက် (' + readings[fromBirth - 1][1] +
    ')။ နာမ → ဇနမ — ' + mm(fromName) + ' လုံးမြောက် (' + readings[fromName - 1][1] + ')။';
}
nameStar.addEventListener('change', showNameComparison);
const mm = number => String(number).replace(/\d/g, digit => '၀၁၂၃၄၅၆၇၈၉'[Number(digit)]);

function showTransit() {
  const error = find('transit-error');
  const [date, time] = transitForm.elements.transit.value.split('T');
  let rows;
  try {
    rows = transitRows(myanmarBirthInstant(date, time), birthIndex, natalPositions);
  } catch (cause) {
    if (!(cause instanceof RangeError)) throw cause;
    error.hidden = false;
    return;
  }
  error.hidden = true;
  find('transit-date').textContent = 'ကောဇာ — ' + mm(date.split('-').reverse().join('/') + ' ' + time);
  const body = find('transit-rows');
  body.replaceChildren();
  for (const { label, natal, transit, zodiacStar, ordinal } of rows) {
    const row = body.insertRow();
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;
    row.append(heading);
    row.insertCell().append(starButton(natal));
    row.insertCell().append(starButton(transit));
    const link = document.createElement('button');
    link.type = 'button';
    const [role, topic] = readings[ordinal - 1];
    const sector = zodiacStar === transit ? '' : '၊ ' + zodiacStar;
    link.textContent = mm(ordinal) + ' လုံးမြောက်' + sector + ' · ' + [role, topic].filter(Boolean).join(' · ');
    link.addEventListener('click', () => {
      const reading = readingList.children[ordinal - 1];
      reading.open = true;
      reading.querySelector('summary').focus();
    });
    row.insertCell().append(link);
  }
}

transitForm.addEventListener('submit', event => {
  event.preventDefault();
  showTransit();
});

function showPage() {
  const showingResult = location.hash === '#result' && readingList.childElementCount > 0;
  form.hidden = showingResult;
  result.hidden = !showingResult;
  if (showingResult) heading.focus();
  else if (location.hash === '#result') history.replaceState(null, '', '#input');
}

function render(instant) {
  const birth = janmaAt(instant);
  const cycle28 = birthCycle28(instant);
  natalPositions = planetPositions(instant);
  showPlanetCycle();
  birthIndex = birth.index;
  showNameComparison();
  termList(find('pada-roles'), sixReadingRows(birthIndex).map(([role, star]) => {
    const detail = document.createDocumentFragment();
    detail.append(starButton(star), '၊ ပါဒ ' + mm(birth.pada));
    return [role, detail];
  }));
  fillCycle(find('cycle-28'), cycle28);
  termList(find('planet-stars'), planets.map(([id, label, base]) => [
    label, 'ကျမ်းပါ ဇနမ — ' + yatraNames[base] + '။ မွေးချိန် စီးနက္ခတ် — ' + stars28[natalPositions[id]] + '။',
  ]));
  const starAt = ordinal => yatraNames[relativeStarIndex(birth.index, ordinal)];
  heading.textContent = 'မွေးနက္ခတ်';
  find('birth-details').replaceChildren(starButton(starAt(1)), '၊ ပါဒ ' + mm(birth.pada));
  readingList.replaceChildren(...readings.map(([role, topic, description], index) => {
    const ordinal = index + 1;
    const details = document.createElement('details');
    details.open = ordinal === 1;
    const summary = document.createElement('summary');
    summary.textContent = mm(ordinal) + '။ ' + starAt(ordinal) + 'နက္ခတ် · ' + topic;
    const text = document.createElement('p');
    text.textContent = role ? role + '။ ' + description : description;
    details.append(summary, text);
    return details;
  }));
  if (!transitForm.elements.transit.value) {
    transitForm.elements.transit.value = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Yangon' })
      .slice(0, 16).replace(' ', 'T');
  }
  showTransit();
  termList(groupList, groups.map(([group, ordinals]) => [
    group, ordinals.map(ordinal => mm(ordinal) + '။ ' + starAt(ordinal) + 'နက္ခတ်').join('၊ '),
  ]));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const error = find('error');
  try {
    const instant = myanmarBirthInstant(...form.elements.birth.value.split('T'));
    render(instant);
  } catch (cause) {
    if (!(cause instanceof RangeError)) throw cause;
    error.hidden = false;
    return;
  }
  error.hidden = true;
  if (location.hash === '#result') showPage();
  else location.hash = '#result';
});

window.addEventListener('hashchange', showPage);
showPage();
