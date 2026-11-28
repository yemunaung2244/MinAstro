import { janmaAt } from '../janma.js';
import { myanmarMonth } from '../myanmar-calendar.js';
import { solarTimes } from '../nadika.js';
import { computeLattaSnapshot } from '../latta.js';
import { lagnaNakshatraAt } from '../jamitra.js';
import { calculateAnchor, myanmarInstant, myanmarDateTime } from '../kalanala/ephemeris.mjs';
import { connectStarInformation, yatraNames } from '../star-information.js';
import { chandraRegions, sunRitualChart, findPlanetNakshatraChanges } from './rules.mjs';

const find = id => document.getElementById(id);
const form = find('chart-form');
const rows = find('chart-rows');
const mm = value => String(value).replace(/[0-9]/g, digit => '၀၁၂၃၄၅၆၇၈၉'[Number(digit)]);
const star = index => yatraNames[index] + 'နက္ခတ်';
form.elements.reference.value = myanmarDateTime(new Date());

let currentState = null;

function fullMoonSunrise(value, latitude, longitude) {
  const day = value.slice(0, 10);
  const { md } = myanmarMonth(day);
  const full = new Date(Date.parse(day + 'T12:00:00Z') + (15 - md) * 86400000).toISOString().slice(0, 10);
  const { sunrise } = solarTimes(full, latitude, longitude);
  if (!Number.isFinite(sunrise)) throw new RangeError('Sunrise unavailable');
  // solarTimes returns minutes in Myanmar standard time.
  const civil = new Date(Date.parse(full + 'T00:00:00Z') + Math.round(sunrise * 60) * 1000);
  return myanmarInstant(civil.toISOString().slice(0, 19));
}

function addMobileCell(tr, label, text) {
  const td = tr.insertCell();
  const span = document.createElement('span');
  span.className = 'latta-cell-label';
  span.textContent = label;
  td.append(span, document.createTextNode(text));
  return td;
}

function renderSunRitual() {
  if (!currentState) return;
  const baseKind = find('sun-ritual-base').value;
  const sunPlanet = (baseKind === 'natal' ? currentState.natalPlanets : currentState.transitPlanets).find(p => p.id === 'sun');
  const transitMoon = currentState.transitPlanets.find(p => p.id === 'moon');
  const natalMoon = currentState.natalPlanets.find(p => p.id === 'moon');
  const chart = sunRitualChart(sunPlanet.starIndex, transitMoon.starIndex);
  const natalGroup = chart.groups.find(g => g.stars.includes(natalMoon.starIndex));

  const activeBox = find('sun-ritual-active');
  activeBox.replaceChildren();
  const p1 = document.createElement('p');
  p1.innerHTML = `<strong>${baseKind === 'natal' ? 'မူလ' : 'ကောဇာ'} တနင်္ဂနွေစီးနက္ခတ် —</strong> ${star(chart.sunIndex)}`;
  const p2 = document.createElement('p');
  p2.innerHTML = `<strong>လက်ရှိ ကောဇာတနင်္လာ (${star(transitMoon.starIndex)}) စိုးမိုးဂြိုဟ် —</strong> ${chart.activeGroup.ruler} · ${chart.activeGroup.purpose}`;
  const p3 = document.createElement('p');
  p3.innerHTML = `<strong>မူလ ဇနမ (${star(natalMoon.starIndex)}) ကျရောက်ရာ —</strong> ${natalGroup.ruler}`;
  activeBox.append(p1, p2, p3);

  const tbody = find('sun-ritual-rows');
  tbody.replaceChildren();
  for (const group of chart.groups) {
    const tr = tbody.insertRow();
    if (group === chart.activeGroup) tr.className = 'tri-row-active';
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = group.ruler;
    tr.append(th);
    addMobileCell(tr, 'လုံးမြောက်', `${mm(group.start + 1)} – ${mm(group.start + 3)}`);
    addMobileCell(tr, 'နက္ခတ် ၃ လုံး', group.stars.map(star).join('၊ '));
    addMobileCell(tr, 'အကျိုးကျေးဇူး', group.purpose);
  }
}

function renderPlanetChanges() {
  if (!currentState) return;
  const scope = find('change-scope').value;
  const days = Number(find('change-days').value);
  const planetFilter = find('change-planet').value;
  const startInstant = scope === 'natal' ? currentState.birth : currentState.transit;
  const events = findPlanetNakshatraChanges(startInstant, days, planetFilter);

  const tbody = find('change-rows');
  tbody.replaceChildren();
  if (!events.length) {
    const tr = tbody.insertRow();
    const td = tr.insertCell();
    td.colSpan = 5;
    td.textContent = 'ရွေးထားသော ကာလအတွင်း နက္ခတ်ပြောင်းလဲမှု မရှိပါ။';
    return;
  }
  const regionOf = (starIdx) => currentState.regions.find(r => r.stars.includes(starIdx))?.name ?? '—';
  for (const ev of events) {
    const tr = tbody.insertRow();
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = ev.name + (ev.retrograde ? ' (ဝကြ)' : '');
    tr.append(th);
    addMobileCell(tr, 'မှ (ယခင်)', star(ev.fromStar));
    addMobileCell(tr, 'သို့ (အသစ်)', star(ev.toStar));
    addMobileCell(tr, 'စန္ဒြစက်အပိုင်း', regionOf(ev.toStar));
    addMobileCell(tr, 'မြန်မာစံတော်ချိန်', mm(myanmarDateTime(ev.instant).replace('T', ' ').slice(0, 16)));
  }
}

