import { initTithiChakra, renderTithiReading } from './tithi-chakra.mjs';
import { initAdvanced, renderAdvancedReading } from './advanced.mjs';
import {
  NAKSHATRAS_28,
  NAKSHATRAS_27,
  PLANETS,
  PLANET_MAP,
  SYSTEM1_RULES,
  DIRECTIONS,
  planetRelation,
  getSystem1Rule,
  getSystem1Distribution,
  vedhaPada,
  myanmarDigits
} from './satta-data.mjs';
import {
  myanmarDateTime,
  formatMyanmarDisplay,
  myanmarInstant,
  buildMyanmarInstantFromParts,
  calculatePlanetaryPositions,
  tithiNumber
} from './ephemeris.mjs';
import { electionSnapshot, electionStars } from './election.mjs';
import {
  rashiRahuFromSunLon,
  pakshaRahu,
  computeSolarDayWindow,
  separateMonthAndWeekdayRahu,
  sattaSalakaRahu,
  formatShortTimeMMT
} from './rahu-directions.mjs';
import { CITIES } from './cities.mjs';

const machineNames = {
  natal: 'သတ္တသလာက ကာလာနလစက်',
  advanced: 'အဆင့်မြင့် သတ္တသလာက ကာလာနလစက်',
  tithi: 'တီထိသတ္တသလာက ကာလာနလစက်',
  rahu: 'သတ္တသလာကရဲ့ ရာဟု'
};
let selectedMachine = 'natal';

const STORAGE_KEY = 'satta_salaka_saved_v1';
const PADA_NAMES = ['', 'ပထမပါဒ် (၁)', 'ဒုတိယပါဒ် (၂)', 'တတိယပါဒ် (၃)', 'စတုတ္ထပါဒ် (၄)'];

// Current active chart state for dialog inspection
let activeContext = null;

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function planetChip(planet, extraText = '') {
  let cls = planet.benefic ? 'benefic' : 'malefic';
  if (planet.id === 'moon') cls = 'moon';
  if (planet.id === 'sun') cls = 'sun';
  return `<span class="p-chip ${cls}">${esc(planet.name)}${extraText ? ' ' + esc(extraText) : ''}</span>`;
}

// ---------- SVG 7x7 SATTA SALAKA CHAKRA RENDERER (Exact Image 1 Layout) ----------
function renderSattaChakraSVG({ positions, janmaStar28Id = null, moonIdx27 = 0, title = 'သတ္တသလာက ကာလာနလစက် (၇×၇)' }) {
  const W = 760;
  const H = 760;
  const gridStart = 215;
  const gridEnd = 545;
  const step = (gridEnd - gridStart) / 6; // 55px per line
  const ext = 26; // line extension beyond outer square

  // Map planets to star28 id
  const starPlanets = Array.from({ length: 28 }, () => []);
  for (const p of PLANETS) {
    const pos = positions[p.id];
    if (pos) starPlanets[pos.idx28].push(pos);
  }

  // Determine Vedha line styles for 7 cols & 7 rows
  const colPairs = [
    [2, 22], [3, 21], [4, 20], [5, 19], [6, 18], [7, 17], [8, 16]
  ];
  const rowPairs = [
    [1, 9], [0, 10], [27, 11], [26, 12], [25, 13], [24, 14], [23, 15]
  ];

  function lineClass(aId, bId) {
    const all = [...starPlanets[aId], ...starPlanets[bId]];
    if (all.length === 0) return 'chakra-line';
    const hasBen = all.some(x => x.planet.benefic);
    const hasMal = all.some(x => !x.planet.benefic);
    const touchesJanma = janmaStar28Id !== null && (aId === janmaStar28Id || bId === janmaStar28Id);
    let cls = 'chakra-line ';
    if (hasBen && hasMal) cls += 'vedha-both';
    else if (hasMal) cls += 'vedha-malefic';
    else cls += 'vedha-benefic';
    if (touchesJanma) cls += ' vedha-janma';
    return cls;
  }

  let svgLines = '';
  // 7 vertical lines (East top <-> West bottom)
  for (let c = 0; c < 7; c++) {
    const x = gridStart + c * step;
    const [topId, botId] = colPairs[c];
    svgLines += `<line x1="${x}" y1="${gridStart - ext}" x2="${x}" y2="${gridEnd + ext}" class="${lineClass(topId, botId)}"/>`;
  }
  // 7 horizontal lines (North left <-> South right)
  for (let r = 0; r < 7; r++) {
    const y = gridStart + r * step;
    const [leftId, rightId] = rowPairs[r];
    svgLines += `<line x1="${gridStart - ext}" y1="${y}" x2="${gridEnd + ext}" y2="${y}" class="${lineClass(leftId, rightId)}"/>`;
  }

  // Render clickable Nakshatra nodes & planet dots
  let svgStars = '';
  for (const star of NAKSHATRAS_28) {
    const occ = starPlanets[star.id];
    const isJanma = janmaStar28Id === star.id;
    const isMoon = positions.moon?.idx28 === star.id;
    const hasMal = occ.some(x => !x.planet.benefic);
    const hasBen = occ.some(x => x.planet.benefic);

    let px, py, labelEl, badgeEl = '';
    if (star.side === 'top') {
      px = gridStart + star.line * step;
      py = gridStart - ext;
      labelEl = `<text x="${px}" y="${py - 14}" text-anchor="start" transform="rotate(-90 ${px} ${py - 14})" class="chakra-star-label" fill="${isJanma ? '#1d4ed8' : '#142e45'}">${esc(star.short)}</text>`;
      if (occ.length) {
        const txt = occ.map(x => x.planet.short).join('·');
        badgeEl = `<rect x="${px - 22}" y="${py - 10}" width="44" height="16" rx="8" fill="${hasMal ? '#9d2451' : '#15547b'}"/><text x="${px}" y="${py + 2}" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800">${esc(txt)}</text>`;
      }
    } else if (star.side === 'bottom') {
      px = gridStart + star.line * step;
      py = gridEnd + ext;
      labelEl = `<text x="${px}" y="${py + 16}" text-anchor="end" transform="rotate(-90 ${px} ${py + 16})" class="chakra-star-label" fill="${isJanma ? '#1d4ed8' : '#142e45'}">${esc(star.short)}</text>`;
      if (occ.length) {
        const txt = occ.map(x => x.planet.short).join('·');
        badgeEl = `<rect x="${px - 22}" y="${py - 6}" width="44" height="16" rx="8" fill="${hasMal ? '#9d2451' : '#15547b'}"/><text x="${px}" y="${py + 6}" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800">${esc(txt)}</text>`;
      }
    } else if (star.side === 'left') {
      px = gridStart - ext;
      py = gridStart + star.line * step;
      labelEl = `<text x="${px - 14}" y="${py + 4}" text-anchor="end" class="chakra-star-label" fill="${isJanma ? '#1d4ed8' : '#142e45'}">${esc(star.short)}</text>`;
      if (occ.length) {
        const txt = occ.map(x => x.planet.short).join('·');
        badgeEl = `<rect x="${px - 10}" y="${py - 8}" width="44" height="16" rx="8" fill="${hasMal ? '#9d2451' : '#15547b'}"/><text x="${px + 12}" y="${py + 3.5}" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800">${esc(txt)}</text>`;
      }
    } else {
      px = gridEnd + ext;
      py = gridStart + star.line * step;
      labelEl = `<text x="${px + 14}" y="${py + 4}" text-anchor="start" class="chakra-star-label" fill="${isJanma ? '#1d4ed8' : '#142e45'}">${esc(star.short)}</text>`;
      if (occ.length) {
        const txt = occ.map(x => x.planet.short).join('·');
        badgeEl = `<rect x="${px - 34}" y="${py - 8}" width="44" height="16" rx="8" fill="${hasMal ? '#9d2451' : '#15547b'}"/><text x="${px - 12}" y="${py + 3.5}" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800">${esc(txt)}</text>`;
      }
    }

    const dotFill = isJanma ? '#1d4ed8' : isMoon ? '#15547b' : hasMal ? '#c81e4e' : hasBen ? '#1f7a4c' : '#ffffff';
    const dotStroke = isJanma ? '#1d4ed8' : '#15547b';
    const dotR = isJanma || isMoon || occ.length ? 6 : 4;

    svgStars += `
      <g class="chakra-star-btn" data-star-id="${star.id}" role="button" tabindex="0" aria-label="${esc(star.name)} နက္ခတ် အသေးစိတ်ကြည့်ရန်">
        <circle cx="${px}" cy="${py}" r="14" fill="transparent" class="star-hit-bg"/>
        <circle cx="${px}" cy="${py}" r="${dotR}" fill="${dotFill}" stroke="${dotStroke}" stroke-width="1.8"/>
        ${isJanma ? `<circle cx="${px}" cy="${py}" r="10.5" fill="none" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="3 2"/>` : ''}
        ${labelEl}
        ${badgeEl}
      </g>`;
  }

  return `
    <section class="chakra-card">
      <div class="chakra-header">
        <div>
          <h3>${esc(title)}</h3>
          <p class="hint">နက္ခတ်တစ်လုံးချင်းစီကို နှိပ်၍ အထွင်း၊ ပါဒ်အထွင်းနှင့် စိုးမိုးဂြိုဟ်အသေးစိတ် ကြည့်ရှုနိုင်ပါသည်။</p>
        </div>
        <div class="chakra-legend">
          <span class="legend-item"><span class="legend-dot" style="background:#c81e4e"></span>ပါပအထွင်း</span>
          <span class="legend-item"><span class="legend-dot" style="background:#1b7a53"></span>သောမအထွင်း</span>
          <span class="legend-item"><span class="legend-dot" style="background:#7c3aed"></span>သောမ+ပါပ</span>
          ${janmaStar28Id !== null ? '<span class="legend-item"><span class="legend-dot" style="background:#1d4ed8"></span>ဇနမနက္ခတ်</span>' : ''}
        </div>
      </div>
      <div class="chakra-svg-wrap">
        <svg class="chakra-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="သတ္တသလာက ကာလာနလစက် ၇×၇ ပုံ">
          <rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="18" fill="#fbfdff" stroke="#c9e2f1" stroke-width="1.5"/>
          <!-- Directional Headers -->
          <text x="${W / 2}" y="42" text-anchor="middle" class="chakra-dir-title">အရှေ့အရပ် (ဗုဒ္ဓဟူး · ပထဝီ · နဂါး)</text>
          <text x="${W / 2}" y="${H - 28}" text-anchor="middle" class="chakra-dir-title">အနောက်အရပ် (စနေ · ဝါယော · ကျားဖြူ)</text>
          <text x="34" y="${H / 2}" text-anchor="middle" transform="rotate(-90 34 ${H / 2})" class="chakra-dir-title">မြောက်အရပ် (ကြာသပတေး · အာပေါ · လိပ်)</text>
          <text x="${W - 34}" y="${H / 2}" text-anchor="middle" transform="rotate(90 ${W - 34} ${H / 2})" class="chakra-dir-title">တောင်အရပ် (တနင်္လာ · တေဇော · ဇာမဏီငှက်)</text>
          <!-- 7x7 Grid Lines -->
          ${svgLines}
          <!-- 28 Nakshatra Nodes -->
          ${svgStars}
        </svg>
      </div>
    </section>
  `;
}

