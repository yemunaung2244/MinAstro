// အ က ဍ မ စက် (A Ka Da Ma Chakra) — Standalone Web App Controller
import {
  ALL_LETTERS,
  BOOK_EXAMPLES,
  HOUSE_NAMES,
  QUADRANT_INFO,
  RASHIS,
  REMAINDER_INFO,
  getHouseCount,
  getQuadrantForHouse,
  toMM,
} from './data.js';
import { applyOverrides, parseNameToTokens } from './parser.js';
import {
  findNextMoonRashiWindow,
  formatDMS,
  formatMyanmarDateTime,
  getCurrentTransits,
} from './transit.js';

const STORAGE_KEY = 'akadamachakra_saved_v1';

// State
const state = {
  primaryName: '',
  targetName: '',
  primaryOverrides: {},
  targetOverrides: {},
  lastResult: null,
};

// DOM references
const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function analyzeName(name, overrides = {}) {
  const baseTokens = parseNameToTokens(name);
  if (!baseTokens.length) return null;
  const tokens = applyOverrides(baseTokens, overrides);
  const sum = tokens.reduce((acc, t) => acc + t.value, 0);
  const remainder = sum % 3;
  const remainderInfo = REMAINDER_INFO[remainder];

  const first = tokens[0];
  const last = tokens[tokens.length - 1];
  const firstRashi = RASHIS[first.rashiIndex];
  const lastRashi = RASHIS[last.rashiIndex];
  const selfHouse = getHouseCount(first.rashiIndex, last.rashiIndex);
  const selfQuadrant = getQuadrantForHouse(selfHouse);

  // Yatra Rasis: 3rd, 7th, 11th houses from firstRashi
  const yatraHouses = [3, 7, 11];
  const yatraRashiIndices = yatraHouses.map((h) => (first.rashiIndex + h - 1) % 12);

  return {
    name,
    tokens,
    sum,
    remainder,
    remainderInfo,
    first,
    last,
    firstRashi,
    lastRashi,
    selfHouse,
    selfHouseName: HOUSE_NAMES[selfHouse - 1],
    selfQuadrant,
    yatraHouses,
    yatraRashiIndices,
  };
}

function renderSyllableChips(analysis, which) {
  return analysis.tokens
    .map((tok, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === analysis.tokens.length - 1;
      const classes = ['syllable-chip'];
      if (isFirst) classes.push('is-first');
      if (isLast) classes.push('is-last');
      if (tok.overridden) classes.push('is-overridden');

      let roleLabel = '';
      if (isFirst && isLast) roleLabel = 'အစ · အဆုံး';
      else if (isFirst) roleLabel = 'အစ';
      else if (isLast) roleLabel = 'အဆုံး';

      return `
        <button type="button" class="${classes.join(' ')}" data-edit-which="${which}" data-edit-idx="${idx}" title="အက္ခရာ ပြင်ဆင်ရန် နှိပ်ပါ">
          ${roleLabel ? `<span class="syl-role">${roleLabel}</span>` : ''}
          <span class="syl-raw">${escapeHtml(tok.raw)}</span>
          <span class="syl-meta">${escapeHtml(tok.label)} – ${toMM(tok.value)}</span>
          <span class="syl-rashi">${escapeHtml(tok.rashiShort)}</span>
        </button>
      `;
    })
    .join('');
}

