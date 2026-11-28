import { SUN_RITUAL_GROUPS, SUN_RITUAL_GUIDE, SUN_DERIVED_INFO } from './data.js';
import {
  toMM,
  formatDMS,
  mstParts,
  mstToDate,
  parse12Hour,
  formatMyanmarDateTime,
  formatMyanmarTime12,
  formatRange,
  computeSnapshot,
  computePlanetTransitions,
  computeSunRitual,
  computeSunDerivedNakshatras,
} from './ephemeris.js';

const $ = id => document.getElementById(id);
const STORAGE_KEY = 'chandra_story_saved_charts_v1'; // Share saved natal charts seamlessly!

const state = {
  view: 'transit',
  transitMode: 'live',
  transitFilter: 'all', // 'all' | 'part1' | 'part2' | 'part3' | 'transitions'
  natalSubTab: 'natal',
  natalFilter: 'all',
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
  if (!Number.isInteger(year) || year < 1900 || year > 2150) throw new RangeError('ခုနှစ်ကို ၁၉၀၀ မှ ၂၁၅၀ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(month) || month < 1 || month > 12) throw new RangeError('လကို ၁ မှ ၁၂ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(day) || day < 1 || day > 31) throw new RangeError('ရက်ကို ၁ မှ ၃၁ အတွင်း ထည့်ပါ။');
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

function renderStarChips(stars, moonIndex, overlapSet = null) {
  return stars.map(s => {
    const isMoon = s.index === moonIndex;
    const isOv = overlapSet && overlapSet.has(s.index);
    const cls = isOv ? 'is-overlap' : isMoon ? 'is-moon' : '';
    const suffix = isOv ? ' (ထပ်မိ)' : isMoon ? ' (စန်း)' : '';
    return `<span class="ritual-star-chip ${cls}">${escapeHtml(s.name)}${suffix}</span>`;
  }).join('');
}

function renderOverview(snap, { label, subtitle, isGoza = false }) {
  return `
    <section class="overview-card ${isGoza ? 'is-goza' : ''}">
      <div class="overview-top">
        <div>
          <p class="eyebrow">${escapeHtml(label)}</p>
          <h2>တနင်္ဂနွေ — ${escapeHtml(snap.sun.nakName)}နက္ခတ် · စန်း — ${escapeHtml(snap.moon.nakName)}နက္ခတ်</h2>
          <p class="hint" style="margin-top: 2px;">${escapeHtml(subtitle)}</p>
        </div>
      </div>
      <div class="basis-chips">
        <span class="basis-chip">တနင်္ဂနွေ — <strong>${escapeHtml(snap.sun.rashiName)} · ${formatDMS(snap.sun.degInRashi)} (ပါဒ် ${toMM(snap.sun.pada)})</strong></span>
        <span class="basis-chip">နေနက္ခတ်စီးချိန် — <strong>${snap.sun.entry && snap.sun.exit ? formatRange(snap.sun.entry, snap.sun.exit) : '—'}</strong></span>
        <span class="basis-chip">တနင်္လာ — <strong>${escapeHtml(snap.moon.rashiName)} · ${formatDMS(snap.moon.degInRashi)} (ပါဒ် ${toMM(snap.moon.pada)})</strong></span>
        <span class="basis-chip">စန်းနက္ခတ်စီးချိန် — <strong>${snap.moon.entry && snap.moon.exit ? formatRange(snap.moon.entry, snap.moon.exit) : '—'}</strong></span>
      </div>
    </section>
  `;
}

function buildSunRitualTableHtml(snap, refInstantForWindows) {
  const ritual = computeSunRitual(snap.sun.nakIndex, snap.moon.nakIndex, refInstantForWindows, true);
  const rows = ritual.groups.map(g => `
    <tr ${g.isActive ? 'aria-current="time"' : ''}>
      <td class="nowrap"><strong>${toMM(g.order)}။ ${escapeHtml(g.planetName)}</strong>${g.isActive ? '<br><span class="pill good">လက်ရှိစန်း</span>' : ''}</td>
      <td class="nowrap">${g.starNames.map((n, i) => g.stars[i] === snap.moon.nakIndex ? `<strong>${escapeHtml(n)}</strong>` : escapeHtml(n)).join('၊ ')}</td>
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

function renderSections(snap, { scopeKey, filter, isGoza = false, otherSnap = null }) {
  const derived = computeSunDerivedNakshatras(snap.sun.nakIndex, snap.moon.nakIndex);
  const ritual = computeSunRitual(snap.sun.nakIndex, snap.moon.nakIndex, snap.instant, false);
  const active = ritual.activeGroup;
  const activeRuler = derived.part3MoonRuler;

  let overlapAlertHtml = '';
  let overlapSet = null;
  let shortcutYatraCard = '';
  if (otherSnap) {
    const natalSnap = isGoza ? otherSnap : snap;
    const transitSnap = isGoza ? snap : otherSnap;
    const nDerived = computeSunDerivedNakshatras(natalSnap.sun.nakIndex, natalSnap.moon.nakIndex);
    const tDerived = computeSunDerivedNakshatras(transitSnap.sun.nakIndex, transitSnap.moon.nakIndex);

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

    const lifetimeRuler = nDerived.rulerOf(natalSnap.moon.nakIndex);
    const transitRulerForJanma = tDerived.rulerOf(natalSnap.moon.nakIndex);
    const transitMoonOnNatalSun = computeSunRitual(natalSnap.sun.nakIndex, transitSnap.moon.nakIndex, transitSnap.instant, false).activeGroup;
    shortcutYatraCard = `
      <article class="entry tone-good">
        <div class="entry-heading">
          <span class="badge goza">ဖြတ်လမ်းယတြာ</span>
          <h4>မူလဇနမ (${escapeHtml(natalSnap.moon.nakName)}နက္ခတ်) အတွက် စိုးမိုးဂြိုဟ်ယတြာ (တတိယကဏ္ဍ · အမှတ် ၅)</h4>
        </div>
        <div class="slot-meta">
          <div class="slot-meta-row">
            <span class="slot-meta-label">တစ်သက်တာ မူလယတြာ (မူလနေ → မူလဇနမ)</span>
            <span class="slot-meta-val"><strong>${escapeHtml(lifetimeRuler.planetName)}ဂြိုဟ်</strong> ယတြာ (${escapeHtml(natalSnap.sun.nakName)}အခြေခံ)</span>
          </div>
          <div class="slot-meta-row">
            <span class="slot-meta-label">လက်ရှိ ကောဇာယတြာ (ကောဇာနေ → မူလဇနမ)</span>
            <span class="slot-meta-val"><strong>${escapeHtml(transitRulerForJanma.planetName)}ဂြိုဟ်</strong> ယတြာ (${escapeHtml(transitSnap.sun.nakName)}အခြေခံ)</span>
          </div>
          <div class="slot-meta-row">
            <span class="slot-meta-label">မူလနေအပေါ် လက်ရှိကောဇာစန်း (${escapeHtml(transitSnap.moon.nakName)})</span>
            <span class="slot-meta-val"><strong>${escapeHtml(transitMoonOnNatalSun.planetName)} စိုးမိုး</strong>${transitMoonOnNatalSun.moonStart && transitMoonOnNatalSun.moonEnd ? ` (${formatRange(transitMoonOnNatalSun.moonStart, transitMoonOnNatalSun.moonEnd)})` : ''}</span>
          </div>
        </div>
        <div class="effect-box">${escapeHtml(transitMoonOnNatalSun.benefit)}</div>
      </article>
    `;
  }

  const filterBar = `
    <div class="system-filter-bar" data-filter-scope="${scopeKey}" role="group" aria-label="ကဏ္ဍများ ခွဲကြည့်ရန်">
      <button type="button" data-filter="all" aria-pressed="${filter === 'all'}">အားလုံး</button>
      <button type="button" data-filter="part1" aria-pressed="${filter === 'part1'}">၁။ ပထမကဏ္ဍ</button>
      <button type="button" data-filter="part2" aria-pressed="${filter === 'part2'}">၂။ ဒုတိယကဏ္ဍ</button>
      <button type="button" data-filter="part3" aria-pressed="${filter === 'part3'}">၃။ တတိယကဏ္ဍ နှင့် အစီအရင်</button>
      <button type="button" data-filter="transitions" aria-pressed="${filter === 'transitions'}">၄။ ဂြိုဟ်နက္ခတ်ပြောင်း</button>
    </div>
  `;

  const part1Html = (filter === 'all' || filter === 'part1') ? `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၁</span> ပထမကဏ္ဍ — နှစ်ဖက်ကန်း၊ တစ်ဖက်ကန်း နှင့် နှစ်ဖက်မြင် နက္ခတ်များ</h3>
        <span class="hint">${escapeHtml(snap.sun.nakName)}နက္ခတ်အခြေခံ (၇ / ၈ / ၁၂ လုံး)</span>
      </header>
      <div class="system-block-body">
        <article class="entry tone-${derived.part1.moon.tone}">
          <div class="entry-heading">
            <span class="badge ${isGoza ? 'goza' : ''}">${isGoza ? 'ကောဇာစန်း' : 'မူလစန်း'}</span>
            <h4>${escapeHtml(snap.moon.nakName)}နက္ခတ် — ${escapeHtml(derived.part1.moon.label)}</h4>
            ${tonePill(derived.part1.moon.tone)}
          </div>
          <div class="slot-meta">
            <div class="slot-meta-row">
              <span class="slot-meta-label">နှစ်ဖက်ကန်း နက္ခတ် (၇ လုံး)</span>
              <span class="ritual-stars-row">${renderStarChips(derived.part1.blind2, snap.moon.nakIndex)}</span>
            </div>
            <div class="slot-meta-row">
              <span class="slot-meta-label">တစ်ဖက်ကန်း နက္ခတ် (၈ လုံး)</span>
              <span class="ritual-stars-row">${renderStarChips(derived.part1.blind1, snap.moon.nakIndex)}</span>
            </div>
            <div class="slot-meta-row">
              <span class="slot-meta-label">နှစ်ဖက်မြင် နက္ခတ် (၁၂ လုံး)</span>
              <span class="ritual-stars-row">${renderStarChips(derived.part1.sight2, snap.moon.nakIndex)}</span>
            </div>
          </div>
        </article>
      </div>
    </section>
  ` : '';

  const part2Html = (filter === 'all' || filter === 'part2') ? `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၂</span> ဒုတိယကဏ္ဍ — သေနေသော၊ အသက်တစ်ဝက် နှင့် အသက်ရှင်သန်မှုအပြည့် နက္ခတ်များ</h3>
        <span class="hint">${escapeHtml(snap.sun.nakName)}နက္ခတ်အခြေခံ (၅ / ၁၄ / ၈ လုံး)</span>
      </header>
      <div class="system-block-body">
        <article class="entry tone-${derived.part2.moon.tone}">
          <div class="entry-heading">
            <span class="badge ${isGoza ? 'goza' : ''}">${isGoza ? 'ကောဇာစန်း' : 'မူလစန်း'}</span>
            <h4>${escapeHtml(snap.moon.nakName)}နက္ခတ် — ${escapeHtml(derived.part2.moon.label)}</h4>
            ${tonePill(derived.part2.moon.tone)}
            ${derived.isRaviYoga ? '<span class="pill good">ရဝိယုဂ်</span>' : ''}
          </div>
          <div class="slot-meta">
            <div class="slot-meta-row">
              <span class="slot-meta-label">သေနေသော နက္ခတ် (၅ လုံး)</span>
              <span class="ritual-stars-row">${renderStarChips(derived.part2.dead, snap.moon.nakIndex, overlapSet)}</span>
            </div>
            <div class="slot-meta-row">
              <span class="slot-meta-label">အသက်တစ်ဝက် နက္ခတ် (၁၄ လုံး)</span>
              <span class="ritual-stars-row">${renderStarChips(derived.part2.half, snap.moon.nakIndex)}</span>
            </div>
            <div class="slot-meta-row">
              <span class="slot-meta-label">အသက်ရှင်သန်မှုအပြည့် (၈ လုံး)</span>
              <span class="ritual-stars-row">${renderStarChips(derived.part2.alive, snap.moon.nakIndex)}</span>
            </div>
          </div>
        </article>
        ${overlapAlertHtml}
        <details class="sub-details">
          <summary>ဒုတိယကဏ္ဍ မှတ်ချက်များ (မုဆိုးစိုင်သေ၊ ကျန်းမာရေး၊ သန္ဓေတည်ခြင်း၊ တန္တြ၊ ရဝိယုဂ်)</summary>
          <div class="notes-list">
            ${SUN_DERIVED_INFO.part2.notes.map((n, i) => `<article class="note-card"><h4>(${toMM(i + 1)})</h4><p>${escapeHtml(n)}</p></article>`).join('')}
          </div>
        </details>
      </div>
    </section>
  ` : '';

  const activeStarsHtml = active.stars.map((sIdx, i) => `
    <span class="ritual-star-chip ${sIdx === snap.moon.nakIndex ? 'is-moon' : ''}">${escapeHtml(active.starNames[i])}${sIdx === snap.moon.nakIndex ? ' (စန်း)' : ''}</span>
  `).join('');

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

  const part3Html = (filter === 'all' || filter === 'part3') ? `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၃</span> တတိယကဏ္ဍ နှင့် တနင်္ဂနွေ အစီအရင် တစ်မျိုး</h3>
        <span class="hint">နေစီးနက္ခတ်မှ ၃ လုံးစီ စိုးမိုးသော ဂြိုဟ် ၉ လုံး နှင့် မငြိမ်းဆီမီး</span>
      </header>
      <div class="system-block-body">
        <article class="entry tone-good">
          <div class="entry-heading">
            <span class="badge ${isGoza ? 'goza' : ''}">${escapeHtml(active.planetName)} စိုးမိုး</span>
            <h4>${isGoza ? 'လက်ရှိ ကောဇာစန်း' : 'မူလစန်း'} — ${escapeHtml(active.planetName)}ဂြိုဟ် စိုးမိုးရာ နက္ခတ် (၃) လုံး</h4>
            <span class="pill good">အစဉ် ${toMM(active.order)} / ၉</span>
            ${activeRuler.isMalefic ? '<span class="pill warn">ပါပဂြိုဟ်စိုးမိုး</span>' : '<span class="pill good">သောမဂြိုဟ်စိုးမိုး</span>'}
          </div>
          <div class="slot-meta">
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
          <summary>${escapeHtml(snap.sun.nakName)}နက္ခတ်အခြေခံ — ဂြိုဟ် (၉) လုံး စိုးမိုးနက္ခတ် (၂၇) လုံးနှင့် စန်းစီးအချိန်ဇယားအပြည့်အစုံ</summary>
          <div class="table-scroll" tabindex="0" data-ritual-body>
            <p class="hint" style="margin-top: 8px;">အချိန်ဇယား တွက်ချက်နေပါသည်…</p>
          </div>
        </details>

        <details class="sub-details">
          <summary>ဂြိုဟ် (၉) လုံးတစ်လုံးချင်းစီ၏ စိုးမိုးဂြိုဟ်ဇယား (တတိယကဏ္ဍ · အမှတ် ၁ နှင့် ၅)</summary>
          <div class="table-scroll" tabindex="0">
            <table class="data-table">
              <thead><tr><th>ဂြိုဟ်</th><th>စီးနင်းရာ နက္ခတ်</th><th>စိုးမိုးဂြိုဟ်</th><th>ဆိုင်ရာ အကျိုးကျေးဇူး</th></tr></thead>
              <tbody>${planetRulerRows}</tbody>
            </table>
          </div>
        </details>

        <details class="sub-details">
          <summary>မငြိမ်းဆီမီး ပူဇော်ပုံ နှင့် တတိယကဏ္ဍ အသုံးချနည်း (၅) ချက်</summary>
          <div class="notes-list">
            <article class="note-card">
              <h4>ဆီမီးထွန်းညှိပူဇော်ခြင်း နှင့် စရဏအဓိဋ္ဌာန်</h4>
              <p class="preline">${escapeHtml(SUN_RITUAL_GUIDE.practice)}</p>
            </article>
            <article class="note-card">
              <h4>တတိယကဏ္ဍ အသုံးချနည်း (၅) ချက်</h4>
              <p class="preline">${escapeHtml(SUN_DERIVED_INFO.part3Notes.join('\n\n'))}</p>
            </article>
            <article class="note-card">
              <h4>ဆရာမင်းနိုင်၏ မှတ်ချက်</h4>
              <p class="preline">${escapeHtml(SUN_RITUAL_GUIDE.closing)}</p>
            </article>
          </div>
        </details>
      </div>
    </section>
  ` : '';

  const transitionsHtml = (filter === 'all' || filter === 'transitions') ? `
    <section class="system-block">
      <header class="system-block-header">
        <h3><span class="system-num">၄</span> ${isGoza ? 'ကောဇာ' : 'မူလ'} ဂြိုဟ် (၉) လုံး နက္ခတ်ပြောင်းချိန်</h3>
        <span class="hint">နက္ခတ်ဝင်ချိန်၊ ပြောင်းချိန် (MST) နှင့် ရှေ့သွား/ဝကြ</span>
      </header>
      <div class="system-block-body">
        <div class="table-scroll" tabindex="0">${buildPlanetTransitionsTableHtml(snap)}</div>
        ${otherSnap ? `
        <details class="sub-details" data-transitions-compare="1">
          <summary>မူလ နှင့် ကောဇာ ဂြိုဟ် (၉) လုံး နက္ခတ်နှိုင်းယှဉ်ဇယား</summary>
          <div class="table-scroll" tabindex="0" data-transitions-compare-body>
            <p class="hint" style="margin-top: 8px;">တွက်ချက်နေပါသည်…</p>
          </div>
        </details>` : ''}
      </div>
    </section>
  ` : '';

  return filterBar + part1Html + part2Html + part3Html + transitionsHtml;
}

function renderNatalComparison(natal, transit, name) {
  const titleName = name ? `${name} — ` : '';
  const nD = computeSunDerivedNakshatras(natal.sun.nakIndex, natal.moon.nakIndex);
  const tD = computeSunDerivedNakshatras(transit.sun.nakIndex, transit.moon.nakIndex);
  return `
    <section class="panel controls" style="margin-bottom: 16px;">
      <h2>${escapeHtml(titleName)}မူလ နှင့် ကောဇာ နှိုင်းယှဉ်အနှစ်ချုပ်</h2>
      <div class="table-scroll" tabindex="0">
        <table class="data-table nt-compare-table">
          <thead>
            <tr>
              <th>ကဏ္ဍ</th>
              <th>မူလဇာတာ (${formatMyanmarDateTime(natal.instant)})</th>
              <th>ကောဇာ (${formatMyanmarDateTime(transit.instant)})</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>တနင်္ဂနွေ / စန်း</th>
              <td class="nt-natal-col">နေ — <strong>${natal.sun.nakName}</strong> · စန်း — <strong>${natal.moon.nakName}</strong></td>
              <td class="nt-goza-col">နေ — <strong>${transit.sun.nakName}</strong> · စန်း — <strong>${transit.moon.nakName}</strong></td>
            </tr>
            <tr>
              <th>၁။ ပထမကဏ္ဍ</th>
              <td class="nt-natal-col"><strong>${escapeHtml(nD.part1.moon.label)}</strong> ${tonePill(nD.part1.moon.tone)}</td>
              <td class="nt-goza-col"><strong>${escapeHtml(tD.part1.moon.label)}</strong> ${tonePill(tD.part1.moon.tone)}</td>
            </tr>
            <tr>
              <th>၂။ ဒုတိယကဏ္ဍ</th>
              <td class="nt-natal-col"><strong>${escapeHtml(nD.part2.moon.label)}</strong> ${tonePill(nD.part2.moon.tone)}</td>
              <td class="nt-goza-col"><strong>${escapeHtml(tD.part2.moon.label)}</strong> ${tonePill(tD.part2.moon.tone)} ${tD.isRaviYoga ? '<span class="pill good">ရဝိယုဂ်</span>' : ''}</td>
            </tr>
            <tr>
              <th>၃။ တတိယကဏ္ဍ (စိုးမိုးဂြိုဟ်)</th>
              <td class="nt-natal-col"><strong>${escapeHtml(nD.part3MoonRuler.planetName)} စိုးမိုး</strong><div class="preline" style="margin-top:4px;">${escapeHtml(nD.part3MoonRuler.benefit)}</div></td>
              <td class="nt-goza-col"><strong>${escapeHtml(tD.part3MoonRuler.planetName)} စိုးမိုး</strong><div class="preline" style="margin-top:4px;">${escapeHtml(tD.part3MoonRuler.benefit)}</div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderTransitOutput(instant) {
  const snap = computeSnapshot(instant);
  state.lastTransitSnap = snap;
  const label = state.transitMode === 'live' ? 'ကောဇာ · လက်ရှိအချိန် (Live)' : 'ကောဇာ · ရွေးချယ်ထားသည့် အချိန်';
  const subtitle = `မြန်မာစံတော်ချိန် — ${formatMyanmarDateTime(instant)}`;
  $('transit-output').innerHTML =
    renderOverview(snap, { label, subtitle, isGoza: true }) +
    renderSections(snap, { scopeKey: 'transit', filter: state.transitFilter, isGoza: true });
}

function renderNatalOutput() {
  if (!state.lastNatalSnap || !state.lastNatalTransitSnap) return;
  const natal = state.lastNatalSnap;
  const transit = state.lastNatalTransitSnap;
  const isGoza = state.natalSubTab === 'transit';
  const activeSnap = isGoza ? transit : natal;
  const otherSnap = isGoza ? natal : transit;
  const scopeKey = isGoza ? 'natalTransit' : 'natalBirth';
  const namePrefix = state.lastNatalName ? `${state.lastNatalName} · ` : '';

  const switcher = `
    <nav class="nt-switcher" aria-label="မူလ နှင့် ကောဇာ အသေးစိတ်ပြောင်းကြည့်ရန်">
      <button type="button" data-nt="natal" aria-pressed="${!isGoza}">မူလဇာတာ အသေးစိတ်</button>
      <button type="button" data-nt="transit" aria-pressed="${isGoza}">ကောဇာ အသေးစိတ်</button>
    </nav>
  `;

  $('natal-output').innerHTML =
    renderNatalComparison(natal, transit, state.lastNatalName) +
    switcher +
    renderOverview(activeSnap, {
      label: isGoza ? `${namePrefix}ကောဇာ` : `${namePrefix}မူလဇာတာ`,
      subtitle: `မြန်မာစံတော်ချိန် — ${formatMyanmarDateTime(activeSnap.instant)}`,
      isGoza,
    }) +
    renderSections(activeSnap, { scopeKey, filter: state.natalFilter, isGoza, otherSnap });
}

function renderCatalog() {
  const query = $('catalog-search').value.trim().toLowerCase();
  $('catalog-guide').innerHTML = `
    <div class="notes-list" style="margin-bottom: 16px;">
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
  `;

  const filtered = SUN_RITUAL_GROUPS.filter(g =>
    !query || g.planetName.toLowerCase().includes(query) || g.benefit.toLowerCase().includes(query)
  );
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
}

function loadSavedCharts() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}
function saveCharts(charts) { localStorage.setItem(STORAGE_KEY, JSON.stringify(charts)); }

function renderSavedDialog() {
  const charts = loadSavedCharts();
  const list = $('saved-list');
  if (!charts.length) {
    $('saved-status').textContent = 'သိမ်းထားသော ဇာတာ မရှိသေးပါ။';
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

function switchView(view) {
  state.view = view;
  $('view-transit').hidden = view !== 'transit';
  $('view-natal').hidden = view !== 'natal';
  $('view-catalog').hidden = view !== 'catalog';
  document.querySelectorAll('.mode-tabs button[data-view]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.view === view)));
  document.querySelectorAll('.page-tabs button[data-view]').forEach(btn => {
    if (btn.dataset.view === view) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
}

function updateClock() {
  const now = new Date();
  $('header-clock-text').textContent = formatMyanmarTime12(now, true);
  if (state.view === 'transit' && state.transitMode === 'live') {
    if (!state.lastTransitSnap || (state.lastTransitSnap.moon.exit && now.getTime() >= state.lastTransitSnap.moon.exit.getTime())) {
      renderTransitOutput(now);
    }
  }
}

document.addEventListener('click', event => {
  const viewBtn = event.target.closest('button[data-view]');
  if (viewBtn) { switchView(viewBtn.dataset.view); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }

  const filterBtn = event.target.closest('.system-filter-bar[data-filter-scope] button[data-filter]');
  if (filterBtn) {
    const scope = filterBtn.closest('.system-filter-bar').dataset.filterScope;
    const val = filterBtn.dataset.filter;
    if (scope === 'transit') { state.transitFilter = val; if (state.lastTransitSnap) renderTransitOutput(state.lastTransitSnap.instant); }
    else { state.natalFilter = val; renderNatalOutput(); }
    return;
  }

  const ntBtn = event.target.closest('.nt-switcher button[data-nt]');
  if (ntBtn) { state.natalSubTab = ntBtn.dataset.nt; renderNatalOutput(); return; }

  const loadBtn = event.target.closest('button[data-load-chart]');
  if (loadBtn) {
    const c = loadSavedCharts()[Number(loadBtn.dataset.loadChart)];
    if (c) {
      $('natal-name').value = c.name || '';
      $('nt-b-day').value = c.day; $('nt-b-month').value = c.month; $('nt-b-year').value = c.year;
      $('nt-b-hour').value = c.hour; $('nt-b-minute').value = c.minute; $('nt-b-second').value = c.second; $('nt-b-period').value = c.period;
      $('saved-dialog').close(); switchView('natal'); $('natal-form').requestSubmit();
    }
    return;
  }

  const delBtn = event.target.closest('button[data-del-chart]');
  if (delBtn) {
    const charts = loadSavedCharts(); charts.splice(Number(delBtn.dataset.delChart), 1); saveCharts(charts); renderSavedDialog();
  }
});

document.addEventListener('toggle', event => {
  const details = event.target;
  if (!(details instanceof HTMLDetailsElement) || !details.open || details.dataset.loaded === '1') return;

  const ritualScope = details.dataset.ritualScope;
  if (ritualScope) {
    const snap = ritualScope === 'transit' ? state.lastTransitSnap
      : ritualScope === 'natalBirth' ? state.lastNatalSnap : state.lastNatalTransitSnap;
    if (!snap) return;
    const refInstant = ritualScope === 'natalBirth' && state.lastNatalTransitSnap ? state.lastNatalTransitSnap.instant : snap.instant;
    details.querySelector('[data-ritual-body]').innerHTML = buildSunRitualTableHtml(snap, refInstant);
    details.dataset.loaded = '1';
    return;
  }

  if (details.dataset.transitionsCompare && state.lastNatalSnap && state.lastNatalTransitSnap) {
    details.querySelector('[data-transitions-compare-body]').innerHTML =
      buildNatalTransitPlanetCompareHtml(state.lastNatalSnap, state.lastNatalTransitSnap);
    details.dataset.loaded = '1';
  }
}, true);

$('transit-mode-select').addEventListener('change', () => {
  state.transitMode = $('transit-mode-select').value;
  $('transit-custom-fields').hidden = state.transitMode === 'live';
  $('transit-error').textContent = '';
  if (state.transitMode === 'live') renderTransitOutput(new Date());
  else fillInputsFromDate(state.lastTransitSnap?.instant || new Date(), 'tr');
});

$('transit-form').addEventListener('submit', event => {
  event.preventDefault();
  $('transit-error').textContent = '';
  try {
    const dt = readDateFromInputs('tr');
    state.transitMode = 'custom';
    $('transit-mode-select').value = 'custom';
    renderTransitOutput(dt);
  } catch (err) { $('transit-error').textContent = err.message; }
});

$('transit-now-btn').addEventListener('click', () => {
  state.transitMode = 'live';
  $('transit-mode-select').value = 'live';
  $('transit-custom-fields').hidden = true;
  $('transit-error').textContent = '';
  renderTransitOutput(new Date());
});

$('natal-form').addEventListener('submit', event => {
  event.preventDefault();
  $('natal-error').textContent = '';
  try {
    const birthDate = readDateFromInputs('nt-b');
    const transitDate = hasAnyInput('nt-t') ? readDateFromInputs('nt-t') : new Date();
    state.lastNatalName = $('natal-name').value.trim();
    state.lastNatalSnap = computeSnapshot(birthDate);
    state.lastNatalTransitSnap = computeSnapshot(transitDate);
    renderNatalOutput();
  } catch (err) { $('natal-error').textContent = err.message; }
});

$('natal-fill-now-btn').addEventListener('click', () => fillInputsFromDate(new Date(), 'nt-t'));

$('natal-save-btn').addEventListener('click', () => {
  $('natal-error').textContent = '';
  try {
    readDateFromInputs('nt-b');
    const charts = loadSavedCharts();
    charts.unshift({
      name: $('natal-name').value.trim() || 'ဇာတာ',
      day: $('nt-b-day').value.trim(), month: $('nt-b-month').value.trim(), year: $('nt-b-year').value.trim(),
      hour: $('nt-b-hour').value.trim(), minute: $('nt-b-minute').value.trim(),
      second: $('nt-b-second').value.trim() || '00', period: $('nt-b-period').value,
    });
    saveCharts(charts.slice(0, 30));
    $('natal-error').style.color = '#1f7a4c';
    $('natal-error').textContent = 'ဇာတာကို သိမ်းဆည်းပြီးပါပြီ။';
    setTimeout(() => { $('natal-error').style.color = ''; $('natal-error').textContent = ''; }, 2500);
  } catch (err) { $('natal-error').textContent = err.message; }
});

$('open-saved-btn').addEventListener('click', () => { renderSavedDialog(); $('saved-dialog').showModal(); });
$('catalog-search').addEventListener('input', renderCatalog);

renderCatalog();
renderTransitOutput(new Date());
updateClock();
state.liveTimer = setInterval(updateClock, 1000);