function renderMoonDirections({ moon, sun, label }) {
  const compass = ['east', 'south', 'west', 'north'];
  const moonIndex = compass.indexOf(moon.dir);
  const placements = [
    [0, 'မျက်နှာမူ', 'လုပ်ငန်းအောင်မြင်ခြင်း၊ ဆုတောင်းပြည့်ခြင်းနှင့် ပီယအားကောင်းခြင်း။'],
    [3, 'ညာဘက်တွင်ထား', 'လာဘ်လာဘ ပွင့်လင်း၍ တိုးတက်ချမ်းသာခြင်း။'],
    [1, 'ဘယ်ဘက်တွင်ထား', 'ရန်သူမျိုးငါးပါးကြောင့် ဥစ္စာဆုံးရှုံးတတ်ခြင်း။'],
    [2, 'ကျောဘက်တွင်ထား', 'သောကများခြင်း၊ ဘေးသင့်ခြင်းနှင့် ကျန်းမာရေးထိခိုက်တတ်ခြင်း။']
  ];

  return `
    <article class="entry">
      <h3>${label} တနင်္လာအရပ် အသုံးပြုပုံ</h3>
      <p class="hint">တနင်္လာစီးရာ · ${esc(moon.name)} · ${esc(DIRECTIONS[moon.dir].name)}</p>
      <div class="table-scroll">
        <table class="data-table" aria-label="${label} တနင်္လာအရပ်">
          <thead><tr><th scope="col">တနင်္လာအရပ်ကို ထားပုံ</th><th scope="col">မျက်နှာမူရမည့်အရပ်</th><th scope="col">ကျမ်းအဆို</th></tr></thead>
          <tbody>${placements.map(([offset, placement, reading]) => {
            const facing = compass[(moonIndex + offset) % compass.length];
            const isBurning = sun?.dir === facing;
            return `<tr><th scope="row">${placement}</th><td>${esc(DIRECTIONS[facing].name)}${isBurning ? ' · နေစီးရာ လောင်အရပ်' : ''}</td><td>${reading}</td></tr>`;
          }).join('')}</tbody>
        </table>
      </div>
      <p class="hint">${sun
        ? 'တနင်္လာအရပ်ကို ညာဘက်ထားရာတွင် နေစီးရာ လောင်အရပ်နှင့် တိုက်ဆိုင်ပါက ကျမ်းက နေ၊ လ နှစ်မျိုးလုံးကို ချိန်ဆရန် ဖော်ပြသည်။'
        : 'နေစီးနက္ခတ်ပါသော စက်ရလဒ်တွင် လောင်အရပ်နှင့် တိုက်ဆိုင်မှုကို ကြည့်နိုင်သည်။'}</p>
    </article>
  `;
}

function renderElection(positions) {
  const moon = positions.moon;
  const result = electionSnapshot(positions);
  const rows = [
    ['ထူးခြားနက္ခတ် ၁၁ လုံး', moon.star28.name, result.listed ? 'စာရင်းဝင်' : 'စာရင်းမဝင်'],
    ['ရိတ္တာတီထိ', (result.tithi <= 15 ? 'လဆန်း ' : 'လဆုတ် ') + myanmarDigits((result.tithi - 1) % 15 + 1), result.rikta ? 'ရိတ္တာ' : 'ရိတ္တာမဟုတ်'],
    ['ပါပဂြိုဟ် စီး / ထွင်း', result.contacts.filter(({ planet }) => !planet.benefic).map(({ planet, type, pada }) => planet.name + ' ' + type + ' · ' + myanmarDigits(pada) + ' ပါဒ်').join('၊ ') || 'လက်ရှိ မတွေ့', result.malefic ? 'ကျမ်းအရ ရှောင်ရန်' : 'အနီးကပ်အချိန်ပါ စစ်ရန်'],
    ['သောမဂြိုဟ် စီး / ထွင်းနှင့် ပထမပါဒ်', PADA_NAMES[moon.pada28], result.beneficFirstPada ? 'ကောင်းမှုအခါအတွက် ကျမ်းအရ ရှောင်ရန်' : 'လက်ရှိ တိုက်ဆိုင်မှုမရှိ']
  ];
  return `
    <section class="entry">
      <h3>သတ္တသလာကစက်အရ အခါရွေးနည်း</h3>
      <p class="hint">ရွေးထားသော ကောဇာအချိန်ကို ကျမ်းပါ စည်းကမ်းများနှင့် တိုက်စစ်ထားသည်။</p>
      <div class="table-scroll"><table class="data-table">
        <thead><tr><th scope="col">စစ်ဆေးချက်</th><th scope="col">ကောဇာအခြေအနေ</th><th scope="col">ရလဒ်</th></tr></thead>
        <tbody>${rows.map(([label, value, status]) => `<tr><th scope="row">${label}</th><td>${esc(value)}</td><td>${status}</td></tr>`).join('')}</tbody>
      </table></div>
      <details class="guide-details">
        <summary>ထူးခြားနက္ခတ် ၁၁ လုံးနှင့် ထပ်မံစစ်ရန်</summary>
        <p>${electionStars.map(star => esc(star.name)).join('၊ ')}။</p>
        <p>ကျမ်းအရ သောမနေ့ဖြစ်ခြင်း၊ စန်းအားပြည့်မီခြင်း၊ နတ်သတ်နက္ခတ်နှင့် ပါပဂြိုဟ် စီးပြီးစ၊ စီးဆဲ၊ စီးတော့မည့် အခြေအနေတို့ကိုပါ စစ်ရန်လိုသည်။ ရွေးထားသည့်အခါကို စိုးမိုးဂြိုဟ်စနစ်နှင့် ညှိနိုင်ပြီး မူလဇာတာ၏ ဂြိုဟ်စီး၊ အထွင်းကို မိမိလိုက်နာသည့်မူအရ ထည့်စဉ်းစားနိုင်သည်။</p>
        <p>ပါပဂြိုဟ် စီးထား၊ ထွင်းထားသော နက္ခတ်ကို ပယ်ရန် ကျမ်းက ဖော်ပြသည်။ မဖြစ်မနေ အသုံးပြုရပါက ထိခိုက်သည့်ပါဒ်ကို ရှောင်ရန် ညွှန်းထားသည်။</p>
      </details>
    </section>
  `;
}

