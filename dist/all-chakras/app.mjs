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
import { solarTimes } from '../nadika.js';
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
const jumpNav = byId('all-jump-nav');
const resultsEl = byId('all-results');
const errorEl = byId('all-error');
const citySelect = byId('all-city');
const citySearch = byId('all-city-search');

function renderCities(selectedValue) {
  const query = citySearch.value.trim().normalize().toLowerCase();
  citySelect.replaceChildren();
  cities.forEach(([mmName, enName, , , region], idx) => {
    const label = [mmName, enName, region].filter(Boolean).join(' · ');
    if (!query || label.normalize().toLowerCase().includes(query)) {
      citySelect.add(new Option(label, String(idx)));
    }
  });
  if (!citySelect.options.length) {
    citySelect.add(new Option('ကိုက်ညီသော မြို့ မတွေ့ပါ', ''));
  }
  if (selectedValue !== undefined && [...citySelect.options].some(o => o.value === selectedValue)) {
    citySelect.value = selectedValue;
  }
}

const defaultYangon = cities.findIndex(([, en]) => en === 'Yangon');
renderCities(String(defaultYangon >= 0 ? defaultYangon : 0));
citySearch.addEventListener('input', () => renderCities(citySelect.value));

function fillFormWithNow() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Yangon',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  });
  const p = Object.fromEntries(fmt.formatToParts(now).map(({ type, value }) => [type, value]));
  const h24 = Number(p.hour);
  byId('all-day').value = String(Number(p.day));
  byId('all-month').value = String(Number(p.month));
  byId('all-year').value = p.year;
  byId('all-hour').value = String(h24 % 12 || 12);
  byId('all-minute').value = p.minute;
  byId('all-second').value = p.second;
  byId('all-period').value = h24 >= 12 ? 'PM' : 'AM';
}