// 4x4 outer ring mapping (South-Indian / Burmese 12-Rasi clockwise layout)
// Grid positions (row 1..4, col 1..4):
// Row 1: မိန်(11), မိဿ(0), ပြိဿ(1), မေထုန်(2)
// Row 2: ကုမ္ဘ(10), [CENTER], [CENTER], ကရကဋ်(3)
// Row 3: မကာရ(9), [CENTER], [CENTER], သိဟ်(4)
// Row 4: ဓနု(8), ဗြိစ္ဆာ(7), တူ(6), ကန်(5)
const BOARD_LAYOUT = [
  { rashiIndex: 11, row: 1, col: 1 },
  { rashiIndex: 0, row: 1, col: 2 },
  { rashiIndex: 1, row: 1, col: 3 },
  { rashiIndex: 2, row: 1, col: 4 },
  { rashiIndex: 10, row: 2, col: 1 },
  { rashiIndex: 3, row: 2, col: 4 },
  { rashiIndex: 9, row: 3, col: 1 },
  { rashiIndex: 4, row: 3, col: 4 },
  { rashiIndex: 8, row: 4, col: 1 },
  { rashiIndex: 7, row: 4, col: 2 },
  { rashiIndex: 6, row: 4, col: 3 },
  { rashiIndex: 5, row: 4, col: 4 },
];

function renderChakraBoard(primary, target) {
  const yatraSet = new Set(primary.yatraRashiIndices);
  const cellsHtml = BOARD_LAYOUT.map(({ rashiIndex, row, col }) => {
    const r = RASHIS[rashiIndex];
    const houseNum = getHouseCount(primary.firstRashi.index, rashiIndex);
    const isFirst = rashiIndex === primary.firstRashi.index;
    const isLast = rashiIndex === primary.lastRashi.index;
    const isTarget = target && rashiIndex === target.firstRashi.index;
    const isYatra = yatraSet.has(rashiIndex);

    const classes = ['chakra-cell'];
    if (isFirst) classes.push('is-first');
    if (isLast) classes.push('is-last');
    if (isTarget) classes.push('is-target');
    if (isYatra) classes.push('is-yatra-cell');

    const badges = [];
    if (isFirst) badges.push('<span class="c-badge b-first">အစ (လဂ်)</span>');
    if (isLast) badges.push('<span class="c-badge b-last">အဆုံး</span>');
    if (isTarget) badges.push('<span class="c-badge b-target">တစ်ဖက်အစ</span>');
    if (isYatra) badges.push('<span class="c-badge b-yatra">ယတြာ</span>');

    const letterStr = r.letters.map((l) => `${l.label}-${toMM(l.value)}`).join('၊ ');

    return `
      <div class="${classes.join(' ')}" style="grid-row:${row};grid-column:${col};">
        <span class="chakra-rashi-name">${escapeHtml(r.shortName)}</span>
        <span class="chakra-house-tag">${toMM(houseNum)} တန့် · ${escapeHtml(r.element)}</span>
        <span class="chakra-letters">${escapeHtml(letterStr)}</span>
        ${badges.length ? `<div class="chakra-badges">${badges.join('')}</div>` : ''}
      </div>
    `;
  }).join('');

  return `
    <div class="chakra-board-wrap">
      <div class="chakra-grid" role="region" aria-label="၁၂ ရာသီ အ က ဍ မ စက် ကွက်ဇယား">
        ${cellsHtml}
        <div class="chakra-center">
          <div class="chakra-center-title">အ က ဍ မ စက်</div>
          <div class="chakra-center-sub"><strong>${escapeHtml(primary.name)}</strong></div>
          <div class="chakra-center-sub">အစ − ${escapeHtml(primary.firstRashi.shortName)} (${escapeHtml(primary.firstRashi.element)})</div>
          <div class="chakra-center-sub">အဆုံး − ${escapeHtml(primary.lastRashi.shortName)} (${toMM(primary.selfHouse)} တန့်)</div>
          <div class="chakra-center-sub">အကြွင်း ${primary.remainderInfo.remainderMM} · ${primary.remainderInfo.gender}</div>
        </div>
      </div>
    </div>
  `;
}

