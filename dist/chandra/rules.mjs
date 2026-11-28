import { computeLattaSnapshot } from '../latta.js';

const arms = 'အရည်အချင်း အစွမ်းအစ အလွန်ကောင်းမယ်။';
const guda = 'ကျက်သရေ မင်္ဂလာ အလွန် ကြီးမားမယ်။';
const feet = 'အပူသောက မရှိ၊ ငြိမ်းချမ်းမယ်။';

const parts = [
  ['ဦးခေါင်း', 3, 'စီးပွားဥစ္စာ ဖြစ်ထွန်းမယ်။'],
  ['မျက်နှာ', 3, guda],
  ['ညာဘက်လက်', 3, arms],
  ['ဘယ်ဘက်လက်', 3, arms],
  ['ရင်ဘတ်', 3, 'အလွန် ကောင်းမြတ်တယ်။'],
  ['ဝမ်းဗိုက်', 3, 'လမ်းခရီးမှာ သေမယ်။'],
  ['ဂုဒ · ညာဘက်ခြမ်း', 1, guda],
  ['ဂုဒ · ဘယ်ဘက်ခြမ်း', 1, guda],
  ['ဂုဒ · စအို', 1, guda],
  ['ညာဘက်ခြေ', 3, feet],
  ['ဘယ်ဘက်ခြေ', 3, feet],
];

export function chandraRegions(anchor) {
  let offset = 0;
  return parts.map(([name, count, reading]) => {
    const start = offset;
    offset += count;
    return { name, reading, start, stars: Array.from({ length: count }, (_, i) => (anchor + start + i) % 27) };
  });
}

// တနင်္ဂနွေ အစီအရင် တစ်မျိုး (Sun's nakshatra + 9 groups of 3 nakshatras)
export const sunRitualDefs = [
  {
    id: 'sun',
    ruler: 'တနင်္ဂနွေဂြိုဟ်',
    purpose: 'အပူသောကတွေကနေ ကင်းလွတ်ငြိမ်းဖို့၊ စီးပွားပျက်တော့မယ့် ဘေးကနေ ကင်းငြိမ်းဖို့ ဆောင်ရွက်နိုင်ပါတယ်။',
  },
  {
    id: 'mercury',
    ruler: 'ဗုဒ္ဓဟူးဂြိုဟ်',
    purpose: 'ပညာရေးဆိုင်ရာ တိုးတက်ခြင်းများအတွက်၊ ပညာဉာဏ် တိုးတက်ပွင့်လင်းခြင်း ဆောင်ရွက်နိုင်ပါတယ်။',
  },
  {
    id: 'venus',
    ruler: 'သောကြာဂြိုဟ်',
    purpose: 'ချမ်းသာကြွယ်ဝဖို့၊ မိသားစု စည်းလုံးချစ်ခင်ဖို့၊ လောကီသုခ အားလုံးအတွက် ဆောင်ရွက်နိုင်ပါတယ်။',
  },
  {
    id: 'saturn',
    ruler: 'စနေဂြိုဟ်',
    purpose: 'မင်းအစိုးရဘေးကနေ ကင်းငြိမ်းဖို့၊ စီးပွားပျက်တဲ့ ဘေးကနေ ကင်းငြိမ်းဖို့၊ ကြွေးဆပ်နိုင်ဖို့ ဆောင်ရွက်နိုင်ပါတယ်။',
  },
  {
    id: 'moon',
    ruler: 'တနင်္လာဂြိုဟ်',
    purpose: 'အကျိုးအမြတ် ကောင်းစွာ ရဖို့၊ စီးပွားဥစ္စာ အထူးတိုးတက်ဖို့ ဆောင်ရွက်နိုင်ပါတယ်။',
  },
  {
    id: 'mars',
    ruler: 'အင်္ဂါဂြိုဟ်',
    purpose: 'မီးဘေးက ကင်းလွတ်ငြိမ်းဖို့၊ ကြွေးဆပ်နိုင်ဖို့ ဆောင်ရွက်နိုင်ပါတယ်။',
  },
  {
    id: 'jupiter',
    ruler: 'ကြာသပတေးဂြိုဟ်',
    purpose: 'ရနိုင်ခက်သော မည်သည့်အရာကိုမဆို ရဖို့၊ မိမိလိုရာဆန္ဒ ပြည့်ဝဖို့၊ မင်းအစိုးရဆိုင်ရာ ကောင်းကျိုးဟူသမျှ၊ သုခချမ်းသာ ကျက်သရေမင်္ဂလာဟူသမျှအတွက် ဆောင်ရွက်နိုင်ပါတယ်။',
  },
  {
    id: 'rahu',
    ruler: 'ရာဟုဂြိုဟ်',
    purpose: 'အစာရေစာ ငတ်မွတ်မှု ဘေးကနေ ကင်းလွတ်ငြိမ်းဖို့၊ ရာဇဒဏ်သင့်ထားတာတွေကနေ ကင်းလွတ်ငြိမ်းဖို့၊ စီးပွားဥစ္စာ ပျက်သုဉ်းမှု ဘေးကနေ ကင်းငြိမ်းဖို့၊ ပျက်သုဉ်းပြီးသော စီးပွားဥစ္စာများ ပြန်လည်ရရှိလာဖို့ ဆောင်ရွက်နိုင်ပါတယ်။',
  },
  {
    id: 'ketu',
    ruler: 'ကိတ်ဂြိုဟ်',
    purpose: 'အစာရေစာ ငတ်မွတ်မှု ဘေးကနေ ကင်းလွတ်ငြိမ်းဖို့၊ ရာဇဒဏ်သင့်ထားတာတွေကနေ ကင်းလွတ်ငြိမ်းဖို့၊ စီးပွားဥစ္စာ ပျက်သုဉ်းမှု ဘေးကနေ ကင်းငြိမ်းဖို့၊ ပျက်သုဉ်းပြီးသော စီးပွားဥစ္စာများ ပြန်လည်ရရှိလာဖို့ ဆောင်ရွက်နိုင်ပါတယ်။',
  },
];

