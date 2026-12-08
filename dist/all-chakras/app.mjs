import { savedBirth, savedBirthStarLabel } from '../saved-chart-input.js';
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
import { evaluateMeinmamyatAt, findMeinmamyatPair, pairsForStar } from '../meinmamyat.js';
import { wishDirectionForNakshatra, wishSelfDirections, wishBlessingDirections } from '../wish-direction.js';
import { panchangAt, tithiName } from '../panchang.js';
import { myanmarMonth } from '../myanmar-calendar.js';
import { solarTimes, windowsFor, getRuler, catalogs as nadikaCatalogs } from '../nadika.js';
import { akhaMatches, akhaSourceReading } from '../akha.js';
import { yatraNames, connectStarInformation } from '../star-information.js';
import { rudraTargets, ordinals as rudraOrdinals } from '../rudra/rules.mjs';
import { chartRegions as hiddenChartRegions } from '../hidden-chakra/rules.mjs';
import { groups as riktaGroups, tithiGroup } from '../rikta/rules.mjs';
import { chandraRegions } from '../chandra/rules.mjs';
import { groups as janmaGroups, relativeStarIndex } from '../janma-nakshatra/readings.mjs';
import { calculateAnchor, myanmarInstant, myanmarDateTime } from '../kalanala/ephemeris.mjs';
import { groups as kalanalaGroups, rotateStars } from '../kalanala/calculations.mjs';
import { fourteenGroups, fourteenSlots, fourteenReadings } from '../kalanala/chaturdasha.mjs';
import { calculateBhumi, directionOf as bhumiDirectionOf, directions as bhumiDirections } from '../kalanala/bhumi.mjs';
import {
  placement as rahuPlacement,
  sections as rahuSections,
  birthStarRoles as rahuBirthStarRoles,
  birthStarPositions as rahuBirthStarPositions,
  mod as rahuMod,
  directions as rahuDirections,
} from '../rahu-kalanala/calculations.mjs';
import { dwiExcerpts as rahuDwiExcerpts } from '../rahu-kalanala/dwi-excerpts.mjs';
import { shadExcerpts as rahuShadExcerpts } from '../rahu-kalanala/shad-excerpts.mjs';
import { dasaExcerpts as rahuDasaExcerpts } from '../rahu-kalanala/dasa-excerpts.mjs';
import { dwiVedha as rahuDwiVedha, vedhaNames as rahuVedhaNames } from '../rahu-kalanala/vedha.mjs';
import { cities } from '../rahu-kalanala/cities.mjs';
import { readTithi, groups as tithiGroups, tithiLabel, directionStages } from '../tithi-set/engine.mjs';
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
import { JANMA_WEEKDAY_FORECAST } from '../nakshatra-angaphala/data.js';
import {
  MOON_PLANET_ORDER,
  TRANSIT_MOON_PLANET_ORDER,
  lookupMoonBhava,
  lookupTransitMoonBhava,
} from '../nakshatra-angaphala/moon-planets-data.js';
import { computeMarsNakshatra } from '../nakshatra-angaphala/mars-nakshatra-data.js';
import { computeSaturnNakshatra } from '../nakshatra-angaphala/saturn-nakshatra-data.js';
import {
  NAKSHATRAS_28,
  PATHI_GROUPS,
  PATHI_GROUP_ORDER,
  computePathiRahu,
  siderealToNak28,
} from '../nakshatra-angaphala/pathi-rahu-data.js';
import { computePabba } from '../nakshatra-angaphala/pabba-chakra-data.js';
import { computeHouseNakshatra } from '../nakshatra-angaphala/house-nakshatra-data.js';
import { PADUMA_ZONES, findPadumaZone } from '../nakshatra-angaphala/paduma-chakra-data.js';
import { computeSunPata } from '../nakshatra-angaphala/sun-pata-data.js';
import { DIKA_DIRECTIONS, computeDikaChakra } from '../nakshatra-angaphala/dika-chakra-data.js';
import { computeKulakula, CLASS_META } from '../nakshatra-angaphala/kulakula-data.js';
import { evaluateJanma6Upagraha } from '../nakshatra-angaphala/janma6-upagraha-data.js';

// Remaining chakras: Age/Dasha, Vedha, Satta Kalanala, Sayar Min Naing, Akadamachakra
import { ageNakshatras } from '../age-nakshatra/rules.mjs';
import { vedhaPartners } from '../vedha-nakshatra/rules.mjs';
import { calculatePlanetaryPositions as calcSattaPositions, tithiNumber as sattaTithiNumber } from '../satta-kalanala/ephemeris.mjs';
import { NAKSHATRAS_28 as SATTA_NAK_28, DIRECTIONS as SATTA_DIRS, PLANETS as SATTA_PLANETS, getSystem1Rule, vedhaPada as sattaVedhaPada } from '../satta-kalanala/satta-data.mjs';
import { advancedRelations as sattaAdvancedRelations } from '../satta-kalanala/advanced.mjs';
import { tithiChakra as sattaTithiChakra } from '../satta-kalanala/tithi-chakra.mjs';
import {
  rashiRahuFromSunLon,
  pakshaRahu,
  computeSolarDayWindow,
  separateMonthAndWeekdayRahu,
  sattaSalakaRahu,
} from '../satta-kalanala/rahu-directions.mjs';
import { computeTenPointChart, computeAdhipatiSystem, approxMyanmarEra, formatDMS as smnFormatDMS } from '../sayar-min-naing/ephemeris.js';
import { NAKSHATRAS as SMN_NAKSHATRAS } from '../sayar-min-naing/data.js';
import { parseNameToTokens } from '../akadamachakra/parser.js';
import { REMAINDER_INFO, HOUSE_NAMES as AKA_HOUSE_NAMES, RASHIS as AKA_RASHIS, getHouseCount as akaHouseCount, getQuadrantForHouse as akaQuadrant } from '../akadamachakra/data.js';

const byId = id => document.getElementById(id);
const digits = '၀၁၂၃၄၅၆၇၈၉';
const mm = value => String(value ?? '').replace(/[0-9]/g, d => digits[Number(d)]);
const ascii = value => String(value ?? '').replace(/[၀-၉]/g, d => String(digits.indexOf(d)));
const names28 = [...yatraNames.slice(0, 21), 'အဘိဇိ', ...yatraNames.slice(21)];
const star27 = i => (yatraNames[i] ?? '—') + 'နက္ခတ်';
const star28 = i => (names28[i] ?? '—') + 'နက္ခတ်';
const nadikaRulerNames = ['', 'တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ'];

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
const tabCounterEl = byId('all-tab-counter');
const tabPrevBtn = byId('all-tab-prev');
const tabNextBtn = byId('all-tab-next');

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

function fillTransitWithNow(instant = new Date()) {
  const p = mstParts(instant);
  const h12 = p.hour24 % 12 || 12;
  byId('all-tr-day').value = String(p.day).padStart(2, '0');
  byId('all-tr-month').value = String(p.month).padStart(2, '0');
  byId('all-tr-year').value = String(p.year);
  byId('all-tr-hour').value = String(h12).padStart(2, '0');
  byId('all-tr-minute').value = String(p.minute).padStart(2, '0');
  byId('all-tr-second').value = String(p.second).padStart(2, '0');
  byId('all-tr-period').value = p.hour24 >= 12 ? 'PM' : 'AM';
}

const defaultYangon = cities.findIndex(([, en]) => en === 'Yangon');
renderCities(String(defaultYangon >= 0 ? defaultYangon : 0));
fillTransitWithNow();
citySearch.addEventListener('input', () => renderCities(citySelect.value));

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

function readTransit() {
  const dIds = ['all-tr-day', 'all-tr-month', 'all-tr-year'];
  const tIds = ['all-tr-hour', 'all-tr-minute'];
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
    const period = byId('all-tr-period').value || 'AM';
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
  if (!Number.isFinite(totalMins)) return '—';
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

function addSubhead(panel, text) {
  const h3 = document.createElement('h3');
  h3.className = 'all-subhead';
  h3.textContent = text;
  panel.append(h3);
}

function addKvGrid(panel, items) {
  const grid = document.createElement('div');
  grid.className = 'all-kv-grid';
  for (const [label, value, tone] of items) {
    const box = document.createElement('div');
    box.className = 'all-kv-item' + (tone === 'alert' ? ' is-alert' : tone === 'good' ? ' is-good' : '');
    const l = document.createElement('div');
    l.className = 'all-kv-label';
    l.textContent = label ?? '—';
    const v = document.createElement('div');
    v.className = 'all-kv-value';
    v.textContent = value ?? '—';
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
      el.textContent = val ?? '—';
      tr.append(el);
    });
  }
  scroll.append(table);
  panel.append(scroll);
}

function addNote(panel, text) {
  const p = document.createElement('p');
  p.className = 'all-reading-text';
  p.textContent = text ?? '';
  panel.append(p);
}

function toneMap(t) {
  return t === 'good' ? 'good' : t === 'caution' ? 'alert' : '';
}

function buildRegionTable(regions, anchorIndex, namesArr, hitSet) {
  const len = namesArr.length;
  let offset = 0;
  return regions.map(([regionName, count, reading]) => {
    const stars = Array.from({ length: count }, (_, k) => (anchorIndex + offset + k) % len);
    const startOrd = offset + 1;
    const endOrd = offset + count;
    offset += count;
    const hit = stars.some(s => hitSet.has(s));
    return {
      hit,
      cells: [
        `${regionName} (${startOrd === endOrd ? mm(startOrd) : `${mm(startOrd)}–${mm(endOrd)}`})`,
        stars.map(s => namesArr[s] + (hitSet.has(s) ? ' ★' : '')).join('၊ '),
        reading,
      ],
    };
  });
}

function renderPersonHeader(birth, transitInstant, town, gender) {
  const headerEl = byId('all-person-header');
  if (!headerEl) return;
  headerEl.replaceChildren();

  const personName = (byId('all-name')?.value ?? '').trim();
  const genderLabel = gender === 'female' ? 'မိန်းမ' : 'ယောကျ်ား';
  const [y, mo, d] = birth.isoDate.split('-');
  const [h24s, min, sec] = birth.isoDateTime.slice(11, 19).split(':');
  const h24 = Number(h24s);
  const bPeriod = h24 >= 12 ? 'PM' : 'AM';
  const bH12 = String(h24 % 12 || 12).padStart(2, '0');
  const birthDateStr = mm(`${d}/${mo}/${y}`);
  const birthTimeStr = `${mm(`${bH12}:${min}:${sec}`)} ${bPeriod}`;
  const townStr = town[4] ? `${town[0]} (${town[4]})` : (town[0] || '—');

  const trP = mstParts(transitInstant);
  const tH12 = String(trP.hour24 % 12 || 12).padStart(2, '0');
  const tPeriod = trP.hour24 >= 12 ? 'PM' : 'AM';
  const isLiveNow = Math.abs(Date.now() - transitInstant.getTime()) <= 5 * 60 * 1000;
  const transitStr = `${mm(`${String(trP.day).padStart(2, '0')}/${String(trP.month).padStart(2, '0')}/${trP.year}`)} · ${mm(`${tH12}:${String(trP.minute).padStart(2, '0')}`)} ${tPeriod}${isLiveNow ? ' (လက်ရှိကောဇာ)' : ''}`;

  const topRow = document.createElement('div');
  topRow.className = 'all-person-top';
  const nameEl = document.createElement('h2');
  nameEl.className = 'all-person-name';
  nameEl.textContent = personName || 'ဇာတာရှင် အချက်အလက်';
  const genderEl = document.createElement('span');
  genderEl.className = 'all-person-gender';
  genderEl.textContent = genderLabel;
  topRow.append(nameEl, genderEl);

  const metaWrap = document.createElement('div');
  metaWrap.className = 'all-person-meta';
  const metaItems = [
    ['မွေးသက္ကရာဇ်', birthDateStr],
    ['မွေးချိန်', birthTimeStr],
    ['မွေးဖွားရာမြို့', townStr],
    ['ကောဇာ', transitStr],
  ];
  for (const [k, v] of metaItems) {
    const item = document.createElement('span');
    item.className = 'all-person-meta-item';
    const lbl = document.createElement('span');
    lbl.className = 'all-person-meta-label';
    lbl.textContent = `${k} —`;
    const val = document.createElement('span');
    val.className = 'all-person-meta-val';
    val.textContent = v;
    item.append(lbl, val);
    metaWrap.append(item);
  }
  headerEl.append(topRow, metaWrap);
}

