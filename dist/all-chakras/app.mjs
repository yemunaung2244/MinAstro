import {
  janmaAt,
  solarNakshatraAt,
  guruNakshatraAt,
  upagraha28At,
  myanmarBirthInstant,
  suriyaSlot,
} from '../janma.js';
import { computeLattaSnapshot, evaluateLattaOnStar } from '../latta.js';
import {
  tripatakiForAge,
  runningAgeAt,
  tripatakiPlanetNames,
  tripatakiSingleReadings,
  tripatakiCombinationReadings,
} from '../tripataki.js';
import { evaluateDashaYogaAt } from '../dasha-yoga.js';
import { evaluateNatalJamitra, lagnaNakshatraAt, rashiNames } from '../jamitra.js';
import { evaluateMeinmamyatAt, findMeinmamyatPair } from '../meinmamyat.js';
import { wishDirectionForNakshatra } from '../wish-direction.js';
import { panchangAt, tithiName } from '../panchang.js';
import { myanmarMonth } from '../myanmar-calendar.js';
import { solarTimes, windowsFor, getRuler } from '../nadika.js';
import { akhaMatches } from '../akha.js';
import { yatraNames, connectStarInformation } from '../star-information.js';
import { rudraTargets } from '../rudra/rules.mjs';
import { chartRegions as hiddenChartRegions } from '../hidden-chakra/rules.mjs';
import { groups as riktaGroups, tithiGroup } from '../rikta/rules.mjs';
import { chandraRegions } from '../chandra/rules.mjs';
import { groups as janmaGroups, relativeStarIndex } from '../janma-nakshatra/readings.mjs';
import { calculateAnchor, myanmarInstant, myanmarDateTime } from '../kalanala/ephemeris.mjs';
import { groups as kalanalaGroups, rotateStars } from '../kalanala/calculations.mjs';
import { fourteenGroups, fourteenSlots, fourteenReadings } from '../kalanala/chaturdasha.mjs';
import { calculateBhumi, directionOf as bhumiDirectionOf } from '../kalanala/bhumi.mjs';
import { placement as rahuPlacement, sections as rahuSections } from '../rahu-kalanala/calculations.mjs';
import { cities } from '../rahu-kalanala/cities.mjs';
import { readTithi, groups as tithiGroups, tithiLabel } from '../tithi-set/engine.mjs';
import { computeChandraSnapshot } from '../chandra-story/ephemeris.js';
import { computeSunDerivedNakshatras, computeSunRitual } from '../suriya-nakshatra/ephemeris.js';
import { groups as kamaGroups, compareStars as compareKamaStars } from '../kama/rules.mjs';

// Nakshatra Anga Phala & 11 companion chakras (from နက္ခတ္တ)
import {
  computeSnapshot as computeAngaSnapshot,
  computeAngaPhalaForSnapshot,
  computeJanmaMoonCycles,
  mstParts,
  formatRange,
} from '../nakshatra-angaphala/ephemeris.js';
import {
  MOON_PLANET_ORDER,
  TRANSIT_MOON_PLANET_ORDER,
  lookupMoonBhava,
  lookupTransitMoonBhava,
} from '../nakshatra-angaphala/moon-planets-data.js';
import { computeMarsNakshatra } from '../nakshatra-angaphala/mars-nakshatra-data.js';
import { computeSaturnNakshatra } from '../nakshatra-angaphala/saturn-nakshatra-data.js';
import { computePathiRahu, siderealToNak28 } from '../nakshatra-angaphala/pathi-rahu-data.js';
import { computePabba } from '../nakshatra-angaphala/pabba-chakra-data.js';
import { computeHouseNakshatra } from '../nakshatra-angaphala/house-nakshatra-data.js';
import { findPadumaZone } from '../nakshatra-angaphala/paduma-chakra-data.js';
import { computeSunPata } from '../nakshatra-angaphala/sun-pata-data.js';
import { computeDikaChakra } from '../nakshatra-angaphala/dika-chakra-data.js';
import { computeKulakula, CLASS_META } from '../nakshatra-angaphala/kulakula-data.js';
import { evaluateJanma6Upagraha } from '../nakshatra-angaphala/janma6-upagraha-data.js';

const byId = id => document.getElementById(id);
const digits = '၀၁၂၃၄၅၆၇၈၉';
const mm = value => String(value).replace(/[0-9]/g, d => digits[Number(d)]);
const ascii = value => String(value).replace(/[၀-၉]/g, d => String(digits.indexOf(d)));
const names28 = [...yatraNames.slice(0, 21), 'အဘိဇိ', ...yatraNames.slice(21)];
const star27 = i => yatraNames[i] + 'နက္ခတ်';
const star28 = i => names28[i] + 'နက္ခတ်';

const suriyaRegions = [
  ['ဦးခေါင်းပိုင်း', 3, 'ချမ်းသာကြွယ်ဝမယ်။'],
  ['မျက်နှာ', 3, 'စားကောင်းသောက်ဖွယ်တွေ စားရမယ်။ စည်းစိမ်ရှိရှိ နေရမယ်။ မျက်နှာ ပွင့်မယ်။'],
  ['ပခုံးနှစ်ဖက်', 2, 'အလွန် သတ္တိရှိမယ်။ အလှူဒါန ရက်ရောမယ်။ အသိုင်းအဝိုင်းကြား နှစ်သက်မြတ်နိုးခံရမယ်။'],
  ['လက်မောင်းနှစ်ဖက်', 2, 'ဇာတိမြေကို စွန့်ခွာသွားလိမ့်မယ်။ ရေခြားမြေခြားမှာ အခြေချပြီး နာမည်ဂုဏ်သတင်း ကျော်ကြားမယ်။'],
  ['လက်ဖျံနှစ်ဖက်', 2, 'ရာဖြတ်လုပ်ငန်း ထူးချွန်မယ်။ ရိုးသားဖြောင့်မတ်မှု ရှိတစ်လှည့် မရှိတစ်လှည့် ဖြစ်တတ်၍ သတိထားရမယ်။'],
  ['ရင်ဘတ်', 5, 'အသိုင်းအဝိုင်းကြား ဩဇာအာဏာ ကြီးမယ်။ ကိုယ်ကျင့်သိက္ခာ ကောင်းမွန်မယ်။ ပညာရှိမယ်။'],
  ['ဝမ်းဗိုက်', 1, 'ကရုဏာကြီးမား၊ အလှူဒါန ရက်ရောမယ်။ အနုပညာနှင့် အားကစားတွင် ထူးချွန်မယ်။'],
  ['အင်္ဂါစပ်', 1, 'ဆန့်ကျင်ဘက်လိင် ဝိုင်းဝိုင်းလည်မယ်။ အနုပညာကောင်းမယ်။ ရုပ်ရည်ချောပြီး နာမည်ကျော်ကြားမယ်။'],
  ['ခြေထောက်ပိုင်း', 6, 'ခရီးသွားနေမယ်။ လိင်မှု အလွန်အကဲ လိုက်စားတတ်မယ်။ ဖြောင့်မတ်မှန်ကန်မှု နည်းတတ်မယ်။'],
  ['ခြေဖမိုးနှစ်ဖက်', 2, 'အသက်တိုတတ်တယ်။ စိုက်ပျိုးရေး ဝါသနာပါမယ်။ တာဝန်များကို ရှောင်ပယ်လေ့ရှိမယ်။'],
];
const suriyaSlots = suriyaRegions.flatMap(([, count], idx) => Array(count).fill(idx));

const guruRegions = [
  ['ဦးခေါင်း', 4, 'မင်းအဖြစ်ကို ရစေတတ်တယ်။ ဘုန်းတန်ခိုး ဩဇာအာဏာကြီးမယ်။'],
  ['ညာဘက်လက်', 4, 'ချမ်းသာမယ်။ အနှောင့်အယှက်ကင်းကင်းနဲ့ အောင်လွယ်မယ်။'],
  ['လည်ပင်း', 1, 'ချမ်းသာမယ်။ ကံကောင်းခြင်း၊ အရည်အချင်းနှင့် ဂုဏ်သိက္ခာ အထူးကြီးမားမယ်။'],
  ['ရင်ဘတ်', 5, 'ဇနီးရခြင်းကအစ မိမိနှစ်လိုသော အရာများကို ရမယ်။'],
  ['ညာဘက်ခြေ', 3, 'ဆင်းရဲမယ်။ ရန်သဘောရှိသော နေရာများ ရှောင်ရမယ်။'],
  ['လိင်အင်္ဂါ', 1, 'ဆင်းရဲမယ်။ အဗြဟ္မစရိယာသီလ စောင့်ထိန်းလျှင် ဘုန်းတန်ခိုးတက်စေမယ်။'],
  ['ဘယ်ဘက်ခြေ', 3, 'ဆင်းရဲမယ်။ အကုသိုလ်ထူပြောသော နေရာများ ရှောင်ရမယ်။'],
  ['ဘယ်ဘက်လက်', 4, 'သေမယ် (ကျန်းမာရေး/အသက်ဘေး ဂရုစိုက်ရမယ်)။ စရဏနှင့် ဒါန တွဲဖက်ရမယ်။'],
  ['မျက်လုံး', 3, 'ချမ်းသာမယ်။ ထူးခြားသော အမြင်အာရုံ ရှိတတ်ပြီး ငွေကြေးအပူသောက နည်းမယ်။'],
];
const guruSlots = guruRegions.flatMap(([, count], idx) => Array(count).fill(idx));

const upa27Rules = [
  ['ဝိဒြုမ', 4], ['သူလ', 7], ['သန္နိပါတ', 13], ['ကေတု', 17],
  ['ဥက္ကလ', 21], ['ကမ္ပ', 22], ['ဝဇိရ', 23], ['နိရ္ဃာတ', 24],
];
const upa28Rules = [
  ['နေစီးနက္ခတ် (ဘူကမ္ပ)', 0], ['ဝိဒြုမ / နိရ္ဃာတ', 4], ['သူလ', 6],
  ['ဝဇိရ / နိရ္ဃာတ', 8], ['သန္နိပါတ', 13], ['စဏ္ဍာလ', 14], ['ကေတု', 17],
  ['ဥက္ကလ', 18], ['သောက', 19], ['ဥက္ကလ / နိရ္ဃာတ', 20], ['ကမ္ပ', 21],
  ['ဝဇိရ', 22], ['နိရ္ဃာတ / ပရိဝေသ', 23],
];

const brahmaReadings = [
  'သေမယ်။',
  'ချမ်းသာကြွယ်ဝမယ်။',
  'သေမယ်။',
  'သေမယ်။',
  'သားသမီးကောင်းရမယ်။',
  'သေမယ်။',
  'ဆင်းရဲမယ်။',
  'အလွန် ချမ်းသာမယ်။',
  '(မိမိလုပ်ဆောင်သမျှမှာ) အလွန် တိုးတက် ကြီးပွားမယ်။',
];