function readBirth() {
  const readPart = (id, min, max) => {
    const raw = ascii(byId(id).value.trim());
    const n = Number(raw);
    if (!/^\d+$/.test(raw) || n < min || n > max) throw new RangeError('Invalid ' + id);
    return n;
  };
  const pad = n => String(n).padStart(2, '0');
  const day = readPart('all-day', 1, 31);
  const month = readPart('all-month', 1, 12);
  const year = readPart('all-year', 1900, 2100);
  const hour = readPart('all-hour', 1, 12);
  const minute = readPart('all-minute', 0, 59);
  const second = readPart('all-second', 0, 59);
  const period = byId('all-period').value;
  const hour24 = (hour % 12) + (period === 'PM' ? 12 : 0);
  const isoDate = `${year}-${pad(month)}-${pad(day)}`;
  const isoTime = `${pad(hour24)}:${pad(minute)}:${pad(second)}`;
  return {
    instant: myanmarBirthInstant(isoDate, isoTime),
    isoDate,
    isoDateTime: `${isoDate}T${isoTime}`,
  };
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

function createCard(id, title, detailHref, highlight = false) {
  const card = document.createElement('section');
  card.id = id;
  card.className = 'all-chakra-card' + (highlight ? ' is-highlight' : '');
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
  card.append(head);

  const jump = document.createElement('a');
  jump.className = 'all-jump-link';
  jump.href = '#' + id;
  jump.textContent = title.replace(/\s*\(.*?\)\s*/g, '');
  jumpNav.append(jump);
  return card;
}

function addKvGrid(card, items) {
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
  card.append(grid);
}

function addTable(card, headers, rowsData) {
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
  card.append(scroll);
}

function addNote(card, text) {
  const p = document.createElement('p');
  p.className = 'all-reading-text';
  p.textContent = text;
  card.append(p);
}

function renderAllChakras(birth, transitInstant, town, name) {
  jumpNav.replaceChildren();
  resultsEl.replaceChildren();

  const [townMm, , lat, lon] = town;
  const birthInstant = birth.instant;
  const transitIsoDate = myanmarDateTime(transitInstant).slice(0, 10);
  const transitIsoDT = myanmarDateTime(transitInstant);
  const timeFmt = new Intl.DateTimeFormat('my-MM', {
    timeZone: 'Asia/Yangon', dateStyle: 'medium', timeStyle: 'short',
  });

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
  const natalLagna = lagnaNakshatraAt(birthInstant, lat, lon);
  const natalSnap = computeLattaSnapshot(birthInstant);
  const transitSnap = computeLattaSnapshot(transitInstant);
  const natalPanchang = panchangAt(birthInstant);
  const transitPanchang = panchangAt(transitInstant);

  // 0. Base Summary
  const summaryCard = createCard(
    'sec-summary',
    (name ? `${name} · ` : '') + 'အခြေခံ ဇာတာအနှစ်ချုပ်',
    null,
    true
  );
  const natalTithiLabel = natalPanchang.tithi === 14 ? 'လပြည့်တီထိ' : natalPanchang.tithi === 29 ? 'လကွယ်တီထိ' : tithiName(natalPanchang.tithi);
  let ageText = '—';
  let ageInfo = null;
  try {
    ageInfo = runningAgeAt(birth.isoDate, transitIsoDate);
    ageText = `ရောက်ဆဲ ${mm(ageInfo.running)} နှစ် (${mm(ageInfo.completed)} နှစ်ပြည့်ပြီး)`;
  } catch {
    ageText = 'ကောဇာရက်သည် မွေးရက်ထက် စောနေသည်';
  }
  addKvGrid(summaryCard, [
    ['မွေးချိန် / မြို့', `${timeFmt.format(birthInstant)} · ${townMm}`],
    ['ကောဇာ စစ်ဆေးချိန်', `${timeFmt.format(transitInstant)} (မြန်မာစံတော်ချိန်)`],
    ['မူလ စန်းစီး (ဇနမ)', `${star27(natalMoon27.index)} · ပါဒ ${mm(natalMoon27.pada)} (${rashiNames[Math.floor(natalMoon27.longitude / 30)]}ရာသီ)` + (natalMoon28.index === 21 ? '\n၂၈ လုံးမူ — အဘိဇိနက္ခတ်' : '')],
    ['မူလ နေစီးနက္ခတ်', `${star27(natalSun27.index)} · ပါဒ ${mm(natalSun27.pada)} (${rashiNames[Math.floor(natalSun27.longitude / 30)]}ရာသီ)`],
    ['မူလ လဂ်စီးနက္ခတ်', `${star27(natalLagna.index)} · ပါဒ ${mm(natalLagna.pada)} (${rashiNames[natalLagna.rashiIndex]}ရာသီ)`],
    ['မူလ တီထိ / အသက်', `${natalTithiLabel}\n${ageText}`],
    ['ကောဇာ နေစီး / စန်းစီး', `နေစီး — ${star27(transitSun27.index)} · ပါဒ ${mm(transitSun27.pada)}\nစန်းစီး — ${star27(transitMoon27.index)} · ပါဒ ${mm(transitMoon27.pada)}`],
    ['ကြာသပတေးစီး (၂၈ လုံးမူ)', `မူလ — ${star28(natalGuru28.index)}\nကောဇာ — ${star28(transitGuru28.index)}`],
  ]);
  addTable(
    summaryCard,
    ['ဂြိုဟ်', 'မူလ စီးနက္ခတ်', 'ကောဇာ စီးနက္ခတ်'],
    natalSnap.planets.map(p => {
      const tp = transitSnap.byId[p.id];
      return [
        p.name,
        `${star27(p.starIndex)} · ပါဒ ${mm(p.pada)} (${rashiNames[Math.floor(p.longitude / 30)]})` + (p.retrograde && p.id !== 'rahu' && p.id !== 'ketu' ? ' ဝကြ' : ''),
        `${star27(tp.starIndex)} · ပါဒ ${mm(tp.pada)} (${rashiNames[Math.floor(tp.longitude / 30)]})` + (tp.retrograde && tp.id !== 'rahu' && tp.id !== 'ketu' ? ' ဝကြ' : ''),
      ];
    })
  );
  resultsEl.append(summaryCard);

  // 1. Suriya Chakra (သူရိယစက်)
  const suriyaCard = createCard('sec-suriya', '၁။ သူရိယစက်', '../index.html#suriya');
  const sNatalSlot = suriyaSlot(natalMoon27.index, natalSun27.index);
  const sNatalReg = suriyaRegions[suriyaSlots[sNatalSlot]];
  const sTransSlot = suriyaSlot(natalMoon27.index, transitSun27.index);
  const sTransReg = suriyaRegions[suriyaSlots[sTransSlot]];
  addKvGrid(suriyaCard, [
    ['မူလ နေစီး → မူလ ဇနမ', `${star27(natalSun27.index)} → ${star27(natalMoon27.index)} (${mm(sNatalSlot + 1)} လုံးမြောက်)\nဌာန — ${sNatalReg[0]}\n${sNatalReg[2]}`],
    ['ကောဇာ နေစီး → မူလ ဇနမ', `${star27(transitSun27.index)} → ${star27(natalMoon27.index)} (${mm(sTransSlot + 1)} လုံးမြောက်)\nဌာန — ${sTransReg[0]}\n${sTransReg[2]}`],
  ]);
  resultsEl.append(suriyaCard);

  // 2. Guru Chakra (ဂုရုစက် · ၂၈ လုံးမူ)
  const guruCard = createCard('sec-guru', '၂။ ဂုရုစက် (၂၈ လုံးမူ)', '../index.html#guru');
  const gNatalSlot = (natalMoon28.index - natalGuru28.index + 28) % 28;
  const gNatalReg = guruRegions[guruSlots[gNatalSlot]];
  const gTransSlot = (natalMoon28.index - transitGuru28.index + 28) % 28;
  const gTransReg = guruRegions[guruSlots[gTransSlot]];
  addKvGrid(guruCard, [
    ['မူလ ကြာသပတေး → မူလ ဇနမ', `${star28(natalGuru28.index)} → ${star28(natalMoon28.index)} (${mm(gNatalSlot + 1)} လုံးမြောက်)\nဌာန — ${gNatalReg[0]}\n${gNatalReg[2]}`],
    ['ကောဇာ ကြာသပတေး → မူလ ဇနမ', `${star28(transitGuru28.index)} → ${star28(natalMoon28.index)} (${mm(gTransSlot + 1)} လုံးမြောက်)\nဌာန — ${gTransReg[0]}\n${gTransReg[2]}`],
  ]);
  resultsEl.append(guruCard);

  // 3 & 4. Upagraha 27 & 28
  function buildUpaSection(id, title, href, rules, names, nSun, tSun, nMoon, tMoon) {
    const card = createCard(id, title, href);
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
    resultsEl.append(card);
  }
  buildUpaSection('sec-upa27', '၃။ ဥပဂြဟ (၂၇) လုံးမူ', '../index.html#upagraha', upa27Rules, yatraNames, natalSun27.index, transitSun27.index, natalMoon27.index, transitMoon27.index);
  buildUpaSection('sec-upa28', '၄။ ဥပဂြဟ (၂၈) လုံးမူ', '../index.html#upagraha28', upa28Rules, names28, natalSun28.index, transitSun28.index, natalMoon28.index, transitMoon28.index);

  // 5. Tripataki (တြိပတာကီစက်)
  const triCard = createCard('sec-tripataki', '၅။ တြိပတာကီစက်', '../index.html#tripataki');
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
  resultsEl.append(triCard);

  // 6. Latta Chakra (လတ္တာစက်)
  const lattaCard = createCard('sec-latta', '၆။ လတ္တာစက်', '../index.html#latta');
  const nLattaEval = evaluateLattaOnStar(natalMoon27.index, natalSnap);
  const tLattaEval = evaluateLattaOnStar(natalMoon27.index, transitSnap);
  const fmtLatta = ev => ev.lattaHits.length
    ? ev.lattaHits.map(p => `⚠ ${p.name} (${star27(p.starIndex)} မှ ${p.ruleText}) — ${p.janmaReading}`).join('\n')
    : '✓ လတ္တာသင့်နေသော ဂြိုဟ် မရှိပါ။';
  addKvGrid(lattaCard, [
    [`မူလဇာတာ → မူလဇနမ (${star27(natalMoon27.index)})`, fmtLatta(nLattaEval), nLattaEval.lattaHits.length ? 'alert' : 'good'],
    [`ကောဇာ → မူလဇနမ (${star27(natalMoon27.index)})`, fmtLatta(tLattaEval), tLattaEval.lattaHits.length ? 'alert' : 'good'],
  ]);
  resultsEl.append(lattaCard);

  // 7. Ekaggala Chakra (ဧကဂ္ဂလစက် · ၂၈ လုံးမူ)
  const ekaCard = createCard('sec-ekaggala', '၇။ ဧကဂ္ဂလစက် (၂၈ လုံးမူ)', '../ketula/index.html');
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
  resultsEl.append(ekaCard);

  // 8. Brahma Pata Chakra (ဗြဟ္မပါဋစက် · ၂၇ လုံးမူ)
  const brahmaCard = createCard('sec-brahma', '၈။ ဗြဟ္မပါဋစက် (၂၇ လုံးမူ)', '../brahma/index.html');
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
  resultsEl.append(brahmaCard);

  // 9. Rudra Nakshatra (ရုဒြနက္ခတ် · ၂၈ လုံးမူ)
  const rudraCard = createCard('sec-rudra', '၉။ ရုဒြနက္ခတ် (၂၈ လုံးမူ)', '../rudra/index.html');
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
  resultsEl.append(rudraCard);

  // 10. Hidden Chakra (လျှို့ဝှက်အပ်သောစက် · မူလနေစီး + မူလစန်းစီး)
  const hiddenCard = createCard('sec-hidden', '၁၀။ လျှို့ဝှက်အပ်သောစက်', '../hidden-chakra/index.html');
  const hNatalRegs = hiddenChartRegions(natalSun27.index);
  const hNatalMatch = hNatalRegs.find(r => r.stars.includes(natalMoon27.index));
  const hTransRegs = hiddenChartRegions(transitSun27.index);
  const hTransMatch = hTransRegs.find(r => r.stars.includes(natalMoon27.index));
  addKvGrid(hiddenCard, [
    ['မူလ နေစီး → မူလ စန်းစီး', `${star27(natalSun27.index)} → ${star27(natalMoon27.index)} (${mm(suriyaSlot(natalMoon27.index, natalSun27.index) + 1)} လုံးမြောက်)\nဌာန — ${hNatalMatch.name}\n${hNatalMatch.reading}`],
    ['ကောဇာ နေစီး → မူလ စန်းစီး', `${star27(transitSun27.index)} → ${star27(natalMoon27.index)} (${mm(suriyaSlot(natalMoon27.index, transitSun27.index) + 1)} လုံးမြောက်)\nဌာန — ${hTransMatch.name}\n${hTransMatch.reading}`],
  ]);
  resultsEl.append(hiddenCard);

  // 11. Rikta & Punna (ရိတ္တာနှင့် ပုဏ္ဏာ)
  const riktaCard = createCard('sec-rikta', '၁၁။ ရိတ္တာနှင့် ပုဏ္ဏာ', '../rikta/index.html');
  const tTithiLabel = transitPanchang.tithi === 14 ? 'လပြည့်တီထိ' : transitPanchang.tithi === 29 ? 'လကွယ်တီထိ' : tithiName(transitPanchang.tithi);
  addTable(riktaCard, ['အမျိုးအစား', 'မူလ', 'ကောဇာ'], [
    ['စန်းစီးနက္ခတ်', `${star27(natalPanchang.nakshatra)} · ${riktaGroups[natalPanchang.nakshatra % 2]}`, `${star27(transitPanchang.nakshatra)} · ${riktaGroups[transitPanchang.nakshatra % 2]}`],
    ['စန်းစီးရာသီ', `${rashiNames[Math.floor(natalPanchang.moon.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(natalPanchang.moon.longitude / 30) % 2]}`, `${rashiNames[Math.floor(transitPanchang.moon.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(transitPanchang.moon.longitude / 30) % 2]}`],
    ['နေစီးရာသီ', `${rashiNames[Math.floor(natalPanchang.sun.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(natalPanchang.sun.longitude / 30) % 2]}`, `${rashiNames[Math.floor(transitPanchang.sun.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(transitPanchang.sun.longitude / 30) % 2]}`],
    ['တီထိ', `${natalTithiLabel} · ${riktaGroups[tithiGroup(natalPanchang.tithi)]}`, `${tTithiLabel} · ${riktaGroups[tithiGroup(transitPanchang.tithi)]}`],
  ]);
  resultsEl.append(riktaCard);

  // 12. Kumbha Chakra (ကုမ္ဘစက်)
  const kumbhaCard = createCard('sec-kumbha', '၁၂။ ကုမ္ဘစက်', '../kumbha/index.html');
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
  resultsEl.append(kumbhaCard);

  // 13. Chandra Chakra (စန္ဒြစက်)
  const chandraCard = createCard('sec-chandra', '၁၃။ စန္ဒြစက်', '../chandra/index.html');
  const chandraItems = [];
  try {
    const annualAnchorTime = new Date(calculateAnchor(4, transitIsoDT).instant);
    const annualAnchor = janmaAt(annualAnchorTime).index;
    const annualReg = chandraRegions(annualAnchor).find(r => r.stars.includes(natalMoon27.index));
    chandraItems.push(['နှစ်စဉ် စန္ဒြစက်', `အခြေခံ — ${star27(annualAnchor)}\nမူလဇနမ ကျရာဌာန — ${annualReg.name}\n${annualReg.reading}`]);
  } catch { /* skip if out of range */ }
  try {
    const natalAnchorTime = fullMoonSunrise(birth.isoDateTime, lat, lon);
    const natalAnchor = janmaAt(natalAnchorTime).index;
    const natalReg = chandraRegions(natalAnchor).find(r => r.stars.includes(natalMoon27.index));
    chandraItems.push(['မူလ လပြည့်နေထွက် စန္ဒြစက်', `အခြေခံ — ${star27(natalAnchor)}\nမူလဇနမ ကျရာဌာန — ${natalReg.name}\n${natalReg.reading}`]);
  } catch { /* skip if sunrise unavailable */ }
  if (chandraItems.length) addKvGrid(chandraCard, chandraItems);
  resultsEl.append(chandraCard);

  // 14. Dasha Yoga (ဒဿယောဂစက်)
  const dashaCard = createCard('sec-dashayoga', '၁၄။ ဒဿယောဂစက်', '../index.html#dashayoga');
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
  resultsEl.append(dashaCard);

  // 15. Jamitra & Samghatika (ဇာမိတြနက္ခတ်)
  const jamitraCard = createCard('sec-jamitra', '၁၅။ ဇာမိတြ နှင့် သံဃာဋိကနက္ခတ်', '../index.html#jamitra');
  const jRes = evaluateNatalJamitra(birthInstant, lat, lon, transitInstant);
  addKvGrid(jamitraCard, [
    ['မူလ ဇာမိတြ (လဂ်မှ ၁၂ လုံးမြောက်)', `${star27(jRes.natalJamitraIndex)}\nမူလဂြိုဟ် — ${jRes.natalOnJamitra.map(p => p.name).join('၊ ') || 'မရှိ'}\nကောဇာဂြိုဟ် — ${jRes.transitOnJamitra.map(p => p.name).join('၊ ') || 'မရှိ'}`, jRes.hasNatalDosha ? 'alert' : 'good'],
    ['မူလ သံဃာဋိက (စန်းမှ ၁၆ လုံးမြောက်)', `${star27(jRes.natalSamghatikaIndex)}\nမူလဂြိုဟ် — ${jRes.natalOnSamghatika.map(p => p.name).join('၊ ') || 'မရှိ'}\nကောဇာဂြိုဟ် — ${jRes.transitOnSamghatika.map(p => p.name).join('၊ ') || 'မရှိ'}`],
  ]);
  resultsEl.append(jamitraCard);

  // 16. Meinmamyat Chakra (မိန်းမမြတ်စက်)
  const mmCard = createCard('sec-meinmamyat', '၁၆။ မိန်းမမြတ်စက်', '../index.html#meinmamyat');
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
    addNote(mmCard, `နက္ခတ် ၂၃ တွဲ တိုက်ဆိုင်မှု (အမှတ် ${mm(mmPair.number)}) — ${mmPair.reading}`);
  }
  resultsEl.append(mmCard);

  // 17. Tara 9 (တာရာကိုးပါးစက်)
  const taraCard = createCard('sec-tara9', '၁၇။ တာရာကိုးပါးစက်', '../tara-9/index.html');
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
  resultsEl.append(taraCard);

  // 18. Wish Direction (ဆုတောင်းပြည့် အရပ်မျက်နှာ)
  const wishCard = createCard('sec-wish', '၁၈။ ဆုတောင်းပြည့် အရပ်မျက်နှာ', '../index.html#wish');
  const wishInfo = wishDirectionForNakshatra(transitMoon27.index);
  addKvGrid(wishCard, [
    [`မိမိအတွက် (${star27(transitMoon27.index)})`, wishInfo.selfText, 'good'],
    ['သူတစ်ပါးကို ဆုပေးရန် (မိမိအတွက်လည်းရ)', wishInfo.blessingText, 'good'],
  ]);
  resultsEl.append(wishCard);

  // 19. Janma Nakshatra Groups (ဇနမနက္ခတ် ဆက်စပ်နက္ခတ်များ)
  const janmaCard = createCard('sec-janma', '၁၉။ ဇနမနက္ခတ် ဆက်စပ်နက္ခတ်များ', '../janma-nakshatra/index.html');
  addTable(
    janmaCard,
    ['အုပ်စု', 'သက်ဆိုင်ရာ နက္ခတ်များ'],
    janmaGroups.map(([gName, ordinals]) => [
      gName,
      ordinals.map(ord => `${star27(relativeStarIndex(natalMoon27.index, ord))} (${mm(ord)})`).join('၊ '),
    ])
  );
  resultsEl.append(janmaCard);

  // 20. Kalanala & Rahu Kalanala (ကာလာနလ နှင့် ရာဟုကာလာနလ)
  const kalaCard = createCard('sec-kalanala', '၂၀။ ကာလာနလ နှင့် ရာဟုကာလာနလစက်', '../kalanala/index.html');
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
  } catch { /* skip if anchor fails */ }
  try {
    const bhumi = calculateBhumi(transitIsoDT);
    const dir = bhumiDirectionOf(natalMoon28.index, bhumi.anchor);
    kalaItems.push(['ကာလရေခါ ဘူမိစက်', `စမှတ် — ${star28(bhumi.anchor)}\nမူလဇနမ အရပ် — ${dir.name} (${dir.reading || ''})`]);
  } catch { /* skip if bhumi fails */ }
  try {
    const rahuNatal28 = ekaggalaPos(natalSnap.byId.rahu).index;
    const rahuPlace = rahuPlacement(rahuNatal28, natalMoon28.index);
    const dwiLabel = rahuSections.dwi.find(s => s.key === rahuPlace.dwi)?.name || rahuPlace.dwi;
    const shadLabel = rahuSections.shad.find(s => s.key === rahuPlace.shad)?.name || rahuPlace.shad;
    const dasaLabel = rahuSections.dasa.find(s => s.key === rahuPlace.dasa)?.name || rahuPlace.dasa;
    kalaItems.push(['ရာဟုကာလာနလစက် (မူလရာဟု → မူလဇနမ)', `မူလရာဟု — ${star28(rahuNatal28)}\nဒွိ — ${dwiLabel} · ဆ — ${shadLabel} · ဒသ — ${dasaLabel}`]);
  } catch { /* skip */ }
  if (kalaItems.length) addKvGrid(kalaCard, kalaItems);
  resultsEl.append(kalaCard);
}

