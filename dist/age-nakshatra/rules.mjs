// One zodiac sign spans nine padas. Each nakshatra spans four.
const starCount = 27;
const padasPerStar = 4;
export const cycleYears = starCount * padasPerStar;

const rashiElements = ['တေဇောဓာတ် (မီး)', 'ပထဝီဓာတ် (မြေ)', 'ဝါယောဓာတ် (လေ)', 'အာပေါဓာတ် (ရေ)'];
// The supplied nine-element table repeats after nine nakshatras.
const starElements = [
  'ပထဝီ', 'အာပေါ', 'တေဇော', 'ဝါယော', 'အာကာသ',
  'သည်းခြေ', 'ဓာတ်မီး', 'အာဟာရ', 'ဓာတ်ကြေ',
];

export function ageNakshatras(completedYears, birthStarIndex) {
  const starOffset = Math.floor(completedYears / padasPerStar) % starCount;
  const padaOffset = completedYears % padasPerStar;
  return [starOffset, (birthStarIndex + starOffset) % starCount].map(starIndex => {
    const rashiIndex = Math.floor((starIndex * padasPerStar + padaOffset) / 9);
    return {
      starIndex, pada: padaOffset + 1, rashiIndex,
      rashiElement: rashiElements[rashiIndex % rashiElements.length],
      starElement: starElements[starIndex % starElements.length],
    };
  });
}
