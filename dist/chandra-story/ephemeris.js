import { Body, Ecliptic, EclipticGeoMoon, GeoVector, SunPosition } from './astronomy-engine.js';
import {
  RASHIS,
  NAKSHATRAS,
  PLANETS,
  RASHI_AVASTHA,
  NAKSHATRA_AVASTHA,
  CHANDRA_VELA,
  CHANDRA_KRIYA,
  SUN_RITUAL_GROUPS,
  rashiAvasthaNumber,
} from './data.js';

export const NAKSHATRA_ARCSECONDS = 48000;
const NAKSHATRA_SPAN = NAKSHATRA_ARCSECONDS / 3600; // 13° 20' 00"
const RASHI_SPAN = 30;           // 30° 00' 00"
const MYANMAR_DIGITS = '၀၁၂၃၄၅၆၇၈၉';

export function toMM(value) {
  return String(value).replace(/[0-9]/g, d => MYANMAR_DIGITS[Number(d)]);
}

export function normalizeDeg(deg) {
  return ((deg % 360) + 360) % 360;
}

// Mean Lahiri ayanamsa anchored at J2000 (identical to MinAstro janma.js / latta.js)
export function lahiriAyanamsa(instant) {
  const centuries = (instant.getTime() - Date.UTC(2000, 0, 1, 12)) / 3155760000000;
  return 23.85675 + (5028.796195 * centuries + 1.1054348 * centuries ** 2) / 3600;
}

function meanRahuTropical(instant) {
  const T = (instant.getTime() - Date.UTC(2000, 0, 1, 12)) / 3155760000000;
  const lon = 125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000;
  return normalizeDeg(lon);
}

export function planetTropical(id, instant) {
  switch (id) {
    case 'sun': return SunPosition(instant).elon;
    case 'moon': return EclipticGeoMoon(instant).lon;
    case 'mars': return Ecliptic(GeoVector(Body.Mars, instant, true)).elon;
    case 'mercury': return Ecliptic(GeoVector(Body.Mercury, instant, true)).elon;
    case 'jupiter': return Ecliptic(GeoVector(Body.Jupiter, instant, true)).elon;
    case 'venus': return Ecliptic(GeoVector(Body.Venus, instant, true)).elon;
    case 'saturn': return Ecliptic(GeoVector(Body.Saturn, instant, true)).elon;
    case 'rahu': return meanRahuTropical(instant);
    case 'ketu': return normalizeDeg(meanRahuTropical(instant) + 180);
    default: throw new RangeError('Unknown planet: ' + id);
  }
}

export function planetSidereal(id, instant) {
  return normalizeDeg(planetTropical(id, instant) - lahiriAyanamsa(instant));
}

export function moonSidereal(instant) {
  return planetSidereal('moon', instant);
}

export function formatDMS(deg, useMyanmar = true) {
  const totalSec = Math.round(deg * 3600);
  const d = Math.floor(totalSec / 3600);
  const rem = totalSec % 3600;
  const m = Math.floor(rem / 60);
  const s = rem % 60;
  const str = `${d}° ${String(m).padStart(2, '0')}' ${String(s).padStart(2, '0')}"`;
  return useMyanmar ? toMM(str) : str;
}

export function formatDM(deg, useMyanmar = true) {
  const totalSec = Math.round(deg * 3600);
  const d = Math.floor(totalSec / 3600);
  const rem = totalSec % 3600;
  const m = Math.floor(rem / 60);
  const s = rem % 60;
  const str = s === 0
    ? `${d}° ${String(m).padStart(2, '0')}'`
    : `${d}° ${String(m).padStart(2, '0')}' ${String(s).padStart(2, '0')}"`;
  return useMyanmar ? toMM(str) : str;
}

// One အနုလိတ္တာ is 1/60 of an arcsecond.
export function formatDMSWithAnu(deg) {
  const totalAnu = Math.round(deg * 216000);
  const arcseconds = Math.floor(totalAnu / 60);
  const anu = String(totalAnu % 60).padStart(2, '0');
  return `${formatDMS(arcseconds / 3600)} ${toMM(anu)} အနုလိတ္တာ`;
}