function renderHouseFacingAndMasterSecret(natalData, transitData) {
  const natalMoon = natalData.positions.moon;
  const natalSun = natalData.positions.sun;
  const transitMoon = transitData.positions.moon;
  const transitSun = transitData.positions.sun;

  const compass = ['north', 'east', 'south', 'west'];
  const moonDirId = natalMoon.star28.dir;
  const moonDirIdx = compass.indexOf(moonDirId);
  const rightFacingId = compass[(moonDirIdx - 1 + 4) % 4]; // puts Natal Moon on the RIGHT

  // Check Natal Malefics piercing Natal Moon's 28-Nakshatra
  const natalMaleficVedhas = PLANETS
    .filter(p => !p.benefic)
    .map(p => natalData.positions[p.id])
    .filter(pos => pos.star28.vedha === natalMoon.idx28)
    .map(pos => ({
      pos,
      targetPada: vedhaPada(pos.pada28),
      exactPadaHit: vedhaPada(pos.pada28) === natalMoon.pada28
    }));

  const malCount = natalMaleficVedhas.length;
  let primaryFacingId = moonDirId;
  let badgeCls = 'good';
  let badgeText = 'မူလတနင်္လာ မျက်နှာမူ (အကောင်းဆုံး)';
  let recommendationText = `မူလတနင်္လာ (${natalMoon.star28.name}) ကို မူလပါပဂြိုဟ် ထွင်းထားခြင်း မရှိသဖြင့် အိမ်မကြီး (သို့) အခန်းတံခါးကို <strong>${DIRECTIONS[moonDirId].name}</strong> သို့ မျက်နှာလှည့်ထားနိုင်ပါသည်။ မျက်နှာမမူနိုင်ပါက <strong>${DIRECTIONS[rightFacingId].name}</strong> သို့ မျက်နှာမူ၍ မူလတနင်္လာအရပ်ကို ညာဘက်တွင် ထားနိုင်သည်။`;

  if (malCount >= 3) {
    primaryFacingId = rightFacingId;
    badgeCls = 'caution';
    badgeText = `ပါပ ${myanmarDigits(malCount)} လုံးထွင်း — တနင်္ဂနွေနှင့်ညှိရန်`;
    recommendationText = `မူလတနင်္လာ (${natalMoon.star28.name}) ကို မူလပါပဂြိုဟ် ${myanmarDigits(malCount)} လုံး ထွင်းထားသဖြင့် တနင်္လာအရပ်အစား <strong>မူလ / ကောဇာ တနင်္ဂနွေ</strong> နှင့် ညှိနှိုင်း၍ အိမ်မျက်နှာလှည့်နှင့် အိမ်တက်ရက် ရွေးချယ်သင့်ပါသည်။`;
  } else if (malCount >= 1) {
    primaryFacingId = rightFacingId;
    badgeCls = 'caution';
    badgeText = `ပါပ ${myanmarDigits(malCount)} လုံးထွင်း — ညာဘက်ထားရန်`;
    recommendationText = `မူလတနင်္လာ (${natalMoon.star28.name}) ကို မူလပါပဂြိုဟ် ထွင်းထားသဖြင့် ${DIRECTIONS[moonDirId].name} သို့ တိုက်ရိုက်မျက်နှာမူခြင်းကို ရှောင်ပြီး <strong>${DIRECTIONS[rightFacingId].name}</strong> သို့ မျက်နှာမူကာ မူလတနင်္လာအရပ်ကို <strong>ညာဘက်</strong>တွင် ထားသင့်ပါသည်။`;
  }

  // Check if Transit Moon is at the BACK of primaryFacingId (avoid for building/housewarming!)
  const primaryIdx = compass.indexOf(primaryFacingId);
  const backOfHouseId = compass[(primaryIdx + 2) % 4];
  const transitMoonAtBack = transitMoon.star28.dir === backOfHouseId;
  const isNatalSunBurn = natalSun.star28.dir === primaryFacingId;
  const isTransitSunBurn = transitSun.star28.dir === primaryFacingId;

  // Master Secret (ပညာရဲ့ ချုပ်ကွက်): Sleeping head direction to wake up facing primaryFacingId
  const headForBackSit  = compass[(primaryIdx + 2) % 4]; // ပက်လက်ထထိုင် -> faces primaryFacingId
  const headForLeftSit  = compass[(primaryIdx - 1 + 4) % 4]; // ဘယ်စောင်းထထိုင် -> faces primaryFacingId
  const headForRightSit = compass[(primaryIdx + 1) % 4]; // ညာစောင်းထထိုင် -> faces primaryFacingId

  return `
    <h3 class="section-title">သတ္တသလာကရဲ့ အိမ်မျက်နှာလှည့် နှင့် ပညာရဲ့ ချုပ်ကွက် (အိပ်ယာထအရပ်)</h3>
    <div class="cards-2">
      <article class="entry ${malCount === 0 ? 'is-good' : 'is-caution'}">
        <div class="entry-head">
          <h3>အိမ်မျက်နှာလှည့် နှင့် အိမ်ဆောက်/အိမ်တက်အခါ</h3>
          <span class="pill ${badgeCls}">${badgeText}</span>
        </div>
        <p class="big-value">ဦးစားပေး မျက်နှာလှည့် — ${esc(DIRECTIONS[primaryFacingId].name)}</p>
        <div class="reading-box">${recommendationText}</div>
        <p><strong>မူလတနင်္လာကို ထွင်းသော မူလပါပဂြိုဟ်</strong> — ${
          malCount
            ? natalMaleficVedhas.map(v => `${planetChip(v.pos.planet, `(${PADA_NAMES[v.pos.pada28]} → ပါဒ် ${myanmarDigits(v.targetPada)})`)}${v.exactPadaHit ? ' <span class="pill caution">ပါဒ်တိကျထွင်း!</span>' : ''}`).join(' ')
            : '<span class="pill good">မရှိပါ</span>'
        }</p>
        <p class="hint"><strong>အိမ်ဆောက် / အိမ်တက် ကောဇာတနင်္လာ စစ်ဆေးချက်</strong> — ${
          transitMoonAtBack
            ? `<span class="pill caution">သတိပြု</span> ယခုရွေးထားသော ကောဇာတနင်္လာ (${esc(DIRECTIONS[transitMoon.star28.dir].name)}) သည် ${esc(DIRECTIONS[primaryFacingId].name)} မျက်နှာလှည့်အိမ်အတွက် <strong>ကျောပေးအရပ်</strong> ဖြစ်နေသဖြင့် အိမ်ဆောက်/အိမ်တက်အခါ မရွေးသင့်ပါ။`
            : `<span class="pill good">သင့်တော်</span> ကောဇာတနင်္လာ (${esc(DIRECTIONS[transitMoon.star28.dir].name)}) သည် ${esc(DIRECTIONS[primaryFacingId].name)} မျက်နှာလှည့်အိမ်အတွက် ကျောပေးအရပ် မဟုတ်ပါ။`
        }</p>
        <p class="hint"><strong>မူလ/ကောဇာ တနင်္ဂနွေ ညှိနှိုင်းချက်</strong> — မူလတနင်္ဂနွေ (${esc(DIRECTIONS[natalSun.star28.dir].name)})${isNatalSunBurn ? ' · <strong>လောင်အရပ်တိုက်ဆိုင်</strong>' : ''} · ကောဇာတနင်္ဂနွေ (${esc(DIRECTIONS[transitSun.star28.dir].name)})${isTransitSunBurn ? ' · <strong>လောင်အရပ်တိုက်ဆိုင်</strong>' : ''}။ (အိမ်ထောင်ဦးစီးအတွက် အိမ်မကြီးမျက်နှာလှည့်၊ သားသမီးများအတွက် အခန်းတံခါးမျက်နှာလှည့်ကို ဤစနစ်ဖြင့် သုံးနိုင်သည်)</p>
      </article>

      <article class="entry is-highlight">
        <div class="entry-head">
          <h3>ပညာရဲ့ ချုပ်ကွက် (အိပ်ယာနိုး ထထိုင်အရပ်)</h3>
          <span class="pill good">${esc(DIRECTIONS[primaryFacingId].name)} မျက်နှာမူရန်</span>
        </div>
        <p class="hint">အိမ်ကြီးသည် ဘုမ္မိအရပ်၊ ပဒုမ္မာစက် မူလစနေအရပ် သို့မဟုတ် လောင်အရပ်သို့ မျက်နှာလှည့်နေစေကာမူ <strong>အိပ်ယာနိုးနိုးချင်း ထထိုင်ချိန်</strong>တွင် မိမိ၏ ကောင်းမြတ်ရာအရပ် (<strong>${esc(DIRECTIONS[primaryFacingId].name)}</strong>) သို့ မျက်နှာမူ၍ ဂုဏ်တော်ရွတ်ဖတ် ကန်တော့ဆုတောင်းခြင်းဖြင့် ကျော်လွှားနိုင်သည်။</p>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr><th>အိပ်ယာမှ ထထိုင်ပုံ</th><th>ခေါင်းပြုအိပ်ရမည့်အရပ်</th><th>ထထိုင်ချိန် မျက်နှာမူအရပ်</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>ပက်လက်မှ တည့်တည့်ထထိုင်</strong></td><td><strong>${esc(DIRECTIONS[headForBackSit].name)}</strong> ခေါင်းပြုအိပ်</td><td>${esc(DIRECTIONS[primaryFacingId].name)}</td></tr>
              <tr><td><strong>ဘယ်ဘက်စောင်း၍ ထထိုင်</strong></td><td><strong>${esc(DIRECTIONS[headForLeftSit].name)}</strong> ခေါင်းပြုအိပ်</td><td>${esc(DIRECTIONS[primaryFacingId].name)}</td></tr>
              <tr><td><strong>ညာဘက်စောင်း၍ ထထိုင်</strong></td><td><strong>${esc(DIRECTIONS[headForRightSit].name)}</strong> ခေါင်းပြုအိပ်</td><td>${esc(DIRECTIONS[primaryFacingId].name)}</td></tr>
            </tbody>
          </table>
        </div>
        <p class="hint">အိပ်ယာနိုး၍ ${esc(DIRECTIONS[primaryFacingId].name)} သို့ မျက်နှာမူထိုင်ပြီးတာနှင့် ဘုရားရှင်အား ဂုဏ်တော်ဖြင့် ကန်တော့၍ လိုရာဆုတောင်းပြီးမှ အိပ်ယာမှ ထွက်ပါ။</p>
      </article>
    </div>
  `;
}