const taraNames = [
  ['ဇနမတာရာ', 'အားနည်းတတ်၍ အခါမဆောင်ရန်၊ ကိုယ်ပိုင်အသိဉာဏ်ဖြင့် ချိန်ဆရန်။', 'caution'],
  ['သမ္ပတ္တိတာရာ', 'ချမ်းသာကြွယ်ဝမှု၊ ကံကောင်းမှုနှင့် ပြည့်စုံခြင်းကို ပေးသည်။', 'good'],
  ['ဝိပတ္တိတာရာ', 'အခက်အခဲ၊ အနှောင့်အယှက်နှင့် လွဲချော်မှုများ သတိပြုရန်။', 'caution'],
  ['ခေမတာရာ', 'ငြိမ်းအေးခြင်း၊ ဘေးရန်ကင်းခြင်းနှင့် ကောင်းကျိုးအပြည့် ပေးသည်။', 'good'],
  ['ပြတ္တရတာရာ', 'အနှောင့်အယှက်နှင့် ရန်သဘော သတိပြုရန်၊ အရေးကြီးအခါ ရှောင်ရန်။', 'caution'],
  ['သာဓကတာရာ', 'ကြိုးစားအားထုတ်သမျှ အောင်မြင်ပြီးမြောက်စေသည်။', 'good'],
  ['ဗာဓတာရာ (နိဓန)', 'အန္တရာယ်နှင့် စိုးရိမ်ကြောင့်ကြမှု အထူးသတိပြုရန်။', 'caution'],
  ['မိတ္တတာရာ', 'မေတ္တာ၊ ကရုဏာနှင့် မိတ်ဆွေကောင်း အကူအညီ ရရှိသည်။', 'good'],
  ['အတိမိတ္တတာရာ', 'အလွန်ကောင်းမြတ်၍ ကျက်သရေမင်္ဂလာနှင့် ငြိမ်းချမ်းမှု ပေးသည်။', 'good'],
];

const form = byId('all-form');
const outputSection = byId('all-output');
const tablistEl = byId('all-tablist');
const resultsEl = byId('all-results');
const errorEl = byId('all-error');
const citySelect = byId('all-city');
const citySearch = byId('all-city-search');
const trCitySelect = byId('all-tr-city');
const trCitySearch = byId('all-tr-city-search');
const partnerStarSelect = byId('all-partner-star');
const tabCounterEl = byId('all-tab-counter');
const tabPrevBtn = byId('all-tab-prev');
const tabNextBtn = byId('all-tab-next');

function renderCities(selectEl, searchEl, selectedValue, allowSameOption = false) {
  const query = searchEl.value.trim().normalize().toLowerCase();
  selectEl.replaceChildren();
  if (allowSameOption && !query) {
    selectEl.add(new Option('— မွေးဖွားရာမြို့အတိုင်း —', ''));
  }
  cities.forEach(([mmName, enName, , , region], idx) => {
    const label = [mmName, enName, region].filter(Boolean).join(' · ');
    if (!query || label.normalize().toLowerCase().includes(query)) {
      selectEl.add(new Option(label, String(idx)));
    }
  });
  if (!selectEl.options.length) {
    selectEl.add(new Option('ကိုက်ညီသော မြို့ မတွေ့ပါ', ''));
  }
  if (selectedValue !== undefined && [...selectEl.options].some(o => o.value === selectedValue)) {
    selectEl.value = selectedValue;
  }
}

const defaultYangon = cities.findIndex(([, en]) => en === 'Yangon');
renderCities(citySelect, citySearch, String(defaultYangon >= 0 ? defaultYangon : 0), false);
renderCities(trCitySelect, trCitySearch, '', true);
citySearch.addEventListener('input', () => renderCities(citySelect, citySearch, citySelect.value, false));
trCitySearch.addEventListener('input', () => renderCities(trCitySelect, trCitySearch, trCitySelect.value, true));

// Partner star dropdown (optional)
partnerStarSelect.add(new Option('— မရွေးထားပါ —', ''));
yatraNames.forEach((name, idx) => {
  partnerStarSelect.add(new Option(`${mm(idx + 1)}။ ${name}နက္ခတ်`, String(idx)));
});

function readPart(id, min, max) {
  const raw = ascii(byId(id).value.trim());
  const n = Number(raw);
  if (!/^\d+$/.test(raw) || n < min || n > max) throw new RangeError('Invalid ' + id);
  return n;
}

function readBirth() {
  const pad = n => String(n).padStart(2, '0');
  const day = readPart('all-day', 1, 31);
  const month = readPart('all-month', 1, 12);
  const year = readPart('all-year', 1900, 2100);
  const hour = readPart('all-hour', 1, 12);
  const minute = readPart('all-minute', 0, 59);
  const second = readPart('all-second', 0, 59);
  const period = byId('all-period').value;
  if (period !== 'AM' && period !== 'PM') throw new RangeError('Select AM/PM');
  const hour24 = (hour % 12) + (period === 'PM' ? 12 : 0);
  const isoDate = `${year}-${pad(month)}-${pad(day)}`;
  const isoTime = `${pad(hour24)}:${pad(minute)}:${pad(second)}`;
  return {
    instant: myanmarBirthInstant(isoDate, isoTime),
    isoDate,
    isoDateTime: `${isoDate}T${isoTime}`,
  };
}

function readOptionalTransit() {
  const dIds = ['all-tr-day', 'all-tr-month', 'all-tr-year'];
  const tIds = ['all-tr-hour', 'all-tr-minute', 'all-tr-second', 'all-tr-period'];
  const hasDate = dIds.some(id => byId(id).value.trim() !== '');
  const hasTime = tIds.some(id => byId(id).value.trim() !== '');
  if (!hasDate && !hasTime) return new Date();

  const nowP = mstParts(new Date());
  const pad = n => String(n).padStart(2, '0');
  const day = hasDate ? readPart('all-tr-day', 1, 31) : nowP.day;
  const month = hasDate ? readPart('all-tr-month', 1, 12) : nowP.month;
  const year = hasDate ? readPart('all-tr-year', 1900, 2150) : nowP.year;
  let hour24 = nowP.hour24;
  let minute = nowP.minute;
  let second = nowP.second;
  if (hasTime) {
    const h = readPart('all-tr-hour', 1, 12);
    minute = readPart('all-tr-minute', 0, 59);
    const secRaw = ascii(byId('all-tr-second').value.trim());
    second = secRaw === '' ? 0 : readPart('all-tr-second', 0, 59);
    const period = byId('all-tr-period').value;
    if (period !== 'AM' && period !== 'PM') throw new RangeError('Select Transit AM/PM');
    hour24 = (h % 12) + (period === 'PM' ? 12 : 0);
  }
  return myanmarBirthInstant(`${year}-${pad(month)}-${pad(day)}`, `${pad(hour24)}:${pad(minute)}:${pad(second)}`);
}

function ekaggalaPos(planet) {
  const start = 276 + 40 / 60;
  const end = 280 + 53 / 60 + 20 / 3600;
  if (planet.longitude >= start && planet.longitude < end) {
    return { index: 21, pada: 1 + Math.floor(4 * (planet.longitude - start) / (end - start)) };
  }
  return { index: planet.starIndex + Number(planet.starIndex >= 21), pada: planet.pada };
}
const ekaggalaOpposite = i => (i === 2 ? 16 : i === 16 ? 2 : (32 - i) % 28);

function fullMoonSunrise(isoDateTime, lat, lon) {
  const day = isoDateTime.slice(0, 10);
  const { md } = myanmarMonth(day);
  const full = new Date(Date.parse(day + 'T12:00:00Z') + (15 - md) * 86400000).toISOString().slice(0, 10);
  const { sunrise } = solarTimes(full, lat, lon);
  const civil = new Date(Date.parse(full + 'T00:00:00Z') + Math.round(sunrise * 60) * 1000);
  return myanmarInstant(civil.toISOString().slice(0, 19));
}

function fmtMins(totalMins) {
  const m = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const min = m % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return `${mm(String(h12).padStart(2, '0'))}:${mm(String(min).padStart(2, '0'))} ${period}`;
}

let tabEntries = [];
let activeTabIndex = 0;

function activateTab(index, shouldScroll = true) {
  if (!tabEntries.length) return;
  const clamped = Math.max(0, Math.min(index, tabEntries.length - 1));
  activeTabIndex = clamped;

  tabEntries.forEach(({ tabBtn, panel }, i) => {
    const isSelected = i === clamped;
    tabBtn.setAttribute('aria-selected', String(isSelected));
    tabBtn.tabIndex = isSelected ? 0 : -1;
    panel.hidden = !isSelected;
  });

  tabCounterEl.textContent = `${mm(clamped + 1)} / ${mm(tabEntries.length)}`;
  tabPrevBtn.disabled = clamped === 0;
  tabNextBtn.disabled = clamped === tabEntries.length - 1;

  if (shouldScroll) {
    tabEntries[clamped].tabBtn.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }
}

function createTabPanel(id, num, shortLabel, title, detailHref) {
  const tabId = `tab-${id}`;
  const panelId = `panel-${id}`;
  const idx = tabEntries.length;

  const tabBtn = document.createElement('button');
  tabBtn.type = 'button';
  tabBtn.id = tabId;
  tabBtn.className = 'tab-pill-2026';
  tabBtn.setAttribute('role', 'tab');
  tabBtn.setAttribute('aria-controls', panelId);
  tabBtn.setAttribute('aria-selected', 'false');
  tabBtn.tabIndex = -1;

  const numBadge = document.createElement('span');
  numBadge.className = 'tab-pill-num';
  numBadge.textContent = mm(num);
  const textSpan = document.createElement('span');
  textSpan.textContent = shortLabel;
  tabBtn.append(numBadge, textSpan);

  tabBtn.addEventListener('click', () => activateTab(idx, true));
  tablistEl.append(tabBtn);

  const panel = document.createElement('section');
  panel.id = panelId;
  panel.className = 'all-chakra-card';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tabId);
  panel.hidden = true;

  const head = document.createElement('div');
  head.className = 'all-chakra-head';
  const h2 = document.createElement('h2');
  h2.textContent = title;
  head.append(h2);
  if (detailHref) {
    const a = document.createElement('a');
    a.className = 'all-open-detail';
    a.href = detailHref;
    a.textContent = 'အသေးစိတ် ↗';
    head.append(a);
  }
  panel.append(head);

  resultsEl.append(panel);
  tabEntries.push({ tabBtn, panel });
  return panel;
}

function addKvGrid(panel, items) {
  const grid = document.createElement('div');
  grid.className = 'all-kv-grid';
  for (const [label, value, tone] of items) {
    const box = document.createElement('div');
    box.className = 'all-kv-item' + (tone === 'alert' ? ' is-alert' : tone === 'good' ? ' is-good' : '');
    const l = document.createElement('div');
    l.className = 'all-kv-label';
    l.textContent = label;
    const v = document.createElement('div');
    v.className = 'all-kv-value';
    v.textContent = value;
    box.append(l, v);
    grid.append(box);
  }
  panel.append(grid);
}

