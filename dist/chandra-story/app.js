import {
  RASHIS,
  RASHI_AVASTHA,
  NAKSHATRA_AVASTHA,
  CHANDRA_VELA,
  CHANDRA_KRIYA,
  AUTHOR_NOTES,
  SUN_RITUAL_GROUPS,
  SUN_RITUAL_GUIDE,
  SUN_DERIVED_INFO,
  rashiAvasthaNumber,
} from './data.js';
import {
  toMM,
  formatDMS,
  formatDMSWithAnu,
  formatDM,
  NAKSHATRA_ARCSECONDS,
  mstParts,
  mstToDate,
  parse12Hour,
  formatMyanmarDateTime,
  formatMyanmarTime12,
  formatDuration,
  formatRange,
  computeChandraSnapshot,
  computeTimeline,
  computePlanetTransitions,
  computeSunRitual,
  computeSunDerivedNakshatras,
} from './ephemeris.js';

const $ = id => document.getElementById(id);
const STORAGE_KEY = 'chandra_story_saved_charts_v1';

const state = {
  view: 'transit',           // 'transit' | 'natal' | 'catalog'
  transitMode: 'live',       // 'live' | 'custom'
  transitFilter: 'all',      // 'all' | 'avastha' | 'vela' | 'kriya' | 'sunRitual' | 'transitions'
  natalSubTab: 'natal',      // 'natal' | 'transit'
  natalFilter: 'all',        // 'all' | 'avastha' | 'vela' | 'kriya' | 'sunRitual' | 'transitions'
  catalogTab: 'rashiAvastha',
  lastTransitSnap: null,
  lastNatalSnap: null,
  lastNatalTransitSnap: null,
  lastNatalName: '',
  liveTimer: null,
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function tonePill(tone) {
  if (tone === 'good') return '<span class="pill good">ကောင်းကျိုး</span>';
  if (tone === 'caution') return '<span class="pill caution">သတိပြုရန်</span>';
  return '<span class="pill neutral">သာမန်</span>';
}

function fillInputsFromDate(date, prefix) {
  const p = mstParts(date);
  const period = p.hour24 >= 12 ? 'PM' : 'AM';
  const h12 = p.hour24 % 12 || 12;
  $(`${prefix}-day`).value = String(p.day).padStart(2, '0');
  $(`${prefix}-month`).value = String(p.month).padStart(2, '0');
  $(`${prefix}-year`).value = String(p.year);
  $(`${prefix}-hour`).value = String(h12).padStart(2, '0');
  $(`${prefix}-minute`).value = String(p.minute).padStart(2, '0');
  $(`${prefix}-second`).value = String(p.second).padStart(2, '0');
  $(`${prefix}-period`).value = period;
}

function readDateFromInputs(prefix) {
  const day = Number($(`${prefix}-day`).value.trim());
  const month = Number($(`${prefix}-month`).value.trim());
  const year = Number($(`${prefix}-year`).value.trim());
  if (!Number.isInteger(year) || year < 1900 || year > 2150) {
    throw new RangeError('ခုနှစ်ကို ၁၉၀၀ မှ ၂၁၅၀ အတွင်း ထည့်ပါ။');
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError('လကို ၁ မှ ၁၂ အတွင်း ထည့်ပါ။');
  }
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    throw new RangeError('ရက်ကို ၁ မှ ၃၁ အတွင်း ထည့်ပါ။');
  }
  const { hour24, minute, second } = parse12Hour(
    $(`${prefix}-hour`).value.trim(),
    $(`${prefix}-minute`).value.trim(),
    $(`${prefix}-second`).value.trim(),
    $(`${prefix}-period`).value
  );
  return mstToDate(year, month, day, hour24, minute, second);
}

function hasAnyInput(prefix) {
  return ['day', 'month', 'year', 'hour', 'minute'].some(k => $(`${prefix}-${k}`).value.trim() !== '');
}

// Render overview banner for a snapshot
function renderOverview(snap, { label, subtitle, isGoza = false }) {
  const sunP = snap.planets.find(p => p.id === 'sun');
  return `
    <section class="overview-card ${isGoza ? 'is-goza' : ''}">
      <div class="overview-top">
        <div>
          <p class="eyebrow">${escapeHtml(label)}</p>
          <h2>${escapeHtml(snap.rashiName)} · ${escapeHtml(snap.nakName)}နက္ခတ် (ပါဒ် ${toMM(snap.pada)})</h2>
          <p class="hint" style="margin-top: 2px;">${escapeHtml(subtitle)}</p>
        </div>
      </div>
      <div class="basis-chips">
        <span class="basis-chip">စန်းအံသာ — <strong>${formatDMS(snap.lon)}</strong></span>
        <span class="basis-chip">တနင်္ဂနွေ — <strong>${escapeHtml(sunP.nakName)}နက္ခတ် (ပါဒ် ${toMM(sunP.pada)})</strong></span>
        <span class="basis-chip">ရာသီအတွင်း — <strong>${formatDMS(snap.degInRashi)}</strong></span>
        <span class="basis-chip">နက္ခတ်အတွင်း — <strong>${formatDMS(snap.degInNak)}</strong></span>
        <span class="basis-chip">ရာသီစီးချိန် — <strong>${formatRange(snap.rashiEntry, snap.rashiExit)}</strong></span>
        <span class="basis-chip">နက္ခတ်စီးချိန် — <strong>${formatRange(snap.nakEntry, snap.nakExit)}</strong></span>
      </div>
    </section>
  `;
}

// Render a single division card (Avastha / Vela / Kriya)
function renderDivisionCard({
  title,
  badgeText,
  isGoza = false,
  slot,
  item,
  nextLabel,
  nextItem,
  showRemaining = true,
  extraMeta = '',
  formatAngle = formatDM,
}) {
  const pct = Math.round(slot.progress * 100);
  return `
    <article class="entry tone-${item.tone}">
      <div class="entry-heading">
        <span class="badge ${isGoza ? 'goza' : ''}">${escapeHtml(badgeText)}</span>
        <h4>${escapeHtml(title)}</h4>
        ${tonePill(item.tone)}
      </div>

      <div class="slot-meta">
        ${extraMeta}
        <div class="slot-meta-row">
          <span class="slot-meta-label">အံသာအပိုင်း</span>
          <span class="slot-meta-val">${formatAngle(slot.startDegLocal)} – ${formatAngle(slot.endDegLocal)}</span>
        </div>
        <div class="slot-meta-row">
          <span class="slot-meta-label">ဝင်ချိန် — ထွက်ချိန်</span>
          <span class="slot-meta-val">${formatRange(slot.start, slot.end)}</span>
        </div>
        <div class="slot-meta-row">
          <span class="slot-meta-label">စုစုပေါင်းကြာချိန်</span>
          <span class="slot-meta-val">${formatDuration(slot.durationMs)}${showRemaining ? ` · ကျန်ရှိချိန် ${formatDuration(slot.remainingMs)}` : ''}</span>
        </div>
        <div class="progress-track" aria-label="ပြီးဆုံးမှု ${toMM(pct)} ရာခိုင်နှုန်း">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>
      </div>

      <div class="effect-box">${escapeHtml(item.text)}</div>

      <div class="next-box">
        <div><strong>နောက်လာမည့်အပိုင်း</strong> — ${escapeHtml(nextLabel)} (${formatRange(slot.nextStart, slot.nextEnd)}) ${tonePill(nextItem.tone)}</div>
        <div class="next-box-text">${escapeHtml(nextItem.text)}</div>
      </div>
    </article>
  `;
}