// ---------- FULL REPORT RENDERER (Transit or Natal + Transit) ----------
function renderFullReport({ transitData, natalData = null, selectedJanmaIdx27 = null, profileName = '' }) {
  const { positions } = transitData;
  const moonPos = positions.moon;
  const moonIdx27 = moonPos.idx27;
  const moonDir = DIRECTIONS[moonPos.star28.dir];

  // Determine Janma Nakshatra (from Natal Moon or optional dropdown)
  let janmaStar27 = null;
  let janmaStar28 = null;
  let janmaPada = null;
  if (natalData) {
    janmaStar27 = natalData.positions.moon.star27;
    janmaStar28 = natalData.positions.moon.star28;
    janmaPada = natalData.positions.moon.pada28;
  } else if (selectedJanmaIdx27 !== null && selectedJanmaIdx27 !== '') {
    janmaStar27 = NAKSHATRAS_27[Number(selectedJanmaIdx27)];
    janmaStar28 = NAKSHATRAS_28[janmaStar27.id];
  }

  activeContext = {
    positions,
    moonIdx27,
    janmaStar28Id: janmaStar28 ? janmaStar28.id : null
  };

  // System 1 Distribution
  const dist = getSystem1Distribution(moonIdx27);
  const janmaSys1 = janmaStar27 ? getSystem1Rule(moonIdx27, janmaStar27.idx27) : null;
  const janmaDir = janmaStar28 ? DIRECTIONS[janmaStar28.dir] : null;

  // Find Vedha hitting Janma Nakshatra or Transit Moon
  const vedhaRows = PLANETS.map(p => {
    const pos = positions[p.id];
    const targetStar = NAKSHATRAS_28[pos.star28.vedha];
    const targetPada = vedhaPada(pos.pada28);
    const targetSys1 = getSystem1Rule(moonIdx27, targetStar.idx27);
    const rel = planetRelation(p.id, targetSys1.planetId);
    const hitsJanma = janmaStar28 && targetStar.id === janmaStar28.id;
    const hitsMoon = targetStar.id === moonPos.idx28;
    const exactPadaHit = hitsJanma && janmaPada !== null && targetPada === janmaPada;
    return { pos, targetStar, targetPada, targetSys1, rel, hitsJanma, hitsMoon, exactPadaHit };
  });

  const janmaVedhaHits = vedhaRows.filter(r => r.hitsJanma);
  const janmaOccupants = janmaStar28
    ? PLANETS.map(p => positions[p.id]).filter(pos => pos.idx28 === janmaStar28.id)
    : [];

  // Overview Banner
  let html = `
    <div class="akha-overview">
      <p class="eyebrow">${natalData ? `မူလ + ကောဇာ ရလဒ်${profileName ? ' · ' + esc(profileName) : ''}` : 'ကောဇာ သတ္တသလာကစက် ရလဒ်'}</p>
      <h2>ကောဇာတနင်္လာ — ${esc(moonPos.star28.name)} (${esc(PADA_NAMES[moonPos.pada28])})</h2>
      <p>စစ်ဆေးချိန် · ${esc(formatMyanmarDisplay(transitData.instant))} · Lahiri (${moonPos.dms})</p>
      <div class="overview-badges">
        <span class="overview-chip is-moon">ကောဇာစန်းအရပ် — ${esc(moonDir.name)} (${esc(moonDir.rulerName)})</span>
        ${janmaStar28 ? `<span class="overview-chip is-natal">ဇနမနက္ခတ် — ${esc(janmaStar28.name)}${janmaPada ? ' (' + esc(PADA_NAMES[janmaPada]) + ')' : ''}</span>` : ''}
        ${janmaSys1 ? `<span class="pill ${janmaSys1.status}">ပထမစနစ်ဘောင် — ${esc(janmaSys1.planetName)} (${esc(janmaSys1.statusLabel)})</span>` : ''}
      </div>
    </div>
  `;

  html += `<div class="cards-2">
    ${renderMoonDirections({ moon: moonPos.star28, sun: positions.sun.star28, label: 'ကောဇာ' })}
    ${natalData ? renderMoonDirections({ moon: natalData.positions.moon.star28, sun: natalData.positions.sun.star28, label: 'မူလ' }) : ''}
  </div>`;

  html += renderElection(positions);

  if (natalData) {
    html += renderHouseFacingAndMasterSecret(natalData, transitData);
  }

  // Highlight Cards when Janma Nakshatra is known
  if (janmaStar28 && janmaSys1) {
    const isLiberationFavorable = ['moon', 'mercury', 'jupiter', 'venus'].includes(janmaSys1.planetId);
    html += `
      <div class="cards-2">
        <article class="entry ${janmaSys1.status === 'good' ? 'is-good' : 'is-caution'}">
          <div class="entry-head">
            <h3>ပထမစနစ် — ဇနမနက္ခတ် စိုးမိုးဂြိုဟ် (ဘောင်)</h3>
            <span class="pill ${janmaSys1.status}">${esc(janmaSys1.statusLabel)}</span>
          </div>
          <p class="big-value">${esc(janmaSys1.planetName)}ဂြိုဟ် စိုးမိုးနယ်ပယ်</p>
          <div class="reading-box">${esc(janmaSys1.reading)}</div>
          <p class="hint"><strong>အရောင်းအဝယ် / စတော့ချိန်ဆချက်</strong> — ${esc(janmaSys1.marketNote)}။ ဤကာလတွင် စတင်လုပ်ဆောင်သော အလုပ်၏ အဆုံးသတ် အကျိုးပေးဘောင် ဖြစ်သည်။</p>
          ${isLiberationFavorable ? `<p class="hint"><strong>အချုပ်အနှောင်မှ လွတ်မြောက်ရေး အစီအရင် (သင့်တော်ချိန်)</strong> — ယခုအချိန်သည် ${esc(janmaSys1.planetName)} စိုးမိုးနယ်ပယ်ဖြစ်သဖြင့် ကောဇာတနင်္လာစီးရာ <strong>${esc(moonDir.name)}</strong>သို့ မျက်နှာမူ၍ သျှိဝနှင့် စန္ဒီကို ပူဇော်ပြီး စနေဂြိုဟ်အား မေတ္တာပို့ဆုတောင်းနိုင်ပါသည်။</p>` : ''}
        </article>

        <article class="entry ${janmaVedhaHits.some(h => !h.pos.planet.benefic) ? 'is-caution' : janmaVedhaHits.length ? 'is-good' : 'is-highlight'}">
          <div class="entry-head">
            <h3>ဇနမနက္ခတ် အထွင်း (Vedha) နှင့် ဂြိုဟ်စီး</h3>
            <span class="pill ${janmaVedhaHits.some(h => !h.pos.planet.benefic) ? 'caution' : 'good'}">
              ${janmaVedhaHits.length ? myanmarDigits(janmaVedhaHits.length) + ' ဂြိုဟ်ထွင်းနေ' : 'အထွင်းကင်း'}
            </span>
          </div>
          <p><strong>မျက်နှာချင်းဆိုင် ထွင်းနက္ခတ်</strong> — ${esc(NAKSHATRAS_28[janmaStar28.vedha].name)}</p>
          <p><strong>ဇနမနက္ခတ်ကို ထွင်းနေသောဂြိုဟ်များ</strong> — ${
            janmaVedhaHits.length
              ? janmaVedhaHits.map(h => `${planetChip(h.pos.planet, `(${h.rel.label})`)} ${h.exactPadaHit ? '<span class="pill caution">ပါဒ်တိကျထွင်း!</span>' : ''}`).join(' ')
              : '<span class="hint">မရှိပါ</span>'
          }</p>
          <p><strong>ဇနမနက္ခတ်ပေါ် တိုက်ရိုက်စီးနေသောဂြိုဟ်များ</strong> — ${
            janmaOccupants.length
              ? janmaOccupants.map(pos => planetChip(pos.planet, `(${planetRelation(pos.planet.id, janmaSys1.planetId).label})`)).join(' ')
              : '<span class="hint">မရှိပါ</span>'
          }</p>
          <p class="hint"><strong>ဒုတိယစနစ် (ဇနမအရပ်)</strong> — ${esc(janmaDir.name)} · ${esc(janmaDir.rulerName)} · ${esc(janmaDir.element)} · ${esc(janmaDir.season)} · တရုတ်သတ္တဝါ (${esc(janmaDir.guardian)})</p>
        </article>
      </div>
    `;
  }

  // Interactive 7x7 SVG Chakra
  html += renderSattaChakraSVG({
    positions,
    janmaStar28Id: janmaStar28 ? janmaStar28.id : null,
    moonIdx27,
    title: 'သတ္တသလာက ကာလာနလစက် (၇×၇ ပုံသေစက်)'
  });

  // Table 1: Vedha & Pada Vedha for all 9 planets
  html += `
    <h3 class="section-title">၁။ ဂြိုဟ် (၉) လုံး စီးနင်းမှု၊ မျက်နှာချင်းဆိုင် အထွင်း (Vedha) နှင့် ပါဒ်အထွင်း</h3>
    <div class="table-scroll">
      <table class="data-table">
        <thead>
          <tr>
            <th>ဂြိုဟ်</th>
            <th>စီးနင်းနက္ခတ်နှင့် ပါဒ်</th>
            <th>ထွင်းသည့် နက္ခတ်နှင့် ပါဒ်</th>
            <th>အထွင်းအမျိုးအစား</th>
            <th>ထွင်းခံနက္ခတ် ပထမစနစ်ပိုင်ရှင် နှင့် မိတ်/ရန်</th>
          </tr>
        </thead>
        <tbody>
          ${vedhaRows.map(r => {
            const rowCls = r.hitsJanma ? (r.pos.planet.benefic ? 'row-good-hit' : 'row-hit') : r.hitsMoon ? 'row-active' : '';
            return `
              <tr class="${rowCls}">
                <td>${planetChip(r.pos.planet)}<br><small class="hint">${esc(r.pos.planet.domain)}</small></td>
                <td><strong>${esc(r.pos.star28.name)}</strong><br><small>${esc(PADA_NAMES[r.pos.pada28])} · ${esc(r.pos.dms)}</small></td>
                <td>
                  <strong>${esc(r.targetStar.name)}</strong>
                  ${r.hitsJanma ? ' <span class="p-chip janma">ဇနမနက္ခတ်</span>' : ''}
                  ${r.hitsMoon ? ' <span class="p-chip moon">ကောဇာစန်း</span>' : ''}
                  <br><small>${esc(PADA_NAMES[r.targetPada])}${r.exactPadaHit ? ' · <strong>ပါဒ်တိကျထွင်း!</strong>' : ''}</small>
                </td>
                <td><span class="pill ${r.pos.planet.benefic ? 'good' : 'caution'}">${r.pos.planet.benefic ? 'သောမအထွင်း (ကောင်း)' : 'ပါပအထွင်း (သတိပြု)'}</span></td>
                <td><strong>${esc(r.targetSys1.planetName)}</strong> · ${esc(r.rel.label)}<br><small class="hint">${esc(r.targetSys1.reading)}</small></td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;

  // Table 2: System 1 Distribution (9 Planets x 3 Stars = 27 Stars)
  html += `
    <h3 class="section-title">၂။ ပထမစနစ် — ကောဇာတနင်္လာ (${esc(moonPos.star27.name)}) မှ ၉ ဂြိုဟ် ဝေပုံကျ ဇယား</h3>
    <div class="table-scroll">
      <table class="data-table">
        <thead>
          <tr>
            <th>စိုးမိုးဂြိုဟ်</th>
            <th>ပိုင်ဆိုင်သော နက္ခတ် (၃) လုံး</th>
            <th>အဆင့်</th>
            <th>ပုံသေအဟော (ဘောင်)</th>
          </tr>
        </thead>
        <tbody>
          ${dist.map(row => {
            const isJanmaRow = janmaSys1 && janmaSys1.group === row.group;
            return `
              <tr class="${isJanmaRow ? 'row-active' : ''}">
                <td><strong>${esc(row.planetName)}ဂြိုဟ်</strong>${isJanmaRow ? '<br><span class="p-chip janma">မိမိဇနမ</span>' : ''}</td>
                <td>${row.stars.map(s => {
                  const mark = janmaStar27 && s.idx27 === janmaStar27.idx27 ? `<strong>${esc(s.name)} ★</strong>` : esc(s.name);
                  return mark;
                }).join('၊ ')}</td>
                <td><span class="pill ${row.status}">${esc(row.statusLabel)}</span></td>
                <td>${esc(row.reading)}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;

  // Section 3: System 2 (4 Directions)
  html += `
    <h3 class="section-title">၃။ ဒုတိယစနစ် — အရပ်လေးမျက်နှာ စိုးမိုးဂြိုဟ်၊ ဓာတ်၊ ရာသီ နှင့် သတ္တဝါ</h3>
    <div class="cards-2">
      ${Object.values(DIRECTIONS).map(d => {
        const isMoonDir = moonDir.id === d.id;
        const isJanmaDir = janmaDir && janmaDir.id === d.id;
        return `
          <article class="entry ${isMoonDir || isJanmaDir ? 'is-highlight' : ''}">
            <div class="entry-head">
              <h3>${esc(d.name)} · ${esc(d.rulerName)}</h3>
              <div>
                ${isMoonDir ? '<span class="p-chip moon">ကောဇာစန်း</span>' : ''}
                ${isJanmaDir ? '<span class="p-chip janma">ဇနမ</span>' : ''}
              </div>
            </div>
            <p class="hint"><strong>နက္ခတ် (၇) လုံး</strong> — ${esc(d.rangeLabel)}</p>
            <p><strong>ဓာတ်</strong> — ${esc(d.element)} · <strong>ရာသီ</strong> — ${esc(d.season)} · <strong>တရုတ်သတ္တဝါ</strong> — ${esc(d.guardian)}</p>
            <p class="hint">${esc(d.meaning)}</p>
          </article>
        `;
      }).join('')}
    </div>
  `;

  return html;
}