function showPage() {
  const visible = location.hash === '#result' && rows.rows.length > 0;
  form.hidden = visible;
  find('output').hidden = !visible;
  if (visible) find('result-title').focus();
  else if (location.hash === '#result') history.replaceState(null, '', '#input');
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const error = find('chart-error');
  try {
    const mode = form.elements.mode.value;
    const birthValue = form.elements.birth.value;
    const transitValue = form.elements.reference.value || myanmarDateTime(new Date());
    const birth = myanmarInstant(birthValue);
    const transit = myanmarInstant(transitValue);
    const value = mode === 'natal' ? birthValue : transitValue;
    const reference = mode === 'natal' ? birth : transit;
    const latitude = form.elements.latitude.valueAsNumber;
    const longitude = form.elements.longitude.valueAsNumber;
    const anchorTime = mode === 'annual' ? new Date(calculateAnchor(4, value).instant)
      : fullMoonSunrise(value, latitude, longitude);
    const anchor = janmaAt(anchorTime).index;
    const natalStar = janmaAt(birth).index;
    const lagna = lagnaNakshatraAt(reference, latitude, longitude).index;
    const regions = chandraRegions(anchor);
    const active = regions.find(region => region.stars.includes(natalStar));
    const lagnaRegion = regions.find(region => region.stars.includes(lagna));
    const natalPlanets = computeLattaSnapshot(birth).planets;
    const transitPlanets = computeLattaSnapshot(transit).planets;

    currentState = { birth, transit, regions, natalPlanets, transitPlanets };

    // Populate planet filter options once
    const planetSelect = find('change-planet');
    if (planetSelect.options.length <= 1) {
      for (const p of transitPlanets) {
        planetSelect.add(new Option(p.name, p.id));
      }
    }

    find('summary').textContent = 'အခြေခံနက္ခတ် — ' + star(anchor) + ' · ' + mm(myanmarDateTime(anchorTime).replace('T', ' '));
    find('reading').textContent = 'မူလဇနမ ' + star(natalStar) + ' · ' + active.name + ' · ကျမ်းပါအဟော — ' + active.reading;
    find('lagna').textContent = (mode === 'natal' ? 'မူလ' : 'ကောဇာ') + ' လဂ်စီး ' + star(lagna) + ' · ' + lagnaRegion.name;

    rows.replaceChildren();
    const formatPlanets = (list, starList) => list
      .filter(p => starList.includes(p.starIndex))
      .map(p => p.name + (p.retrograde ? ' (ဝကြ)' : ''))
      .join('၊ ') || '—';

    for (const region of regions) {
      const row = rows.insertRow();
      const title = document.createElement('th');
      title.scope = 'row';
      title.textContent = region.name;
      row.append(title);
      addMobileCell(row, 'လုံးမြောက်', mm(region.start + 1) + ' – ' + mm(region.start + region.stars.length));
      addMobileCell(row, 'နက္ခတ်', region.stars.map(star).join('၊ '));
      addMobileCell(row, 'မူလဂြိုဟ်စီးမှု', formatPlanets(natalPlanets, region.stars));
      addMobileCell(row, 'ကောဇာဂြိုဟ်စီးမှု', formatPlanets(transitPlanets, region.stars));
      if (region === active) row.className = 'tri-row-active';
    }

    const compareBody = find('planet-compare-rows');
    compareBody.replaceChildren();
    const regionOf = (starIdx) => regions.find(r => r.stars.includes(starIdx))?.name ?? '—';
    for (let i = 0; i < natalPlanets.length; i++) {
      const np = natalPlanets[i];
      const tp = transitPlanets[i];
      const tr = compareBody.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = np.name;
      tr.append(th);
      addMobileCell(tr, 'မူလ စီးနက္ခတ်', `${star(np.starIndex)}${np.retrograde ? ' (ဝကြ)' : ''} · ${regionOf(np.starIndex)}`);
      addMobileCell(tr, 'ကောဇာ စီးနက္ခတ်', `${star(tp.starIndex)}${tp.retrograde ? ' (ဝကြ)' : ''} · ${regionOf(tp.starIndex)}`);
    }

    renderSunRitual();
    renderPlanetChanges();

    error.hidden = true;
    if (location.hash === '#result') showPage();
    else location.hash = '#result';
  } catch (cause) {
    if (!(cause instanceof RangeError)) throw cause;
    error.hidden = false;
  }
});

find('sun-ritual-base').addEventListener('change', renderSunRitual);
find('change-scope').addEventListener('change', renderPlanetChanges);
find('change-days').addEventListener('change', renderPlanetChanges);
find('change-planet').addEventListener('change', renderPlanetChanges);

connectStarInformation(document.querySelector('main'));
window.addEventListener('hashchange', showPage);
showPage();