function renderYatraSection(primary) {
  const r = primary.firstRashi;
  const transits = getCurrentTransits(new Date());
  const yatraSet = new Set(primary.yatraRashiIndices);
  const moonMatch = yatraSet.has(transits.moon.rashiIndex);
  const jupMatch = yatraSet.has(transits.jupiter.rashiIndex);

  const yatraRows = primary.yatraHouses
    .map((h, i) => {
      const rIdx = primary.yatraRashiIndices[i];
      const yr = RASHIS[rIdx];
      const win = findNextMoonRashiWindow(rIdx, transits.now);
      const isJupHere = transits.jupiter.rashiIndex === rIdx;
      const statusPill = win.activeNow
        ? '<span class="pill excellent">ကောဇာတနင်္လာ ယခုရောက်နေ</span>'
        : isJupHere
          ? '<span class="pill excellent">ကြာသပတေး ယခုရောက်နေ</span>'
          : '<span class="pill neutral">လာမည့်အချိန်</span>';

      return `
        <tr class="${win.activeNow || isJupHere ? 'is-active-row' : ''}">
          <td><strong>${HOUSE_NAMES[h - 1]} (${toMM(h)})</strong></td>
          <td><strong>${escapeHtml(yr.name)}</strong> <small>(${escapeHtml(yr.element)})</small></td>
          <td>${formatMyanmarDateTime(win.entry)} – ${formatMyanmarDateTime(win.exit)}</td>
          <td>${statusPill}</td>
        </tr>
      `;
    })
    .join('');

  return `
    <article class="entry">
      <div class="entry-title-row">
        <h3>၄။ ယတြာ ချေခြင်း (ရုပ်၊ နာမ်၊ ဓာတ် အားပြည့်စင်ကြယ်စေရန်)</h3>
        ${moonMatch || jupMatch ? '<span class="pill excellent">✦ ယနေ့ ယတြာအချိန်ကောင်း ကျရောက်နေသည်</span>' : '<span class="pill neutral">တတိယရာသီ ၃ ခု</span>'}
      </div>

      <div class="two-card-grid">
        <div class="sub-card is-yatra">
          <span class="sub-card-label">ဘုရားလှူဒါန်းရမည့် အရောင် (${escapeHtml(r.name)})</span>
          <div class="color-chip">
            <span class="color-dot" style="background:${r.colorSwatch};"></span>
            <span>${escapeHtml(r.colorText)}</span>
          </div>
          <p class="hint">မိမိ နာမည်အစစာလုံး (${escapeHtml(primary.first.raw)} – ${escapeHtml(r.shortName)}) ၏ အရောင်ဖြစ်သော <strong>${escapeHtml(r.colorText)}</strong> ရှိသည့် ပစ္စည်းများကို ဘုရားလှူဒါန်းပါ။</p>
        </div>

        <div class="sub-card">
          <span class="sub-card-label">လက်ရှိ ကောဇာအခြေအနေ (မြန်မာစံတော်ချိန် · Lahiri)</span>
          <p><strong>ကောဇာ တနင်္လာ −</strong> ${escapeHtml(transits.moon.rashi.name)} (${formatDMS(transits.moon.degInRashi)}) ${moonMatch ? '<span class="pill excellent">သင့်တော်</span>' : ''}</p>
          <p><strong>ကောဇာ ကြာသပတေး −</strong> ${escapeHtml(transits.jupiter.rashi.name)} (${formatDMS(transits.jupiter.degInRashi)}) ${jupMatch ? '<span class="pill excellent">သင့်တော်</span>' : ''}</p>
          <p class="hint">စစ်ဆေးချိန် − ${formatMyanmarDateTime(transits.now)}</p>
        </div>
      </div>

      <p><strong>${escapeHtml(r.name)}</strong> မှ <strong>သုံးတန့်၊ ခုနစ်တန့်၊ ဆယ့်တစ်တန့်</strong> ရာသီများသို့ ကောဇာတနင်္လာ ဝင်ရောက်မည့် အချိန်ဇယား −</p>
      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th>တန့်</th>
              <th>ရာသီ</th>
              <th>ကောဇာ တနင်္လာ ရောက်ရှိမည့်အချိန် (မြန်မာစံတော်ချိန်)</th>
              <th>အခြေအနေ</th>
            </tr>
          </thead>
          <tbody>${yatraRows}</tbody>
        </table>
      </div>
      <p class="hint">အစဉ်အကြယ် တွက်လိုပါက လှူဒါန်းမည့် ပစ္စည်းအမည် (ဥပမာ − နှင်းဆီပန်း) ကို အထက်ပါ “ဆက်ဆံပတ်သက်မည့် အမည်” အကွက်တွင် ထည့်၍ ဖို/မ/နပုန်းနှင့် ရာသီ ထပ်မံချိန်ဆနိုင်ပါသည်။</p>
    </article>
  `;
}

