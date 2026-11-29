import '../ravana-samhita/ephemeris.js';
import { janmaAt, upagraha28At, suriyaSlot } from '../janma.js';
import { yatraNames } from '../star-information.js';
import { groups, relativeStarIndex } from './readings.mjs';

export const stars28 = [...yatraNames.slice(0, 21), 'အဘိဇိ', ...yatraNames.slice(21)];
// နက္ခတ်မှတ်စု အတွဲ ၂၊ အခန်း ၃၄၊ စာမျက်နှာ ၁၉၄။
export const planets = [
  ['sun', 'တနင်္ဂနွေ', 1], ['moon', 'တနင်္လာ', 2], ['mars', 'အင်္ဂါ', 20],
  ['mercury', 'ဗုဒ္ဓဟူး', 22], ['jupiter', 'ကြာသပတေး', 11], ['venus', 'သောကြာ', 17],
  ['saturn', 'စနေ', 26], ['rahu', 'ရာဟု', 1], ['ketu', 'ကိတ်', 8],
];
const roles = ['ဇနမ', 'ကမ္မ', 'သံဃာဋိက', 'သာမုဒါယိက', 'အာဓာန', 'ဝိနာသက'];

export function sixReadingRows(birthIndex) {
  return groups[0][1].map((ordinal, index) => [
    roles[index], yatraNames[relativeStarIndex(birthIndex, ordinal)],
  ]);
}

export function compareNameStars(birthIndex, nameIndex) {
  return [suriyaSlot(nameIndex, birthIndex) + 1, suriyaSlot(birthIndex, nameIndex) + 1];
}

export function planetPositions(instant) {
  const positions = globalThis.RAVANA_EPHEMERIS.planetaryStars(instant);
  return { ...positions, moon: upagraha28At(instant, true).index };
}

export function birthCycle28(instant) {
  const { index } = upagraha28At(instant, true);
  return stars28.map((_, offset) => stars28[(index + offset) % stars28.length]);
}

export function transitRows(instant, birthIndex, natalPositions) {
  const positions = planetPositions(instant);
  const positions27 = globalThis.RAVANA_EPHEMERIS.planetaryStars(instant, undefined, false);
  const moon27 = janmaAt(instant).index;
  return planets.map(([id, label]) => {
    const position = positions27[id];
    const zodiacIndex = id === 'moon' ? moon27 : position - Number(position > 21);
    return {
      label,
      natal: stars28[natalPositions[id]],
      transit: stars28[positions[id]],
      zodiacStar: yatraNames[zodiacIndex],
      ordinal: suriyaSlot(zodiacIndex, birthIndex) + 1,
    };
  });
}
