import { janmaAt, myanmarBirthInstant, solarNakshatraAt, suriyaSlot } from '../janma.js';
import { yatraNames, connectStarInformation } from '../star-information.js';
import { chartRegions } from './rules.mjs';

const find = id => document.getElementById(id);
const inputPanels = find('input-panels');
const form = find('chart-form');
const starForm = find('star-form');
const rows = find('chart-rows');
const transitRows = find('transit-rows');
const transitBox = find('transit-box');
const tabButtons = [...document.querySelectorAll('[data-hidden-tab]')];
const digits = '၀၁၂၃၄၅၆၇၈၉';
const mm = value => String(value).replace(/[0-9]/g, digit => digits[Number(digit)]);
const starLabel = index => yatraNames[index] + 'နက္ခတ်';
let activeTab = 'birth';

function showTab(tab) {
  activeTab = tab;
  for (const btn of tabButtons) {
    btn.setAttribute('aria-pressed', String(btn.dataset.hiddenTab === tab));
  }
  form.hidden = tab !== 'birth';
  starForm.hidden = tab !== 'star';
}

function showPage() {
  const result = location.hash === '#result' && rows.rows.length > 0;
  inputPanels.hidden = result;
  find('output').hidden = !result;
  if (result) find('result-title').focus();
  else if (location.hash === '#result') history.replaceState(null, '', '#input');
}

function fillRegionTable(tbody, sun, moon) {
  const offset = suriyaSlot(moon, sun);
  const regions = chartRegions(sun);
  const match = regions.find(region => region.stars.includes(moon));
  tbody.replaceChildren();
  for (const region of regions) {
    const row = tbody.insertRow();
    const title = document.createElement('th');
    title.scope = 'row';
    title.textContent = region.name;
    row.append(title);
    row.insertCell().textContent = mm(region.start + 1) + ' – ' + mm(region.start + region.count);
    row.insertCell().textContent = region.stars.map(starLabel).join('၊ ');
    if (region === match) row.className = 'tri-row-active';
  }
  return { offset, match };
}

function renderHiddenResult({ sun, moon, sunKind, showTransitComparison }) {
  const isNatalSun = sunKind === 'natal';
  const sunPrefix = isNatalSun ? 'မူလ နေစီး' : 'ကောဇာ နေစီး';
  find('result-mode-heading').textContent = `${sunPrefix}နက္ခတ် → မူလ စန်းစီးနက္ခတ်`;
  find('table-caption').textContent = `${sunPrefix}နက္ခတ် (${starLabel(sun)}) မှ စ၍ စီထားသော နက္ခတ် ၂၇ လုံး`;
  const { offset, match } = fillRegionTable(rows, sun, moon);
  find('summary').textContent = `${sunPrefix} ${starLabel(sun)} မှ မူလ စန်းစီး ${starLabel(moon)} အထိ ${mm(offset + 1)} လုံးမြောက် · ${match.name}`;
  find('reading').textContent = 'ကျမ်းပါအဟော — ' + match.reading;

  if (showTransitComparison) {
    const transitSun = solarNakshatraAt(new Date()).index;
    const transit = fillRegionTable(transitRows, transitSun, moon);
    find('transit-summary').textContent = `လက်ရှိ ကောဇာ နေစီး ${starLabel(transitSun)} မှ မူလ စန်းစီး ${starLabel(moon)} အထိ ${mm(transit.offset + 1)} လုံးမြောက် · ${transit.match.name}`;
    find('transit-reading').textContent = 'ကျမ်းပါအဟော — ' + transit.match.reading;
    transitBox.hidden = false;
    transitBox.open = false;
  } else {
    transitBox.hidden = true;
    transitRows.replaceChildren();
  }

  if (location.hash === '#result') showPage();
  else location.hash = '#result';
}

// Populate direct Nakshatra selects
const moonSelect = starForm.elements.moonStar;
const sunSelect = starForm.elements.sunStar;
sunSelect.add(new Option('မူလ နေစီးနက္ခတ် ရွေးပါ', ''));
moonSelect.add(new Option('မူလ စန်းစီးနက္ခတ် ရွေးပါ', ''));
yatraNames.forEach((name, index) => {
  const label = `${mm(index + 1)}။ ${name}နက္ခတ်`;
  sunSelect.add(new Option(label, String(index)));
  moonSelect.add(new Option(label, String(index)));
});
const currentTransitSun = solarNakshatraAt(new Date()).index;
sunSelect.add(new Option(`လက်ရှိ ကောဇာ နေစီး — ${starLabel(currentTransitSun)} (မူလ နေစီး မသိလျှင်)`, 'transit'));

for (const btn of tabButtons) {
  btn.addEventListener('click', () => showTab(btn.dataset.hiddenTab));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const error = find('chart-error');
  let instant;
  try {
    instant = myanmarBirthInstant(...form.elements.birth.value.split('T'));
  } catch {
    error.hidden = false;
    return;
  }
  const natalSun = solarNakshatraAt(instant).index;
  const natalMoon = janmaAt(instant).index;
  error.hidden = true;
  renderHiddenResult({
    sun: natalSun,
    moon: natalMoon,
    sunKind: 'natal',
    showTransitComparison: true,
  });
});

starForm.addEventListener('submit', event => {
  event.preventDefault();
  const error = find('star-error');
  if (sunSelect.value === '' || moonSelect.value === '') {
    error.hidden = false;
    return;
  }
  const natalMoon = Number(moonSelect.value);
  const useTransit = sunSelect.value === 'transit';
  const sun = useTransit ? solarNakshatraAt(new Date()).index : Number(sunSelect.value);
  error.hidden = true;
  renderHiddenResult({
    sun,
    moon: natalMoon,
    sunKind: useTransit ? 'transit' : 'natal',
    showTransitComparison: !useTransit,
  });
});

connectStarInformation(document.querySelector('main'));
window.addEventListener('hashchange', showPage);
showTab(activeTab);
showPage();