// Render 9-planet table for Chandra Vela or Chandra Kriya
function renderPlanetsTable(snap, mode) {
  const isVela = mode === 'vela';
  const title = isVela
    ? 'ဂြိုဟ် (၉) လုံး စန္ဒြဝေလာ ဇယား (ကျမ်းမှတ်ချက် ၆ အရ)'
    : 'ဂြိုဟ် (၉) လုံး စန္ဒြကြိယာ ဇယား (ကျမ်းမှတ်ချက် ၈၊ ၉ အရ)';
  const rows = snap.planets.map(p => {
    const rec = isVela ? p.vela : p.kriya;
    const isMoon = p.id === 'moon';
    return `
      <tr ${isMoon ? 'aria-current="time"' : ''}>
        <td class="nowrap"><strong>${escapeHtml(p.name)}</strong></td>
        <td class="nowrap">${escapeHtml(p.nakName)} (ပါဒ် ${toMM(p.pada)})<br><small class="hint">${formatDMS(p.degInNak)}</small></td>
        <td class="nowrap">${toMM(rec.num)} / ${toMM(isVela ? 36 : 60)} ${tonePill(rec.tone)}</td>
        <td class="preline">${escapeHtml(rec.text)}</td>
      </tr>
    `;
  }).join('');

  return `
    <details class="sub-details">
      <summary>${title}</summary>
      <div class="table-scroll" tabindex="0">
        <table class="data-table">
          <thead>
            <tr>
              <th>ဂြိုဟ်</th>
              <th>စီးနင်းရာ နက္ခတ်</th>
              <th>${isVela ? 'စန္ဒြဝေလာ' : 'စန္ဒြကြိယာ'}</th>
              <th>ကျမ်းပါ အကျိုးပေး</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </details>
  `;
}

// Helper to render nakshatra chips with Moon & optional overlap highlight
function renderStarChips(stars, moonIndex, overlapSet = null) {
  return stars.map(s => {
    const isMoon = s.index === moonIndex;
    const isOv = overlapSet && overlapSet.has(s.index);
    const cls = isOv ? 'is-overlap' : isMoon ? 'is-moon' : '';
    const suffix = isOv ? ' (ထပ်မိ)' : isMoon ? ' (စန်း)' : '';
    return `<span class="ritual-star-chip ${cls}">${escapeHtml(s.name)}${suffix}</span>`;
  }).join('');
}

