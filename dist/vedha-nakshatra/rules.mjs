// Supplied book table, in Ashwini-first order. Mrigashira has two partners.
const pairs = [
  [0, 17], [1, 16], [2, 15], [3, 14], [4, 13], [4, 22], [5, 21],
  [6, 20], [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23],
];

export const vedhaPartners = Array.from({ length: 27 }, () => []);
for (const [first, second] of pairs) {
  vedhaPartners[first].push(second);
  vedhaPartners[second].push(first);
}

export function hasVedha(first, second) {
  return vedhaPartners[first].includes(second);
}