export function sunRitualChart(sunIndex, moonIndex) {
  const groups = sunRitualDefs.map((def, idx) => ({
    ...def,
    start: idx * 3,
    stars: [0, 1, 2].map(offset => (sunIndex + idx * 3 + offset) % 27),
  }));
  const activeGroup = groups.find(g => g.stars.includes(moonIndex)) ?? groups[0];
  return { sunIndex, moonIndex, groups, activeGroup };
}

// Find upcoming nakshatra changes for 9 planets over `days` from `startInstant`.
export function findPlanetNakshatraChanges(startInstant, days = 30, planetFilter = 'all') {
  const startMs = startInstant.getTime();
  const endMs = startMs + days * 86400000;
  const stepHours = days <= 7 ? 3 : days <= 30 ? 6 : 12;
  const stepMs = stepHours * 3600000;

  const snapAt = (ms) => computeLattaSnapshot(new Date(ms)).planets;
  let prevMs = startMs;
  let prevPlanets = snapAt(prevMs);
  const events = [];

  function refineIngress(planetIdx, loMs, hiMs, fromStar) {
    let lo = loMs;
    let hi = hiMs;
    while (hi - lo > 60000) {
      const mid = Math.floor((lo + hi) / 2);
      const star = snapAt(mid)[planetIdx].starIndex;
      if (star === fromStar) lo = mid;
      else hi = mid;
    }
    return hi;
  }

  for (let ms = startMs + stepMs; ms <= endMs + stepMs; ms += stepMs) {
    const curMs = Math.min(ms, endMs);
    const curPlanets = snapAt(curMs);
    for (let i = 0; i < curPlanets.length; i++) {
      const p = curPlanets[i];
      if (planetFilter !== 'all' && p.id !== planetFilter) continue;
      const fromStar = prevPlanets[i].starIndex;
      const toStar = p.starIndex;
      if (toStar !== fromStar) {
        const changeMs = refineIngress(i, prevMs, curMs, fromStar);
        events.push({
          id: p.id,
          name: p.name,
          retrograde: p.retrograde,
          fromStar,
          toStar,
          instant: new Date(changeMs),
        });
      }
    }
    prevMs = curMs;
    prevPlanets = curPlanets;
    if (curMs >= endMs) break;
  }

  events.sort((a, b) => a.instant.getTime() - b.instant.getTime());
  return events;
}