// Render Section 4: တနင်္ဂနွေမှ ယူသော နက္ခတ်များ (ပထမ၊ ဒုတိယ၊ တတိယကဏ္ဍ နှင့် တနင်္ဂနွေ အစီအရင်)
function renderSunRitualSection(snap, { scopeKey, isGoza = false, otherSnap = null }) {
  const sunP = snap.planets.find(p => p.id === 'sun');
  const ritual = computeSunRitual(sunP.nakIndex, snap.nakIndex, snap.instant, false);
  const derived = computeSunDerivedNakshatras(sunP.nakIndex, snap.nakIndex);
  const active = ritual.activeGroup;
  const activeRuler = derived.part3MoonRuler;

  // Natal + Transit cross-insights (Dead Star Overlap + Shortcut Yatra)
  let overlapAlertHtml = '';
  let overlapSet = null;
  let shortcutYatraCard = '';
  if (otherSnap) {
    const natalSnap = isGoza ? otherSnap : snap;
    const transitSnap = isGoza ? snap : otherSnap;
    const nSun = natalSnap.planets.find(p => p.id === 'sun');
    const tSun = transitSnap.planets.find(p => p.id === 'sun');
    const nDerived = computeSunDerivedNakshatras(nSun.nakIndex, natalSnap.nakIndex);
    const tDerived = computeSunDerivedNakshatras(tSun.nakIndex, transitSnap.nakIndex);

    // Dead stars overlap (Natal Dead ∩ Transit Dead)
    const tDeadIds = new Set(tDerived.part2.dead.map(s => s.index));
    const overlaps = nDerived.part2.dead.filter(s => tDeadIds.has(s.index));
    if (overlaps.length) {
      overlapSet = new Set(overlaps.map(s => s.index));
      overlapAlertHtml = `
        <div class="alert-card">
          <strong>တန္တြကျမ်း သတိပေးချက် (မူလသေနက္ခတ် ∩ ကောဇာသေနက္ခတ် ထပ်မိနေသည်)</strong> —
          ${overlaps.map(s => escapeHtml(s.name) + 'နက္ခတ်').join('၊ ')}။
          မူလတနင်္ဂနွေမှ သေနေသောနက္ခတ်နှင့် ကောဇာတနင်္ဂနွေမှ သေနေသောနက္ခတ် ထပ်မိချိန်တွင် ဘေးအန္တရာယ်နှင့် အောက်လမ်းဓာတ်ရိုက်ဓာတ်ဆင် အလွန်ထိလွယ်သဖြင့် အထူးသတိပြုရမည်။
        </div>
      `;
    }

    // Shortcut Yatra (Point 5): Transit Sun -> Natal Moon ruler & Natal Sun -> Natal Moon lifetime ruler
    const lifetimeRuler = nDerived.rulerOf(natalSnap.nakIndex);
    const transitRulerForJanma = tDerived.rulerOf(natalSnap.nakIndex);
    const transitMoonOnNatalSun = computeSunRitual(nSun.nakIndex, transitSnap.nakIndex, transitSnap.instant, false).activeGroup;
    shortcutYatraCard = `
      <article class="entry tone-good">
        <div class="entry-heading">
          <span class="badge goza">ဖြတ်လမ်းယတြာ</span>
          <h4>မူလဇနမ (${escapeHtml(natalSnap.nakName)}နက္ခတ်) အတွက် စိုးမိုးဂြိုဟ်ယတြာ (တတိယကဏ္ဍ · အမှတ် ၅)</h4>
        </div>
        <div class="slot-meta">
          <div class="slot-meta-row">
            <span class="slot-meta-label">တစ်သက်တာ မူလယတြာ (မူလနေ → မူလဇနမ)</span>
            <span class="slot-meta-val"><strong>${escapeHtml(lifetimeRuler.planetName)}ဂြိုဟ်</strong> ယတြာ (${escapeHtml(nSun.nakName)}အခြေခံ)</span>
          </div>
          <div class="slot-meta-row">
            <span class="slot-meta-label">လက်ရှိ ကောဇာယတြာ (ကောဇာနေ → မူလဇနမ)</span>
            <span class="slot-meta-val"><strong>${escapeHtml(transitRulerForJanma.planetName)}ဂြိုဟ်</strong> ယတြာ (${escapeHtml(tSun.nakName)}အခြေခံ)</span>
          </div>
          <div class="slot-meta-row">
            <span class="slot-meta-label">မူလနေအပေါ် လက်ရှိကောဇာစန်း (${escapeHtml(transitSnap.nakName)})</span>
            <span class="slot-meta-val"><strong>${escapeHtml(transitMoonOnNatalSun.planetName)} စိုးမိုး</strong>${transitMoonOnNatalSun.moonStart && transitMoonOnNatalSun.moonEnd ? ` (${formatRange(transitMoonOnNatalSun.moonStart, transitMoonOnNatalSun.moonEnd)})` : ''}</span>
          </div>
        </div>
        <div class="effect-box">${escapeHtml(transitMoonOnNatalSun.benefit)}</div>
      </article>
    `;
  }

  const activeStarsHtml = active.stars.map((sIdx, i) => `
    <span class="ritual-star-chip ${sIdx === snap.nakIndex ? 'is-moon' : ''}">${escapeHtml(active.starNames[i])}${sIdx === snap.nakIndex ? ' (စန်း)' : ''}</span>
  `).join('');

  // All 9 planets' Part-3 rulers table
  const planetRulerRows = snap.planets.map(p => {
    const r = derived.rulerOf(p.nakIndex);
    return `
      <tr ${p.id === 'moon' || p.id === 'sun' ? 'aria-current="time"' : ''}>
        <td class="nowrap"><strong>${escapeHtml(p.name)}</strong></td>
        <td class="nowrap">${escapeHtml(p.nakName)} (ပါဒ် ${toMM(p.pada)})</td>
        <td class="nowrap"><strong>${escapeHtml(r.planetName)}</strong> ${r.isMalefic ? '<span class="pill warn">ပါပစိုးမိုး</span>' : '<span class="pill good">သောမစိုးမိုး</span>'}</td>
        <td class="preline">${escapeHtml(r.benefit)}</td>
      </tr>
    `;
  }).join('');

  return `
    <section class="system-block" id="${scopeKey}-sunRitual">
      <header class="system-block-header">
        <h3><span class="system-num">၄</span> တနင်္ဂနွေမှ ယူသော နက္ခတ်များ နှင့် တနင်္ဂနွေ အစီအရင် (${escapeHtml(sunP.nakName)}နက္ခတ်အခြေခံ)</h3>
        <span class="hint">အခန်း (၂၂) · ပထမ၊ ဒုတိယ၊ တတိယကဏ္ဍ နှင့် မငြိမ်းဆီမီး အစီအရင်</span>
      </header>
      <div class="system-block-body">

        <div class="avastha-grid">
          <article class="entry tone-${derived.part1.moon.tone}">
            <div class="entry-heading">
              <span class="badge ${isGoza ? 'goza' : ''}">ပထမကဏ္ဍ</span>
              <h4>${escapeHtml(derived.part1.moon.label)}</h4>
              ${tonePill(derived.part1.moon.tone)}
            </div>
            <div class="slot-meta">
              <div class="slot-meta-row">
                <span class="slot-meta-label">နှစ်ဖက်ကန်း (၇ လုံး)</span>
                <span class="ritual-stars-row">${renderStarChips(derived.part1.blind2, snap.nakIndex)}</span>
              </div>
              <div class="slot-meta-row">
                <span class="slot-meta-label">တစ်ဖက်ကန်း (၈ လုံး)</span>
                <span class="ritual-stars-row">${renderStarChips(derived.part1.blind1, snap.nakIndex)}</span>
              </div>
              <div class="slot-meta-row">
                <span class="slot-meta-label">နှစ်ဖက်မြင် (၁၂ လုံး)</span>
                <span class="ritual-stars-row">${renderStarChips(derived.part1.sight2, snap.nakIndex)}</span>
              </div>
            </div>
          </article>

          <article class="entry tone-${derived.part2.moon.tone}">
            <div class="entry-heading">
              <span class="badge ${isGoza ? 'goza' : ''}">ဒုတိယကဏ္ဍ</span>
              <h4>${escapeHtml(derived.part2.moon.label)}</h4>
              ${tonePill(derived.part2.moon.tone)}
              ${derived.isRaviYoga ? '<span class="pill good">ရဝိယုဂ်</span>' : ''}
            </div>
            <div class="slot-meta">
              <div class="slot-meta-row">
                <span class="slot-meta-label">သေနေသော နက္ခတ် (၅ လုံး)</span>
                <span class="ritual-stars-row">${renderStarChips(derived.part2.dead, snap.nakIndex, overlapSet)}</span>
              </div>
              <div class="slot-meta-row">
                <span class="slot-meta-label">အသက်တစ်ဝက် (၁၄ လုံး)</span>
                <span class="ritual-stars-row">${renderStarChips(derived.part2.half, snap.nakIndex)}</span>
              </div>
              <div class="slot-meta-row">
                <span class="slot-meta-label">အသက်ရှင်သန်မှုအပြည့် (၈ လုံး)</span>
                <span class="ritual-stars-row">${renderStarChips(derived.part2.alive, snap.nakIndex)}</span>
              </div>
            </div>
          </article>
        </div>

        ${overlapAlertHtml}

        <article class="entry tone-good">
          <div class="entry-heading">
            <span class="badge ${isGoza ? 'goza' : ''}">တတိယကဏ္ဍ · ${escapeHtml(active.planetName)}</span>
            <h4>${isGoza ? 'လက်ရှိ ကောဇာစန်း' : 'မူလစန်း'} — ${escapeHtml(active.planetName)}ဂြိုဟ် စိုးမိုးရာ နက္ခတ် (၃) လုံး</h4>
            <span class="pill good">အစဉ် ${toMM(active.order)} / ၉</span>
            ${activeRuler.isMalefic ? '<span class="pill warn">ပါပဂြိုဟ်စိုးမိုး</span>' : '<span class="pill good">သောမဂြိုဟ်စိုးမိုး</span>'}
          </div>
          <div class="slot-meta">
            <div class="slot-meta-row">
              <span class="slot-meta-label">အခြေခံ တနင်္ဂနွေစီးနက္ခတ်</span>
              <span class="slot-meta-val">${escapeHtml(sunP.nakName)}နက္ခတ် (ပါဒ် ${toMM(sunP.pada)})</span>
            </div>
            <div class="slot-meta-row">
              <span class="slot-meta-label">စိုးမိုးနက္ခတ် (၃) လုံး</span>
              <span class="ritual-stars-row">${activeStarsHtml}</span>
            </div>
            ${active.moonStart && active.moonEnd ? `
            <div class="slot-meta-row">
              <span class="slot-meta-label">စန်းစီးကာလ (၃ လုံးစာ အတိအကျ)</span>
              <span class="slot-meta-val">${formatRange(active.moonStart, active.moonEnd)}</span>
            </div>` : ''}
          </div>
          <div class="effect-box">${escapeHtml(active.benefit)}</div>
        </article>

        ${shortcutYatraCard}

        <details class="sub-details" data-ritual-scope="${scopeKey}">
          <summary>${escapeHtml(sunP.nakName)}နက္ခတ်အခြေခံ — ဂြိုဟ် (၉) လုံး စိုးမိုးနက္ခတ် (၂၇) လုံးနှင့် စန်းစီးအချိန်ဇယားအပြည့်အစုံ</summary>
          <div class="table-scroll" tabindex="0" data-ritual-body>
            <p class="hint" style="margin-top: 8px;">အချိန်ဇယား တွက်ချက်နေပါသည်…</p>
          </div>
        </details>

        <details class="sub-details">
          <summary>ဂြိုဟ် (၉) လုံးတစ်လုံးချင်းစီ၏ စိုးမိုးဂြိုဟ်ဇယား (တတိယကဏ္ဍ · အမှတ် ၁ နှင့် ၅)</summary>
          <div class="table-scroll" tabindex="0">
            <table class="data-table">
              <thead>
                <tr><th>ဂြိုဟ်</th><th>စီးနင်းရာ နက္ခတ်</th><th>စိုးမိုးဂြိုဟ်</th><th>ဆိုင်ရာ အကျိုးကျေးဇူး</th></tr>
              </thead>
              <tbody>${planetRulerRows}</tbody>
            </table>
          </div>
        </details>

        <details class="sub-details">
          <summary>မငြိမ်းဆီမီး ပူဇော်ပုံ၊ ဒုတိယကဏ္ဍ နှင့် တတိယကဏ္ဍ လမ်းညွှန်ချက်များ</summary>
          <div class="notes-list">
            <article class="note-card">
              <h4>ဆီမီးထွန်းညှိပူဇော်ခြင်း နှင့် စရဏအဓိဋ္ဌာန် (တနင်္ဂနွေ အစီအရင်)</h4>
              <p class="preline">${escapeHtml(SUN_RITUAL_GUIDE.practice)}</p>
            </article>
            <article class="note-card">
              <h4>ဒုတိယကဏ္ဍ မှတ်ချက်များ (မုဆိုးစိုင်သေ၊ ကျန်းမာရေး၊ သန္ဓေတည်ခြင်း၊ တန္တြ၊ ရဝိယုဂ်)</h4>
              <p class="preline">${escapeHtml(SUN_DERIVED_INFO.part2.notes.join('\n\n'))}</p>
            </article>
            <article class="note-card">
              <h4>တတိယကဏ္ဍ အသုံးချနည်း (၅) ချက် နှင့် ဖြတ်လမ်းယတြာ</h4>
              <p class="preline">${escapeHtml(SUN_DERIVED_INFO.part3Notes.join('\n\n'))}</p>
            </article>
            <article class="note-card">
              <h4>အဓိဋ္ဌာန်ဆောင်ရွက်ရာတွင် သတိပြုရန်</h4>
              <p class="preline">${escapeHtml(SUN_RITUAL_GUIDE.closing)}</p>
            </article>
          </div>
        </details>
      </div>
    </section>
  `;
}