function addTable(panel, headers, rowsData) {
  const scroll = document.createElement('div');
  scroll.className = 'all-table-scroll';
  const table = document.createElement('table');
  table.className = 'all-mini-table';
  const thead = table.createTHead().insertRow();
  for (const h of headers) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = h;
    thead.append(th);
  }
  const tbody = table.createTBody();
  for (const row of rowsData) {
    const tr = tbody.insertRow();
    const cells = Array.isArray(row) ? row : row.cells;
    if (!Array.isArray(row) && row.hit) tr.className = 'is-hit';
    cells.forEach((val, idx) => {
      const el = idx === 0 ? document.createElement('th') : document.createElement('td');
      if (idx === 0) el.scope = 'row';
      el.textContent = val;
      tr.append(el);
    });
  }
  scroll.append(table);
  panel.append(scroll);
}

function addNote(panel, text) {
  const p = document.createElement('p');
  p.className = 'all-reading-text';
  p.textContent = text;
  panel.append(p);
}

function toneMap(t) {
  return t === 'good' ? 'good' : t === 'caution' ? 'alert' : '';
}

function renderAllChakras(birth, transitInstant, birthTown, transitTown, gender, partnerStarIdx, preserveTabIndex = 0) {
  tablistEl.replaceChildren();
  resultsEl.replaceChildren();
  tabEntries = [];

  const [, , bLat, bLon] = birthTown;
  const [trTownMm, , tLat, tLon] = transitTown;
  const birthInstant = birth.instant;
  const transitIsoDate = myanmarDateTime(transitInstant).slice(0, 10);
  const transitIsoDT = myanmarDateTime(transitInstant);

  // Shared core astronomical calculations (computed once!)
  const natalMoon27 = janmaAt(birthInstant);
  const natalSun27 = solarNakshatraAt(birthInstant);
  const transitMoon27 = janmaAt(transitInstant);
  const transitSun27 = solarNakshatraAt(transitInstant);
  const natalMoon28 = upagraha28At(birthInstant, true);
  const natalSun28 = upagraha28At(birthInstant, false);
  const transitMoon28 = upagraha28At(transitInstant, true);
  const transitSun28 = upagraha28At(transitInstant, false);
  const natalGuru28 = guruNakshatraAt(birthInstant, false);
  const transitGuru28 = guruNakshatraAt(transitInstant, false);
  const natalSnap = computeLattaSnapshot(birthInstant);
  const transitSnap = computeLattaSnapshot(transitInstant);
  const natalPanchang = panchangAt(birthInstant);
  const transitPanchang = panchangAt(transitInstant);
  const natalTithiLabel = natalPanchang.tithi === 14 ? 'လပြည့်တီထိ' : natalPanchang.tithi === 29 ? 'လကွယ်တီထိ' : tithiName(natalPanchang.tithi);
  const transitTithiLabel = transitPanchang.tithi === 14 ? 'လပြည့်တီထိ' : transitPanchang.tithi === 29 ? 'လကွယ်တီထိ' : tithiName(transitPanchang.tithi);

  const natalAngaSnap = computeAngaSnapshot(birthInstant);
  const transitAngaSnap = computeAngaSnapshot(transitInstant);

  let ageInfo = null;
  try {
    ageInfo = runningAgeAt(birth.isoDate, transitIsoDate);
  } catch {
    ageInfo = null;
  }

  let tabNum = 0;
  const nextTab = (id, shortLabel, title, href) => createTabPanel(id, ++tabNum, shortLabel, title, href);

  // 1. Suriya Chakra (သူရိယစက်)
  const suriyaCard = nextTab('suriya', 'သူရိယစက်', 'သူရိယစက်', '../index.html#suriya');
  const sNatalSlot = suriyaSlot(natalMoon27.index, natalSun27.index);
  const sNatalReg = suriyaRegions[suriyaSlots[sNatalSlot]];
  const sTransSlot = suriyaSlot(natalMoon27.index, transitSun27.index);
  const sTransReg = suriyaRegions[suriyaSlots[sTransSlot]];
  addKvGrid(suriyaCard, [
    ['မူလ နေစီး → မူလ ဇနမ', `${star27(natalSun27.index)} → ${star27(natalMoon27.index)} (${mm(sNatalSlot + 1)} လုံးမြောက်)\nဌာန — ${sNatalReg[0]}\n${sNatalReg[2]}`],
    ['ကောဇာ နေစီး → မူလ ဇနမ', `${star27(transitSun27.index)} → ${star27(natalMoon27.index)} (${mm(sTransSlot + 1)} လုံးမြောက်)\nဌာန — ${sTransReg[0]}\n${sTransReg[2]}`],
  ]);

  // 2. Guru Chakra (ဂုရုစက် · ၂၈ လုံးမူ)
  const guruCard = nextTab('guru', 'ဂုရုစက်', 'ဂုရုစက် (၂၈ လုံးမူ)', '../index.html#guru');
  const gNatalSlot = (natalMoon28.index - natalGuru28.index + 28) % 28;
  const gNatalReg = guruRegions[guruSlots[gNatalSlot]];
  const gTransSlot = (natalMoon28.index - transitGuru28.index + 28) % 28;
  const gTransReg = guruRegions[guruSlots[gTransSlot]];
  addKvGrid(guruCard, [
    ['မူလ ကြာသပတေး → မူလ ဇနမ', `${star28(natalGuru28.index)} → ${star28(natalMoon28.index)} (${mm(gNatalSlot + 1)} လုံးမြောက်)\nဌာန — ${gNatalReg[0]}\n${gNatalReg[2]}`],
    ['ကောဇာ ကြာသပတေး → မူလ ဇနမ', `${star28(transitGuru28.index)} → ${star28(natalMoon28.index)} (${mm(gTransSlot + 1)} လုံးမြောက်)\nဌာန — ${gTransReg[0]}\n${gTransReg[2]}`],
  ]);

  // 3 & 4. Upagraha 27 & 28
  function buildUpaSection(id, shortLabel, title, href, rules, names, nSun, tSun, nMoon, tMoon) {
    const card = nextTab(id, shortLabel, title, href);
    const len = names.length;
    const checks = [
      ['မူလနေစီး → မူလဇနမ', nSun, nMoon],
      ['ကောဇာနေစီး → မူလဇနမ', tSun, nMoon],
      ['မူလနေစီး → ကောဇာစန်း', nSun, tMoon],
      ['ကောဇာနေစီး → ကောဇာစန်း', tSun, tMoon],
    ];
    addKvGrid(card, checks.map(([label, sunIdx, moonIdx]) => {
      const dist = (moonIdx - sunIdx + len) % len;
      const hit = rules.find(([, off]) => off === dist);
      const text = `${names[sunIdx]} → ${names[moonIdx]} (${mm(dist + 1)} လုံးမြောက်)\n` +
        (hit ? `⚠ ${hit[0]} သင့်နေသည်` : '✓ ဥပဂြဟ မသင့်ပါ');
      return [label, text, hit ? 'alert' : 'good'];
    }));
  }
  buildUpaSection('upa27', 'ဥပဂြဟ (၂၇)', 'ဥပဂြဟ (၂၇) လုံးမူ', '../index.html#upagraha', upa27Rules, yatraNames, natalSun27.index, transitSun27.index, natalMoon27.index, transitMoon27.index);
  buildUpaSection('upa28', 'ဥပဂြဟ (၂၈)', 'ဥပဂြဟ (၂၈) လုံးမူ', '../index.html#upagraha28', upa28Rules, names28, natalSun28.index, transitSun28.index, natalMoon28.index, transitMoon28.index);

  // 5. Tripataki (တြိပတာကီစက်)
  const triCard = nextTab('tripataki', 'တြိပတာကီစက်', 'တြိပတာကီစက်', '../index.html#tripataki');
  if (ageInfo) {
    const tri = tripatakiForAge(natalMoon27.index, natalMoon28.index, ageInfo.running);
    const combos = tripatakiCombinationReadings(tri);
    addKvGrid(triCard, [
      ['ကေတုပတာကီစက် (ပထမလေးလ)', `${tripatakiPlanetNames[tri.ketuPataki.planet]}ဂြိုဟ် (${mm(tri.ketuPataki.planet)})\n${tripatakiSingleReadings[tri.ketuPataki.planet]}`],
      ['ကေတုစက် (ဒုတိယလေးလ)', `${tripatakiPlanetNames[tri.ketuChakra.planet]}ဂြိုဟ် (${mm(tri.ketuChakra.planet)})\n${tripatakiSingleReadings[tri.ketuChakra.planet]}`],
      ['ဂုရုစက် (တတိယလေးလ)', `${tripatakiPlanetNames[tri.guruChakra.planet]}ဂြိုဟ် (${mm(tri.guruChakra.planet)})\n${tripatakiSingleReadings[tri.guruChakra.planet]}`],
    ]);
    if (combos.length) {
      addNote(triCard, 'ပေါင်းစပ်အဟော — ' + combos.map(c => `${c.label} (${mm(c.planet)}): ${c.reading}`).join(' | '));
    }
  } else {
    addNote(triCard, 'တြိပတာကီစက် တွက်ရန် ကောဇာရက်စွဲသည် မွေးသက္ကရာဇ်ထက် နောက်ကျရမည်။');
  }

  // 6. Latta Chakra (လတ္တာစက်)
  const lattaCard = nextTab('latta', 'လတ္တာစက်', 'လတ္တာစက်', '../index.html#latta');
  const nLattaEval = evaluateLattaOnStar(natalMoon27.index, natalSnap);
  const tLattaEval = evaluateLattaOnStar(natalMoon27.index, transitSnap);
  const fmtLatta = ev => ev.lattaHits.length
    ? ev.lattaHits.map(p => `⚠ ${p.name} (${star27(p.starIndex)} မှ ${p.ruleText}) — ${p.janmaReading}`).join('\n')
    : '✓ လတ္တာသင့်နေသော ဂြိုဟ် မရှိပါ။';
  addKvGrid(lattaCard, [
    [`မူလဇာတာ → မူလဇနမ (${star27(natalMoon27.index)})`, fmtLatta(nLattaEval), nLattaEval.lattaHits.length ? 'alert' : 'good'],
    [`ကောဇာ → မူလဇနမ (${star27(natalMoon27.index)})`, fmtLatta(tLattaEval), tLattaEval.lattaHits.length ? 'alert' : 'good'],
  ]);

  // 7. Ekaggala Chakra (ဧကဂ္ဂလစက် · ၂၈ လုံးမူ)
  const ekaCard = nextTab('ekaggala', 'ဧကဂ္ဂလစက်', 'ဧကဂ္ဂလစက် (၂၈ လုံးမူ)', '../ketula/index.html');
  function ekaCompare(label, src, dst) {
    const a = ekaggalaPos(src);
    const b = ekaggalaPos(dst);
    const hit = ekaggalaOpposite(a.index) === b.index;
    const status = hit ? (a.pada + b.pada === 5 ? '⚠ နက္ခတ်နှင့် ပါဒထွင်း' : '⚠ နက္ခတ်ထွင်း') : '✓ သမသတ်ထွင်းမှု မရှိ';
    return [label, `${star28(a.index)} ပါဒ ${mm(a.pada)} ↔ ${star28(b.index)} ပါဒ ${mm(b.pada)}\n${status}`, hit ? 'alert' : 'good'];
  }
  const nSunEka = ekaggalaPos(natalSnap.byId.sun);
  const tSunEka = ekaggalaPos(transitSnap.byId.sun);
  addKvGrid(ekaCard, [
    ['မူလ တနင်္ဂနွေ အထွင်း', `${star28(nSunEka.index)} → ${star28(ekaggalaOpposite(nSunEka.index))} (ထွင်းပါဒ ${mm(5 - nSunEka.pada)})`],
    ['ကောဇာ တနင်္ဂနွေ အထွင်း', `${star28(tSunEka.index)} → ${star28(ekaggalaOpposite(tSunEka.index))} (ထွင်းပါဒ ${mm(5 - tSunEka.pada)})`],
    ekaCompare('မူလ တနင်္ဂနွေ ↔ မူလ တနင်္လာ', natalSnap.byId.sun, natalSnap.byId.moon),
    ekaCompare('မူလ တနင်္ဂနွေ ↔ ကောဇာ တနင်္လာ', natalSnap.byId.sun, transitSnap.byId.moon),
    ekaCompare('ကောဇာ တနင်္ဂနွေ ↔ မူလ တနင်္လာ', transitSnap.byId.sun, natalSnap.byId.moon),
    ekaCompare('ကောဇာ တနင်္ဂနွေ ↔ ကောဇာ တနင်္လာ', transitSnap.byId.sun, transitSnap.byId.moon),
  ]);

  // 8. Brahma Pata Chakra (ဗြဟ္မပါဋစက် · ၂၇ လုံးမူ)
  const brahmaCard = nextTab('brahma', 'ဗြဟ္မပါဋစက်', 'ဗြဟ္မပါဋစက် (၂၇ လုံးမူ)', '../brahma/index.html');
  const bCheck = (label, sunIdx, moonIdx) => {
    const d = suriyaSlot(moonIdx, sunIdx);
    const r = brahmaReadings[Math.floor(d / 3)];
    const good = r.includes('ချမ်းသာ') || r.includes('သားသမီး') || r.includes('တိုးတက်');
    return [label, `${star27(sunIdx)} → ${star27(moonIdx)} (${mm(d + 1)} လုံးမြောက်)\n${r}`, good ? 'good' : 'alert'];
  };
  addKvGrid(brahmaCard, [
    bCheck('မူလတနင်္ဂနွေ + မူလတနင်္လာ', natalSun27.index, natalMoon27.index),
    bCheck('မူလတနင်္ဂနွေ + ကောဇာတနင်္လာ', natalSun27.index, transitMoon27.index),
    bCheck('ကောဇာတနင်္ဂနွေ + ကောဇာတနင်္လာ', transitSun27.index, transitMoon27.index),
  ]);

  // 9. Rudra Nakshatra (ရုဒြနက္ခတ် · ၂၈ လုံးမူ)
  const rudraCard = nextTab('rudra', 'ရုဒြနက္ခတ်', 'ရုဒြနက္ခတ် (၂၈ လုံးမူ)', '../rudra/index.html');
  const rNatalTargets = rudraTargets(natalSun28.index, false);
  const rTransTargets = rudraTargets(transitSun28.index, false);
  const fmtRudra = (sunIdx, targets, moonIdx, moonLabel) => {
    const hit = targets.find(t => t.index === moonIdx);
    return `နေစီး — ${star28(sunIdx)}\nရုဒြ ၅ လုံး — ${targets.map(t => `${star28(t.index)} (${mm(t.ordinal)})`).join('၊ ')}\n` +
      (hit ? `⚠ ${moonLabel} (${star28(moonIdx)}) ရုဒြသင့်နေသည်` : `✓ ${moonLabel} ရုဒြမသင့်ပါ`);
  };
  addKvGrid(rudraCard, [
    ['မူလနေစီး → မူလဇနမ', fmtRudra(natalSun28.index, rNatalTargets, natalMoon28.index, 'မူလဇနမ'), rNatalTargets.some(t => t.index === natalMoon28.index) ? 'alert' : 'good'],
    ['ကောဇာနေစီး → မူလဇနမ', fmtRudra(transitSun28.index, rTransTargets, natalMoon28.index, 'မူလဇနမ'), rTransTargets.some(t => t.index === natalMoon28.index) ? 'alert' : 'good'],
    ['ကောဇာနေစီး → ကောဇာစန်း', fmtRudra(transitSun28.index, rTransTargets, transitMoon28.index, 'ကောဇာစန်း'), rTransTargets.some(t => t.index === transitMoon28.index) ? 'alert' : 'good'],
  ]);

  // 10. Hidden Chakra (လျှို့ဝှက်အပ်သောစက်)
  const hiddenCard = nextTab('hidden', 'လျှို့ဝှက်အပ်သောစက်', 'လျှို့ဝှက်အပ်သောစက်', '../hidden-chakra/index.html');
  const hNatalRegs = hiddenChartRegions(natalSun27.index);
  const hNatalMatch = hNatalRegs.find(r => r.stars.includes(natalMoon27.index));
  const hTransRegs = hiddenChartRegions(transitSun27.index);
  const hTransMatch = hTransRegs.find(r => r.stars.includes(natalMoon27.index));
  addKvGrid(hiddenCard, [
    ['မူလ နေစီး → မူလ စန်းစီး', `${star27(natalSun27.index)} → ${star27(natalMoon27.index)} (${mm(suriyaSlot(natalMoon27.index, natalSun27.index) + 1)} လုံးမြောက်)\nဌာန — ${hNatalMatch.name}\n${hNatalMatch.reading}`],
    ['ကောဇာ နေစီး → မူလ စန်းစီး', `${star27(transitSun27.index)} → ${star27(natalMoon27.index)} (${mm(suriyaSlot(natalMoon27.index, transitSun27.index) + 1)} လုံးမြောက်)\nဌာန — ${hTransMatch.name}\n${hTransMatch.reading}`],
  ]);

  // 11. Rikta & Punna (ရိတ္တာနှင့် ပုဏ္ဏာ)
  const riktaCard = nextTab('rikta', 'ရိတ္တာနှင့် ပုဏ္ဏာ', 'ရိတ္တာနှင့် ပုဏ္ဏာ', '../rikta/index.html');
  addTable(riktaCard, ['အမျိုးအစား', 'မူလ', 'ကောဇာ'], [
    ['စန်းစီးနက္ခတ်', `${star27(natalPanchang.nakshatra)} · ${riktaGroups[natalPanchang.nakshatra % 2]}`, `${star27(transitPanchang.nakshatra)} · ${riktaGroups[transitPanchang.nakshatra % 2]}`],
    ['စန်းစီးရာသီ', `${rashiNames[Math.floor(natalPanchang.moon.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(natalPanchang.moon.longitude / 30) % 2]}`, `${rashiNames[Math.floor(transitPanchang.moon.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(transitPanchang.moon.longitude / 30) % 2]}`],
    ['နေစီးရာသီ', `${rashiNames[Math.floor(natalPanchang.sun.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(natalPanchang.sun.longitude / 30) % 2]}`, `${rashiNames[Math.floor(transitPanchang.sun.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(transitPanchang.sun.longitude / 30) % 2]}`],
    ['တီထိ', `${natalTithiLabel} · ${riktaGroups[tithiGroup(natalPanchang.tithi)]}`, `${transitTithiLabel} · ${riktaGroups[tithiGroup(transitPanchang.tithi)]}`],
  ]);

  // 12. Kumbha Chakra (ကုမ္ဘစက်)
  const kumbhaCard = nextTab('kumbha', 'ကုမ္ဘစက်', 'ကုမ္ဘစက်', '../kumbha/index.html');
  const kGroup = (val, base, size) => riktaGroups[((val - base + size) % size) % 2];
  addTable(
    kumbhaCard,
    ['ဂြိုဟ်', 'မူလစီးနက္ခတ်', 'ကောဇာစီး · အုပ်စု', 'ကောဇာစန်း · အုပ်စု', 'မူလဇနမ · အုပ်စု'],
    natalSnap.planets.map(p => {
      const base = p.starIndex;
      const tStar = transitSnap.byId[p.id].starIndex;
      return [
        p.name,
        star27(base),
        `${star27(tStar)} · ${kGroup(tStar, base, 27)}`,
        `${star27(transitMoon27.index)} · ${kGroup(transitMoon27.index, base, 27)}`,
        `${star27(natalMoon27.index)} · ${kGroup(natalMoon27.index, base, 27)}`,
      ];
    })
  );

  // 13. Chandra Chakra (စန္ဒြစက်)
  const chandraCard = nextTab('chandra', 'စန္ဒြစက်', 'စန္ဒြစက်', '../chandra/index.html');
  const chandraItems = [];
  try {
    const annualAnchorTime = new Date(calculateAnchor(4, transitIsoDT).instant);
    const annualAnchor = janmaAt(annualAnchorTime).index;
    const annualReg = chandraRegions(annualAnchor).find(r => r.stars.includes(natalMoon27.index));
    chandraItems.push(['နှစ်စဉ် စန္ဒြစက်', `အခြေခံ — ${star27(annualAnchor)}\nမူလဇနမ ကျရာဌာန — ${annualReg.name}\n${annualReg.reading}`]);
  } catch { /* skip */ }
  try {
    const natalAnchorTime = fullMoonSunrise(birth.isoDateTime, bLat, bLon);
    const natalAnchor = janmaAt(natalAnchorTime).index;
    const natalReg = chandraRegions(natalAnchor).find(r => r.stars.includes(natalMoon27.index));
    chandraItems.push(['မူလ လပြည့်နေထွက် စန္ဒြစက်', `အခြေခံ — ${star27(natalAnchor)}\nမူလဇနမ ကျရာဌာန — ${natalReg.name}\n${natalReg.reading}`]);
  } catch { /* skip */ }
  try {
    const monthlyAnchorTime = fullMoonSunrise(transitIsoDT, tLat, tLon);
    const monthlyAnchor = janmaAt(monthlyAnchorTime).index;
    const monthlyReg = chandraRegions(monthlyAnchor).find(r => r.stars.includes(natalMoon27.index));
    chandraItems.push(['လစဉ် ကောဇာ စန္ဒြစက်', `အခြေခံ — ${star27(monthlyAnchor)}\nမူလဇနမ ကျရာဌာန — ${monthlyReg.name}\n${monthlyReg.reading}`]);
  } catch { /* skip */ }
  if (chandraItems.length) addKvGrid(chandraCard, chandraItems);

  // 14. Dasha Yoga (ဒဿယောဂစက်)
  const dashaCard = nextTab('dashayoga', 'ဒဿယောဂစက်', 'ဒဿယောဂစက်', '../index.html#dashayoga');
  const dNatal = evaluateDashaYogaAt(birthInstant);
  const dNatalToTrans = evaluateDashaYogaAt(transitInstant, natalSun27.index);
  const dTrans = evaluateDashaYogaAt(transitInstant);
  const fmtDasha = res => {
    const isAlert = res.status === 'severe' || res.status === 'fault';
    const msg = res.status === 'ravi_yoga' ? '✦ ရဝိယုဂ် နိုင်သည် (အပြစ်မသင့်)'
      : res.status === 'clear' ? `✓ အကြွင်း ${mm(res.remainder)} · အပြစ်မရှိ`
      : res.status === 'cancelled' ? `✓ အကြွင်း ${mm(res.remainder)} (${res.reading}) · သောမဂြိုဟ် ဖြေဖျောက်ပြီး`
      : `⚠ အကြွင်း ${mm(res.remainder)} · ${res.reading}`;
    return [`${star27(res.sun27Index)} + ${star27(res.moon27Index)}\n${msg}`, isAlert ? 'alert' : 'good'];
  };
  const [dnTxt, dnTone] = fmtDasha(dNatal);
  const [dntTxt, dntTone] = fmtDasha(dNatalToTrans);
  const [dtTxt, dtTone] = fmtDasha(dTrans);
  addKvGrid(dashaCard, [
    ['မူလနေ + မူလလ', dnTxt, dnTone],
    ['မူလနေ + ကောဇာလ', dntTxt, dntTone],
    ['ကောဇာနေ + ကောဇာလ', dtTxt, dtTone],
  ]);

  // 15. Jamitra & Samghatika (ဇာမိတြနက္ခတ်)
  const jamitraCard = nextTab('jamitra', 'ဇာမိတြနက္ခတ်', 'ဇာမိတြ နှင့် သံဃာဋိကနက္ခတ်', '../index.html#jamitra');
  const jRes = evaluateNatalJamitra(birthInstant, bLat, bLon, transitInstant);
  const trLagna = lagnaNakshatraAt(transitInstant, tLat, tLon);
  const trJamitraIdx = (trLagna.index + 11) % 27;
  addKvGrid(jamitraCard, [
    ['မူလ ဇာမိတြ (လဂ်မှ ၁၂ လုံးမြောက်)', `${star27(jRes.natalJamitraIndex)}\nမူလဂြိုဟ် — ${jRes.natalOnJamitra.map(p => p.name).join('၊ ') || 'မရှိ'}\nကောဇာဂြိုဟ် — ${jRes.transitOnJamitra.map(p => p.name).join('၊ ') || 'မရှိ'}`, jRes.hasNatalDosha ? 'alert' : 'good'],
    ['မူလ သံဃာဋိက (စန်းမှ ၁၆ လုံးမြောက်)', `${star27(jRes.natalSamghatikaIndex)}\nမူလဂြိုဟ် — ${jRes.natalOnSamghatika.map(p => p.name).join('၊ ') || 'မရှိ'}\nကောဇာဂြိုဟ် — ${jRes.transitOnSamghatika.map(p => p.name).join('၊ ') || 'မရှိ'}`],
    [`ကောဇာ လဂ် ဇာမိတြ (${trTownMm})`, `ကောဇာလဂ် — ${star27(trLagna.index)}\nကောဇာ ဇာမိတြ — ${star27(trJamitraIdx)}\nကောဇာစန်း တိုက်ဆိုင်မှု — ${transitMoon27.index === trJamitraIdx ? '✦ တိုက်ဆိုင်နေသည်' : 'မတိုက်ဆိုင်ပါ'}`],
  ]);

  // 16. Meinmamyat Chakra (မိန်းမမြတ်စက်)
  const mmCard = nextTab('meinmamyat', 'မိန်းမမြတ်စက်', 'မိန်းမမြတ်စက်', '../index.html#meinmamyat');
  const mmNatal = evaluateMeinmamyatAt(birthInstant);
  const mmN2T = evaluateMeinmamyatAt(transitInstant, natalSun27.index);
  const mmTrans = evaluateMeinmamyatAt(transitInstant);
  const mmPair = findMeinmamyatPair(natalSun27.index, natalMoon27.index);
  addKvGrid(mmCard, [
    ['မူလနေ + မူလစန်း', `${mmNatal.activeBox.direction} — ${mmNatal.activeBox.reading}`, mmNatal.activeBox.good ? 'good' : 'alert'],
    ['မူလနေ + ကောဇာစန်း', `${mmN2T.activeBox.direction} — ${mmN2T.activeBox.reading}`, mmN2T.activeBox.good ? 'good' : 'alert'],
    ['ကောဇာနေ + ကောဇာစန်း', `${mmTrans.activeBox.direction} — ${mmTrans.activeBox.reading}`, mmTrans.activeBox.good ? 'good' : 'alert'],
  ]);
  if (mmPair) {
    addNote(mmCard, `မူလနေ+စန်း နက္ခတ် ၂၃ တွဲ တိုက်ဆိုင်မှု (အမှတ် ${mm(mmPair.number)}) — ${mmPair.reading}`);
  }
  if (partnerStarIdx !== null) {
    const pPair = findMeinmamyatPair(natalMoon27.index, partnerStarIdx);
    addNote(mmCard, pPair
      ? `ဒုတိယလူ (${star27(partnerStarIdx)}) နှင့် ၂၃ တွဲ တိုက်ဆိုင်မှု (အမှတ် ${mm(pPair.number)}) — ${pPair.reading}`
      : `မိမိဇနမ (${star27(natalMoon27.index)}) နှင့် ဒုတိယလူ (${star27(partnerStarIdx)}) သည် နက္ခတ် ၂၃ တွဲစာရင်းတွင် မပါဝင်ပါ။`);
  }

  // 17. Tara 9 (တာရာကိုးပါးစက်)
  const taraCard = nextTab('tara9', 'တာရာကိုးပါးစက်', 'တာရာကိုးပါးစက်', '../tara-9/index.html');
  const taraIdx = ((transitMoon27.index - natalMoon27.index + 27) % 27) % 9;
  const taraCycle = Math.floor(((transitMoon27.index - natalMoon27.index + 27) % 27) / 9);
  const cycleNames = ['ဇနမ (ရုပ်ပိုင်း)', 'အနုဇနမ (စိတ်ပိုင်း)', 'တြိဇနမ (ဝိညာဉ်ပိုင်း)'];
  const [taraTitle, taraDesc, taraTone] = taraNames[taraIdx];
  addKvGrid(taraCard, [
    ['လက်ရှိ ကောဇာစန်း တာရာ', `${star27(transitMoon27.index)} → ${taraTitle} · ${cycleNames[taraCycle]}\n${taraDesc}`, taraTone === 'good' ? 'good' : 'alert'],
  ]);
  addTable(
    taraCard,
    ['တာရာ', 'ဇနမ', 'အနုဇနမ', 'တြိဇနမ'],
    taraNames.map(([tName], idx) => ({
      hit: idx === taraIdx,
      cells: [
        tName,
        star27((natalMoon27.index + idx) % 27),
        star27((natalMoon27.index + idx + 9) % 27),
        star27((natalMoon27.index + idx + 18) % 27),
      ],
    }))
  );

  // 18. Wish Direction (ဆုတောင်းပြည့် အရပ်မျက်နှာ)
  const wishCard = nextTab('wish', 'ဆုတောင်းပြည့် အရပ်', 'ဆုတောင်းပြည့် အရပ်မျက်နှာ', '../index.html#wish');
  const wishInfo = wishDirectionForNakshatra(transitMoon27.index);
  addKvGrid(wishCard, [
    [`မိမိအတွက် (${star27(transitMoon27.index)})`, wishInfo.selfText, 'good'],
    ['သူတစ်ပါးကို ဆုပေးရန် (မိမိအတွက်လည်းရ)', wishInfo.blessingText, 'good'],
  ]);

  // 19. Janma Nakshatra Groups (ဇနမနက္ခတ် ဆက်စပ်နက္ခတ်များ)
  const janmaCard = nextTab('janma', 'ဇနမနက္ခတ်', 'ဇနမနက္ခတ် ဆက်စပ်နက္ခတ်များ', '../janma-nakshatra/index.html');
  addTable(
    janmaCard,
    ['အုပ်စု', 'သက်ဆိုင်ရာ နက္ခတ်များ'],
    janmaGroups.map(([gName, ordinals]) => [
      gName,
      ordinals.map(ord => `${star27(relativeStarIndex(natalMoon27.index, ord))} (${mm(ord)})`).join('၊ '),
    ])
  );

  // 20. Kalanala & Rahu Kalanala (ကာလာနလ နှင့် ရာဟုကာလာနလ)
  const kalaCard = nextTab('kalanala', 'ကာလာနလ နှင့် ရာဟု', 'ကာလာနလ နှင့် ရာဟုကာလာနလစက်', '../kalanala/index.html');
  const kalaItems = [];
  try {
    const anchorInfo = calculateAnchor(0, transitIsoDT);
    const rotated = rotateStars(anchorInfo.anchor);
    const gudaHit = rotated.find(item => item.star === natalMoon28.index);
    const [gName, gReading] = kalanalaGroups[gudaHit.group];
    kalaItems.push(['ဂူဍကာလာနလစက် (မူလဇနမ)', `စမှတ် — ${star28(anchorInfo.anchor)}\nဌာန — ${gName}\n${gReading}`]);

    const c14SlotIdx = (natalMoon28.index - anchorInfo.anchor + 28) % 28;
    const c14Grp = fourteenSlots[c14SlotIdx];
    kalaItems.push(['စတုဒ္ဒဿဂူဍကာလာနလစက်', `ဌာန — ${fourteenGroups[c14Grp]}\n${fourteenReadings[c14Grp]}`]);
  } catch { /* skip */ }
  try {
    const bhumi = calculateBhumi(transitIsoDT);
    const dir = bhumiDirectionOf(natalMoon28.index, bhumi.anchor);
    kalaItems.push(['ကာလရေခါ ဘူမိစက်', `စမှတ် — ${star28(bhumi.anchor)}\nမူလဇနမ အရပ် — ${dir.name} (${dir.reading || ''})`]);
  } catch { /* skip */ }
  try {
    const rahuNatal28 = ekaggalaPos(natalSnap.byId.rahu).index;
    const rahuPlace = rahuPlacement(rahuNatal28, natalMoon28.index);
    const dwiLabel = rahuSections.dwi.find(s => s.key === rahuPlace.dwi)?.name || rahuPlace.dwi;
    const shadLabel = rahuSections.shad.find(s => s.key === rahuPlace.shad)?.name || rahuPlace.shad;
    const dasaLabel = rahuSections.dasa.find(s => s.key === rahuPlace.dasa)?.name || rahuPlace.dasa;
    kalaItems.push(['ရာဟုကာလာနလစက် (မူလရာဟု → မူလဇနမ)', `မူလရာဟု — ${star28(rahuNatal28)}\nဒွိ — ${dwiLabel} · ဆ — ${shadLabel} · ဒသ — ${dasaLabel}`]);
  } catch { /* skip */ }
  if (kalaItems.length) addKvGrid(kalaCard, kalaItems);

  // 21. Tithi-Set (တိထိစက်)
  const tithiCard = nextTab('tithi', 'တိထိစက်', 'တိထိစက် (မူလ နှင့် ကောဇာ)', '../tithi-set/index.html');
  const nTithi = readTithi(birthInstant.getTime());
  const tTithi = readTithi(transitInstant.getTime());
  const nTGrp = tithiGroups[nTithi.group];
  const tTGrp = tithiGroups[tTithi.group];
  addKvGrid(tithiCard, [
    ['မူလ ဇာတိတိထိ', `${tithiLabel(nTithi.index)} · ${nTGrp.name} (${nTGrp.direction} · ${nTGrp.color})\nနတ် — ${nTithi.remedy.deity || '—'}\nအစီအရင် — ${nTithi.remedy.arrangement} · ယတြာ — ${nTithi.remedy.yadaya}\nအကျိုး — ${nTithi.remedy.benefit}`],
    ['ကောဇာ ရောက်ဆဲတိထိ', `${tithiLabel(tTithi.index)} · ${tTGrp.name} (${tTGrp.direction} · ${tTGrp.color})\nယုဂ် — ${tTithi.yugs.map(y => y.name).join('၊ ') || 'မရှိ'}\nအထူးတိထိ — ${tTithi.specialTithis.map(s => s.name).join('၊ ') || 'မရှိ'}`, tTithi.specialTithis.length ? 'good' : ''],
    ['ကောဇာ တိထိအစီအရင် / ယတြာ', `အစီအရင် — ${tTithi.remedy.arrangement}\nယတြာ — ${tTithi.remedy.yadaya}\nအကျိုး — ${tTithi.remedy.benefit}`],
  ]);

  // 22. Nadika, Panchang & Akha (နာဒီကာ၊ ပဉ္စာင်္ဂ နှင့် အခါပဒေသာ)
  const nadikaCard = nextTab('nadika', 'နာဒီကာ / အခါ', `နာဒီကာ၊ ပဉ္စာင်္ဂ နှင့် အခါပဒေသာ (${trTownMm})`, '../index.html#akha');
  try {
    const trP = mstParts(transitInstant);
    const sol = solarTimes(transitIsoDate, tLat, tLon);
    const curMin = trP.hour24 * 60 + trP.minute + trP.second / 60;
    const isDay = curMin >= sol.sunrise && curMin < sol.sunset;
    const period = isDay ? 'day' : 'night';
    const anchor = isDay ? sol.sunrise : sol.sunset;
    const limit = isDay ? sol.sunset : sol.sunrise + 1440;
    const adjMin = !isDay && curMin < sol.sunrise ? curMin + 1440 : curMin;
    const wins = windowsFor(anchor, limit, 'equal');
    const activeWin = wins.find(w => adjMin >= w.start && adjMin < w.end) || wins[0];
    const ruler = getRuler(trP.weekday, activeWin.number, period);
    const akhaList = akhaMatches(trP.weekday, transitPanchang.tithi, transitPanchang.nakshatra, transitMoon28.index === 21);

    addKvGrid(nadikaCard, [
      ['နေထွက် / နေဝင်', `နေထွက် — ${fmtMins(sol.sunrise)}\nနေဝင် — ${fmtMins(sol.sunset)}`],
      ['လက်ရှိ နာဒီကာ (၃၀ ပိုင်း)', `${isDay ? 'နေ့' : 'ည'} အပိုင်း ${mm(activeWin.number)} (${fmtMins(activeWin.start)} – ${fmtMins(activeWin.end)})\nစိုးမိုးဂြိုဟ် — ${ruler}`],
      ['ပဉ္စာင်္ဂ (ကောဇာ)', `တီထိ — ${transitTithiLabel}\nနက္ခတ် — ${star27(transitPanchang.nakshatra)}\nစန်းရာသီ — ${rashiNames[Math.floor(transitPanchang.moon.longitude / 30)]}ရာသီ`],
      ['အခါပဒေသာ ယုဂ်များ', akhaList.length ? akhaList.map(a => `${a.name} (${a.type === 'good' ? 'ကောင်း' : 'သတိပြု'})`).join('\n') : 'အထူးယုဂ် မရှိပါ'],
    ]);
  } catch {
    addNote(nadikaCard, 'နေထွက်/နေဝင် တွက်ချက်မှု မရရှိနိုင်ပါ။');
  }

  // 23. Chandra Story (စန္ဒြဇာတ်လမ်း)
  const csCard = nextTab('chandra-story', 'စန္ဒြဇာတ်လမ်း', 'စန္ဒြဇာတ်လမ်း (အဝတ္ထာန် · ဝေလာ · ကြိယာ)', '../chandra-story/index.html');
  const nCs = computeChandraSnapshot(birthInstant);
  const tCs = computeChandraSnapshot(transitInstant);
  addKvGrid(csCard, [
    ['မူလ ရာသီ အဝတ္ထာန် (၁၂ ပုံ)', `${nCs.rashiName} · အပိုင်း ${mm(nCs.rashiAvastha.partNumber)} — ${nCs.rashiAvastha.item.name}\n${nCs.rashiAvastha.item.effect}`, toneMap(nCs.rashiAvastha.item.tone)],
    ['မူလ နက္ခတ် အဝတ္ထာန် (၁၂ ပုံ)', `${nCs.nakName} — ${nCs.nakAvastha.item.name}\n${nCs.nakAvastha.item.effect}`, toneMap(nCs.nakAvastha.item.tone)],
    ['မူလ စန္ဒြဝေလာ (၃၆ ပုံ)', `${nCs.vela.item.name}\n${nCs.vela.item.effect}`, toneMap(nCs.vela.item.tone)],
    ['မူလ စန္ဒြကြိယာ (၆၀ ပုံ)', `${nCs.kriya.item.name}\n${nCs.kriya.item.effect}`, toneMap(nCs.kriya.item.tone)],
    ['ကောဇာ ရာသီ/နက္ခတ် အဝတ္ထာန်', `ရာသီ — ${tCs.rashiAvastha.item.name} (${tCs.rashiAvastha.item.effect})\nနက္ခတ် — ${tCs.nakAvastha.item.name} (${tCs.nakAvastha.item.effect})`],
    ['ကောဇာ စန္ဒြဝေလာ / ကြိယာ', `ဝေလာ — ${tCs.vela.item.name} (${tCs.vela.item.effect})\nကြိယာ — ${tCs.kriya.item.name} (${tCs.kriya.item.effect})`],
  ]);

  // 24. Suriya Nakshatra & Ritual (တနင်္ဂနွေမှ ယူသော နက္ခတ်များ နှင့် အစီအရင်)
  const snRitCard = nextTab('suriya-nak', 'တနင်္ဂနွေ အစီအရင်', 'တနင်္ဂနွေမှ ယူသော နက္ခတ်များ နှင့် အစီအရင်', '../suriya-nakshatra/index.html');
  const nSunDer = computeSunDerivedNakshatras(natalSun27.index, natalMoon27.index);
  const tSunDer = computeSunDerivedNakshatras(transitSun27.index, transitMoon27.index);
  const tSunRit = computeSunRitual(transitSun27.index, transitMoon27.index, transitInstant, false);
  addKvGrid(snRitCard, [
    ['မူလ (ပထမ/ဒုတိယကဏ္ဍ)', `ပထမကဏ္ဍ — ${nSunDer.part1.moon.label}\nဒုတိယကဏ္ဍ — ${nSunDer.part2.moon.label}\nတတိယကဏ္ဍ စိုးမိုးဂြိုဟ် — ${nSunDer.part3MoonRuler.planetName}`, toneMap(nSunDer.part2.moon.tone)],
    ['ကောဇာ (ပထမ/ဒုတိယကဏ္ဍ)', `ပထမကဏ္ဍ — ${tSunDer.part1.moon.label}\nဒုတိယကဏ္ဍ — ${tSunDer.part2.moon.label}${tSunDer.isRaviYoga ? '\n✦ ရဝိယုဂ် (၄ လုံးမြောက်)' : ''}`, toneMap(tSunDer.part2.moon.tone)],
    ['ကောဇာ တနင်္ဂနွေ အစီအရင်', `စိုးမိုးဂြိုဟ် — ${tSunRit.activeGroup.planetName} (${tSunRit.activeGroup.starNames.join('၊ ')})\nအကျိုး — ${tSunRit.activeGroup.benefit}\nကာလ — ${tSunRit.activeGroup.moonStart ? formatRange(tSunRit.activeGroup.moonStart, tSunRit.activeGroup.moonEnd) : '—'}`],
  ]);

  // 25. Kama Shastra (ကာမသျှတ္တရကျမ်း)
  const kamaCard = nextTab('kama', 'ကာမသျှတ္တရကျမ်း', 'ကာမသျှတ္တရကျမ်း', '../kama/index.html');
  const selfKamaGrp = kamaGroups.find(g => g.stars.includes(natalMoon27.index));
  if (partnerStarIdx !== null) {
    const kRes = compareKamaStars(natalMoon27.index, partnerStarIdx);
    addKvGrid(kamaCard, [
      ['မိမိ စန်းစီးနက္ခတ်', `${star27(natalMoon27.index)} · ${kRes.first.name}အုပ်စု`],
      ['ဒုတိယလူ စန်းစီးနက္ခတ်', `${star27(partnerStarIdx)} · ${kRes.second.name}အုပ်စု`],
    ]);
    addNote(kamaCard, kRes.reading);
  } else {
    addKvGrid(kamaCard, [
      ['မိမိ စန်းစီးနက္ခတ် အုပ်စု', `${star27(natalMoon27.index)} · ${selfKamaGrp.name}အုပ်စု`],
    ]);
    addNote(kamaCard, 'နှစ်ဦးယှဉ်တွက်ရန် အချက်အလက် ပြန်ပြင်ပြီး "ထပ်ဆောင်း အချက်အလက်များ" ထဲတွင် ဒုတိယလူ စန်းစီးနက္ခတ်ကို ရွေးထည့်နိုင်ပါသည်။');
  }

  // --- 12 CHAKRAS FROM နက္ခတ္တ ---

  // 26. Nakshatra Anga Phala (နက္ခတ္တ အင်္ဂဖလ)
  const apCard = nextTab('angaphala', 'နက္ခတ္တ အင်္ဂဖလ', 'နက္ခတ္တ အင်္ဂဖလ နှင့် ၂၇ ရက်စာ', '../nakshatra-angaphala/index.html#angaphala');
  const apNatal = computeAngaPhalaForSnapshot(natalAngaSnap, natalMoon27.index, false);
  const apTransit = computeAngaPhalaForSnapshot(transitAngaSnap, natalMoon27.index, false);
  const apCycles = computeJanmaMoonCycles(natalMoon27.index, transitInstant, 1);
  addKvGrid(apCard, [
    ['၂၇ ရက်စာ အတိုဟောနည်း', `${apCycles.active.entryForecast.dayName} (${formatRange(apCycles.active.entry, apCycles.active.exit)})\n${apCycles.active.entryForecast.effect}`, toneMap(apCycles.active.entryForecast.tone)],
  ]);
  const apTransById = Object.fromEntries(apTransit.map(x => [x.id, x]));
  addTable(
    apCard,
    ['ဂြိုဟ်', 'မူလ အင်္ဂဖလ', 'ကောဇာ အင်္ဂဖလ'],
    apNatal.map(nItem => {
      const tItem = apTransById[nItem.id];
      return [
        `${nItem.symbol} ${nItem.name}`,
        nItem.id === 'moon' ? `ဇနမနက္ခတ် (${nItem.nakName})` : `${mm(nItem.count)} လုံး · ${nItem.anga.main.part} — ${nItem.anga.main.effect}`,
        `${mm(tItem.count)} လုံး · ${tItem.anga.main.part} — ${tItem.anga.main.effect}`,
      ];
    })
  );

  // 27. Natal Moon to Natal & Transit Planets (မူလစန်းနှင့် မူလ/ကောဇာ ဂြိုဟ်များ)
  const mpCard = nextTab('moonplanets', 'မူလစန်း+ဂြိုဟ်များ', 'မူလစန်းနှင့် မူလ/ကောဇာ ဂြိုဟ်များ (ဘာဝ ၁၂ ပါး)', '../nakshatra-angaphala/index.html#moonplanets');
  const moonRashi = natalAngaSnap.moon.rashiIndex;
  addTable(
    mpCard,
    ['ဂြိုဟ်', 'မူလဂြိုဟ် (ဘာဝ)', 'ကောဇာဂြိုဟ် (ဘာဝ)'],
    TRANSIT_MOON_PLANET_ORDER.map(id => {
      const tP = transitAngaSnap.planets.find(p => p.id === id);
      const tH = ((tP.rashiIndex - moonRashi + 12) % 12) + 1;
      const tR = lookupTransitMoonBhava(id, tH);
      let nCell = `မူလစန်း (၁ တန့်) · ${natalAngaSnap.moon.rashiName}`;
      if (MOON_PLANET_ORDER.includes(id)) {
        const nP = natalAngaSnap.planets.find(p => p.id === id);
        const nH = ((nP.rashiIndex - moonRashi + 12) % 12) + 1;
        const nR = lookupMoonBhava(id, nH);
        nCell = `${nR.bhavaName} (${mm(nH)} တန့်) — ${nR.text}`;
      }
      return [`${tP.symbol} ${tP.name}`, nCell, `${tR.bhavaName} (${mm(tH)} တန့်) — ${tR.text}`];
    })
  );

  // 28. Mars Nakshatra (အင်္ဂါစီး နက္ခတ်)
  const marsCard = nextTab('marsnak', 'အင်္ဂါစီး နက္ခတ်', 'အင်္ဂါစီး နက္ခတ်', '../nakshatra-angaphala/index.html#marsnak');
  const nMars = natalAngaSnap.planets.find(p => p.id === 'mars');
  const tMars = transitAngaSnap.planets.find(p => p.id === 'mars');
  const mNN = computeMarsNakshatra(nMars.nakIndex, natalMoon27.index);
  const mNT = computeMarsNakshatra(nMars.nakIndex, transitMoon27.index);
  const mTT = computeMarsNakshatra(tMars.nakIndex, transitMoon27.index);
  addKvGrid(marsCard, [
    ['မူလအင်္ဂါ + မူလစန်း', `${mNN.marsNakName} → ${mNN.moonNakName} (${mm(mNN.count)} လုံး · ${mNN.activeGroup.label})\n${mNN.activeGroup.effect}`, toneMap(mNN.activeGroup.tone)],
    ['မူလအင်္ဂါ + ကောဇာစန်း', `${mNT.marsNakName} → ${mNT.moonNakName} (${mm(mNT.count)} လုံး · ${mNT.activeGroup.label})\n${mNT.activeGroup.effect}`, toneMap(mNT.activeGroup.tone)],
    ['ကောဇာအင်္ဂါ + ကောဇာစန်း', `${mTT.marsNakName} → ${mTT.moonNakName} (${mm(mTT.count)} လုံး · ${mTT.activeGroup.label})\n${mTT.activeGroup.effect}`, toneMap(mTT.activeGroup.tone)],
  ]);

  // 29. Saturn Nakshatra (စနေကနေ ယူတဲ့ နက္ခတ်)
  const satCard = nextTab('saturnnak', 'စနေယူ နက္ခတ်', 'စနေကနေ ယူတဲ့ နက္ခတ်', '../nakshatra-angaphala/index.html#saturnnak');
  const nSat = natalAngaSnap.planets.find(p => p.id === 'saturn');
  const tSat = transitAngaSnap.planets.find(p => p.id === 'saturn');
  const sTrans = computeSaturnNakshatra(tSat.nakIndex, natalMoon27.index);
  const sNatal = computeSaturnNakshatra(nSat.nakIndex, natalMoon27.index);
  addKvGrid(satCard, [
    ['ကောဇာစနေ → မူလဇနမ', `${sTrans.saturnNakName} → ${sTrans.janmaNakName} (${mm(sTrans.count)} လုံး · ${sTrans.activeGroup.durationLabel})\n${sTrans.activeGroup.effect}`, toneMap(sTrans.activeGroup.tone)],
    ['မူလစနေ → မူလဇနမ', `${sNatal.saturnNakName} → ${sNatal.janmaNakName} (${mm(sNatal.count)} လုံး · ${sNatal.activeGroup.durationLabel})\n${sNatal.activeGroup.effect}`, toneMap(sNatal.activeGroup.tone)],
  ]);

  // 30. Pathi Rahu Chakra (ပထိ ရာဟုစက်)
  const prCard = nextTab('pathirahu', 'ပထိ ရာဟုစက်', 'ပထိ ရာဟုစက် (၂၈ လုံးမူ)', '../nakshatra-angaphala/index.html#pathirahu');
  const nPr = computePathiRahu(natalAngaSnap);
  const tPr = computePathiRahu(transitAngaSnap);
  addKvGrid(prCard, [
    ['မူလ — တနင်္ဂနွေ + တနင်္လာ (ဒုတိယနည်း)', `${nPr.sun.group.shortName} (${nPr.sun.nak28.name}) + ${nPr.moon.group.shortName} (${nPr.moon.nak28.name})\n${nPr.method2.text}`, toneMap(nPr.method2.tone)],
    ['ကောဇာ — တနင်္ဂနွေ + တနင်္လာ (ဒုတိယနည်း)', `${tPr.sun.group.shortName} (${tPr.sun.nak28.name}) + ${tPr.moon.group.shortName} (${tPr.moon.nak28.name})\n${tPr.method2.text}`, toneMap(tPr.method2.tone)],
    ['မူလ ရာဟု / ကိတ် (ပထမနည်း)', `ရာဟု — ${nPr.rahu.nak28.name} (${nPr.rahu.group.name}): ${nPr.rahu.group.rahuEffect}\nကိတ် — ${nPr.ketu.nak28.name} (${nPr.ketu.group.name}): ${nPr.ketu.group.ketuEffect}`],
    ['ကောဇာ ရာဟု / ကိတ် (ပထမနည်း)', `ရာဟု — ${tPr.rahu.nak28.name} (${tPr.rahu.group.name}): ${tPr.rahu.group.rahuEffect}\nကိတ် — ${tPr.ketu.nak28.name} (${tPr.ketu.group.name}): ${tPr.ketu.group.ketuEffect}`],
  ]);

  // 31. Chatu Pabba & Pancha Pabba Chakra (စတုပဗ္ဗစက် နှင့် ပဉ္စပဗ္ဗစက်)
  const pbCard = nextTab('pabba', 'စတုပဗ္ဗ / ပဉ္စပဗ္ဗ', 'စတုပဗ္ဗစက် နှင့် ပဉ္စပဗ္ဗစက်', '../nakshatra-angaphala/index.html#pabba');
  const selfNak28Num = siderealToNak28(natalAngaSnap.moon.lon).num;
  const targetNak28Num = partnerStarIdx !== null
    ? (partnerStarIdx >= 21 ? partnerStarIdx + 2 : partnerStarIdx + 1)
    : siderealToNak28(transitAngaSnap.moon.lon).num;
  const pbRes = computePabba(selfNak28Num, gender, targetNak28Num);
  addKvGrid(pbCard, [
    ['သုံးရမည့်စက် / မိမိအုပ်စု', `${pbRes.chakraName} (${pbRes.starGender.label})\nမိမိ — ${pbRes.initiatorNakName} (${pbRes.initGroup.name})`],
    [partnerStarIdx !== null ? 'ဒုတိယလူနှင့် ယှဉ်ချက်' : 'ကောဇာစန်းနှင့် ယှဉ်ချက်', `${pbRes.targetNakName} (${pbRes.targetGroup.name})\n${pbRes.comparison.verdict}\n${pbRes.comparison.detail}`, toneMap(pbRes.comparison.tone)],
  ]);

  // 32. House / City Conquest Nakshatras (မြို့သိမ်း၊ အိမ်သိမ်းတဲ့ နက္ခတ်တွေ)
  const hnCard = nextTab('housenak', 'မြို့သိမ်း/အိမ်သိမ်း', 'မြို့သိမ်း၊ အိမ်သိမ်းတဲ့ နက္ခတ်တွေ', '../nakshatra-angaphala/index.html#housenak');
  const hnRes = computeHouseNakshatra(transitSun27.index, transitMoon27.index);
  addKvGrid(hnCard, [
    ['ကောဇာနေ → ကောဇာစန်း', `${hnRes.sunNakName} → ${hnRes.moonNakName} (${mm(hnRes.count)} လုံး · ${hnRes.activeGroup.origin})\n${hnRes.activeGroup.effect}`, toneMap(hnRes.activeGroup.tone)],
  ]);

  // 33. Paduma Chakra (ပဒုမ္မာစက်)
  const pdCard = nextTab('paduma', 'ပဒုမ္မာစက်', 'ပဒုမ္မာစက် (စနေ)', '../nakshatra-angaphala/index.html#paduma');
  const nPd = findPadumaZone(nSat.nakIndex);
  const tPd = findPadumaZone(tSat.nakIndex);
  addKvGrid(pdCard, [
    ['မူလစနေ ပဒုမ္မာစက်', `${nPd.nakName} → ${nPd.zone.name} (ကျောပေးရန်)\nသမသတ် (တိုင်ပင်/အလှူ) — ${nPd.opposite.name} (${nPd.opposite.counselGroup})\nယတြာနေရာ — ${nPd.zone.yatraPlace}`],
    ['ကောဇာစနေ ပဒုမ္မာစက်', `${tPd.nakName} → ${tPd.zone.name} (ကျောပေးရန်)\nသမသတ် (တိုင်ပင်/အလှူ) — ${tPd.opposite.name} (${tPd.opposite.counselGroup})\nယတြာနေရာ — ${tPd.zone.yatraPlace}`],
  ]);

  // 34. Sun Pata & Ravi Yoga (ရှာမပြီးသေးသော နက္ခတ်များ)
  const spCard = nextTab('sunpata', 'ပါတ / ရဝိယုဂ်', 'ရှာမပြီးသေးသော နက္ခတ်များ (ပါတ / ရဝိယုဂ်)', '../nakshatra-angaphala/index.html#sunpata');
  const nSp = computeSunPata(natalSun27.index, natalAngaSnap.planets);
  const tSp = computeSunPata(transitSun27.index, transitAngaSnap.planets);
  addTable(
    spCard,
    ['အမည် (လုံးမြောက်)', 'မူလနေမှ နက္ခတ် (ဂြိုဟ်)', 'ကောဇာနေမှ နက္ခတ် (ဂြိုဟ်)'],
    nSp.items.map((nit, idx) => {
      const tit = tSp.items[idx];
      return {
        hit: nit.hasMoon || tit.hasMoon || tit.nakIndex === natalMoon27.index,
        cells: [
          `${nit.name} (${mm(nit.count)})`,
          `${nit.nakName}${nit.occupants.length ? ` · ${nit.occupants.map(o => o.symbol + o.name).join(' ')}` : ''}`,
          `${tit.nakName}${tit.occupants.length ? ` · ${tit.occupants.map(o => o.symbol + o.name).join(' ')}` : ''}`,
        ],
      };
    })
  );

  // 35. Nakshatra Dika Chakra (နက္ခတ္တ ဒိက စက်)
  const dkCard = nextTab('dika', 'နက္ခတ္တ ဒိက စက်', 'နက္ခတ္တ ဒိက စက် (အရပ် ၈ မျက်နှာ)', '../nakshatra-angaphala/index.html#dika');
  const birthWeekday = mstParts(birthInstant).weekday;
  const nDk = computeDikaChakra(natalAngaSnap, birthWeekday);
  const tDk = computeDikaChakra(transitAngaSnap, birthWeekday);
  addKvGrid(dkCard, [
    ['မူလ ချမ်းသာ/ကျော်ကြား နက္ခတ်ဝင် ဂြိုဟ်', `${mm(nDk.wealthPlanets.length)} လုံး (${nDk.hasWealthYoga ? '၃ လုံးနှင့်အထက် ★ ထင်ရှား' : '၃ လုံးအောက်'})\n${nDk.wealthPlanets.map(p => `${p.symbol}${p.name} (${p.dika.dir.shortName})`).join('၊ ') || 'မရှိ'}`, nDk.hasWealthYoga ? 'good' : ''],
    ['မူလ မွေးနံဂြိုဟ် အရပ်', nDk.birthDayPlanet ? `${nDk.birthDayPlanet.symbol} ${nDk.birthDayPlanet.name} → ${nDk.birthDayPlanet.dika.dir.name} (${nDk.birthDayPlanet.dika.nak28.name})${nDk.birthDayPlanet.dika.isWealthStar ? ' ★ ချမ်းသာနက္ခတ်' : ''}` : '—'],
    ['ကောဇာ ချမ်းသာ/ကျော်ကြား နက္ခတ်ဝင် ဂြိုဟ်', `${mm(tDk.wealthPlanets.length)} လုံး\n${tDk.wealthPlanets.map(p => `${p.symbol}${p.name} (${p.dika.dir.shortName})`).join('၊ ') || 'မရှိ'}`, tDk.hasWealthYoga ? 'good' : ''],
  ]);

  // 36. Kulakula Chakra (သရောဒယရဲ့ ကုလာကုလစက်)
  const kkCard = nextTab('kulakula', 'ကုလာကုလစက်', 'သရောဒယရဲ့ ကုလာကုလစက်', '../nakshatra-angaphala/index.html#kulakula');
  const nKk = computeKulakula(natalAngaSnap, birthInstant);
  const tKk = computeKulakula(transitAngaSnap, transitInstant);
  const kkLabel = cls => (CLASS_META[cls] || CLASS_META.kulakula).short;
  addKvGrid(kkCard, [
    ['မူလ (နက္ခတ် + တိထိ + နေ့)', `${nKk.trioVerdict}\nစန်း — ${nKk.moonNak28.name} (${kkLabel(nKk.moonCls)}) · တိထိ — ${nKk.tithi.paksha} ${mm(nKk.tithi.tithi15)} (${kkLabel(nKk.tithi.cls)}) · နေ့ — ${nKk.weekday.name} (${kkLabel(nKk.weekday.cls)})`, nKk.trioCounts.kula > nKk.trioCounts.akula ? 'good' : nKk.trioCounts.akula > nKk.trioCounts.kula ? 'alert' : ''],
    ['ကောဇာ (နက္ခတ် + တိထိ + နေ့)', `${tKk.trioVerdict}\nစန်း — ${tKk.moonNak28.name} (${kkLabel(tKk.moonCls)}) · တိထိ — ${tKk.tithi.paksha} ${mm(tKk.tithi.tithi15)} (${kkLabel(tKk.tithi.cls)}) · နေ့ — ${tKk.weekday.name} (${kkLabel(tKk.weekday.cls)})`, tKk.trioCounts.kula > tKk.trioCounts.akula ? 'good' : tKk.trioCounts.akula > tKk.trioCounts.kula ? 'alert' : ''],
  ]);

  // 37. Janma 6 & Upagraha (ဇနမ ခြောက်ပါးနှင့် ဥပဂြဟ)
  const j6Card = nextTab('janma6upa', 'ဇနမ ၆ ပါး ဥပဂြဟ', 'ဇနမ ခြောက်ပါးနှင့် ဥပဂြဟ (၂၇ နှင့် ၂၈ လုံးမူ)', '../nakshatra-angaphala/index.html#janma6upa');
  const tJ6 = evaluateJanma6Upagraha(natalMoon27.index, transitAngaSnap, transitAngaSnap.planets);
  const nJ6 = evaluateJanma6Upagraha(natalMoon27.index, natalAngaSnap, natalAngaSnap.planets);
  const fmtJ6Hits = items => {
    const hits = items.filter(it => it.readings.length);
    return hits.length
      ? hits.map(it => it.readings.map(r => `⚠ ${it.name} (${it.name27}) · ${r.upaName} — ${r.text}`).join('\n')).join('\n')
      : '✓ ဥပဂြဟ ကင်းသည်';
  };
  addKvGrid(j6Card, [
    ['ကောဇာနေ → ဇနမ ၆ ပါး (၂၇ လုံးမူ)', fmtJ6Hits(tJ6.hits27), tJ6.hits27.some(x => x.readings.length) ? 'alert' : 'good'],
    ['ကောဇာနေ → ဇနမ ၆ ပါး (၂၈ လုံးမူ)', fmtJ6Hits(tJ6.hits28), tJ6.hits28.some(x => x.readings.length) ? 'alert' : 'good'],
    ['မူလနေ → ဇနမ ၆ ပါး (၂၇ လုံးမူ)', fmtJ6Hits(nJ6.hits27), nJ6.hits27.some(x => x.readings.length) ? 'alert' : 'good'],
    ['မူလနေ → ဇနမ ၆ ပါး (၂၈ လုံးမူ)', fmtJ6Hits(nJ6.hits28), nJ6.hits28.some(x => x.readings.length) ? 'alert' : 'good'],
  ]);

  activateTab(preserveTabIndex, false);
}

