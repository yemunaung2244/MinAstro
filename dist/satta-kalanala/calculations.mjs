import { Body, EclipticGeoMoon, MakeTime, Observer, SearchRiseSet, SunPosition } from './astronomy-engine.js';

export const stars = [
  'အဿဝဏီ', 'ဘရဏီ', 'ကြတ္တိကာ', 'ရောဟဏီ', 'မိဂသီ', 'အဒြ', 'ပုဏ္ဏဖုသျှ', 'ဖုသျှ',
  'အဿလိဿ', 'မာဃ', 'ပြုဗ္ဗဖလဂုဏီ', 'ဥတ္တရဖလဂုဏီ', 'ဟဿတ', 'စိတြ', 'သွာတိ', 'ဝိသာခါ',
  'အနုရာဓ', 'ဇေဋ္ဌ', 'မူလ', 'ပြုဗ္ဗာသာဠ်', 'ဥတ္တရာသာဠ်', 'အဘိဇိ', 'သရဝဏ်',
  'ဓနသိဒ္ဓိ', 'သတ္တဘိသျှ', 'ပြုဗ္ဗဘဒြပိုဒ်', 'ဥတ္တရဘဒြပိုဒ်', 'ရေဝတီ'
];
export const directions = [
  { key: 'east', label: 'အရှေ့' }, { key: 'south', label: 'တောင်' },
  { key: 'west', label: 'အနောက်' }, { key: 'north', label: 'မြောက်' }
];

const day = 86400000;
const offsetMs = 390 * 60000;

export const myanmarTime = instant => new Date(+instant + offsetMs).toISOString().slice(0, 16);
export const myanmarInstant = value => new Date(value + '+06:30');

export function starIndex(longitude) {
  const angle = ((longitude % 360) + 360) % 360;
  if (angle >= 276 + 40/60 && angle < 280 + 53/60 + 20/3600) return 21;
  const index = Math.floor(angle * 27 / 360);
  return index + Number(index >= 21);
}

export function calculateStars(instant) {
  const time = MakeTime(instant);
  const centuries = time.tt / 36525;
  const lahiri = 23.85675 + (5028.796195 * centuries + 1.1054348 * centuries ** 2) / 3600;
  return {
    sun: starIndex(SunPosition(time).elon - lahiri),
    moon: starIndex(EclipticGeoMoon(time).lon - lahiri)
  };
}

export const directionOf = star => Math.floor((star - 2 + stars.length) % stars.length / 7);

export function facingDirections(burning) {
  return {
    back: directions[(burning + 2) % 4],
    right: directions[(burning + 3) % 4],
    left: directions[(burning + 1) % 4]
  };
}

export function travelPeriods(instant, latitude, longitude) {
  const observer = new Observer(latitude, longitude, 0);
  const search = (direction, start, days) =>
    SearchRiseSet(Body.Sun, observer, direction, start, days)?.date;
  const solarOffset = longitude * day / 360;
  const midnight = new Date(Math.floor((+instant + solarOffset) / day) * day - solarOffset);
  const sunrise = search(1, midnight, 1);
  const sunset = sunrise && search(-1, sunrise, 1);
  const nextSunrise = sunset && search(1, sunset, 1);
  const previousSunset = sunrise && search(-1, sunrise, -1);
  if (!sunrise || !sunset || !nextSunrise || !previousSunset) return null;

  const divide = (start, end, labels, kind) => labels.map((direction, index) => ({
    kind, index, direction,
    start: new Date(+start + (end - start) * index / 3),
    end: new Date(+start + (end - start) * (index + 1) / 3)
  }));
  const night = [directions[2], null, null];
  return [
    ...(instant < sunrise ? divide(previousSunset, sunrise, night, 'ည') : []),
    ...divide(sunrise, sunset, [directions[3], directions[0], directions[1]], 'နေ့'),
    ...divide(sunset, nextSunrise, night, 'ည')
  ].filter(period => period.end - period.start < day);
}