let lastBirth = null;
let lastTown = null;
let lastName = '';

form.addEventListener('submit', event => {
  event.preventDefault();
  errorEl.hidden = true;
  try {
    const birth = readBirth();
    const town = cities[Number(citySelect.value)];
    if (!town) throw new RangeError('Select city');
    const transitRaw = byId('all-transit').value;
    const transitInstant = transitRaw ? myanmarBirthInstant(...transitRaw.split('T')) : new Date();
    const name = byId('all-name').value.trim();

    lastBirth = birth;
    lastTown = town;
    lastName = name;

    renderAllChakras(birth, transitInstant, town, name);
    form.hidden = true;
    outputSection.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch {
    errorEl.textContent = 'မွေးရက်၊ မွေးချိန်နှင့် မြို့ကို မှန်ကန်ပြည့်စုံအောင် ပြန်စစ်ပါ။';
    errorEl.hidden = false;
  }
});

byId('all-fill-now').addEventListener('click', () => {
  fillFormWithNow();
  byId('all-transit').value = '';
  form.requestSubmit();
});

byId('all-edit-btn').addEventListener('click', () => {
  outputSection.hidden = true;
  form.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

byId('all-recalc-now').addEventListener('click', () => {
  if (!lastBirth || !lastTown) return;
  byId('all-transit').value = '';
  renderAllChakras(lastBirth, new Date(), lastTown, lastName);
});

connectStarInformation(document.querySelector('main'));