function renderComparisonSection(primary, target) {
  const fwdHouse = getHouseCount(primary.firstRashi.index, target.firstRashi.index);
  const fwdQuad = getQuadrantForHouse(fwdHouse);
  const revHouse = getHouseCount(target.firstRashi.index, primary.firstRashi.index);
  const revQuad = getQuadrantForHouse(revHouse);

  const formulaTarget = target.tokens.map((t) => `${t.label}(${toMM(t.value)})`).join(' + ');

  return `
    <article class="entry">
      <div class="entry-title-row">
        <h3>၃။ ဒုတိယ အဆင့် — ဆက်ဆံပတ်သက်မှု ရာသီထောက်ကြည့်ခြင်း</h3>
        <span class="pill ${fwdQuad.tone}">${fwdQuad.title} · ${fwdQuad.pillText}</span>
      </div>

      <div class="two-card-grid">
        <div class="sub-card is-primary">
          <span class="sub-card-label">မိမိမှ တစ်ဖက်သို့ ထောက်ကြည့်ခြင်း</span>
          <div class="sub-card-main">${escapeHtml(primary.firstRashi.shortName)} → ${escapeHtml(target.firstRashi.shortName)} (${HOUSE_NAMES[fwdHouse - 1]})</div>
          <div><span class="pill ${fwdQuad.tone}">${fwdQuad.title} (${toMM(fwdHouse)} တန့်)</span></div>
          <p>${escapeHtml(fwdQuad.meaning)}</p>
        </div>

        <div class="sub-card is-secondary">
          <span class="sub-card-label">တစ်ဖက်မှ မိမိသို့ ပြန်ထောက်ကြည့်ခြင်း</span>
          <div class="sub-card-main">${escapeHtml(target.firstRashi.shortName)} → ${escapeHtml(primary.firstRashi.shortName)} (${HOUSE_NAMES[revHouse - 1]})</div>
          <div><span class="pill ${revQuad.tone}">${revQuad.title} (${toMM(revHouse)} တန့်)</span></div>
          <p>${escapeHtml(revQuad.meaning)}</p>
        </div>
      </div>

      <div class="reading-box ${target.remainderInfo.tone === 'good' ? 'good' : target.remainderInfo.tone === 'caution' ? 'caution' : ''}">
        <strong>${escapeHtml(target.name)}</strong> ၏ ပထမအဆင့် တွက်ချက်မှု − ${escapeHtml(formulaTarget)} = <strong>${toMM(target.sum)}</strong> (၃ ဖြင့်စား <strong>အကြွင်း ${target.remainderInfo.remainderMM}</strong> · ${target.remainderInfo.gender} · ${target.remainderInfo.category} · ${target.remainderInfo.fortune} · ${target.remainderInfo.realm})။
        အစရာသီ <strong>${escapeHtml(target.firstRashi.shortName)}</strong> (${escapeHtml(target.firstRashi.element)}) မှ အဆုံးရာသီ <strong>${escapeHtml(target.lastRashi.shortName)}</strong> (${escapeHtml(target.lastRashi.element)}) သို့ <strong>${target.selfHouseName} (${toMM(target.selfHouse)} တန့်)</strong>။
      </div>

      <div>
        <p class="hint" style="margin-bottom:6px;"><strong>${escapeHtml(target.name)}</strong> အက္ခရာခွဲခြမ်းစိတ်ဖြာချက် (ပြင်ဆင်လိုလျှင် အကွက်ကို နှိပ်ပါ) −</p>
        <div class="syllable-strip">${renderSyllableChips(target, 'target')}</div>
      </div>
    </article>
  `;
}