// ---------- INTERACTIVE STAR DIALOG ----------
function openStarDialog(starId) {
  const star = NAKSHATRAS_28[starId];
  if (!star) return;
  const dir = DIRECTIONS[star.dir];
  const opp = NAKSHATRAS_28[star.vedha];
  const dialog = document.getElementById('star-dialog');
  document.getElementById('star-dialog-title').textContent = `${star.name} နက္ခတ်`;

  let dynamicHtml = '';
  if (activeContext) {
    const { positions, moonIdx27 } = activeContext;
    const sys1 = getSystem1Rule(moonIdx27, star.idx27);
    const occupying = PLANETS.map(p => positions[p.id]).filter(pos => pos.idx28 === star.id);
    const piercing = PLANETS.map(p => positions[p.id]).filter(pos => pos.idx28 === opp.id);

    dynamicHtml = `
      <div class="reading-box" style="margin-bottom:12px;">
        <strong>ပထမစနစ် စိုးမိုးဂြိုဟ်</strong> — ${esc(sys1.planetName)}ဂြိုဟ် (${esc(sys1.statusLabel)})<br>
        ${esc(sys1.reading)}
      </div>
      <dl class="dialog-kv">
        <div><dt>လက်ရှိ စီးနေသောဂြိုဟ်</dt><dd>${occupying.length ? occupying.map(x => planetChip(x.planet, PADA_NAMES[x.pada28])).join(' ') : 'မရှိပါ'}</dd></div>
        <div><dt>မျက်နှာချင်းဆိုင်မှ ထွင်းနေသောဂြိုဟ်</dt><dd>${piercing.length ? piercing.map(x => planetChip(x.planet, `→ ပါဒ် ${vedhaPada(x.pada28)}`)).join(' ') : 'မရှိပါ'}</dd></div>
      </dl>
    `;
  }

  document.getElementById('star-dialog-body').innerHTML = `
    ${dynamicHtml}
    <dl class="dialog-kv">
      <div><dt>အရပ်မျက်နှာ</dt><dd>${esc(dir.name)}</dd></div>
      <div><dt>မျက်နှာချင်းဆိုင် အထွင်းနက္ခတ်</dt><dd>${esc(opp.name)}</dd></div>
      <div><dt>ဒုတိယစနစ် စိုးမိုးဂြိုဟ်</dt><dd>${esc(dir.rulerName)}</dd></div>
      <div><dt>ဓာတ် / ရာသီ</dt><dd>${esc(dir.element)} · ${esc(dir.season)}</dd></div>
      <div><dt>တရုတ် စိုးမိုးသတ္တဝါ</dt><dd>${esc(dir.guardian)}</dd></div>
    </dl>
    <p class="hint"><strong>ပါဒ်အထွင်းစည်းမျဉ်း</strong> — ပါဒ် ၁ ↔ ပါဒ် ၄၊ ပါဒ် ၂ ↔ ပါဒ် ၃</p>
    <p class="hint" style="margin-top:8px;">${esc(dir.meaning)}</p>
  `;
  dialog.showModal();
}

function attachChakraClickHandlers(container) {
  container.querySelectorAll('.chakra-star-btn').forEach(el => {
    const id = Number(el.dataset.starId);
    el.addEventListener('click', () => openStarDialog(id));
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openStarDialog(id);
      }
    });
  });
}

// ---------- SAVED CHARTS (localStorage) ----------
function loadSavedCharts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveChartsList(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  document.getElementById('saved-count').textContent = String(list.length);
}

function renderSavedDialog() {
  const list = loadSavedCharts();
  const body = document.getElementById('saved-dialog-body');
  if (!list.length) {
    body.innerHTML = '<p class="hint">သိမ်းထားသော ဇာတာ မရှိသေးပါ။ "မူလ + ကောဇာ" အခန်းတွင် ဇာတာသိမ်းဆည်းနိုင်ပါသည်။</p>';
    return;
  }
  body.innerHTML = `<div class="saved-card-grid">${list.map((item, idx) => `
    <article class="saved-card">
      <div class="saved-card-header">
        <strong>${esc(item.name || 'အမည်မထည့်ထားပါ')}</strong>
        <span class="pill neutral">${esc(item.day)}/${esc(item.month)}/${esc(item.year)}</span>
      </div>
      <p class="hint">${esc(item.hour)}:${esc(item.minute)}:${esc(item.second)} ${esc(item.period)} · ${esc(item.cityLabel || 'ရန်ကုန်')}</p>
      <div class="saved-card-actions">
        <button type="button" class="saved-open-btn" data-open-idx="${idx}">ဖွင့်တွက်မည်</button>
        <button type="button" class="saved-delete-btn" data-del-idx="${idx}">ဖျက်မည်</button>
      </div>
    </article>
  `).join('')}</div>`;

  body.querySelectorAll('[data-open-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = list[Number(btn.dataset.openIdx)];
      if (!item) return;
      document.getElementById('natal-name').value = item.name || '';
      document.getElementById('natal-day').value = item.day || '';
      document.getElementById('natal-month').value = item.month || '';
      document.getElementById('natal-year').value = item.year || '';
      document.getElementById('natal-hour').value = item.hour || '';
      document.getElementById('natal-minute').value = item.minute || '';
      document.getElementById('natal-second').value = item.second || '00';
      document.getElementById('natal-period').value = item.period || 'AM';
      if (item.cityIdx !== undefined) document.getElementById('natal-city').value = String(item.cityIdx);
      document.getElementById('saved-dialog').close();
      switchTab('natal');
      document.getElementById('natal-form').requestSubmit();
    });
  });

  body.querySelectorAll('[data-del-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.delIdx);
      const updated = loadSavedCharts().filter((_, i) => i !== idx);
      saveChartsList(updated);
      renderSavedDialog();
    });
  });
}

