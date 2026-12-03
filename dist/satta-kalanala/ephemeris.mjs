import { Body, Ecliptic, EclipticGeoMoon, GeoVector, MakeTime, SunPosition } from './astronomy-engine.js';
import { NAKSHATRAS_28, NAKSHATRAS_27, PLANETS } from './satta-data.mjs';

const yangonFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Yangon',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23'
});

export function myanmarDateTime(instant = new Date()) {
  const parts = Object.fromEntries(
    yangonFmt.formatToParts(instant).map(({ type, value }) => [type, value])
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`;
}

export function formatMyanmarDisplay(instant) {
  const parts = Object.fromEntries(
    yangonFmt.formatToParts(instant).map(({ type, value }) => [type, value])
  );
  const h24 = Number(parts.hour);
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = String(h24 % 12 || 12).padStart(2, '0');
  return `${parts.day}/${parts.month}/${parts.year} · ${h12}:${parts.minute}:${parts.second} ${period} (MMT)`;
}

export function myanmarInstant(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value)) {
    throw new RangeError('ရက်စွဲနှင့် အချိန် မှန်ကန်စွာ ထည့်ပါ။');
  }
  const normalized = value.length === 16 ? value + ':00' : value;
  const civil = new Date(normalized + 'Z');
  if (!Number.isFinite(+civil) || civil.toISOString().slice(0, 19) !== normalized) {
    throw new RangeError('ရက်စွဲနှင့် အချိန်ကို ပြန်စစ်ပါ။');
  }
  // Myanmar Standard Time is UTC+06:30 (390 minutes)
  const probe = new Date(+civil - 390 * 60_000);
  if (myanmarDateTime(probe) === normalized) return probe;
  // Fallback for historical offsets
  const offsets = new Set();
  for (const days of [-1, 0, 1]) {
    const p = new Date(+civil + days * 86_400_000);
    offsets.add(Date.parse(myanmarDateTime(p) + 'Z') - +p);
  }
  const candidates = [...offsets]
    .map(offset => new Date(+civil - offset))
    .filter(date => myanmarDateTime(date) === normalized);
  if (candidates.length !== 1) {
    throw new RangeError('ရွေးထားသော မြန်မာစံတော်ချိန်ကို အတည်မပြုနိုင်ပါ။');
  }
  return candidates[0];
}

export function buildMyanmarInstantFromParts({ day, month, year, hour, minute, second, period }) {
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  const h = Number(hour);
  const min = Number(minute || 0);
  const sec = Number(second || 0);
  if (!Number.isInteger(y) || y < 1800 || y > 2200) throw new RangeError('ခုနှစ်ကို ၁၈၀၀ မှ ၂၂၀၀ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(m) || m < 1 || m > 12) throw new RangeError('လ ကို ၁ မှ ၁၂ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(d) || d < 1 || d > 31) throw new RangeError('ရက် ကို ၁ မှ ၃၁ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(h) || h < 1 || h > 12) throw new RangeError('နာရီ ကို ၁ မှ ၁၂ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(min) || min < 0 || min > 59) throw new RangeError('မိနစ် ကို ၀ မှ ၅၉ အတွင်း ထည့်ပါ။');
  if (!Number.isInteger(sec) || sec < 0 || sec > 59) throw new RangeError('စက္ကန့် ကို ၀ မှ ၅၉ အတွင်း ထည့်ပါ။');
  if (period !== 'AM' && period !== 'PM') throw new RangeError('AM သို့မဟုတ် PM ရွေးပါ။');

  let h24 = h % 12;
  if (period === 'PM') h24 += 12;
  const iso = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}T${String(h24).padStart(2, '0')}:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return myanmarInstant(iso);
}

const normalize = angle => ((angle % 360) + 360) % 360;

// Lahiri Ayanamsa approximation matching MinAstro
export function lahiriAyanamsa(instant) {
  const t = MakeTime(instant).tt / 36525;
  return 23.85675 + (5028.796195 * t + 1.1054348 * t ** 2) / 3600;
}

const ABHIJIT_START = 276 + 40 / 60;              // 276° 40' 00" (4th pada of Uttara Ashadha)
const ABHIJIT_END   = 280 + 53 / 60 + 20 / 3600;  // 280° 53' 20" (first 1/15 of Shravana)

export function starInfoFromLongitude(siderealLon) {
  const lon = normalize(siderealLon);
  const span27 = 360 / 27; // 13.333333...°
  const idx27 = Math.floor(lon / span27);
  const pada27 = Math.min(4, Math.floor(((lon - idx27 * span27) / span27) * 4) + 1);

  let idx28;
  let pada28;
  if (lon >= ABHIJIT_START && lon < ABHIJIT_END) {
    idx28 = 21; // အဘိဇိ
    const abhiSpan = ABHIJIT_END - ABHIJIT_START;
    pada28 = Math.min(4, Math.floor(((lon - ABHIJIT_START) / abhiSpan) * 4) + 1);
  } else {
    idx28 = idx27 + (idx27 >= 21 ? 1 : 0);
    pada28 = pada27;
  }

  const deg = Math.floor(lon);
  const minFloat = (lon - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = Math.floor((minFloat - min) * 60);

  return {
    longitude: lon,
    dms: `${deg}° ${String(min).padStart(2, '0')}' ${String(sec).padStart(2, '0')}"`,
    idx27,
    star27: NAKSHATRAS_27[idx27],
    pada27,
    idx28,
    star28: NAKSHATRAS_28[idx28],
    pada28
  };
}

const BODY_MAP = {
  mars: Body.Mars,
  mercury: Body.Mercury,
  jupiter: Body.Jupiter,
  venus: Body.Venus,
  saturn: Body.Saturn
};

export function calculatePlanetaryPositions(instant) {
  const time = MakeTime(instant);
  const t = time.tt / 36525;
  const ayanamsa = lahiriAyanamsa(instant);

  // Meeus Ch. 47 Mean Ascending Lunar Node (Rahu)
  const meanNode = 125.0445479 + t * (-1934.1362891 + t * (0.0020754 + t * (1 / 467441 - t / 60616000)));

  const rawLongitudes = {
    sun: SunPosition(time).elon,
    moon: EclipticGeoMoon(time).lon,
    mars: Ecliptic(GeoVector(BODY_MAP.mars, time, true)).elon,
    mercury: Ecliptic(GeoVector(BODY_MAP.mercury, time, true)).elon,
    jupiter: Ecliptic(GeoVector(BODY_MAP.jupiter, time, true)).elon,
    venus: Ecliptic(GeoVector(BODY_MAP.venus, time, true)).elon,
    saturn: Ecliptic(GeoVector(BODY_MAP.saturn, time, true)).elon,
    rahu: meanNode,
    ketu: meanNode + 180
  };

  const positions = {};
  for (const planet of PLANETS) {
    const sidereal = normalize(rawLongitudes[planet.id] - ayanamsa);
    positions[planet.id] = {
      planet,
      ...starInfoFromLongitude(sidereal)
    };
  }
  return {
    instant,
    ayanamsa,
    positions
  };
}

// One tithi spans 12 degrees of the Moon's elongation from the Sun.
export function tithiNumber({ sun, moon }) {
  return Math.floor(((moon.longitude - sun.longitude + 360) % 360) / 12) + 1;
}