function renderAllChakras(birth, transitInstant, town, gender, preserveTabIndex = 0) {
  tablistEl.replaceChildren();
  resultsEl.replaceChildren();
  tabEntries = [];
  renderPersonHeader(birth, transitInstant, town, gender);

  const [townMm, , lat, lon] = town;
  const birthInstant = birth.instant;
  const transitIsoDate = myanmarDateTime(transitInstant).slice(0, 10);
  const transitIsoDT = myanmarDateTime(transitInstant);

  // Shared core astronomical calculations (computed once)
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
  const suriyaCard = nextTab('suriya', 'သူရိယစက်', 'သူရိယစက် (၂၇ လုံးမူ)', '../index.html#suriya');
  const sNatalSlot = suriyaSlot(natalMoon27.index, natalSun27.index);
  const sNatalReg = suriyaRegions[suriyaSlots[sNatalSlot]];
  const sTransSlot = suriyaSlot(natalMoon27.index, transitSun27.index);
  const sTransReg = suriyaRegions[suriyaSlots[sTransSlot]];
  addKvGrid(suriyaCard, [
    ['မူလ နေစီး → မူလ ဇနမ', `${star27(natalSun27.index)} → ${star27(natalMoon27.index)} (${mm(sNatalSlot + 1)} လုံးမြောက်)\nဌာန — ${sNatalReg[0]}\n${sNatalReg[2]}`],
    ['ကောဇာ နေစီး → မူလ ဇနမ', `${star27(transitSun27.index)} → ${star27(natalMoon27.index)} (${mm(sTransSlot + 1)} လုံးမြောက်)\nဌာန — ${sTransReg[0]}\n${sTransReg[2]}`],
  ]);
  addSubhead(suriyaCard, `မူလ နေစီး (${star27(natalSun27.index)}) မှ စီထားသော သူရိယစက် ၂၇ လုံး ဇယား`);
  addTable(suriyaCard, ['ကိုယ်ခန္ဓာဌာန (လုံးမြောက်)', 'နက္ခတ်များ (★ = မူလဇနမ)', 'အဟော'], buildRegionTable(suriyaRegions, natalSun27.index, yatraNames, new Set([natalMoon27.index])));
  addSubhead(suriyaCard, `ကောဇာ နေစီး (${star27(transitSun27.index)}) မှ စီထားသော သူရိယစက် ၂၇ လုံး ဇယား`);
  addTable(suriyaCard, ['ကိုယ်ခန္ဓာဌာန (လုံးမြောက်)', 'နက္ခတ်များ (★ = မူလဇနမ)', 'အဟော'], buildRegionTable(suriyaRegions, transitSun27.index, yatraNames, new Set([natalMoon27.index])));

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
  addSubhead(guruCard, `မူလ ကြာသပတေး (${star28(natalGuru28.index)}) မှ ဂုရုစက် ၂၈ လုံး ဇယား`);
  addTable(guruCard, ['ကိုယ်ခန္ဓာဌာန (လုံးမြောက်)', 'နက္ခတ်များ (★ = မူလဇနမ)', 'အဟော'], buildRegionTable(guruRegions, natalGuru28.index, names28, new Set([natalMoon28.index])));
  addSubhead(guruCard, `ကောဇာ ကြာသပတေး (${star28(transitGuru28.index)}) မှ ဂုရုစက် ၂၈ လုံး ဇယား`);
  addTable(guruCard, ['ကိုယ်ခန္ဓာဌာန (လုံးမြောက်)', 'နက္ခတ်များ (★ = မူလဇနမ)', 'အဟော'], buildRegionTable(guruRegions, transitGuru28.index, names28, new Set([natalMoon28.index])));

  // 3 & 4. Upagraha 27 & 28 (with merged Janma 6 Upagraha readings)
  const tJ6 = evaluateJanma6Upagraha(natalMoon27.index, transitAngaSnap, transitAngaSnap.planets);
  const nJ6 = evaluateJanma6Upagraha(natalMoon27.index, natalAngaSnap, natalAngaSnap.planets);
  const fmtJ6Hits = items => {
    const hits = items.filter(it => it.readings.length);
    return hits.length
      ? hits.map(it => it.readings.map(r => `⚠ ${it.name} (${it.name27}) · ${r.upaName} — ${r.text}` + (it.specialMoonHit ? '\n★ ဇနမနက္ခတ် ဥက္ကာလ သင့်နေချိန် ကောဇာစန်းစီးနေသည် — ထီပေါက်ခြင်း၊ ငွေရခြင်း ရှိမည်။' : '')).join('\n')).join('\n')
      : '✓ ဥပဂြဟ ကင်းသည်';
  };
  function buildUpaSection(id, shortLabel, title, href, rules, names, nSun, tSun, nMoon, tMoon, tJ6Hits, nJ6Hits, modeLabel) {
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
    addSubhead(card, 'မူလနှင့် ကောဇာ နေစီးနက္ခတ် ဥပဂြဟဇယား အပြည့်အစုံ');
    addTable(
      card,
      ['ဥပဂြဟ (လုံးမြောက်)', `မူလနေ (${names[nSun]})`, `ကောဇာနေ (${names[tSun]})`],
      rules.map(([uName, off]) => {
        const nStar = (nSun + off) % len;
        const tStar = (tSun + off) % len;
        const nTags = [nStar === nMoon ? 'မူလဇနမ' : '', nStar === tMoon ? 'ကောဇာစန်း' : ''].filter(Boolean).join('၊ ');
        const tTags = [tStar === nMoon ? 'မူလဇနမ' : '', tStar === tMoon ? 'ကောဇာစန်း' : ''].filter(Boolean).join('၊ ');
        return {
          hit: Boolean(nTags || tTags),
          cells: [
            `${uName} (${mm(off + 1)})`,
            names[nStar] + (nTags ? ` ⚠ [${nTags}]` : ''),
            names[tStar] + (tTags ? ` ⚠ [${tTags}]` : ''),
          ],
        };
      })
    );
    addSubhead(card, `ဇနမ ခြောက်ပါး နှင့် ဥပဂြဟ အဟောများ (${modeLabel})`);
    addKvGrid(card, [
      [`ကောဇာနေ → ဇနမ ၆ ပါး (${modeLabel})`, fmtJ6Hits(tJ6Hits), tJ6Hits.some(x => x.readings.length) ? 'alert' : 'good'],
      [`မူလနေ → ဇနမ ၆ ပါး (${modeLabel})`, fmtJ6Hits(nJ6Hits), nJ6Hits.some(x => x.readings.length) ? 'alert' : 'good'],
    ]);
    addTable(
      card,
      ['ဇနမ ခြောက်ပါး', 'နက္ခတ်', `ကောဇာနေ (${modeLabel})`, `မူလနေ (${modeLabel})`, 'ကောဇာ စီးဂြိုဟ်'],
      tJ6Hits.map((tIt, idx) => {
        const nIt = nJ6Hits[idx];
        return {
          hit: Boolean(tIt.rule || nIt.rule),
          cells: [
            `${tIt.name} (${mm(tIt.ordinal)})`,
            tIt.name27,
            tIt.rule ? `⚠ ${tIt.rule.label}` : `— (${mm(tIt.countFromSun)})`,
            nIt.rule ? `⚠ ${nIt.rule.label}` : `— (${mm(nIt.countFromSun)})`,
            tIt.occupants.map(o => `${o.symbol}${o.name}`).join('၊ ') || '—',
          ],
        };
      })
    );
  }
  buildUpaSection('upa27', 'ဥပဂြဟ (၂၇)', 'ဥပဂြဟ (၂၇) လုံးမူ', '../index.html#upagraha', upa27Rules, yatraNames, natalSun27.index, transitSun27.index, natalMoon27.index, transitMoon27.index, tJ6.hits27, nJ6.hits27, '၂၇ လုံးမူ');
  buildUpaSection('upa28', 'ဥပဂြဟ (၂၈)', 'ဥပဂြဟ (၂၈) လုံးမူ', '../index.html#upagraha28', upa28Rules, names28, natalSun28.index, transitSun28.index, natalMoon28.index, transitMoon28.index, tJ6.hits28, nJ6.hits28, '၂၈ လုံးမူ');

  // 5. Tripataki (တြိပတာကီစက်)
  const triCard = nextTab('tripataki', 'တြိပတာကီစက်', 'တြိပတာကီစက်', '../index.html#tripataki');
  if (ageInfo) {
    const tri = tripatakiForAge(natalMoon27.index, natalMoon28.index, ageInfo.running);
    const combos = tripatakiCombinationReadings(tri);
    const activePlanets = new Set([tri.ketuPataki.planet, tri.ketuChakra.planet, tri.guruChakra.planet]);
    addKvGrid(triCard, [
      ['ရောက်ဆဲအသက်', `ရောက်ဆဲ ${mm(ageInfo.running)} နှစ် (${mm(ageInfo.completed)} နှစ်ပြည့်ပြီး)`],
      ['ကေတုပတာကီစက် (ပထမလေးလ)', `${tripatakiPlanetNames[tri.ketuPataki.planet]}ဂြိုဟ် (${mm(tri.ketuPataki.planet)})\n${tripatakiSingleReadings[tri.ketuPataki.planet]}`],
      ['ကေတုစက် (ဒုတိယလေးလ)', `${tripatakiPlanetNames[tri.ketuChakra.planet]}ဂြိုဟ် (${mm(tri.ketuChakra.planet)})\n${tripatakiSingleReadings[tri.ketuChakra.planet]}`],
      ['ဂုရုစက် (တတိယလေးလ)', `${tripatakiPlanetNames[tri.guruChakra.planet]}ဂြိုဟ် (${mm(tri.guruChakra.planet)})\n${tripatakiSingleReadings[tri.guruChakra.planet]}`],
    ]);
    if (combos.length) {
      addNote(triCard, 'ပေါင်းစပ်အဟော — ' + combos.map(c => `${c.label} (${mm(c.planet)}): ${c.reading}`).join(' | '));
    }
    addSubhead(triCard, 'ဂြိုဟ် (၉) လုံး စိုးမိုးအဟောဇယား');
    addTable(
      triCard,
      ['ဂြိုဟ်', 'အဟော'],
      Object.entries(tripatakiPlanetNames).map(([pNum, pName]) => ({
        hit: activePlanets.has(Number(pNum)),
        cells: [`${pName}ဂြိုဟ် (${mm(pNum)})`, tripatakiSingleReadings[Number(pNum)]],
      }))
    );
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
  addSubhead(lattaCard, 'မူလ ဂြိုဟ် (၉) လုံး လတ္တာဇယား');
  addTable(
    lattaCard,
    ['ဂြိုဟ်', 'မူလ စီးနက္ခတ်', 'ရေတွက်ပုံ', 'လတ္တာသင့် နက္ခတ်', 'အခြေအနေ'],
    natalSnap.planets.map(p => ({
      hit: p.lattaStarIndex === natalMoon27.index,
      cells: [
        p.name,
        `${star27(p.starIndex)} (ပါဒ ${mm(p.pada)})`,
        p.ruleText,
        star27(p.lattaStarIndex),
        p.lattaStarIndex === natalMoon27.index ? `⚠ မူလဇနမသင့် — ${p.janmaReading}` : '—',
      ],
    }))
  );
  addSubhead(lattaCard, 'ကောဇာ ဂြိုဟ် (၉) လုံး လတ္တာဇယား');
  addTable(
    lattaCard,
    ['ဂြိုဟ်', 'ကောဇာ စီးနက္ခတ်', 'ရေတွက်ပုံ', 'လတ္တာသင့် နက္ခတ်', 'အခြေအနေ'],
    transitSnap.planets.map(p => ({
      hit: p.lattaStarIndex === natalMoon27.index || p.lattaStarIndex === transitMoon27.index,
      cells: [
        p.name,
        `${star27(p.starIndex)} (ပါဒ ${mm(p.pada)})`,
        p.ruleText,
        star27(p.lattaStarIndex),
        [
          p.lattaStarIndex === natalMoon27.index ? `⚠ မူလဇနမသင့် (${p.janmaReading})` : '',
          p.lattaStarIndex === transitMoon27.index ? '⚠ ကောဇာစန်းသင့်' : '',
        ].filter(Boolean).join(' · ') || '—',
      ],
    }))
  );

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
  addSubhead(ekaCard, 'ဂြိုဟ် (၉) လုံး ဧကဂ္ဂလ သမသတ်ထွင်းဇယား (မူလ နှင့် ကောဇာ)');
  const nMoonEka = ekaggalaPos(natalSnap.byId.moon);
  addTable(
    ekaCard,
    ['ဂြိုဟ်', 'မူလ စီးနက္ခတ် → အထွင်း', 'ကောဇာ စီးနက္ခတ် → အထွင်း'],
    natalSnap.planets.map(p => {
      const np = ekaggalaPos(p);
      const nOpp = ekaggalaOpposite(np.index);
      const tp = ekaggalaPos(transitSnap.byId[p.id]);
      const tOpp = ekaggalaOpposite(tp.index);
      const hitsNatalMoon = nOpp === nMoonEka.index || tOpp === nMoonEka.index;
      return {
        hit: hitsNatalMoon,
        cells: [
          p.name,
          `${star28(np.index)} (ပါဒ ${mm(np.pada)}) → ${star28(nOpp)} (ပါဒ ${mm(5 - np.pada)})` + (nOpp === nMoonEka.index ? ' ⚠ မူလဇနမထွင်း' : ''),
          `${star28(tp.index)} (ပါဒ ${mm(tp.pada)}) → ${star28(tOpp)} (ပါဒ ${mm(5 - tp.pada)})` + (tOpp === nMoonEka.index ? ' ⚠ မူလဇနမထွင်း' : ''),
        ],
      };
    })
  );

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
  const bNatalGrp = Math.floor(suriyaSlot(natalMoon27.index, natalSun27.index) / 3);
  const bTransGrp = Math.floor(suriyaSlot(transitMoon27.index, transitSun27.index) / 3);
  addSubhead(brahmaCard, 'နက္ခတ် ၂၇ လုံးမူ ဗြဟ္မပါဋစက် ဇယားအပြည့်အစုံ');
  addTable(
    brahmaCard,
    ['လုံးမြောက်', `မူလနေ (${yatraNames[natalSun27.index]})`, `ကောဇာနေ (${yatraNames[transitSun27.index]})`, 'ကျမ်းပါအဟော'],
    brahmaReadings.map((reading, gIdx) => {
      const s1 = gIdx * 3;
      const nStars = [0, 1, 2].map(k => yatraNames[(natalSun27.index + s1 + k) % 27]).join('၊ ');
      const tStars = [0, 1, 2].map(k => yatraNames[(transitSun27.index + s1 + k) % 27]).join('၊ ');
      return {
        hit: gIdx === bNatalGrp || gIdx === bTransGrp,
        cells: [`${mm(s1 + 1)} – ${mm(s1 + 3)}`, nStars, tStars, reading],
      };
    })
  );

  // 9. Rudra Nakshatra (ရုဒြနက္ခတ် · ၂၈ လုံးမူ)
  const rudraCard = nextTab('rudra', 'ရုဒြနက္ခတ်', 'ရုဒြနက္ခတ် (၂၈ လုံးမူ)', '../rudra/index.html');
  const rNatalTargets = rudraTargets(natalSun28.index, false);
  const rTransTargets = rudraTargets(transitSun28.index, false);
  const fmtRudra = (sunIdx, targets, moonIdx, moonLabel) => {
    const hitPos = targets.indexOf(moonIdx);
    const listStr = targets.map((starIdx, i) => `${star28(starIdx)} (${mm(rudraOrdinals[i])} လုံး)`).join('၊ ');
    return `နေစီး — ${star28(sunIdx)}\nရုဒြ ၅ လုံး — ${listStr}\n` +
      (hitPos >= 0
        ? `⚠ ${moonLabel} (${star28(moonIdx)}) ရုဒြသင့်နေသည် (${mm(rudraOrdinals[hitPos])} လုံးမြောက်)`
        : `✓ ${moonLabel} (${star28(moonIdx)}) ရုဒြမသင့်ပါ`);
  };
  addKvGrid(rudraCard, [
    ['မူလနေစီး → မူလဇနမ', fmtRudra(natalSun28.index, rNatalTargets, natalMoon28.index, 'မူလဇနမ'), rNatalTargets.includes(natalMoon28.index) ? 'alert' : 'good'],
    ['ကောဇာနေစီး → မူလဇနမ', fmtRudra(transitSun28.index, rTransTargets, natalMoon28.index, 'မူလဇနမ'), rTransTargets.includes(natalMoon28.index) ? 'alert' : 'good'],
    ['ကောဇာနေစီး → ကောဇာစန်း', fmtRudra(transitSun28.index, rTransTargets, transitMoon28.index, 'ကောဇာစန်း'), rTransTargets.includes(transitMoon28.index) ? 'alert' : 'good'],
  ]);
  addSubhead(rudraCard, 'ရုဒြ (၅) လုံး အသေးစိတ် နှိုင်းယှဉ်ဇယား');
  addTable(
    rudraCard,
    ['လုံးမြောက်', `မူလနေ (${names28[natalSun28.index]})`, `ကောဇာနေ (${names28[transitSun28.index]})`],
    rudraOrdinals.map((ord, idx) => {
      const ns = rNatalTargets[idx];
      const ts = rTransTargets[idx];
      return {
        hit: ns === natalMoon28.index || ts === natalMoon28.index || ts === transitMoon28.index,
        cells: [
          `${mm(ord)} လုံးမြောက်`,
          star28(ns) + (ns === natalMoon28.index ? ' ⚠ [မူလဇနမ]' : ''),
          star28(ts) + ([ts === natalMoon28.index ? 'မူလဇနမ' : '', ts === transitMoon28.index ? 'ကောဇာစန်း' : ''].filter(Boolean).length ? ` ⚠ [${[ts === natalMoon28.index ? 'မူလဇနမ' : '', ts === transitMoon28.index ? 'ကောဇာစန်း' : ''].filter(Boolean).join('၊ ')}]` : ''),
        ],
      };
    })
  );
  addNote(rudraCard, 'လောကပါလနက္ခတ် ၄ လုံး — အဒြနက္ခတ်၊ ဟဿတနက္ခတ်၊ ပြုဗ္ဗာသာဠ်နက္ခတ်၊ ဥတ္တရဘဒြပိုဒ်နက္ခတ်။\nမန္တန် — Om Namo Bhagavate Rudraya · Om Aim Rhim Kleem Chamundaye Vicche');

  // 10. Hidden Chakra (လျှို့ဝှက်အပ်သောစက်)
  const hiddenCard = nextTab('hidden', 'လျှို့ဝှက်အပ်သောစက်', 'လျှို့ဝှက်အပ်သောစက် (၂၇ လုံးမူ)', '../hidden-chakra/index.html');
  const hNatalRegs = hiddenChartRegions(natalSun27.index);
  const hNatalMatch = hNatalRegs.find(r => r.stars.includes(natalMoon27.index));
  const hTransRegs = hiddenChartRegions(transitSun27.index);
  const hTransMatch = hTransRegs.find(r => r.stars.includes(natalMoon27.index));
  addKvGrid(hiddenCard, [
    ['မူလ နေစီး → မူလ စန်းစီး', `${star27(natalSun27.index)} → ${star27(natalMoon27.index)} (${mm(suriyaSlot(natalMoon27.index, natalSun27.index) + 1)} လုံးမြောက်)\nဌာန — ${hNatalMatch.name}\n${hNatalMatch.reading}`],
    ['ကောဇာ နေစီး → မူလ စန်းစီး', `${star27(transitSun27.index)} → ${star27(natalMoon27.index)} (${mm(suriyaSlot(natalMoon27.index, transitSun27.index) + 1)} လုံးမြောက်)\nဌာန — ${hTransMatch.name}\n${hTransMatch.reading}`],
  ]);
  addSubhead(hiddenCard, `မူလ နေစီး (${star27(natalSun27.index)}) မှ ကိုယ်ခန္ဓာဌာန ၂၇ လုံး ဇယား`);
  addTable(
    hiddenCard,
    ['ကိုယ်ခန္ဓာအပိုင်း', 'နက္ခတ်များ (★ = မူလစန်းစီး)', 'အဟော'],
    hNatalRegs.map(r => ({
      hit: r.stars.includes(natalMoon27.index),
      cells: [
        r.name,
        r.stars.map(s => yatraNames[s] + (s === natalMoon27.index ? ' ★' : '')).join('၊ '),
        r.reading,
      ],
    }))
  );

  // 11. Rikta & Punna (ရိတ္တာနှင့် ပုဏ္ဏာ)
  const riktaCard = nextTab('rikta', 'ရိတ္တာနှင့် ပုဏ္ဏာ', 'ရိတ္တာနှင့် ပုဏ္ဏာ', '../rikta/index.html');
  addTable(riktaCard, ['အမျိုးအစား', 'မူလ', 'ကောဇာ'], [
    ['စန်းစီးနက္ခတ်', `${star27(natalPanchang.nakshatra)} · ${riktaGroups[natalPanchang.nakshatra % 2]}`, `${star27(transitPanchang.nakshatra)} · ${riktaGroups[transitPanchang.nakshatra % 2]}`],
    ['စန်းစီးရာသီ', `${rashiNames[Math.floor(natalPanchang.moon.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(natalPanchang.moon.longitude / 30) % 2]}`, `${rashiNames[Math.floor(transitPanchang.moon.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(transitPanchang.moon.longitude / 30) % 2]}`],
    ['နေစီးရာသီ', `${rashiNames[Math.floor(natalPanchang.sun.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(natalPanchang.sun.longitude / 30) % 2]}`, `${rashiNames[Math.floor(transitPanchang.sun.longitude / 30)]}ရာသီ · ${riktaGroups[Math.floor(transitPanchang.sun.longitude / 30) % 2]}`],
    ['တီထိ', `${natalTithiLabel} · ${riktaGroups[tithiGroup(natalPanchang.tithi)]}`, `${transitTithiLabel} · ${riktaGroups[tithiGroup(transitPanchang.tithi)]}`],
  ]);
  addSubhead(riktaCard, 'ဂြိုဟ် (၉) လုံး ရိတ္တာ / ပုဏ္ဏာ ဇယား');
  addTable(
    riktaCard,
    ['ဂြိုဟ်', 'မူလ နက္ခတ် · အုပ်စု', 'ကောဇာ နက္ခတ် · အုပ်စု'],
    natalSnap.planets.map(p => {
      const tp = transitSnap.byId[p.id];
      return [
        p.name,
        `${star27(p.starIndex)} · ${riktaGroups[p.starIndex % 2]}`,
        `${star27(tp.starIndex)} · ${riktaGroups[tp.starIndex % 2]}`,
      ];
    })
  );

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
  let natalChandraAnchor = null;
  try {
    const annualAnchorTime = new Date(calculateAnchor(4, transitIsoDT).instant);
    const annualAnchor = janmaAt(annualAnchorTime).index;
    const annualReg = chandraRegions(annualAnchor).find(r => r.stars.includes(natalMoon27.index));
    chandraItems.push(['နှစ်စဉ် စန္ဒြစက်', `အခြေခံ — ${star27(annualAnchor)}\nမူလဇနမ ကျရာဌာန — ${annualReg.name}\n${annualReg.reading}`]);
  } catch { /* skip */ }
  try {
    const natalAnchorTime = fullMoonSunrise(birth.isoDateTime, lat, lon);
    natalChandraAnchor = janmaAt(natalAnchorTime).index;
    const natalReg = chandraRegions(natalChandraAnchor).find(r => r.stars.includes(natalMoon27.index));
    chandraItems.push(['မူလ လပြည့်နေထွက် စန္ဒြစက်', `အခြေခံ — ${star27(natalChandraAnchor)}\nမူလဇနမ ကျရာဌာန — ${natalReg.name}\n${natalReg.reading}`]);
  } catch { /* skip */ }
  try {
    const monthlyAnchorTime = fullMoonSunrise(transitIsoDT, lat, lon);
    const monthlyAnchor = janmaAt(monthlyAnchorTime).index;
    const monthlyReg = chandraRegions(monthlyAnchor).find(r => r.stars.includes(natalMoon27.index));
    chandraItems.push(['လစဉ် ကောဇာ စန္ဒြစက်', `အခြေခံ — ${star27(monthlyAnchor)}\nမူလဇနမ ကျရာဌာန — ${monthlyReg.name}\n${monthlyReg.reading}`]);
  } catch { /* skip */ }
  if (chandraItems.length) addKvGrid(chandraCard, chandraItems);
  if (natalChandraAnchor !== null) {
    addSubhead(chandraCard, `မူလ စန္ဒြစက် (${star27(natalChandraAnchor)}) ကိုယ်ခန္ဓာဌာန ၂၇ လုံး ဇယား`);
    addTable(
      chandraCard,
      ['ကိုယ်ခန္ဓာအပိုင်း', 'နက္ခတ်များ', 'မူလဂြိုဟ်', 'အဟော'],
      chandraRegions(natalChandraAnchor).map(r => {
        const occ = natalSnap.planets.filter(p => r.stars.includes(p.starIndex)).map(p => p.name).join('၊ ') || '—';
        return {
          hit: r.stars.includes(natalMoon27.index),
          cells: [r.name, r.stars.map(s => yatraNames[s]).join('၊ '), occ, r.reading],
        };
      })
    );
  }

  // 14. Dasha Yoga (ဒဿယောဂစက်)
  const dashaCard = nextTab('dashayoga', 'ဒဿယောဂစက်', 'ဒဿယောဂစက် (၂၇ လုံး နှင့် ၁၄ တန်း သမသတ်ထွင်း)', '../index.html#dashayoga');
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
  addSubhead(dashaCard, 'မူလနေစီးမှ ဒဿယောဂသင့် နက္ခတ် (၁၀) လုံး ဇယား');
  addTable(
    dashaCard,
    ['အကြွင်း', 'နက္ခတ်', 'အကျိုးပေး', 'ကောဇာ ဂြိုဟ်စီး / ထွင်း'],
    dNatalToTrans.sunDashaStars.map(item => ({
      hit: item.isTransitMoon,
      cells: [
        mm(item.remainder),
        star27(item.star27Index) + (item.isTransitMoon ? ' ★ (ကောဇာစန်း)' : '') + (item.upagraha ? ` · ${item.upagraha}` : ''),
        item.raviYoga ? `${item.reading} (ရဝိယုဂ်နိုင်)` : item.reading,
        [
          item.occupants.length ? `စီး: ${item.occupants.map(p => p.name).join('၊ ')}` : '',
          item.piercers.length ? `ထွင်း: ${item.piercers.map(p => p.name).join('၊ ')}` : '',
        ].filter(Boolean).join(' | ') || '—',
      ],
    }))
  );
  addSubhead(dashaCard, 'ကောဇာ ၁၄ တန်း သမသတ်ထွင်းဇယား (၂၈ လုံးမူ)');
  addTable(
    dashaCard,
    ['တန်း', 'ဘယ်ဘက် (စီးဂြိုဟ်)', 'ညာဘက် (စီးဂြိုဟ်)'],
    dTrans.rows.map(row => {
      const lp = (dTrans.planetsByStar28.get(row.left28Index) ?? []).map(p => p.name).join('၊ ');
      const rp = (dTrans.planetsByStar28.get(row.right28Index) ?? []).map(p => p.name).join('၊ ');
      return {
        hit: row.rowNumber === dTrans.moonRowNumber,
        cells: [
          mm(row.rowNumber),
          star28(row.left28Index) + (lp ? ` [${lp}]` : ''),
          star28(row.right28Index) + (rp ? ` [${rp}]` : ''),
        ],
      };
    })
  );

  // 15. Jamitra & Samghatika (ဇာမိတြနက္ခတ်)
  const jamitraCard = nextTab('jamitra', 'ဇာမိတြနက္ခတ်', 'ဇာမိတြ နှင့် သံဃာဋိကနက္ခတ်', '../index.html#jamitra');
  const jRes = evaluateNatalJamitra(birthInstant, lat, lon, transitInstant);
  const trLagna = lagnaNakshatraAt(transitInstant, lat, lon);
  const trJamitraIdx = (trLagna.index + 11) % 27;
  addKvGrid(jamitraCard, [
    ['မူလ ဇာမိတြ (လဂ်မှ ၁၂ လုံးမြောက်)', `${star27(jRes.natalJamitraIndex)}\nမူလဂြိုဟ် — ${jRes.natalOnJamitra.map(p => p.name).join('၊ ') || 'မရှိ'}\nကောဇာဂြိုဟ် — ${jRes.transitOnJamitra.map(p => p.name).join('၊ ') || 'မရှိ'}`, jRes.hasNatalDosha ? 'alert' : 'good'],
    ['မူလ သံဃာဋိက (စန်းမှ ၁၆ လုံးမြောက်)', `${star27(jRes.natalSamghatikaIndex)}\nမူလဂြိုဟ် — ${jRes.natalOnSamghatika.map(p => p.name).join('၊ ') || 'မရှိ'}\nကောဇာဂြိုဟ် — ${jRes.transitOnSamghatika.map(p => p.name).join('၊ ') || 'မရှိ'}`],
    [`ကောဇာ လဂ် ဇာမိတြ (${townMm})`, `ကောဇာလဂ် — ${star27(trLagna.index)}\nကောဇာ ဇာမိတြ — ${star27(trJamitraIdx)}\nကောဇာစန်း တိုက်ဆိုင်မှု — ${transitMoon27.index === trJamitraIdx ? '✦ တိုက်ဆိုင်နေသည်' : 'မတိုက်ဆိုင်ပါ'}`],
  ]);
  addSubhead(jamitraCard, 'ဂြိုဟ် (၉) လုံး ဇာမိတြ / သံဃာဋိက စစ်ဆေးဇယား');
  addTable(
    jamitraCard,
    ['ဂြိုဟ်', 'မူလ စီးနက္ခတ်', 'ကောဇာ စီးနက္ခတ်'],
    natalSnap.planets.map(p => {
      const tp = transitSnap.byId[p.id];
      const nTag = p.starIndex === jRes.natalJamitraIndex ? ' ⚠ ဇာမိတြ' : p.starIndex === jRes.natalSamghatikaIndex ? ' ★ သံဃာဋိက' : '';
      const tTag = tp.starIndex === jRes.natalJamitraIndex ? ' ⚠ မူလဇာမိတြ' : tp.starIndex === jRes.natalSamghatikaIndex ? ' ★ မူလသံဃာဋိက' : tp.starIndex === trJamitraIdx ? ' ✦ ကောဇာဇာမိတြ' : '';
      return {
        hit: Boolean(nTag || tTag),
        cells: [p.name, star27(p.starIndex) + nTag, star27(tp.starIndex) + tTag],
      };
    })
  );

  // 16. Meinmamyat Chakra (မိန်းမမြတ်စက်)
  const mmCard = nextTab('meinmamyat', 'မိန်းမမြတ်စက်', 'မိန်းမမြတ်စက် (ကိုးကွက် အဋ္ဌလက်ခွင် နှင့် ၂၃ တွဲ)', '../index.html#meinmamyat');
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
  addSubhead(mmCard, `မူလနေစီး (${star27(natalSun27.index)}) မှ ကိုးကွက် အဋ္ဌလက်ခွင်ဇယား`);
  addTable(
    mmCard,
    ['အရပ်မျက်နှာ', 'နက္ခတ် (၃) လုံး', 'အဟော'],
    mmNatal.boxes.map(b => ({
      hit: b.index === mmNatal.activeBox.index,
      cells: [
        b.direction,
        b.stars.map(s => yatraNames[s] + (s === natalMoon27.index ? ' ★' : '')).join('၊ '),
        b.reading,
      ],
    }))
  );
  const moonPairs = pairsForStar(natalMoon27.index);
  if (moonPairs.length) {
    addSubhead(mmCard, `မိမိဇနမ (${star27(natalMoon27.index)}) နှင့် သက်ဆိုင်သော နက္ခတ် (၂၃) တွဲများ`);
    addTable(
      mmCard,
      ['အမှတ်', 'ပထမ (မူလ) → ဒုတိယ (မူလီ)', 'အဟော'],
      moonPairs.map(p => [mm(p.number), `${star27(p.first)} → ${star27(p.second)}`, p.reading])
    );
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
    ['တာရာ', 'ဇနမ', 'အနုဇနမ', 'တြိဇနမ', 'အဟော'],
    taraNames.map(([tName, tDesc], idx) => ({
      hit: idx === taraIdx,
      cells: [
        tName,
        star27((natalMoon27.index + idx) % 27),
        star27((natalMoon27.index + idx + 9) % 27),
        star27((natalMoon27.index + idx + 18) % 27),
        tDesc,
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
  addSubhead(wishCard, 'နက္ခတ် ၂၇ လုံး အရပ်မျက်နှာဇယား အပြည့်အစုံ');
  addTable(
    wishCard,
    ['နက္ခတ်', 'မိမိအတွက် ဆုတောင်းရန်', 'သူတစ်ပါးကို ဆုပေးရန်'],
    yatraNames.map((nName, idx) => ({
      hit: idx === transitMoon27.index,
      cells: [
        `${mm(idx + 1)}။ ${nName}` + (idx === transitMoon27.index ? ' ★ (ကောဇာစန်း)' : idx === natalMoon27.index ? ' (မူလဇနမ)' : ''),
        wishSelfDirections[idx],
        wishBlessingDirections[idx],
      ],
    }))
  );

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

  // 20. Kalanala Chakra (ကာလာနလစက်)
  const kalaCard = nextTab('kalanala', 'ကာလာနလစက်', 'ကာလာနလစက် (ဂူဍ · စတုဒ္ဒဿ · ဘူမိ)', '../kalanala/index.html');
  const kalaItems = [];
  let gudaRotated = null;
  let gudaAnchor = null;
  try {
    const anchorInfo = calculateAnchor(0, transitIsoDT);
    gudaAnchor = anchorInfo.anchor;
    gudaRotated = rotateStars(anchorInfo.anchor);
    const gudaHit = gudaRotated.find(item => item.star === natalMoon28.index);
    const [gName, gReading] = kalanalaGroups[gudaHit.group];
    kalaItems.push(['ဂူဍကာလာနလစက် (မူလဇနမ)', `စမှတ် — ${star28(anchorInfo.anchor)}\nဌာန — ${gName}\n${gReading}`]);

    const c14SlotIdx = (natalMoon28.index - anchorInfo.anchor + 28) % 28;
    const c14Grp = fourteenSlots[c14SlotIdx];
    kalaItems.push(['စတုဒ္ဒဿဂူဍကာလာနလစက်', `ဌာန — ${fourteenGroups[c14Grp]}\n${fourteenReadings[c14Grp]}`]);
  } catch { /* skip */ }
  try {
    const bhumi = calculateBhumi(transitIsoDT);
    const dirIdx = bhumiDirectionOf(natalMoon28.index, bhumi.anchor);
    const moonDirIdx = bhumiDirectionOf(bhumi.moon, bhumi.anchor);
    kalaItems.push([
      'ကာလရေခါ ဘူမိစက်',
      `စမှတ် — ${star28(bhumi.anchor)}\nမူလဇနမ အရပ် — ${bhumiDirections[dirIdx] ?? '—'}\nကောဇာစန်း အရပ် — ${bhumiDirections[moonDirIdx] ?? '—'}`,
    ]);
  } catch { /* skip */ }
  if (kalaItems.length) addKvGrid(kalaCard, kalaItems);
  if (gudaRotated) {
    addSubhead(kalaCard, `ဂူဍကာလာနလစက် (စမှတ် — ${star28(gudaAnchor)}) ဌာနအားလုံး ဇယား`);
    addTable(
      kalaCard,
      ['ဌာန', 'နက္ခတ်များ (★ = မူလဇနမ)', 'အဟော'],
      kalanalaGroups.map(([gName, gReading], gIdx) => {
        const stars = gudaRotated.filter(it => it.group === gIdx).map(it => it.star);
        return {
          hit: stars.includes(natalMoon28.index),
          cells: [gName, stars.map(s => names28[s] + (s === natalMoon28.index ? ' ★' : '')).join('၊ '), gReading],
        };
      })
    );
  }

  // 21. Rahu Kalanala Chakra (ရာဟုကာလာနလစက်)
  const rahuCard = nextTab('rahu-kalanala', 'ရာဟုကာလာနလ', 'ရာဟုကာလာနလစက် (ဒွိဒင်္ဂ · ဆဋ္ဌင်္ဂ · ဒဿင်္ဂ)', '../rahu-kalanala/index.html');
  const rahuLabelOf = key => (rahuSections[key]?.[0] ?? '—');
  const rahuIsLiving = g => g === 'jiva' || g === 'guru';
  const birthMoon28NoAbhijit = natalMoon27.index + Number(natalMoon27.index >= 21);
  const rahuBirthMap = rahuBirthStarPositions(birthMoon28NoAbhijit);
  const nRahu28 = ekaggalaPos(natalSnap.byId.rahu).index;
  const tRahu28 = ekaggalaPos(transitSnap.byId.rahu).index;
  const nGuru28 = rahuMod(nRahu28 + 14);
  const tGuru28 = rahuMod(tRahu28 + 14);
  const nSun28Rk = ekaggalaPos(natalSnap.byId.sun).index;
  const tSun28Rk = ekaggalaPos(transitSnap.byId.sun).index;
  const nMoon28Rk = ekaggalaPos(natalSnap.byId.moon).index;
  const tMoon28Rk = ekaggalaPos(transitSnap.byId.moon).index;
  const tSat28Rk = ekaggalaPos(transitSnap.byId.saturn).index;

  const rkNatalBirth = rahuPlacement(nRahu28, birthMoon28NoAbhijit);
  const rkTransBirth = rahuPlacement(tRahu28, birthMoon28NoAbhijit);
  const rkTransSun = rahuPlacement(tRahu28, tSun28Rk);
  const rkTransMoon = rahuPlacement(tRahu28, tMoon28Rk);
  const rkSunLiv = rahuIsLiving(rkTransSun.dwi);
  const rkMoonLiv = rahuIsLiving(rkTransMoon.dwi);
  const rkTimingIdx = rkSunLiv ? (rkMoonLiv ? 3 : 0) : (rkMoonLiv ? 1 : 2);
  const rkContestIdx = rkTransSun.dwi === 'mu' && rkTransMoon.dwi === 'guru' ? 2
    : rkTransSun.dwi === 'guru' && rkTransMoon.dwi === 'mu' ? 3
    : [1, 0, 5, 4][rkTimingIdx];
  const rkShadContestText = rahuShadExcerpts.contest[rkTransSun.shad]?.[rkTransMoon.shad] ?? '—';
  const rkBhumiAdvice = {
    mu: 'တနင်္လာကို မျက်နှာမမူဘဲ ကျောဘက်ထားပါ။',
    guru: 'တနင်္လာကို မျက်နှာမူပါ။',
    head: 'တနင်္လာကို ဘယ်ဘက်ထားပါ သို့မဟုတ် မျက်နှာမူပါ။',
    tail: 'တနင်္လာကို ဘယ်ဘက်ထားပါ သို့မဟုတ် မျက်နှာမူပါ။',
    chest: 'တနင်္လာကို ညာဘက် သို့မဟုတ် ကျောဘက်ထားပါ။',
    belly: 'တနင်္လာကို ညာဘက် သို့မဟုတ် ကျောဘက်ထားပါ။',
  }[rkTransMoon.shad] ?? '—';
  const rkNatalLivingNum = Number(rahuIsLiving(rkNatalBirth.dwi));
  const rkTransLivingNum = Number(rahuIsLiving(rkTransBirth.dwi));
  const rkSatLivingNum = Number(rahuIsLiving(rahuPlacement(tRahu28, tSat28Rk).dwi));

  addKvGrid(rahuCard, [
    [
      'မူလ ရာဟု · မုခ / ဂူဍ → မူလဇနမ',
      `ရာဟု (မုခ) — ${star28(nRahu28)} · ကိတ် (ဂူဍ) — ${star28(nGuru28)}\nမူလဇနမ (${star28(birthMoon28NoAbhijit)}) — ဒွိ: ${rahuLabelOf(rkNatalBirth.dwi)} · ဆ: ${rahuLabelOf(rkNatalBirth.shad)} · ဒသ: ${rahuLabelOf(rkNatalBirth.dasa)}\nဘူမိအရပ် — ${rahuDirections[birthMoon28NoAbhijit] ?? '—'}`,
      rahuIsLiving(rkNatalBirth.dwi) ? 'good' : 'alert',
    ],
    [
      'ကောဇာ ရာဟု · မုခ / ဂူဍ → မူလဇနမ',
      `ရာဟု (မုခ) — ${star28(tRahu28)} · ကိတ် (ဂူဍ) — ${star28(tGuru28)}\nမူလဇနမ (${star28(birthMoon28NoAbhijit)}) — ဒွိ: ${rahuLabelOf(rkTransBirth.dwi)} · ဆ: ${rahuLabelOf(rkTransBirth.shad)} · ဒသ: ${rahuLabelOf(rkTransBirth.dasa)}\nကောဇာစန်း (${star28(tMoon28Rk)}) — ဒွိ: ${rahuLabelOf(rkTransMoon.dwi)} · ဆ: ${rahuLabelOf(rkTransMoon.shad)} · ဒသ: ${rahuLabelOf(rkTransMoon.dasa)}`,
      rahuIsLiving(rkTransBirth.dwi) ? 'good' : 'alert',
    ],
    [
      'ဒွိဒင်္ဂ အခါရွေး နှင့် နဂို/ယာယီ (ကောဇာ)',
      `အခါရွေး — ${rahuDwiExcerpts.timing[rkTimingIdx]}\nနဂို/ယာယီ — ${rahuDwiExcerpts.contest[rkContestIdx]}`,
      rkTimingIdx === 1 || rkTimingIdx === 3 ? 'good' : 'alert',
    ],
    [
      'ဆဋ္ဌင်္ဂ နဂို/ယာယီ နှင့် ဘူမိစက် (ကောဇာ)',
      `နဂို (${star28(tSun28Rk)} · ${rahuLabelOf(rkTransSun.shad)}) / ယာယီ (${star28(tMoon28Rk)} · ${rahuLabelOf(rkTransMoon.shad)})\n${rkShadContestText}\nဘူမိစက် (${rahuDirections[tMoon28Rk] ?? '—'}) — ${rkBhumiAdvice}`,
    ],
    [
      'ဒွိဒင်္ဂ မူလဇနမ အဟော နှင့် ယတြာ',
      `${rahuDwiExcerpts.natal[rkNatalLivingNum]}\nယတြာ — ${rahuDwiExcerpts.remedies[rkNatalLivingNum].join(' ')}`,
    ],
    [
      'ကောဇာ ယတြာ နှင့် စနေဆီရွေး',
      `ကောဇာဇနမ (${rahuLabelOf(rkTransBirth.dwi)}) ယတြာ — ${rahuDwiExcerpts.remedies[rkTransLivingNum].join(' ')}\nစနေ (${star28(tSat28Rk)}) ဆီရွေး — ${rahuDwiExcerpts.saturn[rkSatLivingNum].join(' ')}`,
    ],
  ]);
  addSubhead(rahuCard, 'ဇနမနှင့် ဆက်စပ်နက္ခတ် (၁၀) ပါး — မူလ နှင့် ကောဇာ ရာဟုကာလာနလ အဟောဇယား');
  addTable(
    rahuCard,
    ['အမျိုးအစား (နက္ခတ်)', 'မူလရာဟု (ဒွိ · ဆ · ဒသ)', 'ကောဇာရာဟု (ဒွိ · ဆ · ဒသ)', 'ကောဇာ ဆဋ္ဌင်္ဂ / ဒဿင်္ဂ အဟော'],
    rahuBirthStarRoles.map(([roleId, roleTitle]) => {
      const st = rahuBirthMap[roleId];
      const np = rahuPlacement(nRahu28, st);
      const tp = rahuPlacement(tRahu28, st);
      const shadRule = rahuShadExcerpts.rules[tp.shad]?.[roleId] ?? '';
      const dasaRule = rahuDasaExcerpts.rules[roleId]?.[tp.dasa] ?? '';
      const reading = [shadRule ? `[ဆဋ္ဌင်္ဂ] ${shadRule}` : '', dasaRule ? `[ဒဿင်္ဂ] ${dasaRule}` : ''].filter(Boolean).join('\n') || (rahuSections[tp.dasa]?.[1] ?? '—');
      return {
        hit: roleId === 'birth' || tp.dwi === 'mu' || tp.dwi === 'guru',
        cells: [
          `${roleTitle}\n${star28(st)}`,
          `${rahuLabelOf(np.dwi)} · ${rahuLabelOf(np.shad)} · ${rahuLabelOf(np.dasa)}`,
          `${rahuLabelOf(tp.dwi)} · ${rahuLabelOf(tp.shad)} · ${rahuLabelOf(tp.dasa)}`,
          reading,
        ],
      };
    })
  );
  addSubhead(rahuCard, 'ဂြိုဟ် (၉) လုံး ရာဟုကာလာနလ ဌာန နှင့် ဝေဓအထွင်း (လက်ယာ · သမသတ် · လက်ဝဲ)');
  addTable(
    rahuCard,
    ['ဂြိုဟ်', 'မူလ (စီး · ဒွိ/ဆ/ဒသ)', 'ကောဇာ (စီး · ဒွိ/ဆ/ဒသ)', `ကောဇာ ဝေဓ (${rahuVedhaNames.join(' · ')})`],
    natalSnap.planets.map(p => {
      const ns = p.id === 'ketu' ? nGuru28 : ekaggalaPos(p).index;
      const ts = p.id === 'ketu' ? tGuru28 : ekaggalaPos(transitSnap.byId[p.id]).index;
      const np = rahuPlacement(nRahu28, ns);
      const tp = rahuPlacement(tRahu28, ts);
      const vedhas = rahuDwiVedha(tRahu28, ts).map((vStar, i) => `${rahuVedhaNames[i]}: ${names28[vStar]}`).join(' · ');
      return {
        hit: ts === birthMoon28NoAbhijit || rahuDwiVedha(tRahu28, ts).includes(birthMoon28NoAbhijit),
        cells: [
          p.name,
          `${star28(ns)}\n${rahuLabelOf(np.dwi)} · ${rahuLabelOf(np.shad)} · ${rahuLabelOf(np.dasa)}`,
          `${star28(ts)}\n${rahuLabelOf(tp.dwi)} · ${rahuLabelOf(tp.shad)} · ${rahuLabelOf(tp.dasa)}`,
          vedhas,
        ],
      };
    })
  );

  // 22. Ravana Samhita (ရာဝဏသံဟိတာကျမ်း · စက် ၉ မျိုး)
  const ravanaCard = nextTab('ravana-samhita', 'ရာဝဏသံဟိတာ', 'ရာဝဏသံဟိတာကျမ်း (ဂြိုဟ် ၉ ပါး စက် ၉ မျိုး)', '../ravana-samhita/index.html');
  const ravanaWheels = [
    { id: 'sun', name: 'တနင်္ဂနွေ', top: 6, alias: '' },
    { id: 'moon', name: 'တနင်္လာ', top: 18, alias: 'သူလစက်' },
    { id: 'mars', name: 'အင်္ဂါ', top: 9, alias: 'ပရိဃစက်' },
    { id: 'mercury', name: 'ဗုဒ္ဓဟူး', top: 8, alias: '' },
    { id: 'jupiter', name: 'ကြာသပတေး', top: 0, reversed: true, alias: 'ဝိသကုမ္ဘစက်' },
    { id: 'venus', name: 'သောကြာ', top: 18, alias: 'ဂန္ဓစက်' },
    { id: 'saturn', name: 'စနေ', top: 16, alias: 'အတိဂန္ဓစက်' },
    { id: 'rahu', name: 'ရာဟု', top: 7, alias: 'ဝဇိရစက်' },
    { id: 'ketu', name: 'ကိတ်', top: 13, alias: '' },
  ];
  const ravanaStarAt = (w, off) => (w.top + (w.reversed ? -off : off) + 28) % 28;
  const ravanaOffOf = (w, s) => ((w.reversed ? w.top - s : s - w.top) % 28 + 28) % 28;
  const ravanaOppOf = (w, s) => {
    const off = ravanaOffOf(w, s);
    return ravanaStarAt(w, off === 0 ? 14 : off === 14 ? 0 : 28 - off);
  };
  const ravanaNatalStars = Object.fromEntries(natalSnap.planets.map(p => [p.id, ekaggalaPos(p).index]));
  const ravanaTransitStars = Object.fromEntries(transitSnap.planets.map(p => [p.id, ekaggalaPos(p).index]));
  const ravanaPlanetsAt = (map, s) => ravanaWheels.filter(w => map[w.id] === s).map(w => w.name);
  const ravanaRoleByStar = new Map();
  for (const [roleId, roleTitle] of rahuBirthStarRoles) {
    const st = rahuBirthMap[roleId];
    if (st !== undefined) ravanaRoleByStar.set(st, roleTitle.replace(/နက္ခတ်$/, ''));
  }
  const transitJanmaPierces = ravanaWheels
    .filter(w => ravanaOppOf(w, ravanaTransitStars[w.id]) === birthMoon28NoAbhijit)
    .map(w => `${w.name}စက် (${star28(ravanaTransitStars[w.id])} → မူလဇနမ)`);
  const natalJanmaPierces = ravanaWheels
    .filter(w => ravanaOppOf(w, ravanaNatalStars[w.id]) === birthMoon28NoAbhijit)
    .map(w => `${w.name}စက် (${star28(ravanaNatalStars[w.id])} → မူလဇနမ)`);

  addKvGrid(ravanaCard, [
    ['မူလဇနမ / ကောဇာစန်း', `မူလဇနမ — ${star28(birthMoon28NoAbhijit)}\nကောဇာစန်း — ${star28(tMoon28Rk)}`],
    [
      'ကောဇာ စက် (၉) မျိုး → မူလဇနမ အထွင်း',
      transitJanmaPierces.length ? `⚠ ${transitJanmaPierces.join('\n⚠ ')}` : '✓ ကောဇာဂြိုဟ်များ မူလဇနမကို သမသတ်မထွင်းပါ',
      transitJanmaPierces.length ? 'alert' : 'good',
    ],
    [
      'မူလ စက် (၉) မျိုး → မူလဇနမ အထွင်း',
      natalJanmaPierces.length ? `⚠ ${natalJanmaPierces.join('\n⚠ ')}` : '✓ မူလဂြိုဟ်များ မူလဇနမကို သမသတ်မထွင်းပါ',
      natalJanmaPierces.length ? 'alert' : 'good',
    ],
  ]);
  addSubhead(ravanaCard, 'ကောဇာ ဂြိုဟ် (၉) ပါး စက်အလိုက် သမသတ် အထွင်းဇယား');
  addTable(
    ravanaCard,
    ['စက်အမည်', 'ကောဇာ စီးနက္ခတ်', 'သမသတ် အထွင်းနက္ခတ်', 'မူလ ထွင်းဂြိုဟ်', 'ကောဇာ ထွင်းဂြိုဟ်', 'ဇနမဆယ်ပါး'],
    ravanaWheels.map(w => {
      const st = ravanaTransitStars[w.id];
      const opp = ravanaOppOf(w, st);
      const nP = ravanaPlanetsAt(ravanaNatalStars, opp);
      const tP = ravanaPlanetsAt(ravanaTransitStars, opp);
      const rHere = ravanaRoleByStar.get(st);
      const rOpp = ravanaRoleByStar.get(opp);
      const roleNotes = [rHere ? `စီး: ${rHere}` : '', rOpp ? `ထွင်း: ${rOpp}` : ''].filter(Boolean).join(' · ') || '—';
      return {
        hit: opp === birthMoon28NoAbhijit || Boolean(rOpp),
        cells: [
          w.alias ? `${w.name}စက် (${w.alias})` : `${w.name}စက်`,
          star28(st),
          star28(opp),
          nP.join('၊ ') || '—',
          tP.join('၊ ') || '—',
          roleNotes,
        ],
      };
    })
  );
  addSubhead(ravanaCard, 'မူလ ဂြိုဟ် (၉) ပါး စက်အလိုက် သမသတ် အထွင်းဇယား');
  addTable(
    ravanaCard,
    ['စက်အမည်', 'မူလ စီးနက္ခတ်', 'သမသတ် အထွင်းနက္ခတ်', 'မူလ ထွင်းဂြိုဟ်', 'ကောဇာ ထွင်းဂြိုဟ်', 'ဇနမဆယ်ပါး'],
    ravanaWheels.map(w => {
      const st = ravanaNatalStars[w.id];
      const opp = ravanaOppOf(w, st);
      const nP = ravanaPlanetsAt(ravanaNatalStars, opp);
      const tP = ravanaPlanetsAt(ravanaTransitStars, opp);
      const rHere = ravanaRoleByStar.get(st);
      const rOpp = ravanaRoleByStar.get(opp);
      const roleNotes = [rHere ? `စီး: ${rHere}` : '', rOpp ? `ထွင်း: ${rOpp}` : ''].filter(Boolean).join(' · ') || '—';
      return {
        hit: opp === birthMoon28NoAbhijit || Boolean(rOpp),
        cells: [
          w.alias ? `${w.name}စက် (${w.alias})` : `${w.name}စက်`,
          star28(st),
          star28(opp),
          nP.join('၊ ') || '—',
          tP.join('၊ ') || '—',
          roleNotes,
        ],
      };
    })
  );
  addSubhead(ravanaCard, 'ဇနမဆယ်ပါးနက္ခတ် နှင့် စက် (၉) မျိုး အထွင်းစစ်ဆေးချက်');
  addTable(
    ravanaCard,
    ['စဉ် · အမျိုးအစား', 'နက္ခတ်', 'မူလ ထွင်းသောစက်များ', 'ကောဇာ ထွင်းသောစက်များ'],
    rahuBirthStarRoles.map(([roleId, roleTitle], idx) => {
      const st = rahuBirthMap[roleId];
      const nHits = ravanaWheels.filter(w => ravanaOppOf(w, ravanaNatalStars[w.id]) === st).map(w => w.name);
      const tHits = ravanaWheels.filter(w => ravanaOppOf(w, ravanaTransitStars[w.id]) === st).map(w => w.name);
      return {
        hit: roleId === 'birth' || tHits.length > 0,
        cells: [
          `${mm(idx + 1)}။ ${roleTitle}`,
          star28(st),
          nHits.join('၊ ') || '—',
          tHits.join('၊ ') || '—',
        ],
      };
    })
  );

  // 21. Tithi-Set (တိထိစက်)
  const tithiCard = nextTab('tithi', 'တိထိစက်', 'တိထိစက် (မူလ နှင့် ကောဇာ)', '../tithi-set/index.html');
  const nTithi = readTithi(birthInstant.getTime());
  const tTithi = readTithi(transitInstant.getTime());
  const nTGrp = tithiGroups[nTithi.group];
  const tTGrp = tithiGroups[tTithi.group];
  addKvGrid(tithiCard, [
    ['မူလ ဇာတိတိထိ', `${tithiLabel(nTithi.index)} · ${nTGrp.name} (${nTGrp.direction} · ${nTGrp.color})\nနတ် — ${nTithi.remedy.deity || '—'}\nသဘာဝ — ${nTithi.remedy.nature}\nအစီအရင် — ${nTithi.remedy.arrangement} · ယတြာ — ${nTithi.remedy.yadaya}\nအကျိုး — ${nTithi.remedy.benefit}`],
    ['ကောဇာ ရောက်ဆဲတိထိ', `${tithiLabel(tTithi.index)} · ${tTGrp.name} (${tTGrp.direction} · ${tTGrp.color})\nယုဂ် — ${tTithi.yugs.map(y => y.name).join('၊ ') || 'မရှိ'}\nအထူးတိထိ — ${tTithi.specialTithis.map(s => s.name).join('၊ ') || 'မရှိ'}\nအဝတ်သစ်ဝတ်အဟော — ${tTithi.garmentEffect}`, tTithi.specialTithis.length ? 'good' : ''],
    ['ကောဇာ တိထိအစီအရင် / ယတြာ', `နတ် — ${tTithi.remedy.deity || '—'}\nအစီအရင် — ${tTithi.remedy.arrangement}\nယတြာ — ${tTithi.remedy.yadaya}\nအကျိုး — ${tTithi.remedy.benefit}`],
  ]);
  addSubhead(tithiCard, 'ကောဇာ တိထိ အဝတ္ထာန် (၅) ဆင့် နှင့် အရပ်မျက်နှာဇယား');
  addTable(
    tithiCard,
    ['အဝတ္ထာန်', 'အုပ်စု · အရပ် · အရောင်', 'အသုံးပြုပုံ နှင့် မှတ်ချက်'],
    directionStages(tTithi.group).map(st => [
      st.stage,
      `${st.group.name} · ${st.group.direction} (${st.group.side}) · ${st.group.color}`,
      `${st.note}\n${st.group.note}`,
    ])
  );

  // 22. Nadika, Panchang & Akha (နာဒီကာ၊ ပဉ္စာင်္ဂ နှင့် အခါပဒေသာ)
  const nadikaCard = nextTab('nadika', 'နာဒီကာ / အခါ', `နာဒီကာ၊ ပဉ္စာင်္ဂ နှင့် အခါပဒေသာ (${townMm})`, '../index.html#akha');
  try {
    const trP = mstParts(transitInstant);
    const sol = solarTimes(transitIsoDate, lat, lon);
    const curMin = trP.hour24 * 60 + trP.minute + trP.second / 60;
    const isDay = curMin >= sol.sunrise && curMin < sol.sunset;
    const period = isDay ? 'day' : 'night';
    const anchor = isDay ? sol.sunrise : sol.sunset;
    const limit = isDay ? sol.sunset : sol.sunrise + 1440;
    const adjMin = !isDay && curMin < sol.sunrise ? curMin + 1440 : curMin;
    const wins = windowsFor(anchor, limit, 'equal');
    const activeWin = wins.find(w => adjMin >= w.start && adjMin < w.end) || wins[0];
    const rulerNum = getRuler(trP.weekday, activeWin.number, period);
    const rulerName = nadikaRulerNames[rulerNum] || mm(rulerNum);
    const [nadStar, nadEffect, nadTone] = nadikaCatalogs[trP.weekday][activeWin.number - 1];
    const akhaList = akhaMatches(trP.weekday, transitPanchang.tithi, transitPanchang.nakshatra, transitMoon28.index === 21);

    addKvGrid(nadikaCard, [
      ['နေထွက် / နေဝင်', `နေထွက် — ${fmtMins(sol.sunrise)}\nနေဝင် — ${fmtMins(sol.sunset)}`],
      ['လက်ရှိ နာဒီကာ (၃၀ ပိုင်း)', `${isDay ? 'နေ့' : 'ည'} အပိုင်း ${mm(activeWin.number)} (${fmtMins(activeWin.start)} – ${fmtMins(activeWin.end)})\nနက္ခတ် — ${nadStar} · စိုးမိုးဂြိုဟ် — ${rulerName} (${mm(rulerNum)})\n${nadEffect}`, toneMap(nadTone)],
      ['ပဉ္စာင်္ဂ (ကောဇာ)', `တီထိ — ${transitTithiLabel}\nနက္ခတ် — ${star27(transitPanchang.nakshatra)}\nစန်းရာသီ — ${rashiNames[Math.floor(transitPanchang.moon.longitude / 30)]}ရာသီ`],
    ]);
    if (akhaList.length) {
      addSubhead(nadikaCard, 'လက်ရှိ အခါပဒေသာ ယုဂ်များ နှင့် အဟောအပြည့်အစုံ');
      addTable(
        nadikaCard,
        ['ယုဂ်အမည်', 'အခြေအနေ', 'ကျမ်းပါ အဟော'],
        akhaList.map(a => [
          a.name,
          a.type === 'good' ? 'ကောင်း' : a.type === 'caution' ? 'သတိပြု' : 'သာမန်',
          a.reading || akhaSourceReading(a.name) || a.note || '—',
        ])
      );
    }
    addSubhead(nadikaCard, `${isDay ? 'နေ့ပိုင်း' : 'ညပိုင်း'} နာဒီကာ (၃၀) ပိုင်း အပြည့်အစုံ`);
    addTable(
      nadikaCard,
      ['အပိုင်း', 'အချိန်', 'နက္ခတ် · စိုးမိုးဂြိုဟ်', 'အကျိုးပေး'],
      wins.map(w => {
        const [stName, eff] = nadikaCatalogs[trP.weekday][w.number - 1];
        const rN = getRuler(trP.weekday, w.number, period);
        return {
          hit: w.number === activeWin.number,
          cells: [
            mm(w.number),
            `${fmtMins(w.start)} – ${fmtMins(w.end)}`,
            `${stName} · ${nadikaRulerNames[rN] || mm(rN)}`,
            eff,
          ],
        };
      })
    );
  } catch {
    addNote(nadikaCard, 'နေထွက်/နေဝင် တွက်ချက်မှု မရရှိနိုင်ပါ။');
  }

  // 23. Chandra Story (စန္ဒြဇာတ်လမ်း)
  const csCard = nextTab('chandra-story', 'စန္ဒြဇာတ်လမ်း', 'စန္ဒြဇာတ်လမ်း (အဝတ္ထာန် · ဝေလာ · ကြိယာ)', '../chandra-story/index.html');
  const nCs = computeChandraSnapshot(birthInstant);
  const tCs = computeChandraSnapshot(transitInstant);
  addKvGrid(csCard, [
    ['မူလ ရာသီ အဝတ္ထာန် (၁၂ ပုံ)', `${nCs.rashiName} · အမှတ် ${mm(nCs.rashiAvastha.item.num)} (အပိုင်း ${mm(nCs.rashiAvastha.partNumber)})\n${nCs.rashiAvastha.item.text}`, toneMap(nCs.rashiAvastha.item.tone)],
    ['မူလ နက္ခတ် အဝတ္ထာန် (၁၂ ပုံ)', `${nCs.nakName} · အမှတ် ${mm(nCs.nakAvastha.item.num)}\n${nCs.nakAvastha.item.text}`, toneMap(nCs.nakAvastha.item.tone)],
    ['မူလ စန္ဒြဝေလာ (၃၆ ပုံ)', `အမှတ် ${mm(nCs.vela.item.num)}\n${nCs.vela.item.text}`, toneMap(nCs.vela.item.tone)],
    ['မူလ စန္ဒြကြိယာ (၆၀ ပုံ)', `အမှတ် ${mm(nCs.kriya.item.num)}\n${nCs.kriya.item.text}`, toneMap(nCs.kriya.item.tone)],
    ['ကောဇာ ရာသီ/နက္ခတ် အဝတ္ထာန်', `ရာသီ (${tCs.rashiName} · အမှတ် ${mm(tCs.rashiAvastha.item.num)}) — ${tCs.rashiAvastha.item.text}\nနက္ခတ် (${tCs.nakName} · အမှတ် ${mm(tCs.nakAvastha.item.num)}) — ${tCs.nakAvastha.item.text}`],
    ['ကောဇာ စန္ဒြဝေလာ / ကြိယာ', `ဝေလာ (အမှတ် ${mm(tCs.vela.item.num)}) — ${tCs.vela.item.text}\nကြိယာ (အမှတ် ${mm(tCs.kriya.item.num)}) — ${tCs.kriya.item.text}`],
  ]);
  addSubhead(csCard, 'မူလ ဂြိုဟ် (၉) လုံး စန္ဒြဝေလာ (၃၆) နှင့် စန္ဒြကြိယာ (၆၀) ဇယား');
  addTable(
    csCard,
    ['ဂြိုဟ်', 'နက္ခတ် (ပါဒ)', 'စန္ဒြဝေလာ (၃၆)', 'စန္ဒြကြိယာ (၆၀)'],
    nCs.planets.map(p => [
      p.name,
      `${p.nakName} (${mm(p.pada)})`,
      `(${mm(p.vela.num)}) ${p.vela.text}`,
      `(${mm(p.kriya.num)}) ${p.kriya.text}`,
    ])
  );
  addSubhead(csCard, 'ကောဇာ ဂြိုဟ် (၉) လုံး စန္ဒြဝေလာ (၃၆) နှင့် စန္ဒြကြိယာ (၆၀) ဇယား');
  addTable(
    csCard,
    ['ဂြိုဟ်', 'နက္ခတ် (ပါဒ)', 'စန္ဒြဝေလာ (၃၆)', 'စန္ဒြကြိယာ (၆၀)'],
    tCs.planets.map(p => [
      p.name,
      `${p.nakName} (${mm(p.pada)})`,
      `(${mm(p.vela.num)}) ${p.vela.text}`,
      `(${mm(p.kriya.num)}) ${p.kriya.text}`,
    ])
  );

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
  addSubhead(snRitCard, `ကောဇာ နေစီး (${tSunDer.sunNakName}) — ပထမ နှင့် ဒုတိယကဏ္ဍ နက္ခတ်များ`);
  addTable(snRitCard, ['ကဏ္ဍ / အမျိုးအစား', 'သက်ဆိုင်ရာ နက္ခတ်များ'], [
    ['ပထမကဏ္ဍ · နှစ်ဖက်ကန်း (၇ လုံး)', tSunDer.part1.blind2.map(s => s.name).join('၊ ')],
    ['ပထမကဏ္ဍ · တစ်ဖက်ကန်း (၈ လုံး)', tSunDer.part1.blind1.map(s => s.name).join('၊ ')],
    ['ပထမကဏ္ဍ · နှစ်ဖက်မြင် (၁၂ လုံး)', tSunDer.part1.sight2.map(s => s.name).join('၊ ')],
    ['ဒုတိယကဏ္ဍ · သေနေသော (၅ လုံး)', tSunDer.part2.dead.map(s => s.name).join('၊ ')],
    ['ဒုတိယကဏ္ဍ · အသက်တစ်ဝက် (၁၄ လုံး)', tSunDer.part2.half.map(s => s.name).join('၊ ')],
    ['ဒုတိယကဏ္ဍ · အသက်ရှင်သန်မှုအပြည့် (၈ လုံး)', tSunDer.part2.alive.map(s => s.name).join('၊ ')],
  ]);
  addSubhead(snRitCard, 'တတိယကဏ္ဍ နှင့် တနင်္ဂနွေ အစီအရင် (ဂြိုဟ် ၉ လုံး · ၂၇ နက္ခတ်)');
  addTable(
    snRitCard,
    ['စိုးမိုးဂြိုဟ်', 'နက္ခတ် (၃) လုံး', 'အစီအရင် အကျိုးကျေးဇူး'],
    tSunRit.groups.map(g => ({
      hit: g.isActive,
      cells: [g.planetName, g.starNames.join('၊ '), g.benefit],
    }))
  );

  // 25. Kama Shastra (ကာမသျှတ္တရကျမ်း)
  const kamaCard = nextTab('kama', 'ကာမသျှတ္တရကျမ်း', 'ကာမသျှတ္တရကျမ်း', '../kama/index.html');
  const selfKamaGrp = kamaGroups.find(g => g.stars.includes(natalMoon27.index));
  const kamaTransitCmp = compareKamaStars(natalMoon27.index, transitMoon27.index);
  addKvGrid(kamaCard, [
    ['မိမိ စန်းစီးနက္ခတ် အုပ်စု', `${star27(natalMoon27.index)} · ${selfKamaGrp.name}အုပ်စု`],
    ['ကောဇာစန်းနှင့် တွဲဖက်မှု', `${star27(transitMoon27.index)} · ${kamaTransitCmp.second.name}အုပ်စု\n${kamaTransitCmp.reading}`],
  ]);
  addTable(
    kamaCard,
    ['အုပ်စု', 'မိမိနှင့် တွဲဖက်အဟော'],
    kamaGroups.map(g => [
      `${g.name}အုပ်စု (${g.stars.map(i => yatraNames[i]).join('၊ ')})`,
      compareKamaStars(natalMoon27.index, g.stars[0]).reading,
    ])
  );

  // --- 12 CHAKRAS FROM နက္ခတ္တ ---

  // 26. Nakshatra Anga Phala (နက္ခတ္တ အင်္ဂဖလ)
  const apCard = nextTab('angaphala', 'နက္ခတ္တ အင်္ဂဖလ', 'နက္ခတ္တ အင်္ဂဖလ နှင့် ၂၇ ရက်စာ', '../nakshatra-angaphala/index.html#angaphala');
  const apNatal = computeAngaPhalaForSnapshot(natalAngaSnap, natalMoon27.index, false);
  const apTransit = computeAngaPhalaForSnapshot(transitAngaSnap, natalMoon27.index, false);
  const apCycles = computeJanmaMoonCycles(natalMoon27.index, transitInstant, 3);
  addKvGrid(apCard, [
    ['လက်ရှိ ၂၇ ရက်စာ အတိုဟောနည်း', `${apCycles.active.entryForecast.dayName} (${formatRange(apCycles.active.entry, apCycles.active.exit)})\n${apCycles.active.entryForecast.effect}`, toneMap(apCycles.active.entryForecast.tone)],
  ]);
  const apTransById = Object.fromEntries(apTransit.map(x => [x.id, x]));
  addSubhead(apCard, 'မူလ နှင့် ကောဇာ ဂြိုဟ် (၉) လုံး နက္ခတ္တ အင်္ဂဖလ (မူရင်း + မူကွဲ)');
  addTable(
    apCard,
    ['ဂြိုဟ်', 'မူလ အင်္ဂဖလ', 'ကောဇာ အင်္ဂဖလ (မူရင်း + မူကွဲ)'],
    apNatal.map(nItem => {
      const tItem = apTransById[nItem.id];
      const nText = nItem.id === 'moon'
        ? `ဇနမနက္ခတ် (${nItem.nakName})`
        : `${mm(nItem.count)} လုံး · ${nItem.anga.main.part} — ${nItem.anga.main.effect}` +
          (nItem.anga.variant ? `\n[မူကွဲ] ${nItem.anga.variant.part} — ${nItem.anga.variant.effect}` : '');
      const tText = `${mm(tItem.count)} လုံး (${tItem.nakName}) · ${tItem.anga.main.part} — ${tItem.anga.main.effect}` +
        (tItem.anga.variant ? `\n[မူကွဲ] ${tItem.anga.variant.part} — ${tItem.anga.variant.effect}` : '');
      return [`${nItem.symbol} ${nItem.name}`, nText, tText];
    })
  );
  addSubhead(apCard, 'နေ့နံအလိုက် (၂၇) ရက်စာ အတိုဟောနည်း ဇယား');
  addTable(
    apCard,
    ['နေ့နံ', '(၂၇) ရက်စာ အကျိုးပေး'],
    JANMA_WEEKDAY_FORECAST.map(r => ({
      hit: r.weekday === apCycles.active.entryWeekday,
      cells: [r.dayName, r.effect],
    }))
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
      let nCell = `မူလစန်း (၁ တန့်) · ${natalAngaSnap.moon.rashiName} (${natalAngaSnap.moon.nakName})`;
      if (MOON_PLANET_ORDER.includes(id)) {
        const nP = natalAngaSnap.planets.find(p => p.id === id);
        const nH = ((nP.rashiIndex - moonRashi + 12) % 12) + 1;
        const nR = lookupMoonBhava(id, nH);
        nCell = `${nR.bhavaName} (${mm(nH)} တန့် · ${nP.rashiName}) — ${nR.text}`;
      }
      return [`${tP.symbol} ${tP.name}`, nCell, `${tR.bhavaName} (${mm(tH)} တန့် · ${tP.rashiName}) — ${tR.text}`];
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
  addSubhead(marsCard, `ကောဇာအင်္ဂါ (${mTT.marsNakName}) နက္ခတ် (၈) အုပ်စု အပြည့်အစုံ`);
  addTable(
    marsCard,
    ['အုပ်စု', 'နက္ခတ်များ', 'အဟော'],
    mTT.groups.map(g => ({
      hit: g.isActive,
      cells: [g.label, g.stars.map(s => s.name + (s.isMoon ? ' ★' : '')).join('၊ '), g.effect],
    }))
  );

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
  addSubhead(satCard, `ကောဇာစနေ (${sTrans.saturnNakName}) နက္ခတ် (၈) အုပ်စု အပြည့်အစုံ`);
  addTable(
    satCard,
    ['အုပ်စု (ကာလ)', 'နက္ခတ်များ (★ = မူလဇနမ)', 'အဟော'],
    sTrans.groups.map(g => ({
      hit: g.isActive,
      cells: [`${g.label} (${g.durationLabel})`, g.stars.map(s => s.name + (s.isJanma ? ' ★' : '')).join('၊ '), g.effect],
    }))
  );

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
  addSubhead(prCard, 'ဓမ္မ · အတ္ထ · ကာမ · မောက္ခ (၂၈ လုံး) နှင့် ဂြိုဟ်စီးမှုဇယား');
  addTable(
    prCard,
    ['အုပ်စု (ကာရက)', 'နက္ခတ် (၇) လုံး', 'မူလ ဂြိုဟ်များ', 'ကောဇာ ဂြိုဟ်များ'],
    PATHI_GROUP_ORDER.map(gId => {
      const g = PATHI_GROUPS[gId];
      const stars = NAKSHATRAS_28.filter(n => n.group === gId).map(n => n.name).join('၊ ');
      const nOcc = nPr.planets28.filter(p => p.nak28.group === gId).map(p => `${p.symbol}${p.name}`).join('၊ ') || '—';
      const tOcc = tPr.planets28.filter(p => p.nak28.group === gId).map(p => `${p.symbol}${p.name}`).join('၊ ') || '—';
      return {
        hit: tPr.rahu.nak28.group === gId,
        cells: [`${g.name} (${g.karaka})`, stars, nOcc, tOcc],
      };
    })
  );

  // 31. Chatu Pabba & Pancha Pabba Chakra (စတုပဗ္ဗစက် နှင့် ပဉ္စပဗ္ဗစက်)
  const pbCard = nextTab('pabba', 'စတုပဗ္ဗ / ပဉ္စပဗ္ဗ', 'စတုပဗ္ဗစက် နှင့် ပဉ္စပဗ္ဗစက်', '../nakshatra-angaphala/index.html#pabba');
  const selfNak28Num = siderealToNak28(natalAngaSnap.moon.lon).num;
  const transitNak28Num = siderealToNak28(transitAngaSnap.moon.lon).num;
  const pbRes = computePabba(selfNak28Num, gender, transitNak28Num);
  addKvGrid(pbCard, [
    ['သုံးရမည့်စက် / မိမိအုပ်စု', `${pbRes.chakraName} (${pbRes.starGender.label})\nမိမိ — ${pbRes.initiatorNakName} (${pbRes.initGroup.name})`],
    ['ကောဇာစန်းနှင့် ယှဉ်ချက်', `${pbRes.targetNakName} (${pbRes.targetGroup.name})\n${pbRes.comparison.verdict}\n${pbRes.comparison.detail}`, toneMap(pbRes.comparison.tone)],
  ]);
  addTable(
    pbCard,
    ['အုပ်စု', 'နက္ခတ်များ', 'အခြေအနေ'],
    pbRes.groups.map(g => ({
      hit: g.isInitGroup,
      cells: [
        g.name,
        g.starObjs.map(s => s.name).join('၊ '),
        g.isInitGroup ? 'မိမိအုပ်စု (ရေရှည်ရှောင်ရန်)' : 'အုပ်စုမတူ (ကောင်း)',
      ],
    }))
  );

  // 32. House / City Conquest Nakshatras (မြို့သိမ်း၊ အိမ်သိမ်းတဲ့ နက္ခတ်တွေ)
  const hnCard = nextTab('housenak', 'မြို့သိမ်း/အိမ်သိမ်း', 'မြို့သိမ်း၊ အိမ်သိမ်းတဲ့ နက္ခတ်တွေ', '../nakshatra-angaphala/index.html#housenak');
  const hnRes = computeHouseNakshatra(transitSun27.index, transitMoon27.index);
  addKvGrid(hnCard, [
    ['ကောဇာနေ → ကောဇာစန်း', `${hnRes.sunNakName} → ${hnRes.moonNakName} (${mm(hnRes.count)} လုံး · ${hnRes.activeGroup.origin})\n${hnRes.activeGroup.effect}`, toneMap(hnRes.activeGroup.tone)],
  ]);
  addSubhead(hnCard, `ကောဇာနေ (${hnRes.sunNakName}) မှ နက္ခတ် (၇) အုပ်စု အပြည့်အစုံ`);
  addTable(
    hnCard,
    ['အုပ်စု (မူလ)', 'နက္ခတ်များ (★ = ကောဇာစန်း)', 'အဟော'],
    hnRes.groups.map(grp => ({
      hit: grp.isActive,
      cells: [`${grp.label} · ${grp.origin}`, grp.stars.map(s => s.name + (s.isMoon ? ' ★' : '')).join('၊ '), grp.effect],
    }))
  );

  // 33. Paduma Chakra (ပဒုမ္မာစက်)
  const pdCard = nextTab('paduma', 'ပဒုမ္မာစက်', 'ပဒုမ္မာစက် (စနေ)', '../nakshatra-angaphala/index.html#paduma');
  const nPd = findPadumaZone(nSat.nakIndex);
  const tPd = findPadumaZone(tSat.nakIndex);
  addKvGrid(pdCard, [
    ['မူလစနေ ပဒုမ္မာစက်', `${nPd.nakName} → ${nPd.zone.name} (ကျောပေးရန်)\nသမသတ် (တိုင်ပင်/အလှူ) — ${nPd.opposite.name} (${nPd.opposite.counselGroup})\nယတြာနေရာ — ${nPd.zone.yatraPlace}`],
    ['ကောဇာစနေ ပဒုမ္မာစက်', `${tPd.nakName} → ${tPd.zone.name} (ကျောပေးရန်)\nသမသတ် (တိုင်ပင်/အလှူ) — ${tPd.opposite.name} (${tPd.opposite.counselGroup})\nယတြာနေရာ — ${tPd.zone.yatraPlace}`],
  ]);
  addSubhead(pdCard, 'ပဒုမ္မာစက် (၉) ကွက် အပြည့်အစုံ');
  addTable(
    pdCard,
    ['အရပ်မျက်နှာ', 'နက္ခတ် (၃) လုံး', 'သမသတ်', 'တိုင်ပင်/ယတြာ ပုဂ္ဂိုလ်'],
    Object.values(PADUMA_ZONES).map(z => ({
      hit: z.id === nPd.zone.id || z.id === tPd.zone.id,
      cells: [
        z.name + (z.id === tPd.zone.id ? ' ★ (ကောဇာစနေ)' : z.id === nPd.zone.id ? ' (မူလစနေ)' : ''),
        z.stars.map(i => yatraNames[i]).join('၊ '),
        PADUMA_ZONES[z.oppositeId].shortName,
        z.counselGroup,
      ],
    }))
  );

  // 34. Sun Pata & Ravi Yoga (ရှာမပြီးသေးသော နက္ခတ်များ)
  const spCard = nextTab('sunpata', 'ပါတ / ရဝိယုဂ်', 'ရှာမပြီးသေးသော နက္ခတ်များ (ပါတ / ရဝိယုဂ်)', '../nakshatra-angaphala/index.html#sunpata');
  const nSp = computeSunPata(natalSun27.index, natalAngaSnap.planets);
  const tSp = computeSunPata(transitSun27.index, transitAngaSnap.planets);
  addTable(
    spCard,
    ['အမည် (လုံးမြောက်)', 'မူလနေမှ နက္ခတ် (ဂြိုဟ်)', 'ကောဇာနေမှ နက္ခတ် (ဂြိုဟ်)', 'အကျိုးပေး'],
    nSp.items.map((nit, idx) => {
      const tit = tSp.items[idx];
      return {
        hit: nit.hasMoon || tit.hasMoon || tit.nakIndex === natalMoon27.index,
        cells: [
          `${nit.name} (${mm(nit.count)})`,
          `${nit.nakName}${nit.occupants.length ? ` · ${nit.occupants.map(o => o.symbol + o.name).join(' ')}` : ''}`,
          `${tit.nakName}${tit.occupants.length ? ` · ${tit.occupants.map(o => o.symbol + o.name).join(' ')}` : ''}`,
          nit.shortEffect,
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
  addSubhead(dkCard, 'အရပ် (၈) မျက်နှာ ဂြိုဟ်တည်နေရာ ဇယား');
  addTable(
    dkCard,
    ['အရပ်မျက်နှာ', 'နက္ခတ် နှင့် ပါဒ်များ', 'မူလ ဂြိုဟ်များ', 'ကောဇာ ဂြိုဟ်များ'],
    Object.values(DIKA_DIRECTIONS).map(d => {
      const nOcc = (nDk.byDirection[d.id] || []).map(p => `${p.symbol}${p.name}`).join('၊ ') || '—';
      const tOcc = (tDk.byDirection[d.id] || []).map(p => `${p.symbol}${p.name}`).join('၊ ') || '—';
      return {
        hit: d.isWealthZone && ((nDk.byDirection[d.id] || []).length > 0),
        cells: [d.name + (d.isFastZone ? ' ★' : d.isWealthZone ? ' ☆' : ''), d.starsLabel, nOcc, tOcc],
      };
    })
  );

  // 36. Kulakula Chakra (သရောဒယရဲ့ ကုလာကုလစက်)
  const kkCard = nextTab('kulakula', 'ကုလာကုလစက်', 'သရောဒယရဲ့ ကုလာကုလစက်', '../nakshatra-angaphala/index.html#kulakula');
  const nKk = computeKulakula(natalAngaSnap, birthInstant);
  const tKk = computeKulakula(transitAngaSnap, transitInstant);
  const kkLabel = cls => (CLASS_META[cls] || CLASS_META.kulakula).short;
  addKvGrid(kkCard, [
    ['မူလ (နက္ခတ် + တိထိ + နေ့)', `${nKk.trioVerdict}\nစန်း — ${nKk.moonNak28.name} (${kkLabel(nKk.moonCls)}) · တိထိ — ${nKk.tithi.paksha} ${mm(nKk.tithi.tithi15)} (${kkLabel(nKk.tithi.cls)}) · နေ့ — ${nKk.weekday.name} (${kkLabel(nKk.weekday.cls)})`, nKk.trioCounts.kula > nKk.trioCounts.akula ? 'good' : nKk.trioCounts.akula > nKk.trioCounts.kula ? 'alert' : ''],
    ['ကောဇာ (နက္ခတ် + တိထိ + နေ့)', `${tKk.trioVerdict}\nစန်း — ${tKk.moonNak28.name} (${kkLabel(tKk.moonCls)}) · တိထိ — ${tKk.tithi.paksha} ${mm(tKk.tithi.tithi15)} (${kkLabel(tKk.tithi.cls)}) · နေ့ — ${tKk.weekday.name} (${kkLabel(tKk.weekday.cls)})`, tKk.trioCounts.kula > tKk.trioCounts.akula ? 'good' : tKk.trioCounts.akula > tKk.trioCounts.kula ? 'alert' : ''],
  ]);
  addSubhead(kkCard, 'မူလ နှင့် ကောဇာ ဂြိုဟ် (၉) လုံး ကုလာကုလ ဇယား');
  addTable(
    kkCard,
    ['ဂြိုဟ်', 'မူလ (နက္ခတ် · အကျိုးပေး)', 'ကောဇာ (နက္ခတ် · အကျိုးပေး)'],
    nKk.planets.map((np, idx) => {
      const tp = tKk.planets[idx];
      return [
        `${np.symbol} ${np.name}`,
        `${np.nak28.name} (${kkLabel(np.starCls)}) — ${np.interaction}`,
        `${tp.nak28.name} (${kkLabel(tp.starCls)}) — ${tp.interaction}`,
      ];
    })
  );

  // 39. Age & Dasha Nakshatra (သက်ရောက်နက္ခတ် · ဒဿာနက္ခတ်)
  const ageCard = nextTab('age-nakshatra', 'သက်ရောက်/ဒဿာ', 'သက်ရောက်နက္ခတ် · ဒဿာနက္ခတ်', '../age-nakshatra/index.html');
  if (ageInfo) {
    const [thekYauk, dashaNak] = ageNakshatras(ageInfo.completed, natalMoon27.index);
    addKvGrid(ageCard, [
      ['ရောက်ဆဲ / ပြည့်ပြီးအသက်', `ရောက်ဆဲ ${mm(ageInfo.running)} နှစ် (${mm(ageInfo.completed)} နှစ်ပြည့်ပြီး)`],
      ['သက်ရောက်နက္ခတ် (အဿဝဏီစမှတ်)', `${star27(thekYauk.starIndex)} · ပါဒ ${mm(thekYauk.pada)}\n${rashiNames[thekYauk.rashiIndex]}ရာသီ (${thekYauk.rashiElement}) · နက္ခတ်ဓာတ် — ${thekYauk.starElement}`],
      ['ဒဿာနက္ခတ် (မူလဇနမစမှတ်)', `${star27(dashaNak.starIndex)} · ပါဒ ${mm(dashaNak.pada)}\n${rashiNames[dashaNak.rashiIndex]}ရာသီ (${dashaNak.rashiElement}) · နက္ခတ်ဓာတ် — ${dashaNak.starElement}`],
    ]);
    addSubhead(ageCard, 'လာမည့် (၅) နှစ်တာ သက်ရောက်နက္ခတ် နှင့် ဒဿာနက္ခတ် ဇယား');
    addTable(
      ageCard,
      ['အသက် (ပြည့်/ရောက်ဆဲ)', 'သက်ရောက်နက္ခတ် (ရာသီ · ဓာတ်)', 'ဒဿာနက္ခတ် (ရာသီ · ဓာတ်)'],
      Array.from({ length: 6 }, (_, offset) => {
        const comp = ageInfo.completed + offset;
        const [ty, dn] = ageNakshatras(comp, natalMoon27.index);
        return {
          hit: offset === 0,
          cells: [
            `${mm(comp)} ပြည့် / ${mm(comp + 1)} နှစ်ထဲ` + (offset === 0 ? ' (ယခု)' : ''),
            `${star27(ty.starIndex)} (${mm(ty.pada)} ပါဒ) · ${rashiNames[ty.rashiIndex]} · ${ty.starElement}`,
            `${star27(dn.starIndex)} (${mm(dn.pada)} ပါဒ) · ${rashiNames[dn.rashiIndex]} · ${dn.starElement}`,
          ],
        };
      })
    );
  } else {
    addNote(ageCard, 'သက်ရောက်နက္ခတ်နှင့် ဒဿာနက္ခတ် တွက်ရန် ကောဇာရက်စွဲသည် မွေးသက္ကရာဇ်ထက် နောက်ကျရမည်။');
  }

  // 40. Vedha Nakshatras (ဝေဒနက္ခတ်များ)
  const vedhaCard = nextTab('vedha-nakshatra', 'ဝေဒနက္ခတ်များ', 'ဝေဒနက္ခတ်များ (၂၇ လုံးမူ)', '../vedha-nakshatra/index.html');
  const janmaVedhas = vedhaPartners[natalMoon27.index] || [];
  const transitMoonVedhas = vedhaPartners[transitMoon27.index] || [];
  const natalOnJanmaVedha = natalSnap.planets.filter(p => janmaVedhas.includes(p.starIndex));
  const transitOnJanmaVedha = transitSnap.planets.filter(p => janmaVedhas.includes(p.starIndex));
  const isTransitMoonVedhaJanma = janmaVedhas.includes(transitMoon27.index);
  addKvGrid(vedhaCard, [
    ['မူလဇနမ ဝေဒဖက်နက္ခတ်', `${star27(natalMoon27.index)} ↔ ${janmaVedhas.map(star27).join('၊ ')}`],
    ['မူလဂြိုဟ် ဝေဒသင့်မှု', natalOnJanmaVedha.length ? `⚠ ${natalOnJanmaVedha.map(p => `${p.name} (${star27(p.starIndex)})`).join('၊ ')}` : '✓ မူလဂြိုဟ် ဝေဒသင့်မှု မရှိပါ', natalOnJanmaVedha.length ? 'alert' : 'good'],
    ['ကောဇာဂြိုဟ် ဝေဒသင့်မှု', transitOnJanmaVedha.length ? `⚠ ${transitOnJanmaVedha.map(p => `${p.name} (${star27(p.starIndex)})`).join('၊ ')}` : '✓ ကောဇာဂြိုဟ် ဝေဒသင့်မှု မရှိပါ', transitOnJanmaVedha.length ? 'alert' : 'good'],
    ['ကောဇာစန်း ဝေဒဖက်', `${star27(transitMoon27.index)} ↔ ${transitMoonVedhas.map(star27).join('၊ ')}${isTransitMoonVedhaJanma ? '\n⚠ ကောဇာစန်းသည် မူလဇနမနှင့် ဝေဒသင့်နေသည်' : ''}`, isTransitMoonVedhaJanma ? 'alert' : ''],
  ]);
  addSubhead(vedhaCard, 'ဂြိုဟ် (၉) လုံး ဝေဒနက္ခတ် စစ်ဆေးဇယား');
  addTable(
    vedhaCard,
    ['ဂြိုဟ်', 'မူလ စီးနက္ခတ် → ဝေဒဖက်', 'ကောဇာ စီးနက္ခတ် → ဝေဒဖက်'],
    natalSnap.planets.map(p => {
      const tp = transitSnap.byId[p.id];
      const nv = (vedhaPartners[p.starIndex] || []).map(star27).join('၊ ');
      const tv = (vedhaPartners[tp.starIndex] || []).map(star27).join('၊ ');
      const hit = janmaVedhas.includes(p.starIndex) || janmaVedhas.includes(tp.starIndex);
      return {
        hit,
        cells: [p.name, `${star27(p.starIndex)} ↔ ${nv}`, `${star27(tp.starIndex)} ↔ ${tv}`],
      };
    })
  );

  // 41–44. Satta Salaka Kalanala Chakra (သတ္တသလာက ကာလာနလစက် ၄ မျိုး)
  const sattaNatalPos = calcSattaPositions(birthInstant).positions;
  const sattaTransitPos = calcSattaPositions(transitInstant).positions;
  const sattaNatalCard = nextTab('satta-natal', 'သတ္တသလာက', 'သတ္တသလာက ကာလာနလစက် (မူလ နှင့် ကောဇာ)', '../satta-kalanala/index.html#natal');
  const snMoon28 = sattaNatalPos.moon.star28;
  const stMoon28 = sattaTransitPos.moon.star28;
  const snMoonDir = SATTA_DIRS[snMoon28.dir];
  const stMoonDir = SATTA_DIRS[stMoon28.dir];
  const snSys1OnTransitMoon = getSystem1Rule(sattaNatalPos.moon.idx27, sattaTransitPos.moon.idx27);
  addKvGrid(sattaNatalCard, [
    ['မူလဇနမ အရပ် နှင့် ဓာတ်', `${snMoon28.name} (${snMoonDir.name})\nစိုးမိုး — ${snMoonDir.rulerName} · ${snMoonDir.element} · ${snMoonDir.guardian}\nသမသတ်ထွင်း — ${SATTA_NAK_28[snMoon28.vedha].name} (ထွင်းပါဒ ${mm(sattaVedhaPada(sattaNatalPos.moon.pada28))})`],
    ['ကောဇာစန်း အရပ် နှင့် ဓာတ်', `${stMoon28.name} (${stMoonDir.name})\nစိုးမိုး — ${stMoonDir.rulerName} · ${stMoonDir.element} · ${stMoonDir.guardian}\nသမသတ်ထွင်း — ${SATTA_NAK_28[stMoon28.vedha].name} (ထွင်းပါဒ ${mm(sattaVedhaPada(sattaTransitPos.moon.pada28))})`],
    ['ပထမစနစ် (မူလစန်း → ကောဇာစန်း)', `${snSys1OnTransitMoon.planetName}စိုးမိုး (${snSys1OnTransitMoon.statusLabel})\n${snSys1OnTransitMoon.reading}\n${snSys1OnTransitMoon.marketNote}`, snSys1OnTransitMoon.status === 'good' ? 'good' : 'alert'],
  ]);
  addSubhead(sattaNatalCard, 'ဂြိုဟ် (၉) လုံး သတ္တသလာက သမသတ်ထွင်း နှင့် ပထမစနစ် အဟောဇယား');
  addTable(
    sattaNatalCard,
    ['ဂြိုဟ်', 'မူလ (နက္ခတ် · အရပ် → ထွင်း)', 'ကောဇာ (နက္ခတ် · အရပ် → ထွင်း)', 'ကောဇာ ပထမစနစ် (မူလစန်းမှ)'],
    SATTA_PLANETS.map(pl => {
      const np = sattaNatalPos[pl.id];
      const tp = sattaTransitPos[pl.id];
      const s1 = getSystem1Rule(sattaNatalPos.moon.idx27, tp.idx27);
      const hitsJanma = tp.star28.vedha === snMoon28.id || np.star28.vedha === snMoon28.id;
      return {
        hit: hitsJanma,
        cells: [
          `${pl.symbol} ${pl.name}`,
          `${np.star28.name} (${SATTA_DIRS[np.star28.dir].name}) → ${SATTA_NAK_28[np.star28.vedha].name}`,
          `${tp.star28.name} (${SATTA_DIRS[tp.star28.dir].name}) → ${SATTA_NAK_28[tp.star28.vedha].name}` + (tp.star28.vedha === snMoon28.id ? ' ⚠ မူလဇနမထွင်း' : ''),
          `${s1.planetName} (${s1.statusLabel}) — ${s1.reading}`,
        ],
      };
    })
  );

  // 42. Advanced Satta Salaka (အဆင့်မြင့် သတ္တသလာက · ရုပ်/စိတ် ပရိယဒဏ္ဍ)
  const sattaAdvCard = nextTab('satta-adv', 'အဆင့်မြင့် သတ္တသလာက', 'အဆင့်မြင့် သတ္တသလာက ကာလာနလစက် (ရုပ်/စိတ် ပရိယဒဏ္ဍ)', '../satta-kalanala/index.html#advanced');
  const snAdvRels = sattaAdvancedRelations(snMoon28.id);
  const stAdvRels = sattaAdvancedRelations(stMoon28.id);
  addKvGrid(sattaAdvCard, [
    [`မူလဇနမ (${snMoon28.name}) အထွင်း ၃ မျိုး`, snAdvRels.map(r => `${r.kind} — ${r.star.name} (${r.barrier} ပရိယဒဏ္ဍ)`).join('\n')],
    [`ကောဇာစန်း (${stMoon28.name}) အထွင်း ၃ မျိုး`, stAdvRels.map(r => `${r.kind} — ${r.star.name} (${r.barrier} ပရိယဒဏ္ဍ)`).join('\n')],
  ]);
  addSubhead(sattaAdvCard, 'ကောဇာ ဂြိုဟ် (၉) လုံး လက်ယာ · သမသတ် · လက်ဝဲ ပရိယဒဏ္ဍ အထွင်းဇယား');
  addTable(
    sattaAdvCard,
    ['ဂြိုဟ် (ကောဇာနက္ခတ်)', 'လက်ယာ အထွင်း', 'သမသတ် အထွင်း', 'လက်ဝဲ အထွင်း'],
    SATTA_PLANETS.map(pl => {
      const tp = sattaTransitPos[pl.id];
      const rels = sattaAdvancedRelations(tp.star28.id);
      const hit = rels.some(r => r.star.id === snMoon28.id);
      return {
        hit,
        cells: [
          `${pl.symbol} ${pl.name} (${tp.star28.name})`,
          ...rels.map(r => `${r.star.name} (${r.barrier})` + (r.star.id === snMoon28.id ? ' ⚠ မူလဇနမ' : '')),
        ],
      };
    })
  );

  // 43. Tithi Satta Salaka (တီထိသတ္တသလာက ကာလာနလစက်)
  const sattaTithiCard = nextTab('satta-tithi', 'တီထိသတ္တသလာက', 'တီထိသတ္တသလာက ကာလာနလစက်', '../satta-kalanala/index.html#tithi');
  const nSattaTNum = sattaTithiNumber(sattaNatalPos);
  const tSattaTNum = sattaTithiNumber(sattaTransitPos);
  const nSattaT = sattaTithiChakra(nSattaTNum);
  const tSattaT = sattaTithiChakra(tSattaTNum);
  const fmtSattaTithi = (tNum, tRes, lbl) =>
    `${lbl} (အလုံး ${mm(tNum)}) · ${tRes.ruler.name} စိုးမိုး\n${tRes.group[0]}တီထိ · ${tRes.group[1]}ဓာတ်\n` +
    (tRes.star ? `တွဲဖက်နက္ခတ် — ${tRes.star.name} (${SATTA_DIRS[tRes.star.dir].name})` : `ပရိယဒဏ္ဍထောင့်တီထိ (တီထိ ${mm(tRes.cornerPartner)} နှင့်တွဲ)`);
  addKvGrid(sattaTithiCard, [
    ['မူလ တီထိသတ္တသလာက', fmtSattaTithi(nSattaTNum, nSattaT, natalTithiLabel)],
    ['ကောဇာ တီထိသတ္တသလာက', fmtSattaTithi(tSattaTNum, tSattaT, transitTithiLabel)],
  ]);
  if (tSattaT.relations.length) {
    addSubhead(sattaTithiCard, `ကောဇာတီထိ (${transitTithiLabel}) အထွင်း ၃ မျိုး`);
    addTable(
      sattaTithiCard,
      ['အထွင်း', 'တီထိအလုံး', 'တွဲဖက်နက္ခတ်', 'ပရိယဒဏ္ဍ'],
      tSattaT.relations.map(r => ({
        hit: r.star.id === snMoon28.id,
        cells: [r.kind, `တီထိ ${mm(r.number)}`, r.star.name + (r.star.id === snMoon28.id ? ' ⚠ မူလဇနမ' : ''), r.barrier],
      }))
    );
  }

  // 44. Satta Salaka Rahu Directions (သတ္တသလာကရဲ့ ရာဟု)
  const sattaRahuCard = nextTab('satta-rahu', 'သတ္တသလာက ရာဟု', 'သတ္တသလာကရဲ့ ရာဟု (အရပ်မျက်နှာ ၅ စနစ်)', '../satta-kalanala/index.html#rahu');
  const srBase = sattaSalakaRahu(sattaTransitPos.rahu, sattaTransitPos.sun);
  const srRashi = rashiRahuFromSunLon(sattaTransitPos.sun.longitude);
  const srPaksha = pakshaRahu(sattaTransitPos.sun.longitude, sattaTransitPos.moon.longitude);
  const srDayWin = computeSolarDayWindow(transitInstant, lat, lon);
  const srSep = separateMonthAndWeekdayRahu(transitInstant, srDayWin.sunrise);
  addKvGrid(sattaRahuCard, [
    ['၁။ သတ္တသလာက ရာဟု', `ရာဟု — ${srBase.rahuStar.name} (${srBase.rahuDir.name})\nညာဘက်ထား မျက်နှာမူရန် — ${srBase.faceRight.name}\nကျောဘက်ထား မျက်နှာမူရန် — ${srBase.faceBack.name}`],
    ['၂။ ရာသီ ရာဟု (ကောဇာနေ)', `${srRashi.rashi.name}ရာသီ → ရာဟု (${srRashi.rahuDir.name})\nညာဘက်ထား — ${srRashi.faceRight.name} · ကျောဘက်ထား — ${srRashi.faceBack.name}`],
    ['၃။ ပက္ခ ရာဟု', `${srPaksha.pakshaName} (တီထိ ${mm(srPaksha.tithiNumber)})\n` + srPaksha.options.map(o => `ရာဟု ${o.rahuDir.short} → ညာ: ${o.faceRight.short} / ကျော: ${o.faceBack.short}`).join('\n')],
    [`၄။ ${srDayWin.periodTitle}`, `${srDayWin.activeSlot.label} (${srDayWin.activeSlot.startText} – ${srDayWin.activeSlot.endText})\nရာဟု — ${srDayWin.activeSlot.rahuDir.name}\nညာဘက်ထား — ${srDayWin.activeSlot.faceRight.name} · ကျောဘက်ထား — ${srDayWin.activeSlot.faceBack.name}`],
    ['၅။ မြန်မာလ နှင့် နေ့နံ ရာဟု', `${srSep.monthRahu.monthName}လ — ရာဟု ${srSep.monthRahu.rahuDir.short} (ညာ: ${srSep.monthRahu.faceRight.short} / ကျော: ${srSep.monthRahu.faceBack.short})\n${srSep.weekdayRahu.weekdayName} — ရာဟု ${srSep.weekdayRahu.rahuDir.short} (ညာ: ${srSep.weekdayRahu.faceRight.short} / ကျော: ${srSep.weekdayRahu.faceBack.short})${srSep.aligned ? '\n★ လရာဟုနှင့် နေ့နံရာဟု အရပ်တူနေသည်' : ''}`, srSep.aligned ? 'good' : ''],
  ]);
  addSubhead(sattaRahuCard, `${srDayWin.periodTitle} အချိန်ဇယား (${townMm})`);
  addTable(
    sattaRahuCard,
    ['အပုံ', 'အချိန် (MST)', 'ရာဟုအရပ်', 'ညာဘက်ထား မျက်နှာမူရန်', 'ကျောဘက်ထား မျက်နှာမူရန်'],
    srDayWin.slots.map(sl => ({
      hit: sl.active,
      cells: [sl.label + (sl.active ? ' ★' : ''), `${sl.startText} – ${sl.endText}`, sl.rahuDir.short, sl.faceRight.short, sl.faceBack.short],
    }))
  );

  // 45. Uttama, Noble & Wealth (ဥတ္တမ၊ သူတော်ကောင်း၊ သူဌေး — မူလ နှင့် ကောဇာ)
  const smnCard = nextTab('uttama-wealth', 'ဥတ္တမ/သူဌေး', 'ဥတ္တမ၊ သူတော်ကောင်း၊ သူဌေး (လဂ်အစ ဂြိုဟ် ၉ လုံး)', '../sayar-min-naing/index.html#natal');
  const smnNatal = computeTenPointChart(birthInstant, lat, lon);
  const smnTransit = computeTenPointChart(transitInstant, lat, lon);
  const fmtSmnList = list => list.length ? list.map(p => `${p.name} (${p.nakName} ${mm(p.pada)} ပါဒ်)`).join('၊ ') : 'မရှိ';
  addKvGrid(smnCard, [
    ['မူလ — ♛ ဝဂ္ဂုတ္တမအား', `${mm(smnNatal.summary.vargottama.length)} ခု\n${fmtSmnList(smnNatal.summary.vargottama)}`, smnNatal.summary.vargottama.length ? 'good' : ''],
    ['မူလ — ✿ သူတော်ကောင်းအား', `${mm(smnNatal.summary.noble.length)} ခု\n${fmtSmnList(smnNatal.summary.noble)}`, smnNatal.summary.noble.length ? 'good' : ''],
    ['မူလ — ✦ သူဌေးဖြစ်စေသောအား', `${mm(smnNatal.summary.wealth.length)} ခု\n${fmtSmnList(smnNatal.summary.wealth)}`, smnNatal.summary.wealth.length ? 'good' : ''],
    ['ကောဇာစန်း (အခါ)', `${smnTransit.moonWindow.nakName} · ${smnTransit.moonWindow.padaName}\n${smnTransit.moonWindow.evaluation ? `${smnTransit.moonWindow.evaluation.powerInfo.icon} ${smnTransit.moonWindow.evaluation.powerInfo.fullName}` : 'သာမန်ပါဒ်'}`, smnTransit.moonWindow.evaluation ? 'good' : ''],
  ]);
  addSubhead(smnCard, 'မူလ နှင့် ကောဇာ (၁၀) မျိုး နှိုင်းယှဉ်ဇယား');
  addTable(
    smnCard,
    ['လဂ် / ဂြိုဟ်', 'မူလ (ရာသီ · နက္ခတ်/ပါဒ် · အား)', 'ကောဇာ (ရာသီ · နက္ခတ်/ပါဒ် · အား)'],
    smnNatal.points.map((np, i) => {
      const tp = smnTransit.points[i];
      const nPow = np.evaluation ? `${np.evaluation.powerInfo.icon} ${np.evaluation.powerInfo.shortLabel}` : 'သာမန်';
      const tPow = tp.evaluation ? `${tp.evaluation.powerInfo.icon} ${tp.evaluation.powerInfo.shortLabel}` : 'သာမန်';
      return {
        hit: Boolean(np.evaluation),
        cells: [
          np.name,
          `${np.rashiName} ${smnFormatDMS(np.degInRashi)} · ${np.nakName} (${mm(np.pada)}) · ${nPow}`,
          `${tp.rashiName} ${smnFormatDMS(tp.degInRashi)} · ${tp.nakName} (${mm(tp.pada)}) · ${tPow}`,
        ],
      };
    })
  );

  // 46. Adhipati 9 Stations, Yadanapon, Ahtun & Puti (အဓိပတိ ၉ ဌာန · ရတနာပုံ · အထွန်း/ပုတိ)
  const adhCard = nextTab('adhipati', 'အဓိပတိ ၉ ဌာန', 'အဓိပတိ (၉) ဌာန · ရတနာပုံ · အထွန်း / ပုတိ', '../sayar-min-naing/index.html#adhipati');
  const transitME = approxMyanmarEra(transitInstant);
  const birthME = approxMyanmarEra(birthInstant);
  const adhTransit = computeAdhipatiSystem(transitME, transitInstant);
  const adhBirth = computeAdhipatiSystem(birthME, birthInstant);
  const janmaAdhLoc = adhTransit.locateNakshatra(natalMoon27.index);
  const birthYadanapon = adhBirth.yadanapon[birthWeekday];
  const transitYadanapon = adhTransit.yadanapon[birthWeekday];
  const fmtFive = f => `${f.nakName}နက္ခတ် · ${f.rashiName}ရာသီ · ${f.tithiText} · ${f.planetName}ဂြိုဟ် · ${f.dayName}`;
  addKvGrid(adhCard, [
    [`${mm(transitME)} ခုနှစ် အဓိပတိ နှင့် မိမိဇနမ`, `အဓိပတိနက္ခတ် — ${adhTransit.adhipatiName} (${mm(adhTransit.adhipatiNum)})\nမိမိဇနမ (${star27(natalMoon27.index)}) — ${janmaAdhLoc.label} (${janmaAdhLoc.groupLabel})${janmaAdhLoc.vedhaWithAdhipati ? '\n⚠ ယခုနှစ် အဓိပတိနက္ခတ်နှင့် ဝေဒသင့်နေသည်' : ''}`, janmaAdhLoc.group === 'good' ? 'good' : janmaAdhLoc.group === 'caution' ? 'alert' : ''],
    ['ရတနာပုံနက္ခတ် (မွေးနေ့အလိုက်)', `မွေးနှစ် (${mm(birthME)}) · ${birthYadanapon.dayName} — ${birthYadanapon.nakName}နက္ခတ်\nယခုနှစ် (${mm(transitME)}) · ${transitYadanapon.dayName} — ${transitYadanapon.nakName}နက္ခတ်`],
    [`${mm(transitME)} ခုနှစ် အထွန်း (၅) မျိုး`, fmtFive(adhTransit.ahtun), 'good'],
    [`${mm(transitME)} ခုနှစ် ပုတိ (၅) မျိုး`, fmtFive(adhTransit.puti), 'alert'],
  ]);
  addSubhead(adhCard, `မြန်မာသက္ကရာဇ် ${mm(transitME)} ခုနှစ် အဓိပတိ (၉) ဌာန ဇယား`);
  addTable(
    adhCard,
    ['စဉ် · ဌာန', 'နက္ခတ်', 'အုပ်စု', 'အကူးနက္ခတ် (၂) လုံး'],
    adhTransit.stations.map(st => ({
      hit: st.nakIndex === natalMoon27.index || st.transitionIndices.includes(natalMoon27.index),
      cells: [
        `${mm(st.order)}။ ${st.name}`,
        `${st.nakName} (${mm(st.nakNum)})` + (st.nakIndex === natalMoon27.index ? ' ★ ဇနမ' : st.nakIndex === transitMoon27.index ? ' ● ကောဇာစန်း' : ''),
        st.groupLabel,
        st.transitionNames.map((n, idx) => n + (st.transitionIndices[idx] === natalMoon27.index ? ' ★' : '')).join('၊ '),
      ],
    }))
  );

  // 47. Mahinda, Five Elements, Islands & Ravi Yoga (မဟိန္ဒ · ဓာတ်ငါးပါး · ကျွန်းနက္ခတ် · ရဝိယုဂ်)
  const smnExtraCard = nextTab('smn-extra', 'မဟိန္ဒ/ဓာတ်/ကျွန်း', 'မဟိန္ဒနက္ခတ် · ဓာတ်ငါးပါး · ကျွန်းနက္ခတ် · ရဝိယုဂ်', '../sayar-min-naing/index.html#mahinda');
  const mahindaPos = [4, 7, 10, 13, 16, 19, 22, 25];
  const mahindaStars = mahindaPos.map(pos => `${mm(pos)} လုံး: ${SMN_NAKSHATRAS[(natalMoon27.index + pos - 1) % 27]}`);
  const birthElong = ((natalPanchang.moon.longitude - natalPanchang.sun.longitude) % 360 + 360) % 360;
  const isBirthWaxing = birthElong < 180;
  const elemNames = ['ပထဝီဓာတ်', 'အာပေါဓာတ်', 'တေဇောဓာတ်', 'ဝါယောဓာတ်', 'အာကာသဓာတ်'];
  const elemCfg = isBirthWaxing
    ? { order: [0, 1, 2, 3, 4], friends: [[2, 3], [4, 3], [0, 4], [1, 0], [1, 2]], colors: ['အဖြူ', 'ရွှေရောင်', 'အနီ', 'အစိမ်း', 'အနက်'], dirs: ['အရှေ့', 'တောင်', 'အနောက် / မြောက်', 'မြောက် / အရှေ့မြောက်', 'အလယ်ဗဟို'] }
    : { order: [4, 3, 2, 1, 0], friends: [[1, 3], [0, 4], [3, 4], [2, 0], [1, 2]], colors: ['အနက်', 'အနီ', 'ရွှေရောင်', 'အဖြူ', 'အစိမ်း'], dirs: ['အရှေ့', 'မြောက်', 'တောင် / အနောက်တောင်', 'အလယ်ဗဟို', 'အနောက်'] };
  const elemBand = [5, 11, 16, 21, 27].findIndex(end => natalMoon27.index < end);
  const myElem = elemCfg.order[elemBand];
  const myElemFriends = elemCfg.friends[myElem].map(i => elemNames[i]).join('၊ ');
  const myElemEnemies = elemNames.filter((_, i) => i !== myElem && !elemCfg.friends[myElem].includes(i)).join('၊ ');
  const islands27 = [
    ['အရှေ့ကျွန်း', [2, 3, 4, 5]], ['အရှေ့ကျွန်း မြစ်နက္ခတ်', [6, 8]],
    ['တောင်ကျွန်း', [9, 10, 11, 12]], ['တောင်ကျွန်း မြစ်နက္ခတ်', [13, 15]],
    ['အနောက်ကျွန်း', [16, 17, 18, 19]], ['အနောက်ကျွန်း မြစ်နက္ခတ်', [20, 23]],
    ['မြောက်ကျွန်း', [21, 24, 25, 26]], ['မြောက်ကျွန်း မြစ်နက္ခတ်', [1, 27]],
    ['မြင့်မိုရ်တောင်', [7, 14, 22]],
  ];
  const islands28 = [
    ['အရှေ့ကျွန်း', [1, 2, 3, 4]], ['အရှေ့ကျွန်း–မြင့်မိုရ် ပင်လယ်', [5, 27]],
    ['မြင့်မိုရ်တောင်', [6, 13, 20, 26]], ['တောင်ကျွန်း–မြင့်မိုရ် ပင်လယ်', [7, 12]],
    ['တောင်ကျွန်း', [8, 9, 10, 11]], ['အနောက်ကျွန်း–မြင့်မိုရ် ပင်လယ်', [14, 19, 21, 25]],
    ['အနောက်ကျွန်း', [15, 16, 17, 18]], ['မြောက်ကျွန်း', [28, 22, 23, 24]],
  ];
  const findIsland = (groups, num) => (groups.find(([, m]) => m.includes(num))?.[0] ?? '—');
  const nIsl27 = findIsland(islands27, natalMoon27.index + 1);
  const nIsl28 = findIsland(islands28, natalMoon28.index === 21 ? 28 : natalMoon27.index + 1);
  const tIsl27 = findIsland(islands27, transitMoon27.index + 1);
  const raviPosList = [4, 6, 9, 10, 13, 20];
  const nRaviPos = (natalMoon27.index - natalSun27.index + 27) % 27 + 1;
  const tRaviPos = (transitMoon27.index - transitSun27.index + 27) % 27 + 1;
  const nRaviActive = raviPosList.includes(nRaviPos);
  const tRaviActive = raviPosList.includes(tRaviPos);
  addKvGrid(smnExtraCard, [
    ['မဟိန္ဒနက္ခတ် (၈) လုံး', mahindaStars.join(' · ')],
    ['ဓာတ်ငါးပါး (မူလဇနမ)', `${elemNames[myElem]} (${isBirthWaxing ? 'လဆန်းပိုင်း' : 'လဆုတ်ပိုင်း'})\nမိတ်ဓာတ် — ${myElemFriends}\nရန်ဓာတ် — ${myElemEnemies}\nအရောင် — ${elemCfg.colors[myElem]} · အရပ် — ${elemCfg.dirs[myElem]}`],
    ['ကျွန်းနက္ခတ်', `မူလစန်း (၂၇ လုံးမူ) — ${nIsl27}\nမူလစန်း (၂၈ လုံးမူ) — ${nIsl28}\nကောဇာစန်း (၂၇ လုံးမူ) — ${tIsl27}`],
    ['ရဝိယုဂ် (၄၊ ၆၊ ၉၊ ၁၀၊ ၁၃၊ ၂၀)', `မူလ — နေမှ ${mm(nRaviPos)} လုံးမြောက် (${nRaviActive ? '★ ရဝိယုဂ် ရှိသည်' : 'မရှိပါ'})\nကောဇာ — နေမှ ${mm(tRaviPos)} လုံးမြောက် (${tRaviActive ? '★ ရဝိယုဂ် ရှိသည်' : 'မရှိပါ'})`, (nRaviActive || tRaviActive) ? 'good' : ''],
  ]);

  // 48. A Ka Da Ma Chakra (အ က ဍ မ စက်)
  const akaCard = nextTab('akadamachakra', 'အ က ဍ မ စက်', 'အ က ဍ မ စက် (အမည်အက္ခရာ နှင့် ရာသီချိန်ဆချက်)', '../akadamachakra/index.html');
  const personNameForAka = (byId('all-name')?.value ?? '').trim();
  const akaTokens = parseNameToTokens(personNameForAka);
  if (akaTokens.length) {
    const akaTotal = akaTokens.reduce((sum, t) => sum + t.value, 0);
    const akaRem = akaTotal % 3;
    const remInfo = REMAINDER_INFO[akaRem];
    const firstTok = akaTokens[0];
    const nMoonRashiIdx = natalAngaSnap.moon.rashiIndex;
    const tMoonRashiIdx = transitAngaSnap.moon.rashiIndex;
    const houseToNatalMoon = akaHouseCount(firstTok.rashiIndex, nMoonRashiIdx);
    const quadNatal = akaQuadrant(houseToNatalMoon);
    const houseToTransitMoon = akaHouseCount(firstTok.rashiIndex, tMoonRashiIdx);
    const quadTransit = akaQuadrant(houseToTransitMoon);
    addKvGrid(akaCard, [
      [`အမည် (${personNameForAka}) · ပထမအဆင့်`, `စုစုပေါင်းတန်ဖိုး = ${mm(akaTotal)} → ÷ ၃ အကြွင်း ${remInfo.remainderMM}\n${remInfo.gender} · ${remInfo.category} · ${remInfo.fortune} (${remInfo.realm})\n${remInfo.summary}`, remInfo.tone === 'good' ? 'good' : remInfo.tone === 'caution' ? 'alert' : ''],
      ['အမည်အစ အက္ခရာ ရာသီ', `${firstTok.raw} (${firstTok.letter} · တန်ဖိုး ${mm(firstTok.value)})\n${firstTok.rashiName} · ${firstTok.element}ဓာတ် · ${firstTok.colorText}`],
      ['မူလစန်းရာသီနှင့် ချိန်ဆချက်', `${firstTok.rashiShort} → ${AKA_RASHIS[nMoonRashiIdx].shortName} (${AKA_HOUSE_NAMES[houseToNatalMoon - 1]})\n${quadNatal.title} (${quadNatal.housesText}) — ${quadNatal.meaning}`, quadNatal.tone === 'caution' ? 'alert' : 'good'],
      ['ကောဇာစန်းရာသီနှင့် ချိန်ဆချက်', `${firstTok.rashiShort} → ${AKA_RASHIS[tMoonRashiIdx].shortName} (${AKA_HOUSE_NAMES[houseToTransitMoon - 1]})\n${quadTransit.title} (${quadTransit.housesText}) — ${quadTransit.meaning}`, quadTransit.tone === 'caution' ? 'alert' : 'good'],
    ]);
    addSubhead(akaCard, 'အမည်အက္ခရာ တစ်လုံးချင်း ခွဲခြမ်းစိတ်ဖြာဇယား');
    addTable(
      akaCard,
      ['စာလုံး', 'အက္ခရာ', 'တန်ဖိုး', 'ရာသီ · ဓာတ် · အရောင်'],
      akaTokens.map(t => [t.raw, t.letter, mm(t.value), `${t.rashiName} · ${t.element} · ${t.colorText}`])
    );
  } else {
    addNote(akaCard, 'အ က ဍ မ စက် တွက်ချက်ရန် "အချက်အလက် ပြန်ပြင်ရန်" မှတစ်ဆင့် အမည် ထည့်သွင်းပြီး ပြန်တွက်ပါ။');
  }

  // 49. Adhitthan (အဓိဌာန် · မန္တာန်သမားတို့ အတွက်)
  const adhMantraCard = nextTab('adhitthan', 'အဓိဌာန်', 'အဓိဌာန် (မူလ နှင့် ကောဇာ အကြိမ်ရေ · အခါကောင်း)', '../index.html#adhitthan');
  const adhRashiCounts = [
    ['မိဿရာသီ', 'တစ်သောင်း (၁၀,၀၀၀)'], ['ပြိဿရာသီ', 'တစ်သိန်း (၁၀၀,၀၀၀)'],
    ['မေထုန်ရာသီ', 'တစ်သိန်း (၁၀၀,၀၀၀)'], ['ကရကဋ်ရာသီ', 'တစ်ထောင် (၁,၀၀၀)'],
    ['သိဟ်ရာသီ', 'တစ်သောင်း (၁၀,၀၀၀)'], ['ကန်ရာသီ', 'တစ်သောင်းနှစ်ထောင် (၁၂,၀၀၀)'],
    ['တူရာသီ', 'တစ်ထောင် (၁,၀၀၀)'], ['ဗြိစ္ဆာရာသီ', 'တစ်သောင်း (၁၀,၀၀၀)'],
    ['ဓနုရာသီ', 'တစ်သောင်း (၁၀,၀၀၀)'], ['မကာရရာသီ', 'လေးသောင်း (၄၀,၀၀၀)'],
    ['ကုမ်ရာသီ', 'တစ်သောင်း (၁၀,၀၀၀)'], ['မိန်ရာသီ', 'နှစ်သောင်း (၂၀,၀၀၀)'],
  ];
  const adhStar28Counts = [
    'တစ်ထောင်', 'နှစ်ထောင်', 'နှစ်ထောင်', 'တစ်ထောင်', 'ငါးထောင်', 'ခြောက်ထောင်', 'တစ်ထောင်',
    'ခုနစ်ထောင်', 'ခြောက်ထောင်', 'တစ်သောင်း', 'တစ်သောင်းတစ်ထောင်', 'တစ်သောင်းနှစ်ထောင်', 'တစ်သောင်းသုံးထောင်', 'နှစ်ထောင်',
    'နှစ်ထောင်', 'လေးထောင်', 'မိမိ သတ်မှတ်လိုသည့် အကြိမ်ရေအတိုင်း', 'နှစ်ထောင်', 'ငါးထောင်', 'တစ်သောင်းတစ်ထောင်', 'တစ်သောင်းနှစ်ထောင်',
    'တနင်္ဂနွေ စီးနေစဉ် တစ်လျှောက်လုံး ရွတ်နိုင်သမျှ', 'နှစ်ထောင်', 'နှစ်ထောင်', 'နှစ်ထောင်', 'တစ်သောင်းတစ်ထောင်', 'တစ်သောင်းနှစ်ထောင်', 'လေးထောင်',
  ];
  const nSunRashiIdx = Math.floor(((natalSun27.longitude % 360) + 360) % 360 / 30);
  const tSunRashiIdx = Math.floor(((transitSun27.longitude % 360) + 360) % 360 / 30);
  const tTithiIdx = transitPanchang.tithi;
  const tWuddhi = tTithiIdx + 1;
  const tAbhaya = tTithiIdx < 15 ? tWuddhi : 30 - tTithiIdx;
  const tPhaseNum = (tTithiIdx % 15) + 1;
  const isAungTithi = tPhaseNum === 8 || tPhaseNum === 9 || tPhaseNum === 14;
  const trWd = mstParts(transitInstant).weekday;
  const isTripleNow = [0, 1, 3, 4, 5].includes(trWd) && [0, 4, 11, 12, 15, 21].includes(transitMoon27.index) && [2, 3, 5, 7, 10, 11, 13, 15].includes(tPhaseNum);
  const isTempleNow = [0, 2, 4, 5, 8, 10, 15, 19, 22, 24].includes(transitMoon27.index);
  const isSuccessNow = [0, 3, 4, 6, 7, 11, 13, 14, 16, 20, 21, 22, 25, 26].includes(transitMoon27.index);
  const isRaviPushyaNow = trWd === 0 && transitMoon27.index === 7;
  addKvGrid(adhMantraCard, [
    ['မူလ တနင်္ဂနွေ ရာသီ / နက္ခတ်', `${adhRashiCounts[nSunRashiIdx][0]} — ${adhRashiCounts[nSunRashiIdx][1]}\n${star28(natalSun28.index)} — ${adhStar28Counts[natalSun28.index]}`],
    ['ကောဇာ တနင်္ဂနွေ ရာသီ / နက္ခတ်', `${adhRashiCounts[tSunRashiIdx][0]} — ${adhRashiCounts[tSunRashiIdx][1]}\n${star28(transitSun28.index)} — ${adhStar28Counts[transitSun28.index]}`],
    ['ကောဇာ တိထိ (ဝုဍ္ဎိ / အဘယ)', `${transitTithiLabel}\nဝုဍ္ဎိနည်း — ${mm(tWuddhi)} ခေါက်/ပတ်\nဝုဍ္ဎိ+အဘယနည်း — ${mm(tAbhaya)} ခေါက်/ပတ်${isAungTithi ? '\n★ အောင်ခြင်း မင်္ဂလာ တိထိ (၈/၉/၁၄)' : ''}`, isAungTithi ? 'good' : ''],
    ['ကောဇာ အထူးအခါ စစ်ဆေးချက်', [
      isTripleNow ? '★ ၃ မျိုးထပ် အဓိဋ္ဌာန် အခါကောင်း ရောက်နေသည်' : '၃ မျိုးထပ် အခါကောင်း — မဟုတ်သေးပါ',
      isTempleNow ? `★ ဘုရားဖူး ချမ်းသာကြွယ်ဝ နက္ခတ် (${star27(transitMoon27.index)})` : 'ဘုရားဖူး ၁၀ လုံး — မဟုတ်ပါ',
      isSuccessNow ? `★ လိုရာပြီးမြောက် နက္ခတ် (${star27(transitMoon27.index)})` : 'လိုရာပြီးမြောက် ၁၄ လုံး — မဟုတ်ပါ',
      isRaviPushyaNow ? '★ ရဝိဖုသျှယုဂ် ရရှိနေသည်' : '',
    ].filter(Boolean).join('\n'), (isTripleNow || isTempleNow || isSuccessNow || isRaviPushyaNow) ? 'good' : ''],
  ]);
  addNote(adhMantraCard, 'အရပ်မျက်နှာ ရွေးနည်း — အရှေ့ (ချမ်းသာကြွယ်ဝရန်) · တောင် (ဘဝအဖက်ဖက်) · အနောက် (ရန်ရှင်း/ရန်ကင်း) · မြောက် (လွတ်ငြိမ်းချမ်းသာမှု) · မြန်မာ့လက်ဆန်းအရ တေဇအရပ်။');

  // 50. Metta (မေတ္တာပို့ — အရပ်စောင့်နက္ခတ် နှင့် တန်တြကျမ်းလာ ကျင့်စဉ်)
  const mettaCard = nextTab('metta', 'မေတ္တာပို့', 'မေတ္တာပို့ (အရပ်စောင့်နက္ခတ် နှင့် တန်တြကျမ်းလာ ကျင့်စဉ်)', '../index.html#metta');
  const mettaGuardians = [
    ['တနင်္ဂနွေနေ့', 'ကြတ္တိကာ', 'မာဃ', 'အနုရာဓ', 'ဓနသိဒ္ဓိ'],
    ['တနင်္လာနေ့', 'ရောဟဏီ', 'ပြုဗ္ဗာဖလဂုဏီ', 'ဇေဋ္ဌ', 'သတ္တဘိသ'],
    ['အင်္ဂါနေ့', 'မိဂသီ', 'ဥတြဖလဂုဏီ', 'မူလ', 'ပြုဗ္ဗာဘဒြပိုဒ်'],
    ['ဗုဒ္ဓဟူးနေ့', 'အဒြ', 'ဟဿတ', 'ပြုဗ္ဗာသာန်', 'ဥတြဘဒြပိုဒ်'],
    ['ကြာသပတေးနေ့', 'ပုဏ္ဏဖုသျှ', 'စိတြ', 'ဥတြသာန်', 'ရေဝတီ'],
    ['သောကြာနေ့', 'ဖုသျှ', 'သွာတိ', 'အဘီဇိ', 'အဿဝဏီ'],
    ['စနေနေ့', 'အဿလိဿ', 'ဝိသာခါ', 'သရဝဏ်', 'ဘရဏီ'],
  ];
  const mettaTantraGrps = [
    { dir: 'အရှေ့အရပ် သို့မဟုတ် မြောက်အရပ်', practice: 'အသုဘသညာ ပွားများခြင်း · မရဏာနုဿတိ ပွားများခြင်း · ယမမင်း (ဘရဏီကျင့်စဉ်)', stars: [0, 1, 9, 10, 11, 14, 15, 24, 25] },
    { dir: 'အလယ်ဗဟို၊ အထက် နှင့် အောက်', practice: 'မေတ္တာခံယူခြင်း · သစ်ပင်စိုက်ခြင်း · သက်ရှိသက်မဲ့အားလုံးကို ကာကွယ်ကူညီစောင့်ရှောက်ခြင်း', stars: [2, 3, 7, 8, 13, 21, 22, 23, 26] },
    { dir: 'အနောက်အရပ် သို့မဟုတ် တောင်အရပ်', practice: 'ဝစီကံသီလ ၄ ပါး · ဗြဟ္မစိုရ်တရား ၄ ပါး · ကတိသစ္စာ အထူးတည်ကြည်ခြင်း', stars: [4, 5, 6, 12, 16, 17, 18, 19, 20] },
  ];
  const myMettaGrp = mettaTantraGrps.find(g => g.stars.includes(natalMoon27.index)) || mettaTantraGrps[0];
  const trMettaGrp = mettaTantraGrps.find(g => g.stars.includes(transitMoon27.index)) || mettaTantraGrps[0];
  const birthGuard = mettaGuardians[birthWeekday] || mettaGuardians[0];
  const transitGuard = mettaGuardians[trWd] || mettaGuardians[0];
  addKvGrid(mettaCard, [
    [`မိမိ ဇနမနက္ခတ် (${star27(natalMoon27.index)}) တွဲဖက်ကျင့်စဉ်`, myMettaGrp.practice, 'good'],
    [`ကောဇာစန်း (${star27(transitMoon27.index)}) မျက်နှာမူရမည့်အရပ်`, trMettaGrp.dir, 'good'],
    [`မွေးနေ့ (${birthGuard[0]}) စောင့်ရှောက်နက္ခတ် (၄) လုံး`, `အရှေ့: ${birthGuard[1]} · တောင်: ${birthGuard[2]} · အနောက်: ${birthGuard[3]} · မြောက်: ${birthGuard[4]}`],
    [`ကောဇာနေ့ (${transitGuard[0]}) မနက်ခင်း မေတ္တာပို့ အရပ်စောင့် (၄) လုံး`, `အရှေ့: ${transitGuard[1]} · တောင်: ${transitGuard[2]} · အနောက်: ${transitGuard[3]} · မြောက်: ${transitGuard[4]}`],
  ]);

  activateTab(preserveTabIndex, false);
}

const SAVED_CHART_KEY = 'nakshatra-saved-calculations-v1';
const OPEN_SESSION_KEY = 'all-chakras-open-record-v1';
const SAVED_FIELD_IDS = [
  'all-name', 'all-gender',
  'all-day', 'all-month', 'all-year',
  'all-hour', 'all-minute', 'all-second', 'all-period',
  'all-city',
  'all-tr-day', 'all-tr-month', 'all-tr-year',
  'all-tr-hour', 'all-tr-minute', 'all-tr-second', 'all-tr-period',
];
let lastState = null;
let restoringSaved = false;

function readSavedRecords() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = JSON.parse(localStorage.getItem(SAVED_CHART_KEY) ?? '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function savedSignature(record) {
  const natalFields = (record.fields ?? []).filter(([id]) => !id.startsWith('all-tr-'));
  return JSON.stringify({ type: record.type, fields: natalFields });
}

function autoSaveAllChakras(town) {
  if (restoringSaved || typeof localStorage === 'undefined') return;
  const fields = SAVED_FIELD_IDS.map(id => {
    const el = byId(id);
    const val = el ? (id === 'all-name' ? el.value.trim() : el.value) : '';
    return [id, val];
  });
  const record = {
    type: 'allchakras',
    fields,
    extra: { townName: town[0] || '', townRegion: town[4] || '' },
    savedAt: new Date().toISOString(),
  };
  try {
    const sig = savedSignature(record);
    const remaining = readSavedRecords().filter(r => savedSignature(r) !== sig);
    localStorage.setItem(SAVED_CHART_KEY, JSON.stringify([record, ...remaining]));
  } catch {
    // Ignore storage quota errors
  }
}

function deleteSavedRecord(record) {
  try {
    if (typeof localStorage === 'undefined') return;
    const sig = savedSignature(record);
    const remaining = readSavedRecords().filter(r => savedSignature(r) !== sig);
    localStorage.setItem(SAVED_CHART_KEY, JSON.stringify(remaining));
  } catch { /* ignore */ }
  renderSavedDialog();
}

function openSavedRecord(record) {
  restoringSaved = true;
  try {
    citySearch.value = '';
    renderCities('');
    for (const [id, val] of record.fields ?? []) {
      if (id.startsWith('all-tr-')) continue;
      const el = byId(id);
      if (el) el.value = val ?? '';
    }
    // Always calculate with live current transit when opening a Saved chart
    fillTransitWithNow(new Date());
    const dialog = byId('all-saved-dialog');
    if (dialog?.open) dialog.close();
    runAllChakrasSubmit();
  } finally {
    restoringSaved = false;
  }
}

function renderSavedDialog() {
  const list = byId('all-saved-list');
  const statusEl = byId('all-saved-status');
  const searchInput = byId('all-saved-search');
  if (!list || !statusEl) return;
  list.replaceChildren();

  const allRecords = readSavedRecords().filter(r => r && r.type === 'allchakras');
  const query = (searchInput?.value ?? '').trim().toLowerCase();
  const savedFmt = new Intl.DateTimeFormat('my-MM', {
    timeZone: 'Asia/Yangon', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  const visible = allRecords.map(record => {
    const f = Object.fromEntries(record.fields ?? []);
    const name = (f['all-name'] ?? '').trim();
    const genderLabel = f['all-gender'] === 'female' ? 'မိန်းမ' : 'ယောကျ်ား';
    const bDate = f['all-day'] && f['all-month'] && f['all-year'] ? `${f['all-day']}/${f['all-month']}/${f['all-year']}` : '';
    const bTime = f['all-hour'] ? `${f['all-hour']}:${f['all-minute'] || '00'}:${f['all-second'] || '00'} ${f['all-period'] || ''}`.trim() : '';
    const tDate = f['all-tr-day'] && f['all-tr-month'] && f['all-tr-year'] ? `${f['all-tr-day']}/${f['all-tr-month']}/${f['all-tr-year']}` : '';
    const tTime = f['all-tr-hour'] ? `${f['all-tr-hour']}:${f['all-tr-minute'] || '00'}:${f['all-tr-second'] || '00'} ${f['all-tr-period'] || ''}`.trim() : '';
    const cityIdx = Number(f['all-city']);
    const cityInfo = cities[cityIdx];
    const cityText = record.extra?.townName
      ? (record.extra.townRegion ? `${record.extra.townName} (${record.extra.townRegion})` : record.extra.townName)
      : (cityInfo ? `${cityInfo[0]}${cityInfo[4] ? ` (${cityInfo[4]})` : ''}` : '');
    const rows = [];
    if (bDate) rows.push(['မွေးသက္ကရာဇ်', mm(bDate)]);
    if (bTime) rows.push(['မွေးချိန်', mm(bTime)]);
    if (cityText) rows.push(['မွေးဖွားရာမြို့', cityText]);
    if (tDate) rows.push(['ကောဇာ', mm([tDate, tTime].filter(Boolean).join(' '))]);
    if (record.savedAt) rows.push(['သိမ်းဆည်းချိန်', savedFmt.format(new Date(record.savedAt))]);
    const birthStar = savedBirthStarLabel(savedBirth(record));
    const searchBlob = [name, birthStar, genderLabel, ...rows.map(([, v]) => v)].join(' ').toLowerCase();
    return { record, name, birthStar, genderLabel, rows, searchBlob };
  }).filter(item => !query || item.searchBlob.includes(query));

  statusEl.textContent = !allRecords.length
    ? 'သိမ်းထားသော စုပေါင်းဇာတာ မရှိသေးပါ။ တွက်လိုက်တိုင်း အလိုအလျောက် သိမ်းပေးပါမည်။'
    : !visible.length
      ? 'ရှာဖွေမှုနှင့် ကိုက်ညီသော ဇာတာ မတွေ့ပါ။'
      : `စုစုပေါင်း ${mm(visible.length)} ခု သိမ်းဆည်းထားပါသည်။`;

  for (const item of visible) {
    const card = document.createElement('article');
    card.className = 'saved-card';
    const header = document.createElement('div');
    header.className = 'saved-card-header';
    const title = document.createElement('h3');
    title.className = item.name ? 'saved-card-name' : 'saved-card-name saved-card-unnamed';
    title.textContent = [item.name || 'အမည်မထည့်ထားပါ', item.birthStar].filter(Boolean).join(' — ');
    const badge = document.createElement('span');
    badge.className = 'saved-card-badge';
    badge.textContent = item.genderLabel;
    header.append(title, badge);

    const dl = document.createElement('dl');
    dl.className = 'saved-card-meta';
    for (const [k, v] of item.rows) {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = v;
      row.append(dt, dd);
      dl.append(row);
    }

    const actions = document.createElement('div');
    actions.className = 'saved-card-actions';
    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'saved-open-btn';
    openBtn.textContent = 'ဖွင့်ကြည့်မည်';
    openBtn.addEventListener('click', () => openSavedRecord(item.record));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'saved-delete-btn';
    delBtn.textContent = 'ဖျက်မည်';
    delBtn.addEventListener('click', () => deleteSavedRecord(item.record));

    actions.append(openBtn, delBtn);
    card.append(header, dl, actions);
    list.append(card);
  }
}

function runAllChakrasSubmit() {
  errorEl.hidden = true;
  try {
    const birth = readBirth();
    const town = cities[Number(citySelect.value)];
    if (!town) throw new RangeError('Select city');
    const transitInstant = readTransit();
    const gender = byId('all-gender').value || 'male';

    lastState = { birth, town, gender };

    renderAllChakras(birth, transitInstant, town, gender, 0);
    autoSaveAllChakras(town);
    form.hidden = true;
    outputSection.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch {
    errorEl.textContent = 'မွေးရက်၊ မွေးချိန်နှင့် မြို့ကို မှန်ကန်ပြည့်စုံအောင် ပြန်စစ်ပါ။';
    errorEl.hidden = false;
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  runAllChakrasSubmit();
});

byId('all-saved-btn')?.addEventListener('click', () => {
  renderSavedDialog();
  byId('all-saved-dialog')?.showModal();
});

byId('all-saved-search')?.addEventListener('input', () => renderSavedDialog());

byId('all-edit-btn').addEventListener('click', () => {
  outputSection.hidden = true;
  form.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

byId('all-recalc-now').addEventListener('click', () => {
  if (!lastState) return;
  const now = new Date();
  fillTransitWithNow(now);
  renderAllChakras(
    lastState.birth,
    now,
    lastState.town,
    lastState.gender,
    activeTabIndex
  );
  autoSaveAllChakras(lastState.town);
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

// Restore if opened from MinAstro main Saved page
try {
  if (typeof sessionStorage !== 'undefined') {
    const pending = sessionStorage.getItem(OPEN_SESSION_KEY);
    if (pending) {
      sessionStorage.removeItem(OPEN_SESSION_KEY);
      openSavedRecord(JSON.parse(pending));
    }
  }
} catch { /* ignore */ }