// Myanmar Standard Time (Asia/Yangon) formatting & parsing
const mstPartsFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Yangon',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export function mstParts(instant = new Date()) {
  const map = Object.fromEntries(
    mstPartsFmt.formatToParts(instant).map(({ type, value }) => [type, value])
  );
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour24: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
    iso: `${map.year}-${map.month}-${map.day}T${map.hour}:${map.minute}:${map.second}`,
  };
}

export function mstToDate(year, month, day, hour24, minute, second = 0) {
  const iso = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
  const civil = new Date(iso + 'Z');
  if (!Number.isFinite(civil.getTime()) || civil.toISOString().slice(0, 19) !== iso) {
    throw new RangeError('ရက်စွဲနှင့် အချိန် မှန်ကန်မှုကို ပြန်စစ်ပါ။');
  }
  const offsets = new Set();
  for (const d of [-1, 0, 1]) {
    const probe = new Date(civil.getTime() + d * 86400000);
    offsets.add(Date.parse(mstParts(probe).iso + 'Z') - probe.getTime());
  }
  for (const offset of offsets) {
    const candidate = new Date(civil.getTime() - offset);
    if (mstParts(candidate).iso === iso) return candidate;
  }
  throw new RangeError('မြန်မာစံတော်ချိန်သို့ ပြောင်းလဲ၍ မရပါ။');
}

export function parse12Hour(hourStr, minStr, secStr, period) {
  const h = Number(hourStr);
  const m = Number(minStr);
  const s = secStr === '' || secStr == null ? 0 : Number(secStr);
  if (!Number.isInteger(h) || h < 1 || h > 12) throw new RangeError('နာရီကို ၁ မှ ၁၂ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(m) || m < 0 || m > 59) throw new RangeError('မိနစ်ကို ၀ မှ ၅၉ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(s) || s < 0 || s > 59) throw new RangeError('စက္ကန့်ကို ၀ မှ ၅၉ အတွင်း ထည့်ပါ။');
  if (period !== 'AM' && period !== 'PM') throw new RangeError('AM သို့မဟုတ် PM ရွေးပါ။');
  const hour24 = period === 'AM' ? (h === 12 ? 0 : h) : (h === 12 ? 12 : h + 12);
  return { hour24, minute: m, second: s };
}

export function formatMyanmarDate(instant) {
  const p = mstParts(instant);
  return toMM(`${String(p.day).padStart(2, '0')}/${String(p.month).padStart(2, '0')}/${p.year}`);
}