// ---------- TAB NAVIGATION ----------
function switchTab(tabName) {
  document.getElementById('machine-toolbar').hidden = tabName === 'home';
  document.getElementById('machine-home-header').hidden = tabName !== 'home';
  ['home', 'transit', 'natal', 'manual', 'advanced', 'tithi', 'guide', 'result'].forEach(name => {
    document.getElementById(`panel-${name}`).hidden = name !== tabName;
  });
}

function renderRahuReport({ transitData, natalData, city }) {
  const { instant, positions } = transitData;
  const sattaRahu = sattaSalakaRahu(positions.rahu, positions.sun);
  const transitRashiRahu = rashiRahuFromSunLon(positions.sun.longitude);
  const natalRashiRahu = rashiRahuFromSunLon(natalData.positions.sun.longitude);
  const paksha = pakshaRahu(positions.sun.longitude, positions.moon.longitude);
  const solar = computeSolarDayWindow(instant, city[3], city[4]);
  const separate = separateMonthAndWeekdayRahu(instant, solar.sunrise);
  const janmaSys1 = getSystem1Rule(positions.moon.idx27, natalData.positions.moon.idx27);
  return `
    <div class="akha-overview">
      <p class="eyebrow">ရာဟု အရပ်မျက်နှာ တွက်ချက်မှု · ${esc(city[0])}</p>
      <h2>${esc(formatMyanmarDisplay(instant))}</h2>
      <p>နေထွက် · ${esc(formatShortTimeMMT(solar.sunrise))} · နေဝင် · ${esc(formatShortTimeMMT(solar.sunset))} · နောက်နေထွက် · ${esc(formatShortTimeMMT(solar.nextSunrise))}</p>
      <div class="overview-badges">
        <span class="overview-chip is-moon">သတ္တသလာက ကောဇာရာဟု — ${esc(sattaRahu.rahuDir.name)}</span>
        <span class="overview-chip">${esc(solar.periodTitle)} — ${esc(solar.activeSlot.rahuDir.name)}</span>
        <span class="overview-chip">${esc(separate.monthRahu.monthName)}လ · ${esc(separate.weekdayRahu.weekdayName)}</span>
      </div>
    </div>

    <h3 class="section-title">၁။ သတ္တသလာကရဲ့ ကောဇာရာဟု (စက်အရပ်မျက်နှာ)</h3>
    <div class="cards-2">
      <article class="entry is-highlight">
        <div class="entry-head">
          <h3>ကောဇာရာဟု — ${esc(sattaRahu.rahuStar.name)} (${esc(sattaRahu.rahuDir.name)})</h3>
          <span class="pill good">ကောဇာရာဟုသာ သုံးရန်</span>
        </div>
        <div class="reading-box">
          <strong>ရာဟုကို ညာဘက်တွင်ထားရန်</strong> → <strong>${esc(sattaRahu.faceRight.name)}</strong> သို့ မျက်နှာမူပါ။<br>
          <strong>ရာဟုကို ကျောပေးထားရန်</strong> → <strong>${esc(sattaRahu.faceBack.name)}</strong> သို့ မျက်နှာမူပါ။
        </div>
        <p class="hint">ကျမ်းအရ ဤစက်အရပ်အတွက် ကောဇာရာဟုကို သုံးသည်။</p>
      </article>

      <article class="entry ${janmaSys1 ? (janmaSys1.status === 'good' ? 'is-good' : 'is-caution') : ''}">
        <div class="entry-head">
          <h3>သတိပြုရန် ချိန်ဆချက်များ</h3>
          ${janmaSys1
            ? `<span class="pill ${janmaSys1.status}">${esc(janmaSys1.planetName)} (${esc(janmaSys1.statusLabel)})</span>`
            : `<span class="pill neutral">တနင်္ဂနွေ · ${esc(sattaRahu.sunDirInfo.name)}</span>`}
        </div>
        <p><strong>ကောဇာတနင်္ဂနွေအရပ်</strong> — ${esc(sattaRahu.sunStar.name)} (${esc(sattaRahu.sunDirInfo.name)})။ တနင်္ဂနွေသည် လောင်းကစားကို မနှစ်သက်သဖြင့် လောင်းကစားကိစ္စတွင် တနင်္ဂနွေအရပ်ကို ရည်ရွယ်ချက်ရှိရှိ တွဲမသုံးရပါ။</p>
        ${janmaSys1
          ? `<div class="reading-box"><strong>ပထမစနစ် ဇနမနက္ခတ်ဘောင် (${esc(janmaSys1.planetName)})</strong> — ${esc(janmaSys1.reading)}${janmaSys1.planetId === 'rahu' ? ' (ရာဟုစိုးမိုးချိန် လောင်းကစားလုပ်လျှင် နိုင်သော်လည်း ရန်ဖြစ်ရန် သေချာသလောက်ရှိကြောင်း ကျမ်းက သတိပေးထားသည်)' : ''}</div>`
          : '<p class="hint">အထက်တွင် မိမိဇနမနက္ခတ် ရွေးထည့်ပါက ပထမစနစ် ဘောင်အဟောကိုပါ တစ်ပါတည်း စစ်ဆေးပေးပါမည်။</p>'}
      </article>
    </div>

    <h3 class="section-title">၂။ ရာဟုရဲ့ အပိုင်းအခြား (၄) မျိုး (သတ္တသလာကစက်နှင့် မတွဲဘဲ သီးခြားသုံးရန် · ဖဝါးခြေချ ယတြာ)</h3>
    <div class="cards-3">
      <article class="entry">
        <div class="entry-head"><h3>ရာသီ ရာဟု</h3><span class="pill neutral">တနင်္ဂနွေရာသီ</span></div>
        <p><strong>ကောဇာတနင်္ဂနွေ (${esc(transitRashiRahu.rashi.name)}ရာသီ)</strong> → <strong>${esc(transitRashiRahu.rahuDir.name)}</strong></p>
        <p class="hint">ညာဘက်ထား → <strong>${esc(transitRashiRahu.faceRight.name)}</strong> မျက်နှာမူ<br>ကျောပေးထား → <strong>${esc(transitRashiRahu.faceBack.name)}</strong> မျက်နှာမူ</p>
        ${natalRashiRahu
          ? `<div class="reading-box"><strong>မူလတနင်္ဂနွေ (${esc(natalRashiRahu.rashi.name)}ရာသီ)</strong> → ${esc(natalRashiRahu.rahuDir.name)}<br>ညာဘက်ထား → ${esc(natalRashiRahu.faceRight.name)} · ကျောပေး → ${esc(natalRashiRahu.faceBack.name)}</div>`
          : '<p class="hint">မူလတနင်္ဂနွေရာသီ ရွေးထည့်ပါက မူလရာသီရာဟုကိုပါ ညှိနှိုင်းကြည့်နိုင်သည်။</p>'}
      </article>

      <article class="entry">
        <div class="entry-head"><h3>ပက္ခ ရာဟု</h3><span class="pill neutral">${esc(paksha.pakshaName)}</span></div>
        <p><strong>${esc(paksha.pakshaName)}</strong> (တိထိ ${myanmarDigits(paksha.tithiNumber)})</p>
        ${paksha.options.map(o => `<p class="hint"><strong>${esc(o.rahuDir.name)}</strong> — ညာဘက်ထား (${esc(o.faceRight.short)} မျက်နှာမူ) · ကျောပေး (${esc(o.faceBack.short)} မျက်နှာမူ)</p>`).join('')}
      </article>

      <article class="entry is-highlight">
        <div class="entry-head"><h3>${esc(solar.periodTitle)}</h3><span class="pill good">${esc(solar.activeSlot.label)}</span></div>
        <p class="big-value">${esc(solar.activeSlot.rahuDir.name)}</p>
        <p class="hint">အချိန် · ${esc(solar.activeSlot.startText)} – ${esc(solar.activeSlot.endText)}</p>
        <div class="reading-box">
          ညာဘက်ထား → <strong>${esc(solar.activeSlot.faceRight.name)}</strong> မျက်နှာမူ<br>
          ကျောပေးထား → <strong>${esc(solar.activeSlot.faceBack.name)}</strong> မျက်နှာမူ
        </div>
      </article>
    </div>

    <div class="table-scroll">
      <table class="data-table">
        <thead>
          <tr>
            <th>${esc(solar.periodTitle)}</th>
            <th>အချိန်အပိုင်းအခြား (MMT)</th>
            <th>ရာဟုရှိရာအရပ်</th>
            <th>ညာဘက်ထားရန် မျက်နှာမူ</th>
            <th>ကျောပေးရန် မျက်နှာမူ</th>
          </tr>
        </thead>
        <tbody>
          ${solar.slots.map(s => `
            <tr class="${s.active ? 'row-active' : ''}">
              <td><strong>${esc(s.label)}</strong>${s.active ? ' <span class="pill good">လက်ရှိ</span>' : ''}</td>
              <td>${esc(s.startText)} – ${esc(s.endText)}</td>
              <td><strong>${esc(s.rahuDir.name)}</strong></td>
              <td>${esc(s.faceRight.name)}</td>
              <td>${esc(s.faceBack.name)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <h3 class="section-title">၃။ ရာဟု ပိုင်းခြားပုံ နောက်တစ်မျိုး (အထက်ပါစနစ်များနှင့် မတွဲဘဲ သီးသန့်သုံးရန်)</h3>
    <div class="cards-2">
      <article class="entry ${separate.aligned ? 'is-good' : ''}">
        <div class="entry-head">
          <h3>မြန်မာလ အလိုက် ရာဟု</h3>
          <span class="pill neutral">${esc(separate.monthRahu.monthName)}လ</span>
        </div>
        <p class="big-value">${esc(separate.monthRahu.rahuDir.name)}</p>
        <div class="reading-box">
          ညာဘက်ထား → <strong>${esc(separate.monthRahu.faceRight.name)}</strong> မျက်နှာမူ<br>
          ကျောပေးထား → <strong>${esc(separate.monthRahu.faceBack.name)}</strong> မျက်နှာမူ
        </div>
        <p class="hint">နတ်တော်·ပြာသို·တပို့တွဲ (အရှေ့) · တပေါင်း·တန်ခူး·ကဆုန် (တောင်) · နယုန်·ဝါဆို·ဝါခေါင် (အနောက်) · တော်သလင်း·သီတင်းကျွတ်·တန်ဆောင်မုန်း (မြောက်)</p>
      </article>

      <article class="entry ${separate.aligned ? 'is-good' : ''}">
        <div class="entry-head">
          <h3>နေ့နံ အလိုက် ရာဟု (နေထွက်မှ နောက်နေထွက်)</h3>
          <span class="pill ${separate.aligned ? 'good' : 'neutral'}">${separate.aligned ? 'လ + နေ့ အရပ်တိုက်ဆိုင်' : esc(separate.weekdayRahu.weekdayName)}</span>
        </div>
        <p class="big-value">${esc(separate.weekdayRahu.rahuDir.name)}</p>
        <div class="reading-box">
          ညာဘက်ထား → <strong>${esc(separate.weekdayRahu.faceRight.name)}</strong> မျက်နှာမူ<br>
          ကျောပေးထား → <strong>${esc(separate.weekdayRahu.faceBack.name)}</strong> မျက်နှာမူ
        </div>
        <p class="hint">${esc(separate.weekdayRahu.weekdayName)} (နေထွက်အခြေခံ) · တနင်္ဂနွေ/ကြာသပတေး (အရှေ့) · တနင်္လာ/သောကြာ (တောင်) · အင်္ဂါ (အနောက်) · ဗုဒ္ဓဟူး/စနေ (မြောက်)</p>
      </article>
    </div>
  `;
}

// ---------- GUIDE REFERENCE TABLES ----------
function populateGuideTables() {
  document.getElementById('guide-sys1-table').innerHTML = `
    <table class="data-table">
      <thead><tr><th>စဉ်</th><th>စိုးမိုးဂြိုဟ်</th><th>နက္ခတ်အကွာအဝေး (တနင်္လာမှ)</th><th>အဆင့်</th><th>ပုံသေအဟော (ဘောင်)</th></tr></thead>
      <tbody>
        ${SYSTEM1_RULES.map((r, i) => `
          <tr>
            <td>${myanmarDigits(i + 1)}</td>
            <td><strong>${esc(r.planetName)}ဂြိုဟ်</strong></td>
            <td>${myanmarDigits(i * 3 + 1)} – ${myanmarDigits(i * 3 + 3)} လုံးမြောက်</td>
            <td><span class="pill ${r.status}">${esc(r.statusLabel)}</span></td>
            <td>${esc(r.reading)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  document.getElementById('guide-sys2-table').innerHTML = `
    <table class="data-table">
      <thead><tr><th>အရပ်</th><th>နက္ခတ် (၇) လုံး</th><th>စိုးမိုးဂြိုဟ်</th><th>ဓာတ်</th><th>ရာသီ</th><th>တရုတ်သတ္တဝါ</th></tr></thead>
      <tbody>
        ${Object.values(DIRECTIONS).map(d => `
          <tr>
            <td><strong>${esc(d.name)}</strong></td>
            <td>${esc(d.rangeLabel)}</td>
            <td>${esc(d.rulerName)}</td>
            <td>${esc(d.element)}</td>
            <td>${esc(d.season)}</td>
            <td>${esc(d.guardian)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

// ---------- MANUAL QUICK CHECK ----------
function runManualCheck() {
  const moonIdx27 = Number(document.getElementById('man-moon-star').value);
  const janmaIdx27 = Number(document.getElementById('man-janma-star').value);
  const planetId = document.getElementById('man-planet').value;
  const planetStar28Id = Number(document.getElementById('man-planet-star').value);
  const pada = Number(document.getElementById('man-planet-pada').value);

  const moonStar = NAKSHATRAS_27[moonIdx27];
  const janmaStar = NAKSHATRAS_27[janmaIdx27];
  const planet = PLANET_MAP[planetId];
  const pStar = NAKSHATRAS_28[planetStar28Id];
  const targetStar = NAKSHATRAS_28[pStar.vedha];
  const targetPada = vedhaPada(pada);

  const janmaSys1 = getSystem1Rule(moonIdx27, janmaIdx27);
  const targetSys1 = getSystem1Rule(moonIdx27, targetStar.idx27);
  const rel = planetRelation(planet.id, targetSys1.planetId);
  const moonDir = DIRECTIONS[NAKSHATRAS_28[moonStar.id].dir];
  const targetDir = DIRECTIONS[targetStar.dir];

  // Build synthetic positions for SVG preview
  const syntheticPositions = {
    moon: { planet: PLANET_MAP.moon, idx27: moonIdx27, star27: moonStar, idx28: moonStar.id, star28: NAKSHATRAS_28[moonStar.id], pada28: 1, dms: '' }
  };
  syntheticPositions[planet.id] = { planet, idx27: pStar.idx27 ?? 20, star27: pStar, idx28: pStar.id, star28: pStar, pada28: pada, dms: '' };

  activeContext = {
    positions: syntheticPositions,
    moonIdx27,
    janmaStar28Id: janmaStar.id
  };

  const out = document.getElementById('manual-output');
  out.innerHTML = `
    <div class="cards-2">
      <article class="entry ${janmaSys1.status === 'good' ? 'is-good' : 'is-caution'}">
        <div class="entry-head">
          <h3>ပထမစနစ် — ${esc(janmaStar.name)} စိုးမိုးမှု</h3>
          <span class="pill ${janmaSys1.status}">${esc(janmaSys1.statusLabel)}</span>
        </div>
        <p class="big-value">${esc(janmaSys1.planetName)}ဂြိုဟ်</p>
        <div class="reading-box">${esc(janmaSys1.reading)}</div>
        <p class="hint">ကောဇာတနင်္လာ (${esc(moonStar.name)}) သည် <strong>${esc(moonDir.name)}</strong> (${esc(moonDir.rulerName)}) တွင် ရှိသည်။</p>
      </article>

      <article class="entry ${planet.benefic ? 'is-good' : 'is-caution'}">
        <div class="entry-head">
          <h3>စက်အထွင်း နှင့် ပါဒ်အထွင်း</h3>
          <span class="pill ${planet.benefic ? 'good' : 'caution'}">${planet.benefic ? 'သောမအထွင်း (ကောင်း)' : 'ပါပအထွင်း (မကောင်း)'}</span>
        </div>
        <p class="big-value">${esc(pStar.name)} → ${esc(targetStar.name)}</p>
        <div class="reading-box">
          ${esc(planet.name)}ဂြိုဟ်သည် <strong>${esc(pStar.name)} (${esc(PADA_NAMES[pada])})</strong> မှနေ၍ မျက်နှာချင်းဆိုင် <strong>${esc(targetStar.name)} (${esc(PADA_NAMES[targetPada])})</strong> ကို ထွင်းနေပါသည်။
        </div>
        <p class="hint">ထွင်းခံနက္ခတ် ပထမစနစ်ပိုင်ရှင် — <strong>${esc(targetSys1.planetName)}</strong> (${esc(rel.label)}) · ဒုတိယစနစ် — ${esc(targetDir.name)} (${esc(targetDir.rulerName)} · ${esc(targetDir.element)})</p>
      </article>
    </div>
    ${renderMoonDirections({ moon: NAKSHATRAS_28[moonStar.id], label: 'ကောဇာ' })}
    ${renderSattaChakraSVG({
      positions: syntheticPositions,
      janmaStar28Id: janmaStar.id,
      moonIdx27,
      title: 'လက်ဖြင့်ရွေးချယ်ထားသော သတ္တသလာကစက်'
    })}
  `;
  attachChakraClickHandlers(out);
}

// ---------- INIT ----------
function init() {
  initAdvanced();
  initTithiChakra();
  for (const machine of ['advanced', 'tithi']) {
    document.getElementById(`${machine}-result-guide`).append(
      ...document.querySelectorAll(`#panel-${machine} > details`)
    );
  }
  // Populate selects
  const star27Options = NAKSHATRAS_27.map(s => `<option value="${s.idx27}">${myanmarDigits(s.idx27 + 1)}. ${esc(s.name)}</option>`).join('');
  const star28Options = NAKSHATRAS_28.map(s => `<option value="${s.id}">${myanmarDigits(s.id + 1)}. ${esc(s.name)}</option>`).join('');

  document.getElementById('tr-janma-star').innerHTML = `<option value="">— မရွေးပါ (ကောဇာသီးသန့်) —</option>${star27Options}`;
  document.getElementById('man-moon-star').innerHTML = star27Options;
  document.getElementById('man-janma-star').innerHTML = star27Options;
  document.getElementById('man-janma-star').value = '4'; // Default example: Mrigashira (as in book)
  document.getElementById('man-planet').innerHTML = PLANETS.map(p => `<option value="${p.id}">${esc(p.name)} (${p.benefic ? 'သောမ' : 'ပါပ'})</option>`).join('');
  document.getElementById('man-planet').value = 'saturn';
  document.getElementById('man-planet-star').innerHTML = star28Options;
  document.getElementById('man-planet-star').value = '2'; // Default example: Krittika -> Shravana

  // Populate cities
  const citySelect = document.getElementById('natal-city');
  function renderCities(filter = '') {
    const q = filter.trim().toLowerCase();
    const filtered = CITIES.map((c, idx) => ({ c, idx }))
      .filter(({ c }) => !q || c[0].toLowerCase().includes(q) || c[1].toLowerCase().includes(q) || c[2].toLowerCase().includes(q));
    citySelect.innerHTML = filtered.map(({ c, idx }) => `<option value="${idx}">${esc(c[0])} (${esc(c[1])})</option>`).join('');
  }
  renderCities();
  const transitCity = document.getElementById('natal-transit-city');
  transitCity.insertAdjacentHTML('beforeend', CITIES.map((city, index) => `<option value="${index}">${esc(city[0])}</option>`).join(''));
  document.getElementById('natal-city-search').addEventListener('input', e => renderCities(e.target.value));

  const inputTitle = document.getElementById('natal-input-title');
  inputTitle.tabIndex = -1;
  function openInput() {
    inputTitle.textContent = machineNames[selectedMachine] + ' · အချက်အလက်ထည့်ရန်';
    document.getElementById('transit-city-field').hidden = selectedMachine !== 'rahu';
    switchTab('natal');
    inputTitle.focus();
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('[data-open-panel]').forEach(button => {
    button.addEventListener('click', () => {
      selectedMachine = button.dataset.openPanel;
      if (window.location.hash !== '#' + selectedMachine) {
        window.history.replaceState(null, '', '#' + selectedMachine);
      }
      openInput();
    });
  });
  document.getElementById('edit-machine-input').addEventListener('click', openInput);
  document.getElementById('brand-home').addEventListener('click', () => {
    window.history.replaceState(null, '', '#home');
    switchTab('home');
    document.querySelector(`[data-open-panel="${selectedMachine}"]`).focus();
    window.scrollTo(0, 0);
  });

  function syncMachineHash() {
    const route = window.location.hash.slice(1);
    if (Object.hasOwn(machineNames, route)) {
      selectedMachine = route;
      openInput();
    } else if (route === 'home') {
      switchTab('home');
    }
  }
  window.addEventListener('hashchange', syncMachineHash);
  syncMachineHash();

  // Saved Charts button
  document.getElementById('saved-count').textContent = String(loadSavedCharts().length);
  document.getElementById('open-saved-btn').addEventListener('click', () => {
    renderSavedDialog();
    document.getElementById('saved-dialog').showModal();
  });

  // Transit Form
  const trDatetime = document.getElementById('tr-datetime');
  trDatetime.value = myanmarDateTime(new Date());

  function runTransit() {
    const errEl = document.getElementById('tr-error');
    errEl.textContent = '';
    try {
      const instant = myanmarInstant(trDatetime.value);
      const transitData = calculatePlanetaryPositions(instant);
      const selectedJanma = document.getElementById('tr-janma-star').value;
      const out = document.getElementById('transit-output');
      out.innerHTML = renderFullReport({ transitData, selectedJanmaIdx27: selectedJanma });
      attachChakraClickHandlers(out);
    } catch (err) {
      errEl.textContent = err.message || 'တွက်ချက်မှု အမှားအယွင်းရှိနေပါသည်။';
    }
  }

  document.getElementById('transit-form').addEventListener('submit', e => {
    e.preventDefault();
    runTransit();
  });
  document.getElementById('tr-janma-star').addEventListener('change', runTransit);
  document.getElementById('tr-now-btn').addEventListener('click', () => {
    trDatetime.value = myanmarDateTime(new Date());
    runTransit();
  });

  // Natal + Transit Form
  document.getElementById('natal-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('natal-error');
    errEl.textContent = '';
    try {
      const birthInstant = buildMyanmarInstantFromParts({
        day: document.getElementById('natal-day').value,
        month: document.getElementById('natal-month').value,
        year: document.getElementById('natal-year').value,
        hour: document.getElementById('natal-hour').value,
        minute: document.getElementById('natal-minute').value,
        second: document.getElementById('natal-second').value,
        period: document.getElementById('natal-period').value
      });
      const transitVal = document.getElementById('natal-transit-dt').value;
      const transitInstant = transitVal ? myanmarInstant(transitVal) : new Date();
      const natalData = calculatePlanetaryPositions(birthInstant);
      const transitData = calculatePlanetaryPositions(transitInstant);
      const profileName = document.getElementById('natal-name').value.trim();

      const out = document.getElementById('natal-output');
      const birthMoon = natalData.positions.moon;
      const birthSummary = `
        <article class="entry is-highlight">
          <h3>ဇနမနက္ခတ် · ${esc(birthMoon.star27.name)} · ${esc(PADA_NAMES[birthMoon.pada27])}</h3>
          <p>${esc(formatMyanmarDisplay(birthInstant))} · ${esc(CITIES[Number(citySelect.value)]?.[0] ?? '')}${profileName ? ' · ' + esc(profileName) : ''}</p>
          <p>နက္ခတ် ၂၈ လုံးမူ · ${esc(birthMoon.star28.name)} · ${esc(PADA_NAMES[birthMoon.pada28])}</p>
        </article>`;
      if (selectedMachine === 'natal') {
        const natalRows = PLANETS.map(planet => {
          const position = natalData.positions[planet.id];
          return `<tr><th scope="row">${esc(planet.name)}</th><td>${esc(position.star28.name)}</td><td>${esc(PADA_NAMES[position.pada28])}</td><td>${esc(position.dms)}</td></tr>`;
        }).join('');
        out.innerHTML = birthSummary + `
          <article class="entry">
            <h3>မူလဇာတာ ဂြိုဟ်စီးနက္ခတ်</h3>
            <div class="table-scroll"><table class="data-table">
              <thead><tr><th scope="col">ဂြိုဟ်</th><th scope="col">နက္ခတ်</th><th scope="col">ပါဒ်</th><th scope="col">တည်နေရာ</th></tr></thead>
              <tbody>${natalRows}</tbody>
            </table></div>
          </article>` + renderFullReport({ transitData, natalData, profileName });
        attachChakraClickHandlers(out);
      } else if (selectedMachine === 'rahu') {
        out.innerHTML = birthSummary + renderRahuReport({
          transitData, natalData,
          city: CITIES[Number(transitCity.value || citySelect.value)] ?? CITIES[0]
        });
      } else {
        const reports = [[natalData, 'မူလ'], [transitData, 'ကောဇာ']];
        out.innerHTML = birthSummary + reports.map(([data, label]) => {
          const positions = data.positions;
          const report = selectedMachine === 'tithi'
            ? renderTithiReading(tithiNumber(positions), positions.moon.star28)
            : `<h4>လစီးနက္ခတ်</h4>${renderAdvancedReading(positions.moon.star28, positions)}
               <h4>နေစီးနက္ခတ်</h4>${renderAdvancedReading(positions.sun.star28, positions)}`;
          return `<section class="advanced-output"><h3>${label} · ${esc(formatMyanmarDisplay(data.instant))}</h3>${report}</section>`;
        }).join('');
      }
      for (const machine of ['advanced', 'tithi']) {
        document.getElementById(`${machine}-result-guide`).hidden = selectedMachine !== machine;
      }
      const title = document.getElementById('machine-result-title');
      title.textContent = machineNames[selectedMachine] + ' · ရလဒ်';
      switchTab('result');
      title.focus();
      window.scrollTo(0, 0);
    } catch (err) {
      errEl.textContent = err.message || 'မွေးသက္ကရာဇ်/အချိန်ကို ပြန်စစ်ပါ။';
    }
  });

  document.getElementById('natal-save-btn').addEventListener('click', () => {
    const errEl = document.getElementById('natal-error');
    errEl.textContent = '';
    try {
      const entry = {
        name: document.getElementById('natal-name').value.trim() || 'အမည်မသတ်မှတ်',
        day: document.getElementById('natal-day').value.trim(),
        month: document.getElementById('natal-month').value.trim(),
        year: document.getElementById('natal-year').value.trim(),
        hour: document.getElementById('natal-hour').value.trim(),
        minute: document.getElementById('natal-minute').value.trim(),
        second: document.getElementById('natal-second').value.trim() || '00',
        period: document.getElementById('natal-period').value,
        cityIdx: Number(citySelect.value || 0),
        cityLabel: CITIES[Number(citySelect.value || 0)]?.[0] || 'ရန်ကုန်'
      };
      buildMyanmarInstantFromParts(entry); // validate before saving
      const list = loadSavedCharts();
      list.unshift(entry);
      saveChartsList(list);
      errEl.style.color = '#1f5c41';
      errEl.textContent = 'ဇာတာကို သိမ်းဆည်းပြီးပါပြီ။';
      setTimeout(() => { errEl.textContent = ''; errEl.style.color = ''; }, 2600);
    } catch (err) {
      errEl.textContent = err.message || 'သိမ်းဆည်းရန် မွေးသက္ကရာဇ်အချက်အလက် အပြည့်အစုံဖြည့်ပါ။';
    }
  });

  // Manual Form
  document.getElementById('manual-form').addEventListener('submit', e => {
    e.preventDefault();
    runManualCheck();
  });

  // Guide Tables & Initial Live Transit Calculation
  populateGuideTables();
  runTransit();
}

init();