let lastState = null;

form.addEventListener('submit', event => {
  event.preventDefault();
  errorEl.hidden = true;
  try {
    const birth = readBirth();
    const birthTown = cities[Number(citySelect.value)];
    if (!birthTown) throw new RangeError('Select city');
    const trCityVal = trCitySelect.value;
    const transitTown = trCityVal !== '' && cities[Number(trCityVal)] ? cities[Number(trCityVal)] : birthTown;
    const transitInstant = readOptionalTransit();
    const gender = byId('all-gender').value || 'male';
    const partnerRaw = partnerStarSelect.value;
    const partnerStarIdx = partnerRaw !== '' ? Number(partnerRaw) : null;

    lastState = { birth, birthTown, transitTown, gender, partnerStarIdx };

    renderAllChakras(birth, transitInstant, birthTown, transitTown, gender, partnerStarIdx, 0);
    form.hidden = true;
    outputSection.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch {
    errorEl.textContent = 'မွေးရက်၊ မွေးချိန်နှင့် မြို့ကို မှန်ကန်ပြည့်စုံအောင် ပြန်စစ်ပါ။';
    errorEl.hidden = false;
  }
});

byId('all-edit-btn').addEventListener('click', () => {
  outputSection.hidden = true;
  form.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

byId('all-recalc-now').addEventListener('click', () => {
  if (!lastState) return;
  ['all-tr-day', 'all-tr-month', 'all-tr-year', 'all-tr-hour', 'all-tr-minute', 'all-tr-second', 'all-tr-period'].forEach(id => {
    byId(id).value = '';
  });
  renderAllChakras(
    lastState.birth,
    new Date(),
    lastState.birthTown,
    lastState.transitTown,
    lastState.gender,
    lastState.partnerStarIdx,
    activeTabIndex
  );
});

tabPrevBtn.addEventListener('click', () => activateTab(activeTabIndex - 1, true));
tabNextBtn.addEventListener('click', () => activateTab(activeTabIndex + 1, true));

tablistEl.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    activateTab(activeTabIndex + 1, true);
    tabEntries[activeTabIndex]?.tabBtn.focus();
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    activateTab(activeTabIndex - 1, true);
    tabEntries[activeTabIndex]?.tabBtn.focus();
  }
});

connectStarInformation(document.querySelector('main'));