export function formatMyanmarTime12(instant, withSeconds = true) {
  const p = mstParts(instant);
  const period = p.hour24 >= 12 ? 'PM' : 'AM';
  const h12 = p.hour24 % 12 || 12;
  const base = withSeconds
    ? `${String(h12).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}:${String(p.second).padStart(2, '0')}`
    : `${String(h12).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
  return `${toMM(base)} ${period}`;
}

export function formatMyanmarDateTime(instant, withSeconds = true) {
  return `${formatMyanmarDate(instant)} · ${formatMyanmarTime12(instant, withSeconds)}`;
}

export function formatDuration(ms) {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const parts = [];
  if (h > 0) parts.push(`${toMM(h)} နာရီ`);
  if (m > 0 || h > 0) parts.push(`${toMM(m)} မိနစ်`);
  if (h === 0) parts.push(`${toMM(s)} စက္ကန့်`);
  return parts.join(' ');
}

export function formatRange(start, end) {
  const sp = mstParts(start);
  const ep = mstParts(end);
  const sameDay = sp.year === ep.year && sp.month === ep.month && sp.day === ep.day;
  if (sameDay) {
    return `${formatMyanmarDate(start)} · ${formatMyanmarTime12(start)} – ${formatMyanmarTime12(end)}`;
  }
  return `${formatMyanmarDateTime(start)} – ${formatMyanmarDateTime(end)}`;
}

// Signed shortest angular difference (a - b) in [-180, 180)
function signedAngleDiff(a, b) {
  let d = ((a - b) % 360 + 360) % 360;
  if (d >= 180) d -= 360;
  return d;
}

// Find the exact Date when the Moon crosses targetSiderealDeg near referenceInstant
// Moon always moves forward (~11.8° to ~15.4° per day, average ~13.176°/day).
export function findMoonCrossing(targetDeg, refInstant) {
  const target = normalizeDeg(targetDeg);
  const refLon = moonSidereal(refInstant);
  const diff = signedAngleDiff(target, refLon);
  const avgDegPerMs = 13.176358 / 86400000;
  let guess = refInstant.getTime() + diff / avgDegPerMs;

  // Newton / secant refinement (3 iterations gets within ~10 seconds)
  for (let i = 0; i < 4; i++) {
    const lon = moonSidereal(new Date(guess));
    const err = signedAngleDiff(target, lon);
    if (Math.abs(err) < 0.00001) break;
    guess += err / avgDegPerMs;
  }

  // Bracket around guess (+/- 30 minutes) and binary search to <= 1 second
  let lo = guess - 30 * 60000;
  let hi = guess + 30 * 60000;
  while (signedAngleDiff(moonSidereal(new Date(lo)), target) > 0) lo -= 30 * 60000;
  while (signedAngleDiff(moonSidereal(new Date(hi)), target) < 0) hi += 30 * 60000;

  while (hi - lo > 1000) {
    const mid = Math.floor((lo + hi) / 2);
    if (signedAngleDiff(moonSidereal(new Date(mid)), target) < 0) lo = mid;
    else hi = mid;
  }
  return new Date(Math.round((lo + hi) / 2));
}

// Compute full Chandra Story snapshot for a given instant
export function computeChandraSnapshot(instant) {
  const lon = moonSidereal(instant);
  const rashiIndex = Math.floor(lon / RASHI_SPAN);
  const degInRashi = lon - rashiIndex * RASHI_SPAN;
  const rashiPartIndex = Math.min(11, Math.floor(degInRashi / (RASHI_SPAN / 12)));
  const rashiAvasthaNum = rashiAvasthaNumber(rashiIndex, rashiPartIndex);

  const nakIndex = Math.floor(lon / NAKSHATRA_SPAN);
  const degInNak = lon - nakIndex * NAKSHATRA_SPAN;
  const pada = Math.min(4, Math.floor(degInNak / (NAKSHATRA_SPAN / 4)) + 1);

  const nakAvasthaIdx = Math.min(11, Math.floor(degInNak / (NAKSHATRA_SPAN / 12)));
  const velaIdx = Math.min(35, Math.floor(degInNak / (NAKSHATRA_SPAN / 36)));
  const kriyaIdx = Math.min(59, Math.floor(degInNak / (NAKSHATRA_SPAN / 60)));

  // Exact Rashi & Nakshatra entry/exit windows
  const rashiStartDeg = rashiIndex * RASHI_SPAN;
  const rashiEndDeg = (rashiIndex + 1) * RASHI_SPAN;
  const rashiEntry = findMoonCrossing(rashiStartDeg, instant);
  const rashiExit = findMoonCrossing(rashiEndDeg, instant);

  const nakStartDeg = nakIndex * NAKSHATRA_SPAN;
  const nakEndDeg = (nakIndex + 1) * NAKSHATRA_SPAN;
  const nakEntry = findMoonCrossing(nakStartDeg, instant);
  const nakExit = findMoonCrossing(nakEndDeg, instant);

  // Helper to get exact window + next slot for a division
  function slotWindow(baseDeg, span, count, index) {
    const step = span / count;
    const sDeg = baseDeg + index * step;
    const eDeg = baseDeg + (index + 1) * step;
    const start = findMoonCrossing(sDeg, instant);
    const end = findMoonCrossing(eDeg, instant);
    const nextStart = end;
    const nextEnd = findMoonCrossing(baseDeg + (index + 2) * step, end);
    const progress = Math.max(0, Math.min(1, (instant.getTime() - start.getTime()) / Math.max(1, end.getTime() - start.getTime())));
    return {
      index,
      startDegLocal: index * step,
      endDegLocal: (index + 1) * step,
      start,
      end,
      durationMs: end.getTime() - start.getTime(),
      remainingMs: Math.max(0, end.getTime() - instant.getTime()),
      progress,
      nextStart,
      nextEnd,
    };
  }

  // 1A. Rashi Chandra Avastha
  const rashiSlot = slotWindow(rashiStartDeg, RASHI_SPAN, 12, rashiPartIndex);
  const nextRashiPart = (rashiPartIndex + 1) % 12;
  const nextRashiIdx = rashiPartIndex === 11 ? (rashiIndex + 1) % 12 : rashiIndex;
  const nextRashiAvasthaNum = rashiAvasthaNumber(nextRashiIdx, nextRashiPart);

  // 1B. Nakshatra Chandra Avastha
  const nakAvasthaSlot = slotWindow(nakStartDeg, NAKSHATRA_SPAN, 12, nakAvasthaIdx);
  const nextNakAvasthaIdx = (nakAvasthaIdx + 1) % 12;
  const nextNakForAvastha = nakAvasthaIdx === 11 ? (nakIndex + 1) % 27 : nakIndex;

  // 2. Chandra Vela (36)
  const velaSlot = slotWindow(nakStartDeg, NAKSHATRA_SPAN, 36, velaIdx);
  const nextVelaIdx = (velaIdx + 1) % 36;
  const nextNakForVela = velaIdx === 35 ? (nakIndex + 1) % 27 : nakIndex;

  // 3. Chandra Kriya (60)
  const kriyaSlot = slotWindow(nakStartDeg, NAKSHATRA_SPAN, 60, kriyaIdx);
  const nextKriyaIdx = (kriyaIdx + 1) % 60;
  const nextNakForKriya = kriyaIdx === 59 ? (nakIndex + 1) % 27 : nakIndex;

  // All 9 planets' Nakshatra, Chandra Vela (36), and Chandra Kriya (60) (Notes 6, 8, 9)
  const planets = PLANETS.map(p => {
    const pLon = planetSidereal(p.id, instant);
    const pRashi = Math.floor(pLon / RASHI_SPAN);
    const pDegInRashi = pLon - pRashi * RASHI_SPAN;
    const pNak = Math.floor(pLon / NAKSHATRA_SPAN);
    const pDegInNak = pLon - pNak * NAKSHATRA_SPAN;
    const pPada = Math.min(4, Math.floor(pDegInNak / (NAKSHATRA_SPAN / 4)) + 1);
    const pVelaIdx = Math.min(35, Math.floor(pDegInNak / (NAKSHATRA_SPAN / 36)));
    const pKriyaIdx = Math.min(59, Math.floor(pDegInNak / (NAKSHATRA_SPAN / 60)));
    return {
      ...p,
      lon: pLon,
      rashiIndex: pRashi,
      rashiName: RASHIS[pRashi],
      degInRashi: pDegInRashi,
      nakIndex: pNak,
      nakName: NAKSHATRAS[pNak],
      pada: pPada,
      degInNak: pDegInNak,
      vela: CHANDRA_VELA[pVelaIdx],
      kriya: CHANDRA_KRIYA[pKriyaIdx],
    };
  });

  return {
    instant,
    lon,
    rashiIndex,
    rashiName: RASHIS[rashiIndex],
    degInRashi,
    rashiEntry,
    rashiExit,
    nakIndex,
    nakName: NAKSHATRAS[nakIndex],
    pada,
    degInNak,
    nakEntry,
    nakExit,
    rashiAvastha: {
      ...rashiSlot,
      partNumber: rashiPartIndex + 1,
      item: RASHI_AVASTHA[rashiAvasthaNum - 1],
      nextRashiName: RASHIS[nextRashiIdx],
      nextPartNumber: nextRashiPart + 1,
      nextItem: RASHI_AVASTHA[nextRashiAvasthaNum - 1],
    },
    nakAvastha: {
      ...nakAvasthaSlot,
      item: NAKSHATRA_AVASTHA[nakAvasthaIdx],
      nextNakName: NAKSHATRAS[nextNakForAvastha],
      nextItem: NAKSHATRA_AVASTHA[nextNakAvasthaIdx],
    },
    vela: {
      ...velaSlot,
      item: CHANDRA_VELA[velaIdx],
      nextNakName: NAKSHATRAS[nextNakForVela],
      nextItem: CHANDRA_VELA[nextVelaIdx],
    },
    kriya: {
      ...kriyaSlot,
      item: CHANDRA_KRIYA[kriyaIdx],
      nextNakName: NAKSHATRAS[nextNakForKriya],
      nextItem: CHANDRA_KRIYA[nextKriyaIdx],
    },
    planets,
  };
}

// Compute full timeline of all divisions for the current Rashi or Nakshatra on demand
export function computeTimeline(snapshot, type) {
  const ref = snapshot.instant;
  if (type === 'rashiAvastha') {
    const base = snapshot.rashiIndex * RASHI_SPAN;
    const step = RASHI_SPAN / 12;
    const boundaries = [];
    for (let i = 0; i <= 12; i++) {
      boundaries.push(findMoonCrossing(base + i * step, ref));
    }
    return Array.from({ length: 12 }, (_, i) => {
      const avNum = rashiAvasthaNumber(snapshot.rashiIndex, i);
      return {
        slotNum: i + 1,
        avasthaNum: avNum,
        startDeg: i * step,
        endDeg: (i + 1) * step,
        start: boundaries[i],
        end: boundaries[i + 1],
        item: RASHI_AVASTHA[avNum - 1],
        active: i === snapshot.rashiAvastha.index,
      };
    });
  }

  const count = type === 'nakAvastha' ? 12 : type === 'vela' ? 36 : 60;
  const list = type === 'nakAvastha' ? NAKSHATRA_AVASTHA : type === 'vela' ? CHANDRA_VELA : CHANDRA_KRIYA;
  const activeIdx = type === 'nakAvastha'
    ? snapshot.nakAvastha.index
    : type === 'vela'
      ? snapshot.vela.index
      : snapshot.kriya.index;

  const base = snapshot.nakIndex * NAKSHATRA_SPAN;
  const step = NAKSHATRA_SPAN / count;
  const boundaries = [];
  for (let i = 0; i <= count; i++) {
    boundaries.push(findMoonCrossing(base + i * step, ref));
  }
  return Array.from({ length: count }, (_, i) => ({
    slotNum: i + 1,
    startDeg: i * step,
    endDeg: (i + 1) * step,
    start: boundaries[i],
    end: boundaries[i + 1],
    item: list[i],
    active: i === activeIdx,
  }));
}

// Check if a planet is currently retrograde (ဝကြ)
export function isPlanetRetrograde(id, instant) {
  if (id === 'sun' || id === 'moon') return false;
  if (id === 'rahu' || id === 'ketu') return true;
  const dt = 6 * 3600000;
  const lon1 = planetSidereal(id, new Date(instant.getTime() - dt));
  const lon2 = planetSidereal(id, new Date(instant.getTime() + dt));
  return signedAngleDiff(lon2, lon1) < 0;
}

const PLANET_STEP_DAYS = {
  moon: 0.2,
  sun: 2,
  mercury: 1,
  venus: 2,
  mars: 4,
  jupiter: 10,
  saturn: 20,
  rahu: 20,
  ketu: 20,
};

function planetNakAt(id, ms) {
  const lon = planetSidereal(id, new Date(ms));
  return Math.floor(lon / NAKSHATRA_SPAN);
}

// Binary-search exact Nakshatra entry and exit/transition times (to 1-second accuracy)
export function findPlanetNakshatraWindow(id, instant) {
  const center = instant.getTime();
  const currentNak = planetNakAt(id, center);
  const stepMs = (PLANET_STEP_DAYS[id] ?? 2) * 86400000;
  const maxSteps = 200;

  function searchEdge(direction) {
    let inside = center;
    let outside = center + direction * stepMs;
    let steps = 0;
    while (planetNakAt(id, outside) === currentNak && steps < maxSteps) {
      inside = outside;
      outside += direction * stepMs;
      steps++;
    }
    if (steps >= maxSteps) return { time: null, otherNak: null };

    const otherNak = planetNakAt(id, outside);
    let lo = inside;
    let hi = outside;
    while (Math.abs(hi - lo) > 1000) {
      const mid = Math.round((lo + hi) / 2);
      if (planetNakAt(id, mid) === currentNak) lo = mid;
      else hi = mid;
    }
    return {
      time: new Date(direction > 0 ? Math.max(lo, hi) : Math.min(lo, hi)),
      otherNak,
    };
  }

  const prev = searchEdge(-1);
  const next = searchEdge(1);
  return {
    currentNak,
    prevNak: prev.otherNak,
    entry: prev.time,
    exit: next.time,
    nextNak: next.otherNak,
    retrograde: isPlanetRetrograde(id, instant),
  };
}

// Compute all 9 planets' exact Nakshatra transition windows for a given instant
export function computePlanetTransitions(snapshot) {
  return snapshot.planets.map(p => {
    const win = findPlanetNakshatraWindow(p.id, snapshot.instant);
    return {
      ...p,
      retrograde: win.retrograde,
      entry: win.entry,
      exit: win.exit,
      prevNakName: win.prevNak != null ? NAKSHATRAS[win.prevNak] : '—',
      nextNakName: win.nextNak != null ? NAKSHATRAS[win.nextNak] : '—',
    };
  });
}

// Find next/nearest exact Moon window for a 3-nakshatra span [firstNakIdx, firstNakIdx+1, firstNakIdx+2]
function findMoonThreeNakWindow(firstNakIdx, refInstant, isActive) {
  const startDeg = firstNakIdx * NAKSHATRA_SPAN;
  const endDeg = normalizeDeg((firstNakIdx + 3) * NAKSHATRA_SPAN);
  if (isActive) {
    const start = findMoonCrossing(startDeg, refInstant);
    const end = findMoonCrossing(endDeg, refInstant);
    return { start, end };
  }
  const refLon = moonSidereal(refInstant);
  let forwardDeg = normalizeDeg(startDeg - refLon);
  if (forwardDeg < 0.01) forwardDeg += 360;
  const approxStart = new Date(refInstant.getTime() + (forwardDeg / 13.176358) * 86400000);
  const start = findMoonCrossing(startDeg, approxStart);
  const approxEnd = new Date(start.getTime() + (3 * NAKSHATRA_SPAN / 13.176358) * 86400000);
  const end = findMoonCrossing(endDeg, approxEnd);
  return { start, end };
}

// Compute "တနင်္ဂနွေ အစီအရင် တစ်မျိုး" (9 planet groups of 3 nakshatras starting from sunNakIndex)
export function computeSunRitual(sunNakIndex, moonNakIndex, refInstant, includeAllWindows = false) {
  const relOffset = ((moonNakIndex - sunNakIndex) % 27 + 27) % 27;
  const activeGroupIndex = Math.floor(relOffset / 3);

  const groups = SUN_RITUAL_GROUPS.map((g, idx) => {
    const stars = [0, 1, 2].map(d => (sunNakIndex + g.offsetStart + d) % 27);
    const isActive = idx === activeGroupIndex;
    const win = (isActive || includeAllWindows)
      ? findMoonThreeNakWindow(stars[0], refInstant, isActive)
      : null;
    return {
      ...g,
      stars,
      starNames: stars.map(s => NAKSHATRAS[s]),
      isActive,
      moonStart: win?.start ?? null,
      moonEnd: win?.end ?? null,
    };
  });

  return {
    sunNakIndex,
    sunNakName: NAKSHATRAS[sunNakIndex],
    moonNakIndex,
    moonNakName: NAKSHATRAS[moonNakIndex],
    activeGroup: groups[activeGroupIndex],
    groups,
  };
}

const MALEFIC_IDS = new Set(['sun', 'saturn', 'mars', 'rahu', 'ketu']);

// Compute "တနင်္ဂနွေမှ ယူသော နက္ခတ်များ" (Chapter 22: Part 1, Part 2, Part 3)
export function computeSunDerivedNakshatras(sunNakIndex, moonNakIndex) {
  const rel = n => ((n - sunNakIndex) % 27 + 27) % 27;

  // Part 1: နှစ်ဖက်ကန်း (7), တစ်ဖက်ကန်း (8), နှစ်ဖက်မြင် (12)
  const blind2Offsets = [24, 25, 26, 0, 1, 2, 3];
  const blind1Offsets = [20, 21, 22, 23, 4, 5, 6, 7];
  const sight2Offsets = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

  const blind2Stars = blind2Offsets.map(o => (sunNakIndex + o) % 27);
  const blind1Stars = blind1Offsets.map(o => (sunNakIndex + o) % 27);
  const sight2Stars = sight2Offsets.map(o => (sunNakIndex + o) % 27);

  const mRel = rel(moonNakIndex);
  let part1Moon;
  if (blind2Offsets.includes(mRel)) {
    part1Moon = { code: 'blind2', label: 'နှစ်ဖက်ကန်း နက္ခတ်', tone: 'caution' };
  } else if (blind1Offsets.includes(mRel)) {
    part1Moon = { code: 'blind1', label: 'တစ်ဖက်ကန်း နက္ခတ်', tone: 'neutral' };
  } else {
    part1Moon = { code: 'sight2', label: 'နှစ်ဖက်မြင် နက္ခတ်', tone: 'good' };
  }

  // Part 2: သေနေသော (5), အသက်တစ်ဝက် (14), အသက်ရှင်သန်မှုအပြည့် (8)
  const deadOffsets = [26, 0, 1, 9, 18];
  const halfOffsets = [2, 3, 4, 5, 6, 7, 8, 19, 20, 21, 22, 23, 24, 25];
  const aliveOffsets = [10, 11, 12, 13, 14, 15, 16, 17];

  const deadStars = deadOffsets.map(o => (sunNakIndex + o) % 27);
  const halfStars = halfOffsets.map(o => (sunNakIndex + o) % 27);
  const aliveStars = aliveOffsets.map(o => (sunNakIndex + o) % 27);

  let part2Moon;
  if (deadOffsets.includes(mRel)) {
    part2Moon = { code: 'dead', label: 'သေနေသော နက္ခတ်', tone: 'caution' };
  } else if (halfOffsets.includes(mRel)) {
    part2Moon = { code: 'half', label: 'အသက်တစ်ဝက်ရှိသော နက္ခတ်', tone: 'neutral' };
  } else {
    part2Moon = { code: 'alive', label: 'အသက်ရှင်သန်မှု အားအပြည့် နက္ခတ်', tone: 'good' };
  }

  // Part 3 helper: ruler of any starIndex from sunNakIndex
  function rulerOf(starIndex) {
    const gIdx = Math.floor(rel(starIndex) / 3);
    const g = SUN_RITUAL_GROUPS[gIdx];
    return { ...g, isMalefic: MALEFIC_IDS.has(g.planetId) };
  }

  return {
    sunNakIndex,
    sunNakName: NAKSHATRAS[sunNakIndex],
    moonNakIndex,
    moonNakName: NAKSHATRAS[moonNakIndex],
    isRaviYoga: mRel === 3, // ၄ လုံးမြောက် (inclusive)
    part1: {
      moon: part1Moon,
      blind2: blind2Stars.map(i => ({ index: i, name: NAKSHATRAS[i] })),
      blind1: blind1Stars.map(i => ({ index: i, name: NAKSHATRAS[i] })),
      sight2: sight2Stars.map(i => ({ index: i, name: NAKSHATRAS[i] })),
    },
    part2: {
      moon: part2Moon,
      dead: deadStars.map(i => ({ index: i, name: NAKSHATRAS[i] })),
      half: halfStars.map(i => ({ index: i, name: NAKSHATRAS[i] })),
      alive: aliveStars.map(i => ({ index: i, name: NAKSHATRAS[i] })),
    },
    part3MoonRuler: rulerOf(moonNakIndex),
    rulerOf,
  };
}