function renderResults() {
  const outputEl = $('calc-output');
  const errEl = $('calc-error');
  errEl.textContent = '';

  const primary = analyzeName(state.primaryName, state.primaryOverrides);
  if (!primary) {
    outputEl.innerHTML = '';
    if (state.primaryName.trim()) {
      errEl.textContent = 'မြန်မာ သို့မဟုတ် အင်္ဂလိပ် အက္ခရာ ပါဝင်သော အမည်ကို ထည့်သွင်းပါ။';
    }
    state.lastResult = null;
    return;
  }

  const target = state.targetName.trim()
    ? analyzeName(state.targetName, state.targetOverrides)
    : null;

  state.lastResult = { primary, target };

  const formulaStr = primary.tokens.map((t) => `${t.label}(${toMM(t.value)})`).join(' + ');
  const rem = primary.remainderInfo;

  // Build HTML
  outputEl.innerHTML = `
    <section class="overview-card">
      <div class="overview-head">
        <div>
          <p class="eyebrow">အ က ဍ မ စက် ရလဒ်</p>
          <h2 class="overview-name">${escapeHtml(primary.name)}${target ? ` × ${escapeHtml(target.name)}` : ''}</h2>
        </div>
        <span class="pill ${rem.tone}">${rem.badge}</span>
      </div>
      <p>${escapeHtml(formulaStr)} = <strong>${toMM(primary.sum)}</strong> · (၃) ဖြင့်စား <strong>အကြွင်း ${rem.remainderMM}</strong> (${rem.gender} / ${rem.category} / ${rem.fortune} / ${rem.realm})</p>
    </section>

    <article class="entry">
      <div class="entry-title-row">
        <h3>၁။ ပထမ အဆင့် — အက္ခရာပေါင်းကိန်းနှင့် (၃) စား အကြွင်း</h3>
        <span class="pill ${rem.tone}">အကြွင်း ${rem.remainderMM}</span>
      </div>

      <p class="hint">အက္ခရာတစ်ခုချင်းစီကို နှိပ်၍ လိုအပ်ပါက ပြင်ဆင်ရွေးချယ်နိုင်ပါသည်။</p>
      <div class="syllable-strip">${renderSyllableChips(primary, 'primary')}</div>

      <dl class="metric-grid" style="margin:0;">
        <div class="metric-box"><dt>ဖို / မ</dt><dd>${rem.gender}</dd></div>
        <div class="metric-box"><dt>အမျိုးအစား</dt><dd>${rem.category}</dd></div>
        <div class="metric-box"><dt>အကျိုးပေး</dt><dd>${rem.fortune}</dd></div>
        <div class="metric-box"><dt>တည်ရာ</dt><dd>${rem.realm}</dd></div>
      </dl>

      <div class="reading-box ${rem.tone === 'good' ? 'good' : rem.tone === 'caution' ? 'caution' : ''}">
        ${escapeHtml(rem.summary)}
      </div>
    </article>

    <article class="entry">
      <div class="entry-title-row">
        <h3>၂။ အစစာလုံး နှင့် အဆုံးစာလုံး ရာသီ (အဆင့်မြင့် ပထမအဆင့်)</h3>
        <span class="pill ${primary.selfQuadrant.tone}">${primary.selfHouseName} · ${primary.selfQuadrant.title}</span>
      </div>

      <div class="two-card-grid">
        <div class="sub-card is-primary">
          <span class="sub-card-label">အစစာလုံး တည်ရာ ရာသီ (ရုပ်သက်၊ နာမ်သက်၊ ဓာတ်သက်)</span>
          <div class="sub-card-main">${escapeHtml(primary.firstRashi.name)}</div>
          <p>စာလုံး − <strong>${escapeHtml(primary.first.raw)}</strong> (${escapeHtml(primary.first.label)} – ${toMM(primary.first.value)}) · ဓာတ် − <strong>${escapeHtml(primary.firstRashi.element)}</strong></p>
          <div class="color-chip">
            <span class="color-dot" style="background:${primary.firstRashi.colorSwatch};"></span>
            <span>${escapeHtml(primary.firstRashi.colorText)}</span>
          </div>
        </div>

        <div class="sub-card is-secondary">
          <span class="sub-card-label">နောက်ဆုံးစာလုံး တည်ရာ ရာသီ (အားဖြည့်ကူညီရာ)</span>
          <div class="sub-card-main">${escapeHtml(primary.lastRashi.name)} (${primary.selfHouseName})</div>
          <p>စာလုံး − <strong>${escapeHtml(primary.last.raw)}</strong> (${escapeHtml(primary.last.label)} – ${toMM(primary.last.value)}) · ဓာတ် − <strong>${escapeHtml(primary.lastRashi.element)}</strong></p>
          <p class="hint">အစရာသီမှ ${toMM(primary.selfHouse)} တန့် (${primary.selfQuadrant.title}) — ${escapeHtml(primary.selfQuadrant.meaning)}</p>
        </div>
      </div>

      ${renderChakraBoard(primary, target)}
    </article>

    ${target ? renderComparisonSection(primary, target) : ''}

    ${renderYatraSection(primary)}
  `;

  labelTableCells(outputEl);

  // Bind click handlers for syllable override chips
  outputEl.querySelectorAll('[data-edit-which]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const which = btn.dataset.editWhich;
      const idx = Number(btn.dataset.editIdx);
      openOverrideDialog(which, idx);
    });
  });
}

