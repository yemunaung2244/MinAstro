import { Body, Ecliptic, EclipticGeoMoon, GeoVector, SunPosition } from '../astronomy-engine.js';
import { RASHIS, NAKSHATRAS, PLANETS, SUN_RITUAL_GROUPS } from './data.js';

const NAKSHATRA_SPAN = 360 / 27;
const RASHI_SPAN = 30;
const MYANMAR_DIGITS = '၀၁၂၃၄၅၆၇၈၉';

export function toMM(value) {
  return String(value).replace(/[0-9]/g, d => MYANMAR_DIGITS[Number(d)]);
}

export function normalizeDeg(deg) {
  return ((deg % 360) + 360) % 360;
}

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

export function formatDMS(deg) {
  const totalSec = Math.round(deg * 3600);
  const d = Math.floor(totalSec / 3600);
  const rem = totalSec % 3600;
  const m = Math.floor(rem / 60);
  const s = rem % 60;
  return toMM(`${d}° ${String(m).padStart(2, '0')}' ${String(s).padStart(2, '0')}"`);
}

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

export function formatRange(start, end) {
  const sp = mstParts(start);
  const ep = mstParts(end);
  const sameDay = sp.year === ep.year && sp.month === ep.month && sp.day === ep.day;
  if (sameDay) {
    return `${formatMyanmarDate(start)} · ${formatMyanmarTime12(start)} – ${formatMyanmarTime12(end)}`;
  }
  return `${formatMyanmarDateTime(start)} – ${formatMyanmarDateTime(end)}`;
}

function signedAngleDiff(a, b) {
  let d = ((a - b) % 360 + 360) % 360;
  if (d >= 180) d -= 360;
  return d;
}

