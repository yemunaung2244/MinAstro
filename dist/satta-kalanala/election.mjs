import { tithiNumber } from './ephemeris.mjs';
import { NAKSHATRAS_28, PLANETS, vedhaPada } from './satta-data.mjs';

// The eleven stars are listed in the same order as the supplied reference.
export const electionStars = [4, 12, 18, 9, 16, 27, 3, 14, 11, 20, 26]
  .map(id => NAKSHATRAS_28[id]);

export function electionSnapshot(positions) {
  const { moon } = positions;
  const tithi = tithiNumber(positions);
  const contacts = PLANETS.filter(planet => planet.id !== 'moon').flatMap(planet => {
    const position = positions[planet.id];
    if (!position) return [];
    if (position.idx28 === moon.idx28) return [{ planet, type: 'စီး', pada: position.pada28 }];
    if (position.star28.vedha === moon.idx28) return [{ planet, type: 'ထွင်း', pada: vedhaPada(position.pada28) }];
    return [];
  });
  return {
    tithi,
    rikta: [4, 9, 14].includes((tithi - 1) % 15 + 1),
    listed: electionStars.some(star => star.id === moon.idx28),
    contacts,
    malefic: contacts.some(({ planet }) => !planet.benefic),
    beneficFirstPada: moon.pada28 === 1 && contacts.some(({ planet }) => planet.benefic)
  };
}