// Override Dialog
let activeOverrideTarget = null;

function openOverrideDialog(which, idx) {
  const analysis = which === 'primary' ? state.lastResult?.primary : state.lastResult?.target;
  if (!analysis || !analysis.tokens[idx]) return;

  const tok = analysis.tokens[idx];
  activeOverrideTarget = { which, idx };

  $('override-hint').textContent = `“${tok.raw}” အတွက် လက်ရှိသတ်မှတ်ချက် − ${tok.label} (${toMM(tok.value)} · ${tok.rashiShort})။ အောက်ပါ ၄၈ လုံးထဲမှ ပြောင်းလဲရွေးချယ်နိုင်ပါသည်။`;

  const grid = $('override-grid');
  grid.innerHTML = ALL_LETTERS.map((l) => `
    <button type="button" class="override-btn ${l.id === tok.letterId ? 'is-selected' : ''}" data-pick-id="${l.id}">
      ${escapeHtml(l.label)} – ${toMM(l.value)}
      <small>${escapeHtml(l.rashiShort)}</small>
    </button>
  `).join('');

  grid.querySelectorAll('[data-pick-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pickId = btn.dataset.pickId;
      if (activeOverrideTarget.which === 'primary') {
        state.primaryOverrides[activeOverrideTarget.idx] = pickId;
      } else {
        state.targetOverrides[activeOverrideTarget.idx] = pickId;
      }
      $('override-dialog').close();
      renderResults();
    });
  });

  $('override-dialog').showModal();
}