export function findMoonCrossing(targetDeg, refInstant) {
  const target = normalizeDeg(targetDeg);
  const refLon = moonSidereal(refInstant);
  const diff = signedAngleDiff(target, refLon);
  const avgDegPerMs = 13.176358 / 86400000;
  let guess = refInstant.getTime() + diff / avgDegPerMs;

  for (let i = 0; i < 4; i++) {
    const lon = moonSidereal(new Date(guess));
    const err = signedAngleDiff(target, lon);
    if (Math.abs(err) < 0.00001) break;
    guess += err / avgDegPerMs;
  }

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

export function isPlanetRetrograde(id, instant) {
  if (id === 'sun' || id === 'moon') return false;
  if (id === 'rahu' || id === 'ketu') return true;
  const dt = 6 * 3600000;
  const lon1 = planetSidereal(id, new Date(instant.getTime() - dt));
  const lon2 = planetSidereal(id, new Date(instant.getTime() + dt));
  return signedAngleDiff(lon2, lon1) < 0;
}

const PLANET_STEP_DAYS = {
  moon: 0.2, sun: 2, mercury: 1, venus: 2, mars: 4, jupiter: 10, saturn: 20, rahu: 20, ketu: 20,
};

function planetNakAt(id, ms) {
  return Math.floor(planetSidereal(id, new Date(ms)) / NAKSHATRA_SPAN);
}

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

export function computeSnapshot(instant) {
  const planets = PLANETS.map(p => {
    const lon = planetSidereal(p.id, instant);
    const rashiIndex = Math.floor(lon / RASHI_SPAN);
    const degInRashi = lon - rashiIndex * RASHI_SPAN;
    const nakIndex = Math.floor(lon / NAKSHATRA_SPAN);
    const degInNak = lon - nakIndex * NAKSHATRA_SPAN;
    const pada = Math.min(4, Math.floor(degInNak / (NAKSHATRA_SPAN / 4)) + 1);
    return {
      ...p,
      lon,
      rashiIndex,
      rashiName: RASHIS[rashiIndex],
      degInRashi,
      nakIndex,
      nakName: NAKSHATRAS[nakIndex],
      pada,
      degInNak,
    };
  });

  const sun = planets[0];
  const moon = planets[1];
  const sunWin = findPlanetNakshatraWindow('sun', instant);
  const moonWin = findPlanetNakshatraWindow('moon', instant);

  return {
    instant,
    sun: { ...sun, entry: sunWin.entry, exit: sunWin.exit, nextNakName: sunWin.nextNak != null ? NAKSHATRAS[sunWin.nextNak] : '—' },
    moon: { ...moon, entry: moonWin.entry, exit: moonWin.exit, nextNakName: moonWin.nextNak != null ? NAKSHATRAS[moonWin.nextNak] : '—' },
    planets,
  };
}

export function computePlanetTransitions(snapshot) {
  return snapshot.planets.map(p => {
    const win = findPlanetNakshatraWindow(p.id, snapshot.instant);
    return {
      ...p,
      retrograde: win.retrograde,
      entry: win.entry,
      exit: win.exit,
      nextNakName: win.nextNak != null ? NAKSHATRAS[win.nextNak] : '—',
    };
  });
}

function findMoonThreeNakWindow(firstNakIdx, refInstant, isActive) {
  const startDeg = firstNakIdx * NAKSHATRA_SPAN;
  const endDeg = normalizeDeg((firstNakIdx + 3) * NAKSHATRA_SPAN);
  if (isActive) {
    return {
      start: findMoonCrossing(startDeg, refInstant),
      end: findMoonCrossing(endDeg, refInstant),
    };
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

export function computeSunDerivedNakshatras(sunNakIndex, moonNakIndex) {
  const rel = n => ((n - sunNakIndex) % 27 + 27) % 27;

  const blind2Offsets = [24, 25, 26, 0, 1, 2, 3];
  const blind1Offsets = [20, 21, 22, 23, 4, 5, 6, 7];
  const sight2Offsets = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

  const mRel = rel(moonNakIndex);
  let part1Moon;
  if (blind2Offsets.includes(mRel)) part1Moon = { code: 'blind2', label: 'နှစ်ဖက်ကန်း နက္ခတ်', tone: 'caution' };
  else if (blind1Offsets.includes(mRel)) part1Moon = { code: 'blind1', label: 'တစ်ဖက်ကန်း နက္ခတ်', tone: 'neutral' };
  else part1Moon = { code: 'sight2', label: 'နှစ်ဖက်မြင် နက္ခတ်', tone: 'good' };

  const deadOffsets = [26, 0, 1, 9, 18];
  const halfOffsets = [2, 3, 4, 5, 6, 7, 8, 19, 20, 21, 22, 23, 24, 25];
  const aliveOffsets = [10, 11, 12, 13, 14, 15, 16, 17];

  let part2Moon;
  if (deadOffsets.includes(mRel)) part2Moon = { code: 'dead', label: 'သေနေသော နက္ခတ်', tone: 'caution' };
  else if (halfOffsets.includes(mRel)) part2Moon = { code: 'half', label: 'အသက်တစ်ဝက်ရှိသော နက္ခတ်', tone: 'neutral' };
  else part2Moon = { code: 'alive', label: 'အသက်ရှင်သန်မှု အားအပြည့် နက္ခတ်', tone: 'good' };

  function rulerOf(starIndex) {
    return SUN_RITUAL_GROUPS[Math.floor(rel(starIndex) / 3)];
  }

  return {
    sunNakIndex,
    sunNakName: NAKSHATRAS[sunNakIndex],
    moonNakIndex,
    moonNakName: NAKSHATRAS[moonNakIndex],
    isRaviYoga: mRel === 3,
    part1: {
      moon: part1Moon,
      blind2: blind2Offsets.map(o => ({ index: (sunNakIndex + o) % 27, name: NAKSHATRAS[(sunNakIndex + o) % 27] })),
      blind1: blind1Offsets.map(o => ({ index: (sunNakIndex + o) % 27, name: NAKSHATRAS[(sunNakIndex + o) % 27] })),
      sight2: sight2Offsets.map(o => ({ index: (sunNakIndex + o) % 27, name: NAKSHATRAS[(sunNakIndex + o) % 27] })),
    },
    part2: {
      moon: part2Moon,
      dead: deadOffsets.map(o => ({ index: (sunNakIndex + o) % 27, name: NAKSHATRAS[(sunNakIndex + o) % 27] })),
      half: halfOffsets.map(o => ({ index: (sunNakIndex + o) % 27, name: NAKSHATRAS[(sunNakIndex + o) % 27] })),
      alive: aliveOffsets.map(o => ({ index: (sunNakIndex + o) % 27, name: NAKSHATRAS[(sunNakIndex + o) % 27] })),
    },
    part3MoonRuler: rulerOf(moonNakIndex),
    rulerOf,
  };
}
