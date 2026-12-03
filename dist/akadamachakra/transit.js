// ကောဇာ တနင်္လာ နှင့် ကြာသပတေး ရာသီ တွက်ချက်မှု (Lahiri Ayanamsa · မြန်မာစံတော်ချိန်)
import { Body, Ecliptic, EclipticGeoMoon, GeoVector } from './astronomy-engine.js';
import { RASHIS, toMM } from './data.js';

const RASHI_SPAN = 30;
const AVG_MOON_DEG_PER_MS = 13.176358 / 86400000;

export function normalizeDeg(deg) {
  return ((deg % 360) + 360) % 360;
}

export function lahiriAyanamsa(instant) {
  const centuries = (instant.getTime() - Date.UTC(2000, 0, 1, 12)) / 3155760000000;
  return 23.85675 + (5028.796195 * centuries + 1.1054348 * centuries ** 2) / 3600;
}

export function moonSidereal(instant) {
  return normalizeDeg(EclipticGeoMoon(instant).lon - lahiriAyanamsa(instant));
}

export function jupiterSidereal(instant) {
  const trop = Ecliptic(GeoVector(Body.Jupiter, instant, true)).elon;
  return normalizeDeg(trop - lahiriAyanamsa(instant));
}

export function formatDMS(deg) {
  const totalSec = Math.round(deg * 3600);
  const d = Math.floor(totalSec / 3600);
  const rem = totalSec % 3600;
  const m = Math.floor(rem / 60);
  return toMM(`${d}° ${String(m).padStart(2, '0')}'`);
}

const mstPartsFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Yangon',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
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
  };
}

export function formatMyanmarDate(instant) {
  const p = mstParts(instant);
  return toMM(`${String(p.day).padStart(2, '0')}/${String(p.month).padStart(2, '0')}/${p.year}`);
}

export function formatMyanmarTime12(instant) {
  const p = mstParts(instant);
  const period = p.hour24 >= 12 ? 'PM' : 'AM';
  const h12 = p.hour24 % 12 || 12;
  return `${toMM(`${String(h12).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`)} ${period}`;
}

export function formatMyanmarDateTime(instant) {
  return `${formatMyanmarDate(instant)} · ${formatMyanmarTime12(instant)}`;
}

function signedAngleDiff(a, b) {
  let d = ((a - b) % 360 + 360) % 360;
  if (d >= 180) d -= 360;
  return d;
}

function findMoonCrossing(targetDeg, refInstant) {
  const target = normalizeDeg(targetDeg);
  const refLon = moonSidereal(refInstant);
  const diff = signedAngleDiff(target, refLon);
  let guess = refInstant.getTime() + diff / AVG_MOON_DEG_PER_MS;

  for (let i = 0; i < 4; i++) {
    const lon = moonSidereal(new Date(guess));
    const err = signedAngleDiff(target, lon);
    if (Math.abs(err) < 0.0001) break;
    guess += err / AVG_MOON_DEG_PER_MS;
  }

  let lo = guess - 30 * 60000;
  let hi = guess + 30 * 60000;
  while (signedAngleDiff(moonSidereal(new Date(lo)), target) > 0) lo -= 30 * 60000;
  while (signedAngleDiff(moonSidereal(new Date(hi)), target) < 0) hi += 30 * 60000;

  while (hi - lo > 60000) {
    const mid = Math.floor((lo + hi) / 2);
    if (signedAngleDiff(moonSidereal(new Date(mid)), target) < 0) lo = mid;
    else hi = mid;
  }
  return new Date(Math.round((lo + hi) / 2));
}

export function getCurrentTransits(now = new Date()) {
  const moonLon = moonSidereal(now);
  const moonRashiIndex = Math.floor(moonLon / RASHI_SPAN);
  const jupLon = jupiterSidereal(now);
  const jupRashiIndex = Math.floor(jupLon / RASHI_SPAN);

  return {
    now,
    moon: {
      lon: moonLon,
      rashiIndex: moonRashiIndex,
      rashi: RASHIS[moonRashiIndex],
      degInRashi: moonLon - moonRashiIndex * RASHI_SPAN,
    },
    jupiter: {
      lon: jupLon,
      rashiIndex: jupRashiIndex,
      rashi: RASHIS[jupRashiIndex],
      degInRashi: jupLon - jupRashiIndex * RASHI_SPAN,
    },
  };
}

/**
 * Find the current or next upcoming Moon transit window for a specific Rasi index (0..11).
 */
export function findNextMoonRashiWindow(rashiIndex, now = new Date()) {
  const startDeg = rashiIndex * RASHI_SPAN;
  const endDeg = normalizeDeg((rashiIndex + 1) * RASHI_SPAN);
  const curLon = moonSidereal(now);
  const curRashi = Math.floor(curLon / RASHI_SPAN);

  if (curRashi === rashiIndex) {
    const entry = findMoonCrossing(startDeg, new Date(now.getTime() - 24 * 3600000));
    const exit = findMoonCrossing(endDeg, new Date(now.getTime() + 24 * 3600000));
    return { activeNow: true, entry, exit };
  }

  // Forward angular distance to startDeg (0..360)
  const forwardDeg = normalizeDeg(startDeg - curLon);
  const approxEntry = new Date(now.getTime() + forwardDeg / AVG_MOON_DEG_PER_MS);
  const entry = findMoonCrossing(startDeg, approxEntry);
  const exit = findMoonCrossing(endDeg, new Date(entry.getTime() + 54 * 3600000));
  return { activeNow: false, entry, exit };
}