function buildSunRitualTableHtml(snap, refInstantForWindows) {
  const sunP = snap.planets.find(p => p.id === 'sun');
  const ritual = computeSunRitual(sunP.nakIndex, snap.nakIndex, refInstantForWindows, true);
  const rows = ritual.groups.map(g => `
    <tr ${g.isActive ? 'aria-current="time"' : ''}>
      <td class="nowrap"><strong>${toMM(g.order)}။ ${escapeHtml(g.planetName)}</strong>${g.isActive ? '<br><span class="pill good">လက်ရှိစန်း</span>' : ''}</td>
      <td class="nowrap">${g.starNames.map((n, i) => g.stars[i] === snap.nakIndex ? `<strong>${escapeHtml(n)}</strong>` : escapeHtml(n)).join('၊ ')}</td>
      <td class="nowrap">${g.moonStart && g.moonEnd ? formatRange(g.moonStart, g.moonEnd) : '—'}</td>
      <td class="preline">${escapeHtml(g.benefit)}</td>
    </tr>
  `).join('');

  return `
    <table class="data-table">
      <thead>
        <tr>
          <th>စိုးမိုးဂြိုဟ်</th>
          <th>စိုးမိုးနက္ခတ် (၃) လုံး</th>
          <th>စန်းစီးကာလ (MST)</th>
          <th>ဆောင်ရွက်နိုင်သော အကျိုးကျေးဇူး</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

// Render Section 5: ဂြိုဟ် (၉) လုံး နက္ခတ်ပြောင်းချိန် (မူလ / ကောဇာ)
function renderPlanetTransitionsSection(snap, { scopeKey, isGoza = false, otherSnap = null }) {
  const heading = isGoza
    ? 'ကောဇာ ဂြိုဟ် (၉) လုံး နက္ခတ်ပြောင်းချိန်'
    : 'မူလ ဂြိုဟ် (၉) လုံး နက္ခတ်တည်နေရာ နှင့် နက္ခတ်ပြောင်းချိန်';
  const sub = isGoza
    ? 'လက်ရှိ ကောဇာဂြိုဟ်တစ်လုံးချင်းစီ၏ နက္ခတ်ဝင်ချိန်၊ ပြောင်းချိန်နှင့် ပြောင်းမည့်နက္ခတ် (MST)'
    : 'မွေးချိန်ရှိ မူလဂြိုဟ်တစ်လုံးချင်းစီ၏ နက္ခတ်ဝင်ချိန်နှင့် ပြောင်းချိန် (MST)';

  const compareBlock = otherSnap ? `
    <details class="sub-details" data-transitions-scope="${scopeKey}-compare">
      <summary>မူလ နှင့် ကောဇာ ဂြိုဟ် (၉) လုံး နက္ခတ်နှိုင်းယှဉ်ဇယား</summary>
      <div class="table-scroll" tabindex="0" data-transitions-compare-body>
        <p class="hint" style="margin-top: 8px;">တွက်ချက်နေပါသည်…</p>
      </div>
    </details>
  ` : '';

  return `
    <section class="system-block" id="${scopeKey}-transitions">
      <header class="system-block-header">
        <h3><span class="system-num">၅</span> ${heading}</h3>
        <span class="hint">${sub}</span>
      </header>
      <div class="system-block-body">
        <div class="table-scroll" tabindex="0" data-transitions-live="${scopeKey}">
          ${buildPlanetTransitionsTableHtml(snap)}
        </div>
        ${compareBlock}
      </div>
    </section>
  `;
}

function buildPlanetTransitionsTableHtml(snap) {
  const list = computePlanetTransitions(snap);
  const rows = list.map(p => {
    const motionBadge = p.retrograde
      ? '<span class="pill retro">ဝကြ (နောက်ပြန်)</span>'
      : '<span class="pill neutral">ရှေ့သွား</span>';
    return `
      <tr ${p.id === 'moon' || p.id === 'sun' ? 'aria-current="time"' : ''}>
        <td class="nowrap"><strong>${escapeHtml(p.name)}</strong><br>${motionBadge}</td>
        <td class="nowrap"><strong>${escapeHtml(p.nakName)}</strong> (ပါဒ် ${toMM(p.pada)})<br><small class="hint">${escapeHtml(p.rashiName)} · ${formatDMS(p.degInRashi)}</small></td>
        <td class="nowrap">${p.entry ? formatMyanmarDateTime(p.entry) : '—'}</td>
        <td class="nowrap">${p.exit ? formatMyanmarDateTime(p.exit) : '—'}</td>
        <td class="nowrap"><strong>${escapeHtml(p.nextNakName)}နက္ခတ်</strong></td>
      </tr>
    `;
  }).join('');

  return `
    <table class="data-table">
      <thead>
        <tr>
          <th>ဂြိုဟ် / သွားနှုန်း</th>
          <th>လက်ရှိ နက္ခတ် / ရာသီ</th>
          <th>နက္ခတ်ဝင်ချိန် (MST)</th>
          <th>နက္ခတ်ပြောင်းချိန် (MST)</th>
          <th>ပြောင်းမည့် နက္ခတ်</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function buildNatalTransitPlanetCompareHtml(natalSnap, transitSnap) {
  const nList = computePlanetTransitions(natalSnap);
  const tList = computePlanetTransitions(transitSnap);
  const rows = nList.map((np, i) => {
    const tp = tList[i];
    const sameStar = np.nakIndex === tp.nakIndex;
    return `
      <tr ${sameStar ? 'aria-current="time"' : ''}>
        <td class="nowrap"><strong>${escapeHtml(np.name)}</strong>${sameStar ? '<br><span class="pill good">နက္ခတ်တူ</span>' : ''}</td>
        <td class="nt-natal-col nowrap">
          <strong>${escapeHtml(np.nakName)}</strong> (ပါဒ် ${toMM(np.pada)}) ${np.retrograde ? '<span class="pill retro">ဝကြ</span>' : ''}<br>
          <small class="hint">ပြောင်းချိန် — ${np.exit ? formatMyanmarDateTime(np.exit) : '—'}</small>
        </td>
        <td class="nt-goza-col nowrap">
          <strong>${escapeHtml(tp.nakName)}</strong> (ပါဒ် ${toMM(tp.pada)}) ${tp.retrograde ? '<span class="pill retro">ဝကြ</span>' : ''}<br>
          <small class="hint">ပြောင်းချိန် — ${tp.exit ? formatMyanmarDateTime(tp.exit) : '—'} → ${escapeHtml(tp.nextNakName)}</small>
        </td>
      </tr>
    `;
  }).join('');

  return `
    <table class="data-table">
      <thead>
        <tr>
          <th>ဂြိုဟ်</th>
          <th>မူလ ဂြိုဟ်နက္ခတ် (${formatMyanmarDateTime(natalSnap.instant)})</th>
          <th>ကောဇာ ဂြိုဟ်နက္ခတ် နှင့် ပြောင်းချိန် (${formatMyanmarDateTime(transitSnap.instant)})</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

// Render timeline container (lazy-filled on toggle for fast rendering)
function renderTimelineDetails(scopeKey, type, summaryLabel) {
  return `
    <details class="sub-details" data-timeline-scope="${scopeKey}" data-timeline-type="${type}">
      <summary>${escapeHtml(summaryLabel)}</summary>
      <div class="table-scroll" tabindex="0" data-timeline-body>
        <p class="hint" style="margin-top: 8px;">အချိန်ဇယား တွက်ချက်နေပါသည်…</p>
      </div>
    </details>
  `;
}

function buildTimelineTableHtml(snap, type) {
  const rows = computeTimeline(snap, type);
  const isRashi = type === 'rashiAvastha';
  const formatAngle = type === 'vela' ? formatDMSWithAnu : formatDM;
  const body = rows.map(r => `
    <tr ${r.active ? 'aria-current="time"' : ''}>
      <td class="nowrap">
        ${isRashi ? `အပုံ ${toMM(r.slotNum)} → အဝတ္ထာန် ${toMM(r.avasthaNum)}` : `အမှတ် ${toMM(r.slotNum)}`}
        ${r.active ? '<br><span class="pill good">လက်ရှိ</span>' : ''}
      </td>
      <td class="nowrap">${formatAngle(r.startDeg)} – ${formatAngle(r.endDeg)}</td>
      <td class="nowrap">${formatRange(r.start, r.end)}</td>
      <td>${tonePill(r.item.tone)}</td>
      <td class="preline">${escapeHtml(r.item.text)}</td>
    </tr>
  `).join('');

  return `
    <table class="data-table">
      <thead>
        <tr>
          <th>${isRashi ? 'ရာသီအပုံ / အဝတ္ထာန်' : 'အမှတ်စဉ်'}</th>
          <th>အံသာအပိုင်း</th>
          <th>ဝင်ချိန် — ထွက်ချိန် (MST)</th>
          <th>အခြေအနေ</th>
          <th>ကျမ်းပါ အဟော</th>
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table>
  `;
}

// Render all 5 clearly separated sections for any snapshot
function renderThreeSystems(snap, { scopeKey, filter, isGoza = false, showRemaining = true, otherSnap = null }) {
  const showAvastha = filter === 'all' || filter === 'avastha';
  const showVela = filter === 'all' || filter === 'vela';
  const showKriya = filter === 'all' || filter === 'kriya';
  const showSunRitual = filter === 'all' || filter === 'sunRitual';
  const showTransitions = filter === 'all' || filter === 'transitions';

  const filterBar = `
    <div class="system-filter-bar" data-filter-scope="${scopeKey}" role="group" aria-label="စနစ်များ ခွဲကြည့်ရန်">
      <button type="button" data-filter="all" aria-pressed="${filter === 'all'}">အားလုံး</button>
      <button type="button" data-filter="avastha" aria-pressed="${filter === 'avastha'}">၁။ စန္ဒြအဝတ္ထာန်</button>
      <button type="button" data-filter="vela" aria-pressed="${filter === 'vela'}">၂။ စန္ဒြဝေလာ</button>
      <button type="button" data-filter="kriya" aria-pressed="${filter === 'kriya'}">၃။ စန္ဒြကြိယာ</button>
      <button type="button" data-filter="sunRitual" aria-pressed="${filter === 'sunRitual'}">၄။ တနင်္ဂနွေ အစီအရင်</button>
      <button type="button" data-filter="transitions" aria-pressed="${filter === 'transitions'}">၅။ ဂြိုဟ်နက္ခတ်ပြောင်း</button>
    </div>
  `;

  // System 1: Chandra Avastha (Rashi 12 + Nakshatra 12)
  const avasthaHtml = showAvastha ? `
    <section class="system-block" id="${scopeKey}-avastha">
      <header class="system-block-header">
        <h3><span class="system-num">၁</span> စန္ဒြအဝတ္ထာန် (ရာသီ ၁၂ ပုံ နှင့် နက္ခတ် ၁၂ ပုံ)</h3>
        <span class="hint">တနင်္လာဂြိုဟ်တစ်လုံးတည်း၏ အခြေအနေ</span>
      </header>
      <div class="system-block-body">
        <div class="avastha-grid">
          ${renderDivisionCard({
            title: `(က) ရာသီရဲ့ စန္ဒြအဝတ္ထာန် — ${snap.rashiName}`,
            badgeText: `အဝတ္ထာန် ${toMM(snap.rashiAvastha.item.num)}`,
            isGoza,
            slot: snap.rashiAvastha,
            item: snap.rashiAvastha.item,
            nextLabel: `${snap.rashiAvastha.nextRashiName} အပုံ ${toMM(snap.rashiAvastha.nextPartNumber)} → အဝတ္ထာန် ${toMM(snap.rashiAvastha.nextItem.num)}`,
            nextItem: snap.rashiAvastha.nextItem,
            showRemaining,
            extraMeta: `<div class="slot-meta-row"><span class="slot-meta-label">ရာသီအပုံ</span><span class="slot-meta-val">${snap.rashiName} အပုံ (${toMM(snap.rashiAvastha.partNumber)} / ၁၂) → အဝတ္ထာန် (${toMM(snap.rashiAvastha.item.num)})</span></div>`,
          })}
          ${renderDivisionCard({
            title: `(ခ) နက္ခတ်ရဲ့ စန္ဒြအဝတ္ထာန် — ${snap.nakName}နက္ခတ်`,
            badgeText: `အဝတ္ထာန် ${toMM(snap.nakAvastha.item.num)}`,
            isGoza,
            slot: snap.nakAvastha,
            item: snap.nakAvastha.item,
            nextLabel: `${snap.nakAvastha.nextNakName}နက္ခတ် · အဝတ္ထာန် ${toMM(snap.nakAvastha.nextItem.num)}`,
            nextItem: snap.nakAvastha.nextItem,
            showRemaining,
            extraMeta: `<div class="slot-meta-row"><span class="slot-meta-label">နက္ခတ်အပုံ (ပုံသေ)</span><span class="slot-meta-val">${snap.nakName}နက္ခတ် · အပုံ (${toMM(snap.nakAvastha.item.num)} / ၁၂)</span></div>`,
          })}
        </div>
        ${renderTimelineDetails(scopeKey, 'rashiAvastha', `${snap.rashiName} — ရာသီ စန္ဒြအဝတ္ထာန် (၁၂) ပုံ အချိန်ဇယားအပြည့်အစုံ`)}
        ${renderTimelineDetails(scopeKey, 'nakAvastha', `${snap.nakName}နက္ခတ် — နက္ခတ် စန္ဒြအဝတ္ထာန် (၁၂) ပုံ အချိန်ဇယားအပြည့်အစုံ`)}
      </div>
    </section>
  ` : '';

  // System 2: Chandra Vela (36)
  const velaHtml = showVela ? `
    <section class="system-block" id="${scopeKey}-vela">
      <header class="system-block-header">
        <h3><span class="system-num">၂</span> စန္ဒြဝေလာ (နက္ခတ်တစ်လုံး ၃၆ ပုံ)</h3>
        <span class="hint">အကျိုးပေး ကန့်သတ်ဘောင် (တစ်ပုံ = ၀° ၂၂' ၁၃")</span>
      </header>
      <div class="system-block-body">
        ${renderDivisionCard({
          title: `${snap.nakName}နက္ခတ် · စန္ဒြဝေလာ အမှတ် (${toMM(snap.vela.item.num)} / ၃၆)`,
          badgeText: `ဝေလာ ${toMM(snap.vela.item.num)}`,
          isGoza,
          slot: snap.vela,
          formatAngle: formatDMSWithAnu,
          item: snap.vela.item,
          nextLabel: `${snap.vela.nextNakName}နက္ခတ် · ဝေလာ ${toMM(snap.vela.nextItem.num)}`,
          nextItem: snap.vela.nextItem,
          showRemaining,
        })}
        ${renderTimelineDetails(scopeKey, 'vela', `${snap.nakName}နက္ခတ် — စန္ဒြဝေလာ (၃၆) ပုံ အချိန်ဇယားအပြည့်အစုံ`)}
        ${renderPlanetsTable(snap, 'vela')}
      </div>
    </section>
  ` : '';

  // System 3: Chandra Kriya (60)
  const kriyaHtml = showKriya ? `
    <section class="system-block" id="${scopeKey}-kriya">
      <header class="system-block-header">
        <h3><span class="system-num">၃</span> စန္ဒြကြိယာ (နက္ခတ်တစ်လုံး ၆၀ ပုံ)</h3>
        <span class="hint">သက်ဝင်လှုပ်ရှားမှု / ခလုတ်နှိပ်ခြင်း (တစ်ပုံ = ၀° ၁၃' ၂၀")</span>
      </header>
      <div class="system-block-body">
        ${renderDivisionCard({
          title: `${snap.nakName}နက္ခတ် · စန္ဒြကြိယာ အမှတ် (${toMM(snap.kriya.item.num)} / ၆၀)`,
          badgeText: `ကြိယာ ${toMM(snap.kriya.item.num)}`,
          isGoza,
          slot: snap.kriya,
          item: snap.kriya.item,
          nextLabel: `${snap.kriya.nextNakName}နက္ခတ် · ကြိယာ ${toMM(snap.kriya.nextItem.num)}`,
          nextItem: snap.kriya.nextItem,
          showRemaining,
        })}
        ${renderTimelineDetails(scopeKey, 'kriya', `${snap.nakName}နက္ခတ် — စန္ဒြကြိယာ (၆၀) ပုံ အချိန်ဇယားအပြည့်အစုံ`)}
        ${renderPlanetsTable(snap, 'kriya')}
      </div>
    </section>
  ` : '';

  // System 4: Sun Ritual & Sun-derived Nakshatras (Chapter 22 Part 1, 2, 3)
  const sunRitualHtml = showSunRitual
    ? renderSunRitualSection(snap, {
        scopeKey,
        isGoza,
        otherSnap,
      })
    : '';

  // System 5: Planet Nakshatra Transitions (မူလ / ကောဇာ ဂြိုဟ်နက္ခတ်ပြောင်း)
  const transitionsHtml = showTransitions
    ? renderPlanetTransitionsSection(snap, { scopeKey, isGoza, otherSnap })
    : '';

  return filterBar + avasthaHtml + velaHtml + kriyaHtml + sunRitualHtml + transitionsHtml;
}

// Render Natal vs Transit Summary Comparison Table
function renderNatalTransitComparison(natal, transit, name) {
  const titleName = name ? `${name} — ` : '';
  const nSun = natal.planets.find(p => p.id === 'sun');
  const tSun = transit.planets.find(p => p.id === 'sun');
  const nRitual = computeSunRitual(nSun.nakIndex, natal.nakIndex, natal.instant, false).activeGroup;
  const tRitual = computeSunRitual(tSun.nakIndex, transit.nakIndex, transit.instant, false).activeGroup;

  return `
    <section class="panel controls" style="margin-bottom: 16px;">
      <h2>${escapeHtml(titleName)}မူလ နှင့် ကောဇာ နှိုင်းယှဉ်အနှစ်ချုပ်</h2>
      <div class="table-scroll" tabindex="0">
        <table class="data-table nt-compare-table">
          <thead>
            <tr>
              <th>စနစ်</th>
              <th>မူလဇာတာ (${formatMyanmarDateTime(natal.instant)})</th>
              <th>ကောဇာ (${formatMyanmarDateTime(transit.instant)})</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>စန်းတည်နေရာ</th>
              <td class="nt-natal-col"><strong>${natal.rashiName}</strong> · ${natal.nakName}နက္ခတ် (ပါဒ် ${toMM(natal.pada)})<br><small class="hint">${formatDMS(natal.lon)}</small></td>
              <td class="nt-goza-col"><strong>${transit.rashiName}</strong> · ${transit.nakName}နက္ခတ် (ပါဒ် ${toMM(transit.pada)})<br><small class="hint">${formatDMS(transit.lon)}</small></td>
            </tr>
            <tr>
              <th>၁(က) ရာသီ စန္ဒြအဝတ္ထာန်</th>
              <td class="nt-natal-col"><strong>အဝတ္ထာန် ${toMM(natal.rashiAvastha.item.num)}</strong> ${tonePill(natal.rashiAvastha.item.tone)}<div class="preline" style="margin-top:4px;">${escapeHtml(natal.rashiAvastha.item.text)}</div></td>
              <td class="nt-goza-col"><strong>အဝတ္ထာန် ${toMM(transit.rashiAvastha.item.num)}</strong> ${tonePill(transit.rashiAvastha.item.tone)}<div class="preline" style="margin-top:4px;">${escapeHtml(transit.rashiAvastha.item.text)}</div></td>
            </tr>
            <tr>
              <th>၁(ခ) နက္ခတ် စန္ဒြအဝတ္ထာန်</th>
              <td class="nt-natal-col"><strong>အဝတ္ထာန် ${toMM(natal.nakAvastha.item.num)}</strong> ${tonePill(natal.nakAvastha.item.tone)}<div class="preline" style="margin-top:4px;">${escapeHtml(natal.nakAvastha.item.text)}</div></td>
              <td class="nt-goza-col"><strong>အဝတ္ထာန် ${toMM(transit.nakAvastha.item.num)}</strong> ${tonePill(transit.nakAvastha.item.tone)}<div class="preline" style="margin-top:4px;">${escapeHtml(transit.nakAvastha.item.text)}</div></td>
            </tr>
            <tr>
              <th>၂။ စန္ဒြဝေလာ (၃၆ ပုံ)</th>
              <td class="nt-natal-col"><strong>ဝေလာ ${toMM(natal.vela.item.num)} / ၃၆</strong> ${tonePill(natal.vela.item.tone)}<div class="preline" style="margin-top:4px;">${escapeHtml(natal.vela.item.text)}</div></td>
              <td class="nt-goza-col"><strong>ဝေလာ ${toMM(transit.vela.item.num)} / ၃၆</strong> ${tonePill(transit.vela.item.tone)}<div class="preline" style="margin-top:4px;">${escapeHtml(transit.vela.item.text)}</div></td>
            </tr>
            <tr>
              <th>၃။ စန္ဒြကြိယာ (၆၀ ပုံ)</th>
              <td class="nt-natal-col"><strong>ကြိယာ ${toMM(natal.kriya.item.num)} / ၆၀</strong> ${tonePill(natal.kriya.item.tone)}<div class="preline" style="margin-top:4px;">${escapeHtml(natal.kriya.item.text)}</div></td>
              <td class="nt-goza-col"><strong>ကြိယာ ${toMM(transit.kriya.item.num)} / ၆၀</strong> ${tonePill(transit.kriya.item.tone)}<div class="preline" style="margin-top:4px;">${escapeHtml(transit.kriya.item.text)}</div></td>
            </tr>
            <tr>
              <th>၄။ တနင်္ဂနွေ အစီအရင်</th>
              <td class="nt-natal-col"><strong>${escapeHtml(nRitual.planetName)} စိုးမိုး</strong> (${escapeHtml(nSun.nakName)}အခြေခံ)<div class="preline" style="margin-top:4px;">${escapeHtml(nRitual.benefit)}</div></td>
              <td class="nt-goza-col"><strong>${escapeHtml(tRitual.planetName)} စိုးမိုး</strong> (${escapeHtml(tSun.nakName)}အခြေခံ)<div class="preline" style="margin-top:4px;">${escapeHtml(tRitual.benefit)}</div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `;
}

// Render Transit View Output
function renderTransitOutput(instant) {
  const snap = computeChandraSnapshot(instant);
  state.lastTransitSnap = snap;
  const label = state.transitMode === 'live'
    ? 'ကောဇာ · လက်ရှိအချိန် (Live)'
    : 'ကောဇာ · ရွေးချယ်ထားသည့် အချိန်';
  const subtitle = `မြန်မာစံတော်ချိန် — ${formatMyanmarDateTime(instant)}`;
  $('transit-output').innerHTML =
    renderOverview(snap, { label, subtitle, isGoza: true }) +
    renderThreeSystems(snap, {
      scopeKey: 'transit',
      filter: state.transitFilter,
      isGoza: true,
      showRemaining: true,
    });
}

// Render Natal + Transit Output
function renderNatalOutput() {
  if (!state.lastNatalSnap || !state.lastNatalTransitSnap) return;
  const natal = state.lastNatalSnap;
  const transit = state.lastNatalTransitSnap;
  const activeSnap = state.natalSubTab === 'natal' ? natal : transit;
  const otherSnap = state.natalSubTab === 'natal' ? transit : natal;
  const isGoza = state.natalSubTab === 'transit';
  const scopeKey = isGoza ? 'natalTransit' : 'natalBirth';
  const namePrefix = state.lastNatalName ? `${state.lastNatalName} · ` : '';

  const switcher = `
    <nav class="nt-switcher" aria-label="မူလ နှင့် ကောဇာ အသေးစိတ်ပြောင်းကြည့်ရန်">
      <button type="button" data-nt="natal" aria-pressed="${!isGoza}">မူလဇာတာ အသေးစိတ်</button>
      <button type="button" data-nt="transit" aria-pressed="${isGoza}">ကောဇာ အသေးစိတ်</button>
    </nav>
  `;

  $('natal-output').innerHTML =
    renderNatalTransitComparison(natal, transit, state.lastNatalName) +
    switcher +
    renderOverview(activeSnap, {
      label: isGoza ? `${namePrefix}ကောဇာ စန္ဒြဇာတ်လမ်း` : `${namePrefix}မူလဇာတာ စန္ဒြဇာတ်လမ်း`,
      subtitle: `မြန်မာစံတော်ချိန် — ${formatMyanmarDateTime(activeSnap.instant)}`,
      isGoza,
    }) +
    renderThreeSystems(activeSnap, {
      scopeKey,
      filter: state.natalFilter,
      isGoza,
      showRemaining: isGoza,
      otherSnap,
    });
}

// Render Reference Catalog & Author Notes
function renderCatalog() {
  const tab = state.catalogTab;
  const query = $('catalog-search').value.trim().toLowerCase();
  const tone = $('catalog-tone').value;

  if (tab === 'sunRitual') {
    const filtered = SUN_RITUAL_GROUPS.filter(g => {
      if (!query) return true;
      return g.planetName.toLowerCase().includes(query) || g.benefit.toLowerCase().includes(query);
    });
    $('catalog-extra').innerHTML = `
      <details class="sub-details" style="margin-bottom: 14px;" open>
        <summary>တနင်္ဂနွေမှ ယူသော နက္ခတ်များ (ပထမ၊ ဒုတိယ၊ တတိယကဏ္ဍ) နှင့် မငြိမ်းဆီမီး လမ်းညွှန်</summary>
        <div class="notes-list">
          <article class="note-card">
            <h4>${escapeHtml(SUN_DERIVED_INFO.part1.title)}</h4>
            <p class="preline">${escapeHtml(SUN_DERIVED_INFO.part1.desc)}</p>
          </article>
          <article class="note-card">
            <h4>${escapeHtml(SUN_DERIVED_INFO.part2.title)}</h4>
            <p class="preline">${escapeHtml(SUN_DERIVED_INFO.part2.desc)}\n\n${escapeHtml(SUN_DERIVED_INFO.part2.notes.join('\n\n'))}</p>
          </article>
          <article class="note-card">
            <h4>တတိယကဏ္ဍ — နက္ခတ် (၃) လုံးစီ စိုးမိုးပုံ နှင့် အသုံးချနည်း (၅) ချက်</h4>
            <p class="preline">${escapeHtml(SUN_RITUAL_GUIDE.intro)}\n\n${escapeHtml(SUN_DERIVED_INFO.part3Notes.join('\n\n'))}</p>
          </article>
          <article class="note-card">
            <h4>မငြိမ်းဆီမီး နှင့် ဥပုသ်သီလ/အဓိဋ္ဌာန်</h4>
            <p class="preline">${escapeHtml(SUN_RITUAL_GUIDE.practice)}</p>
          </article>
          <article class="note-card">
            <h4>ဆရာမင်းနိုင်၏ မှတ်ချက်</h4>
            <p class="preline">${escapeHtml(SUN_RITUAL_GUIDE.closing)}</p>
          </article>
        </div>
      </details>
    `;
    $('catalog-count').textContent = `တနင်္ဂနွေ အစီအရင် — စုစုပေါင်း ${toMM(filtered.length)} / ၉ ဂြိုဟ်`;
    $('catalog-list').innerHTML = filtered.map(g => `
      <article class="entry tone-good">
        <div class="entry-heading">
          <span class="badge">${toMM(g.order)}</span>
          <h4>${escapeHtml(g.planetName)} စိုးမိုးသော နက္ခတ် (၃) လုံး</h4>
          <span class="pill good">လုံး ${toMM(g.offsetStart + 1)}–${toMM(g.offsetStart + 3)}</span>
        </div>
        <div class="effect-box">${escapeHtml(g.benefit)}</div>
      </article>
    `).join('');
    return;
  }

  const listMap = {
    rashiAvastha: { list: RASHI_AVASTHA, prefix: 'ရာသီ အဝတ္ထာန်', total: 12 },
    nakAvastha: { list: NAKSHATRA_AVASTHA, prefix: 'နက္ခတ် အဝတ္ထာန်', total: 12 },
    vela: { list: CHANDRA_VELA, prefix: 'စန္ဒြဝေလာ', total: 36 },
    kriya: { list: CHANDRA_KRIYA, prefix: 'စန္ဒြကြိယာ', total: 60 },
  };
  const current = listMap[tab];

  if (tab === 'rashiAvastha') {
    const matrixRows = RASHIS.map((rName, rIdx) => {
      const cells = Array.from({ length: 12 }, (_, pIdx) => `<td>${toMM(rashiAvasthaNumber(rIdx, pIdx))}</td>`).join('');
      return `<tr><th class="nowrap">${rName}</th>${cells}</tr>`;
    }).join('');
    $('catalog-extra').innerHTML = `
      <details class="sub-details" style="margin-bottom: 14px;">
        <summary>ရာသီ (၁၂) ပါး စန္ဒြအဝတ္ထာန် ဂဏန်းစဉ်ဇယား (အပုံ ၁ မှ ၁၂)</summary>
        <div class="table-scroll" tabindex="0">
          <table class="data-table">
            <thead>
              <tr>
                <th>ရာသီ</th>
                ${Array.from({ length: 12 }, (_, i) => `<th>ပုံ ${toMM(i + 1)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>${matrixRows}</tbody>
          </table>
        </div>
      </details>
    `;
  } else {
    const formatAngle = tab === 'vela' ? formatDMSWithAnu : formatDMS;
    const step = NAKSHATRA_ARCSECONDS / (3600 * current.total);
    const rows = current.list.map((item, i) => `
      <tr>
        <th scope="row">${toMM(item.num)}</th>
        <td class="nowrap">${formatAngle(i * step)}</td>
        <td class="nowrap">${formatAngle((i + 1) * step)}</td>
      </tr>
    `).join('');
    $('catalog-extra').innerHTML = `
      <details class="sub-details" style="margin-bottom: 14px;" open>
        <summary>စန္ဒြဇာတ်လမ်း နောက်ဆက်တွဲ · ${current.prefix} အံသာအပိုင်းဇယား</summary>
        <p class="hint">နက္ခတ်အစမှ တိုင်းသော အံသာ၊ လိတ္တာ၊ ဝိလိတ္တာ${tab === 'vela' ? 'နှင့် အနုလိတ္တာ' : ''}။</p>
        <div class="table-scroll" tabindex="0">
          <table class="data-table" aria-label="${current.prefix} အံသာအပိုင်းဇယား">
            <thead><tr><th scope="col">အမှတ်စဉ်</th><th scope="col">အစ</th><th scope="col">အဆုံး</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </details>
    `;
  }

  const filtered = current.list.filter(item => {
    if (tone !== 'all' && item.tone !== tone) return false;
    if (query && !item.text.toLowerCase().includes(query) && !String(item.num).includes(query) && !toMM(item.num).includes(query)) {
      return false;
    }
    return true;
  });

  $('catalog-count').textContent = `${current.prefix} — စုစုပေါင်း ${toMM(filtered.length)} / ${toMM(current.total)} ခု`;

  $('catalog-list').innerHTML = filtered.map(item => `
    <article class="entry tone-${item.tone}">
      <div class="entry-heading">
        <span class="badge">${toMM(item.num)}</span>
        <h4>${current.prefix} (${toMM(item.num)})</h4>
        ${tonePill(item.tone)}
      </div>
      <div class="effect-box">${escapeHtml(item.text)}</div>
    </article>
  `).join('');
}

function renderAuthorNotes() {
  $('author-notes-list').innerHTML = AUTHOR_NOTES.map(n => `
    <article class="note-card">
      <h4>(${toMM(n.num)}) ${escapeHtml(n.title)}</h4>
      <p>${escapeHtml(n.text)}</p>
    </article>
  `).join('');
}

// Saved Charts (localStorage)
function loadSavedCharts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveCharts(charts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(charts));
}

function renderSavedDialog() {
  const charts = loadSavedCharts();
  const list = $('saved-list');
  if (!charts.length) {
    $('saved-status').textContent = 'သိမ်းထားသော ဇာတာ မရှိသေးပါ။ မူလ + ကောဇာ စာမျက်နှာတွင် မွေးသက္ကရာဇ်ဖြည့်ပြီး "ဇာတာသိမ်းမည်" ကို နှိပ်နိုင်ပါသည်။';
    list.innerHTML = '';
    return;
  }
  $('saved-status').textContent = `စုစုပေါင်း ${toMM(charts.length)} ခု သိမ်းထားပါသည်။`;
  list.innerHTML = charts.map((c, idx) => `
    <div class="saved-item">
      <button type="button" class="saved-item-btn" data-load-chart="${idx}">
        ${escapeHtml(c.name || 'အမည်မထည့်ထားသော ဇာတာ')}
        <small>${toMM(`${c.day}/${c.month}/${c.year} · ${c.hour}:${c.minute}:${c.second} ${c.period}`)}</small>
      </button>
      <button type="button" class="saved-del" data-del-chart="${idx}">ဖျက်ရန်</button>
    </div>
  `).join('');
}

// View Switching
function switchView(view) {
  state.view = view;
  $('view-transit').hidden = view !== 'transit';
  $('view-natal').hidden = view !== 'natal';
  $('view-catalog').hidden = view !== 'catalog';

  document.querySelectorAll('.mode-tabs button[data-view]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.view === view));
  });
  document.querySelectorAll('.page-tabs button[data-view]').forEach(btn => {
    if (btn.dataset.view === view) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  if (view === 'catalog' && !$('catalog-list').children.length) {
    renderCatalog();
  }
}

// Live Myanmar Clock & Auto-Refresh
function updateClock() {
  const now = new Date();
  $('header-clock-text').textContent = formatMyanmarTime12(now, true);

  if (state.view === 'transit' && state.transitMode === 'live') {
    if (!state.lastTransitSnap || now.getTime() >= state.lastTransitSnap.kriya.end.getTime()) {
      renderTransitOutput(now);
    }
  }
}

// Event Wiring
document.addEventListener('click', event => {
  const viewBtn = event.target.closest('button[data-view]');
  if (viewBtn) {
    switchView(viewBtn.dataset.view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const filterBtn = event.target.closest('.system-filter-bar[data-filter-scope] button[data-filter]');
  if (filterBtn) {
    const scope = filterBtn.closest('.system-filter-bar').dataset.filterScope;
    const val = filterBtn.dataset.filter;
    if (scope === 'transit') {
      state.transitFilter = val;
      if (state.lastTransitSnap) renderTransitOutput(state.lastTransitSnap.instant);
    } else {
      state.natalFilter = val;
      renderNatalOutput();
    }
    return;
  }

  const ntBtn = event.target.closest('.nt-switcher button[data-nt]');
  if (ntBtn) {
    state.natalSubTab = ntBtn.dataset.nt;
    renderNatalOutput();
    return;
  }

  const catBtn = event.target.closest('#catalog-tabs button[data-cat]');
  if (catBtn) {
    state.catalogTab = catBtn.dataset.cat;
    document.querySelectorAll('#catalog-tabs button[data-cat]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.cat === state.catalogTab));
    });
    renderCatalog();
    return;
  }

  const loadBtn = event.target.closest('button[data-load-chart]');
  if (loadBtn) {
    const charts = loadSavedCharts();
    const c = charts[Number(loadBtn.dataset.loadChart)];
    if (c) {
      $('natal-name').value = c.name || '';
      $('nt-b-day').value = c.day;
      $('nt-b-month').value = c.month;
      $('nt-b-year').value = c.year;
      $('nt-b-hour').value = c.hour;
      $('nt-b-minute').value = c.minute;
      $('nt-b-second').value = c.second;
      $('nt-b-period').value = c.period;
      $('saved-dialog').close();
      switchView('natal');
      $('natal-form').requestSubmit();
    }
    return;
  }

  const delBtn = event.target.closest('button[data-del-chart]');
  if (delBtn) {
    const charts = loadSavedCharts();
    charts.splice(Number(delBtn.dataset.delChart), 1);
    saveCharts(charts);
    renderSavedDialog();
  }
});

// Lazy expansion on <details> toggle (timelines, sun ritual 9-group table, natal-transit compare)
document.addEventListener('toggle', event => {
  const details = event.target;
  if (!(details instanceof HTMLDetailsElement) || !details.open || details.dataset.loaded === '1') return;

  // 1. Timelines (12 / 36 / 60)
  const scope = details.dataset.timelineScope;
  const type = details.dataset.timelineType;
  if (scope && type) {
    const snap = scope === 'transit'
      ? state.lastTransitSnap
      : scope === 'natalBirth'
        ? state.lastNatalSnap
        : state.lastNatalTransitSnap;
    if (!snap) return;
    details.querySelector('[data-timeline-body]').innerHTML = buildTimelineTableHtml(snap, type);
    details.dataset.loaded = '1';
    return;
  }

  // 2. Sun Ritual 9-group full table
  const ritualScope = details.dataset.ritualScope;
  if (ritualScope) {
    const snap = ritualScope === 'transit'
      ? state.lastTransitSnap
      : ritualScope === 'natalBirth'
        ? state.lastNatalSnap
        : state.lastNatalTransitSnap;
    if (!snap) return;
    const refInstant = ritualScope === 'natalBirth' && state.lastNatalTransitSnap
      ? state.lastNatalTransitSnap.instant
      : snap.instant;
    details.querySelector('[data-ritual-body]').innerHTML = buildSunRitualTableHtml(snap, refInstant);
    details.dataset.loaded = '1';
    return;
  }

  // 3. Natal vs Transit 9-planet Nakshatra transition comparison
  if (details.dataset.transitionsScope && state.lastNatalSnap && state.lastNatalTransitSnap) {
    details.querySelector('[data-transitions-compare-body]').innerHTML =
      buildNatalTransitPlanetCompareHtml(state.lastNatalSnap, state.lastNatalTransitSnap);
    details.dataset.loaded = '1';
  }
}, true);

// Transit form controls
$('transit-mode-select').addEventListener('change', () => {
  state.transitMode = $('transit-mode-select').value;
  $('transit-custom-fields').hidden = state.transitMode === 'live';
  $('transit-error').textContent = '';
  if (state.transitMode === 'live') {
    renderTransitOutput(new Date());
  } else {
    fillInputsFromDate(state.lastTransitSnap?.instant || new Date(), 'tr');
  }
});

$('transit-form').addEventListener('submit', event => {
  event.preventDefault();
  $('transit-error').textContent = '';
  try {
    const dt = readDateFromInputs('tr');
    state.transitMode = 'custom';
    $('transit-mode-select').value = 'custom';
    renderTransitOutput(dt);
  } catch (err) {
    $('transit-error').textContent = err.message;
  }
});

$('transit-now-btn').addEventListener('click', () => {
  state.transitMode = 'live';
  $('transit-mode-select').value = 'live';
  $('transit-custom-fields').hidden = true;
  $('transit-error').textContent = '';
  renderTransitOutput(new Date());
});

// Natal + Transit form controls
$('natal-form').addEventListener('submit', event => {
  event.preventDefault();
  $('natal-error').textContent = '';
  try {
    const birthDate = readDateFromInputs('nt-b');
    const transitDate = hasAnyInput('nt-t') ? readDateFromInputs('nt-t') : new Date();
    state.lastNatalName = $('natal-name').value.trim();
    state.lastNatalSnap = computeChandraSnapshot(birthDate);
    state.lastNatalTransitSnap = computeChandraSnapshot(transitDate);
    renderNatalOutput();
  } catch (err) {
    $('natal-error').textContent = err.message;
  }
});

$('natal-fill-now-btn').addEventListener('click', () => {
  fillInputsFromDate(new Date(), 'nt-t');
});

$('natal-save-btn').addEventListener('click', () => {
  $('natal-error').textContent = '';
  try {
    readDateFromInputs('nt-b');
    const charts = loadSavedCharts();
    charts.unshift({
      name: $('natal-name').value.trim() || 'ဇာတာ',
      day: $('nt-b-day').value.trim(),
      month: $('nt-b-month').value.trim(),
      year: $('nt-b-year').value.trim(),
      hour: $('nt-b-hour').value.trim(),
      minute: $('nt-b-minute').value.trim(),
      second: $('nt-b-second').value.trim() || '00',
      period: $('nt-b-period').value,
    });
    saveCharts(charts.slice(0, 30));
    $('natal-error').style.color = '#1f7a4c';
    $('natal-error').textContent = 'ဇာတာကို သိမ်းဆည်းပြီးပါပြီ။';
    setTimeout(() => {
      $('natal-error').style.color = '';
      $('natal-error').textContent = '';
    }, 2500);
  } catch (err) {
    $('natal-error').textContent = err.message;
  }
});

$('open-saved-btn').addEventListener('click', () => {
  renderSavedDialog();
  $('saved-dialog').showModal();
});

$('catalog-search').addEventListener('input', renderCatalog);
$('catalog-tone').addEventListener('change', renderCatalog);

// Initialize App
renderAuthorNotes();
renderCatalog();
renderTransitOutput(new Date());
updateClock();
state.liveTimer = setInterval(updateClock, 1000);