// Reference Table Renderer
function renderReferenceCards() {
  const q = ($('ref-search').value || '').trim().toLowerCase();
  const elem = $('ref-element').value;

  const filtered = RASHIS.filter((r) => {
    if (elem !== 'all' && r.element !== elem) return false;
    if (!q) return true;
    const haystack = [
      r.name,
      r.shortName,
      r.element,
      r.colorText,
      toMM(r.num),
      String(r.num),
      ...r.letters.flatMap((l) => [l.label, toMM(l.value), String(l.value)]),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  const container = $('ref-cards');
  if (!filtered.length) {
    container.innerHTML = '<p class="hint">ရှာဖွေမှုနှင့် ကိုက်ညီသော ရာသီ/အက္ခရာ မတွေ့ပါ။</p>';
    return;
  }

  container.innerHTML = filtered
    .map(
      (r) => `
      <article class="rashi-ref-card">
        <div class="rashi-ref-head">
          <h3><span class="badge">${toMM(r.num)}</span> ${escapeHtml(r.name)}</h3>
          <span class="pill neutral">${escapeHtml(r.element)}</span>
        </div>
        <div class="rashi-letter-pills">
          ${r.letters
            .map(
              (l) => `
            <div class="letter-pill">
              <span>${escapeHtml(l.label)}</span>
              <strong>${toMM(l.value)}</strong>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="color-chip">
          <span class="color-dot" style="background:${r.colorSwatch};"></span>
          <span>${escapeHtml(r.colorText)}</span>
        </div>
      </article>
    `
    )
    .join('');
}

// Saved entries management
function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveEntries(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

function saveCurrent() {
  const errEl = $('calc-error');
  if (!state.primaryName.trim()) {
    errEl.textContent = 'သိမ်းဆည်းရန် နာမည်ကို အရင်ထည့်ပါ။';
    return;
  }
  const analysis = analyzeName(state.primaryName, state.primaryOverrides);
  if (!analysis) {
    errEl.textContent = 'သိမ်းဆည်းရန် မှန်ကန်သော နာမည်ကို ထည့်ပါ။';
    return;
  }

  const list = loadSaved();
  const entry = {
    id: String(Date.now()),
    primaryName: state.primaryName.trim(),
    targetName: state.targetName.trim(),
    primaryOverrides: { ...state.primaryOverrides },
    targetOverrides: { ...state.targetOverrides },
    summary: `${analysis.firstRashi.shortName} → ${analysis.lastRashi.shortName} · အကြွင်း ${analysis.remainderInfo.remainderMM} (${analysis.remainderInfo.gender})`,
    savedAt: new Date().toISOString(),
  };

  list.unshift(entry);
  saveEntries(list.slice(0, 60));
  errEl.style.color = '#1f5c3a';
  errEl.textContent = '✓ သိမ်းဆည်းပြီးပါပြီ။';
  setTimeout(() => {
    if (errEl.textContent.includes('သိမ်းဆည်းပြီး')) {
      errEl.textContent = '';
      errEl.style.color = '';
    }
  }, 2400);
}

function renderSavedDialog() {
  const list = loadSaved();
  const statusEl = $('saved-status');
  const listEl = $('saved-list');

  if (!list.length) {
    statusEl.textContent = 'သိမ်းထားသော တွက်ကိန်း မရှိသေးပါ။';
    listEl.innerHTML = '';
    return;
  }

  statusEl.textContent = `စုစုပေါင်း ${toMM(list.length)} ခု သိမ်းထားပါသည်။`;
  listEl.innerHTML = list
    .map(
      (item) => `
      <div class="saved-card">
        <div class="saved-card-head">
          <strong>${escapeHtml(item.primaryName)}${item.targetName ? ` × ${escapeHtml(item.targetName)}` : ''}</strong>
          <span class="pill neutral">${escapeHtml(item.summary)}</span>
        </div>
        <div class="saved-card-actions">
          <button type="button" class="saved-open-btn" data-open-id="${item.id}">ဖွင့်ကြည့်မည်</button>
          <button type="button" class="saved-delete-btn" data-del-id="${item.id}">ဖျက်မည်</button>
        </div>
      </div>
    `
    )
    .join('');

  listEl.querySelectorAll('[data-open-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = loadSaved().find((x) => x.id === btn.dataset.openId);
      if (!item) return;
      state.primaryName = item.primaryName;
      state.targetName = item.targetName || '';
      state.primaryOverrides = { ...(item.primaryOverrides || {}) };
      state.targetOverrides = { ...(item.targetOverrides || {}) };
      $('primary-name').value = state.primaryName;
      $('target-name').value = state.targetName;
      $('saved-dialog').close();
      showResults();
    });
  });

  listEl.querySelectorAll('[data-del-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const updated = loadSaved().filter((x) => x.id !== btn.dataset.delId);
      saveEntries(updated);
      renderSavedDialog();
    });
  });
}

function syncPage() {
  const links = [...document.querySelectorAll('.mode-tabs a')];
  const active = links.find((link) => link.hash === window.location.hash) || links[0];
  for (const link of links) {
    const selected = link === active;
    if (selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
    $('panel-' + link.dataset.tab).hidden = !selected;
  }
  if (active.dataset.tab === 'results') {
    $('results-empty').hidden = $('calc-output').hasChildNodes();
  }
}

function showResults() {
  renderResults();
  if ($('calc-output').hasChildNodes()) window.location.hash = 'results';
  syncPage();
}

// Make the column names available on each row for the phone layout.
function labelTableCells(root) {
  root.querySelectorAll('.data-table').forEach((table) => {
    for (const [selector, role] of Object.entries({
      table: 'table', thead: 'rowgroup', tbody: 'rowgroup', tr: 'row',
      th: 'columnheader', td: 'cell',
    })) {
      const elements = selector === 'table' ? [table] : table.querySelectorAll(selector);
      elements.forEach((element) => element.setAttribute('role', role));
    }
    const headers = [...table.tHead.rows[0].cells];
    table.querySelectorAll('tbody td').forEach((cell) => {
      const label = document.createElement('span');
      label.className = 'mobile-cell-label';
      label.setAttribute('aria-hidden', 'true');
      label.textContent = headers[cell.cellIndex].textContent;
      const value = document.createElement('span');
      value.append(...cell.childNodes);
      cell.append(label, value);
    });
  });
}

// Init
function init() {
  // Quick example chips
  const exContainer = $('quick-examples');
  BOOK_EXAMPLES.forEach((ex) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'example-chip';
    btn.textContent = ex.label;
    btn.title = ex.note;
    btn.addEventListener('click', () => {
      state.primaryName = ex.primary;
      state.targetName = ex.target;
      state.primaryOverrides = {};
      state.targetOverrides = {};
      $('primary-name').value = ex.primary;
      $('target-name').value = ex.target;
      showResults();
    });
    exContainer.appendChild(btn);
  });

  window.addEventListener('hashchange', () => {
    syncPage();
    window.scrollTo(0, 0);
  });
  labelTableCells($('panel-guide'));

  // Form submit
  $('akdm-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newPrimary = $('primary-name').value.trim();
    const newTarget = $('target-name').value.trim();
    if (newPrimary !== state.primaryName) state.primaryOverrides = {};
    if (newTarget !== state.targetName) state.targetOverrides = {};
    state.primaryName = newPrimary;
    state.targetName = newTarget;
    showResults();
  });

  $('save-btn').addEventListener('click', () => {
    state.primaryName = $('primary-name').value.trim();
    state.targetName = $('target-name').value.trim();
    saveCurrent();
  });

  $('clear-btn').addEventListener('click', () => {
    state.primaryName = '';
    state.targetName = '';
    state.primaryOverrides = {};
    state.targetOverrides = {};
    $('primary-name').value = '';
    $('target-name').value = '';
    $('calc-error').textContent = '';
    $('calc-output').innerHTML = '';
    $('primary-name').focus();
  });

  // Saved modal
  $('open-saved-btn').addEventListener('click', () => {
    renderSavedDialog();
    $('saved-dialog').showModal();
  });

  // Reference filters
  $('ref-search').addEventListener('input', renderReferenceCards);
  $('ref-element').addEventListener('change', renderReferenceCards);
  renderReferenceCards();

  // Preload default book example (မင်းနိုင်) so user immediately sees rich output
  state.primaryName = 'မင်းနိုင်';
  $('primary-name').value = 'မင်းနိုင်';
  renderResults();
  syncPage();
}

document.addEventListener('DOMContentLoaded', init);
