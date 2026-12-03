// သတ္တသလာက ကာလာနလစက် — အခြေခံဒေတာနှင့် ကျမ်းလာအဟောများ

export const NAKSHATRAS_28 = [
  { id: 0,  idx27: 0,  name: 'အဿဝဏီ',        short: 'အဿဝဏီ',   dir: 'north', axis: 'row', line: 1, side: 'left',   vedha: 10 },
  { id: 1,  idx27: 1,  name: 'ဘရဏီ',          short: 'ဘရဏီ',     dir: 'north', axis: 'row', line: 0, side: 'left',   vedha: 9  },
  { id: 2,  idx27: 2,  name: 'ကြတ္တိကာ',       short: 'ကြတ္တိကာ',  dir: 'east',  axis: 'col', line: 0, side: 'top',    vedha: 22 },
  { id: 3,  idx27: 3,  name: 'ရောဟဏီ',        short: 'ရောဟဏီ',   dir: 'east',  axis: 'col', line: 1, side: 'top',    vedha: 21 },
  { id: 4,  idx27: 4,  name: 'မိဂသီ',          short: 'မိဂသီ',     dir: 'east',  axis: 'col', line: 2, side: 'top',    vedha: 20 },
  { id: 5,  idx27: 5,  name: 'အဒြ',           short: 'အဒြ',      dir: 'east',  axis: 'col', line: 3, side: 'top',    vedha: 19 },
  { id: 6,  idx27: 6,  name: 'ပုဏ္ဏဖုသျှ',      short: 'ပုဏ္ဏဖုသျှ', dir: 'east',  axis: 'col', line: 4, side: 'top',    vedha: 18 },
  { id: 7,  idx27: 7,  name: 'ဖုသျှ',          short: 'ဖုသျှ',     dir: 'east',  axis: 'col', line: 5, side: 'top',    vedha: 17 },
  { id: 8,  idx27: 8,  name: 'အဿလိဿ',        short: 'အဿလိဿ',   dir: 'east',  axis: 'col', line: 6, side: 'top',    vedha: 16 },
  { id: 9,  idx27: 9,  name: 'မာဃ',           short: 'မာဃ',      dir: 'south', axis: 'row', line: 0, side: 'right',  vedha: 1  },
  { id: 10, idx27: 10, name: 'ပြုဗ္ဗာဖလဂုဏီ',   short: 'ပြုဗ္ဗာဖလဂုဏီ', dir: 'south', axis: 'row', line: 1, side: 'right',  vedha: 0  },
  { id: 11, idx27: 11, name: 'ဥတြဖလဂုဏီ',     short: 'ဥတြဖလဂုဏီ',   dir: 'south', axis: 'row', line: 2, side: 'right',  vedha: 27 },
  { id: 12, idx27: 12, name: 'ဟဿတ',          short: 'ဟဿတ',     dir: 'south', axis: 'row', line: 3, side: 'right',  vedha: 26 },
  { id: 13, idx27: 13, name: 'စိတြ',           short: 'စိတြ',      dir: 'south', axis: 'row', line: 4, side: 'right',  vedha: 25 },
  { id: 14, idx27: 14, name: 'သွာတိ',          short: 'သွာတိ',     dir: 'south', axis: 'row', line: 5, side: 'right',  vedha: 24 },
  { id: 15, idx27: 15, name: 'ဝိသာခါ',         short: 'ဝိသာခါ',    dir: 'south', axis: 'row', line: 6, side: 'right',  vedha: 23 },
  { id: 16, idx27: 16, name: 'အနုရာဓ',         short: 'အနုရာဓ',    dir: 'west',  axis: 'col', line: 6, side: 'bottom', vedha: 8  },
  { id: 17, idx27: 17, name: 'ဇေဋ္ဌ',          short: 'ဇေဋ္ဌ',     dir: 'west',  axis: 'col', line: 5, side: 'bottom', vedha: 7  },
  { id: 18, idx27: 18, name: 'မူလ',           short: 'မူလ',      dir: 'west',  axis: 'col', line: 4, side: 'bottom', vedha: 6  },
  { id: 19, idx27: 19, name: 'ပြုဗ္ဗာသာဠ်',      short: 'ပြုဗ္ဗာသာဠ်', dir: 'west',  axis: 'col', line: 3, side: 'bottom', vedha: 5  },
  { id: 20, idx27: 20, name: 'ဥတြာသာဠ်',       short: 'ဥတြာသာဠ်',  dir: 'west',  axis: 'col', line: 2, side: 'bottom', vedha: 4  },
  { id: 21, idx27: null, name: 'အဘိဇိ',        short: 'အဘိဇိ',     dir: 'west',  axis: 'col', line: 1, side: 'bottom', vedha: 3  },
  { id: 22, idx27: 21, name: 'သရဝဏ်',         short: 'သရဝဏ်',    dir: 'west',  axis: 'col', line: 0, side: 'bottom', vedha: 2  },
  { id: 23, idx27: 22, name: 'ဓနသိဒ္ဓိ',        short: 'ဓနသိဒ္ဓိ',   dir: 'north', axis: 'row', line: 6, side: 'left',   vedha: 15 },
  { id: 24, idx27: 23, name: 'သတ္တဘိသျှ',      short: 'သတ္တဘိသျှ', dir: 'north', axis: 'row', line: 5, side: 'left',   vedha: 14 },
  { id: 25, idx27: 24, name: 'ပြုဗ္ဗာဘဒြပိုဒ်',   short: 'ပြုဗ္ဗာဘဒြပိုဒ်', dir: 'north', axis: 'row', line: 4, side: 'left',   vedha: 13 },
  { id: 26, idx27: 25, name: 'ဥတြဘဒြပိုဒ်',     short: 'ဥတြဘဒြပိုဒ်',   dir: 'north', axis: 'row', line: 3, side: 'left',   vedha: 12 },
  { id: 27, idx27: 26, name: 'ရေဝတီ',         short: 'ရေဝတီ',    dir: 'north', axis: 'row', line: 2, side: 'left',   vedha: 11 }
];

export const NAKSHATRAS_27 = NAKSHATRAS_28.filter(n => n.idx27 !== null);

export const PLANETS = [
  { id: 'sun',     name: 'တနင်္ဂနွေ',   short: 'နွေ',  symbol: '☉', benefic: false, domain: 'ရုပ်ဝတ္ထုပိုင်း' },
  { id: 'moon',    name: 'တနင်္လာ',    short: 'လာ',   symbol: '☽', benefic: true,  domain: 'စိတ်ပိုင်း / နာမ်ပိုင်း (တောင်အရပ်)' },
  { id: 'mars',    name: 'အင်္ဂါ',      short: 'ဂါ',   symbol: '♂', benefic: false, domain: 'ရုပ်ဝတ္ထုပိုင်း' },
  { id: 'mercury', name: 'ဗုဒ္ဓဟူး',    short: 'ဟူး',  symbol: '☿', benefic: true,  domain: 'စိတ်ပိုင်း / နာမ်ပိုင်း (အရှေ့အရပ်)' },
  { id: 'jupiter', name: 'ကြာသပတေး', short: 'တေး',  symbol: '♃', benefic: true,  domain: 'စိတ်ပိုင်း / နာမ်ပိုင်း (မြောက်အရပ်)' },
  { id: 'venus',   name: 'သောကြာ',   short: 'ကြာ',  symbol: '♀', benefic: true,  domain: 'ရုပ်ဝတ္ထုပိုင်း' },
  { id: 'saturn',  name: 'စနေ',       short: 'နေ',   symbol: '♄', benefic: false, domain: 'စိတ်ပိုင်း / နာမ်ပိုင်း (အနောက်အရပ်)' },
  { id: 'rahu',    name: 'ရာဟု',      short: 'ဟု',   symbol: '☊', benefic: false, domain: 'ရုပ်နှင့်နာမ် ကူးလူးချိတ်ဆက်ပေးသူ' },
  { id: 'ketu',    name: 'ကိတ်',      short: 'ကိတ်', symbol: '☋', benefic: false, domain: 'ရုပ်နှင့်နာမ် နှစ်ပိုင်းလုံးမှ လွတ်မြောက်မှု' }
];

export const PLANET_MAP = Object.fromEntries(PLANETS.map(p => [p.id, p]));

// ပထမစနစ် — သတ္တသလာကစက် သီးသန့် စိုးမိုးဂြိုဟ် ၉ လုံး ဝေပုံကျ အဟော (တနင်္လာစီးနက္ခတ်မှ ၃ လုံးစီ)
export const SYSTEM1_RULES = [
  {
    group: 0,
    planetId: 'sun',
    planetName: 'တနင်္ဂနွေ',
    status: 'caution',
    statusLabel: 'သတိပြု',
    reading: 'စိုးရိမ်ပူပန်ရမယ်။',
    marketNote: 'မဝယ်သင့်သော / သတိပြုရမည့် အချိန်'
  },
  {
    group: 1,
    planetId: 'moon',
    planetName: 'တနင်္လာ',
    status: 'good',
    statusLabel: 'ကောင်းမွန်',
    reading: 'ချမ်းသာသုခ ရှိမယ်။ လာဘ် ရမယ်။',
    marketNote: 'ဝယ်သင့်သော / ကောင်းကျိုးပေးသော အချိန်'
  },
  {
    group: 2,
    planetId: 'mars',
    planetName: 'အင်္ဂါ',
    status: 'caution',
    statusLabel: 'သတိပြု',
    reading: 'ဘေးသင့်မယ်။ ပျက်စီးမယ်။',
    marketNote: 'မဝယ်သင့်သော / ရှောင်ကြဉ်ရမည့် အချိန်'
  },
  {
    group: 3,
    planetId: 'mercury',
    planetName: 'ဗုဒ္ဓဟူး',
    status: 'good',
    statusLabel: 'ကောင်းမွန်',
    reading: 'စီးပွားဖြစ်မယ်။',
    marketNote: 'ဝယ်သင့်သော / စီးပွားတိုးတက်မည့် အချိန်'
  },
  {
    group: 4,
    planetId: 'jupiter',
    planetName: 'ကြာသပတေး',
    status: 'good',
    statusLabel: 'ကောင်းမွန်',
    reading: 'စီးပွားဖြစ်မယ်။',
    marketNote: 'ဝယ်သင့်သော / စီးပွားတိုးတက်မည့် အချိန်'
  },
  {
    group: 5,
    planetId: 'venus',
    planetName: 'သောကြာ',
    status: 'good',
    statusLabel: 'ကောင်းမွန်',
    reading: 'စီးပွားဖြစ်မယ်။',
    marketNote: 'ဝယ်သင့်သော / စီးပွားတိုးတက်မည့် အချိန်'
  },
  {
    group: 6,
    planetId: 'saturn',
    planetName: 'စနေ',
    status: 'caution',
    statusLabel: 'သတိပြု',
    reading: 'ဘေးကြီးသင့်မယ်။',
    marketNote: 'မဝယ်သင့်သော / အထူးသတိပြုရမည့် အချိန်'
  },
  {
    group: 7,
    planetId: 'rahu',
    planetName: 'ရာဟု',
    status: 'caution',
    statusLabel: 'သတိပြု',
    reading: 'သဘောထား ကွဲလွဲမယ်။ ရန်/စစ် ဖြစ်မယ်။ အသတ်ခံရမယ်။',
    marketNote: 'မဝယ်သင့်သော / ပဋိပက္ခ သတိပြုရမည့် အချိန်'
  },
  {
    group: 8,
    planetId: 'ketu',
    planetName: 'ကိတ်',
    status: 'caution',
    statusLabel: 'သတိပြု',
    reading: 'သေမယ်။',
    marketNote: 'မဝယ်သင့်သော / အလွန်သတိပြုရမည့် အချိန်'
  }
];

// ဒုတိယစနစ် — အရပ်လေးမျက်နှာ စိုးမိုးဂြိုဟ်၊ ဓာတ်၊ ရာသီ နှင့် တရုတ်သတ္တဝါ
export const DIRECTIONS = {
  east: {
    id: 'east',
    name: 'အရှေ့အရပ်',
    rulerId: 'mercury',
    rulerName: 'ဗုဒ္ဓဟူးဂြိုဟ်',
    element: 'ပထဝီဓာတ်',
    season: 'နွေဦးပေါက်၊ မိုးဦးပေါက်ကဲ့သို့ ဥတုသုံးပါး၏ အကူးအစပ် ကာလ',
    guardian: 'နဂါး',
    rangeLabel: 'ကြတ္တိကာနက္ခတ်အစ အဿလိဿနက္ခတ်အဆုံး',
    starIds: [2, 3, 4, 5, 6, 7, 8],
    meaning: 'မိုးလေကဲ့သို့သော သဘာဝသတ္တိများကို စိုးမိုးသည်။ တန်ဖိုးရှိသော ပစ္စည်းများ၊ ရတနာများ ပေါ်ထွန်းခြင်း၊ ကမ္ဘာကို စတင်တည်ထောင်သော စွမ်းအားစုများ၊ အသက်ရှင်သန်မှု စွမ်းအားစုများ၊ ကောင်းကျိုးပြုသော မျှော်လင့်ချက်များနှင့် အကောင်းမြင်စိတ် ထွန်းကားခြင်းတို့နှင့် ဆိုင်သည်။'
  },
  south: {
    id: 'south',
    name: 'တောင်အရပ်',
    rulerId: 'moon',
    rulerName: 'တနင်္လာဂြိုဟ်',
    element: 'တေဇောဓာတ်',
    season: 'နွေရာသီ',
    guardian: 'ဇာမဏီငှက်',
    rangeLabel: 'မာဃနက္ခတ်အစ ဝိသာခါနက္ခတ်အဆုံး',
    starIds: [9, 10, 11, 12, 13, 14, 15],
    meaning: 'ယုံကြည်စိတ်ချရခြင်း၊ တာဝန်ယူနိုင်စွမ်း ရှိခြင်း၊ ကိုယ်ကျင့်သိက္ခာ ဖြောင့်မတ်တည်ကြည်ခြင်း၊ သံသရာခရီး အဆုံးမရှိခြင်း၊ တာဝန်ပြီးဆုံးသောကြောင့် ခရီးဆက်ခြင်းတို့ကို ဖော်ညွှန်းသည်။'
  },
  west: {
    id: 'west',
    name: 'အနောက်အရပ်',
    rulerId: 'saturn',
    rulerName: 'စနေဂြိုဟ်',
    element: 'ဝါယောဓာတ်',
    season: 'မိုးရာသီ',
    guardian: 'ကျားဖြူ',
    rangeLabel: 'အနုရာဓနက္ခတ်အစ သရဝဏ်နက္ခတ်အဆုံး (နက္ခတ် ၇ လုံး)',
    starIds: [16, 17, 18, 19, 20, 21, 22],
    meaning: 'စစ်မှုရေးရာ အားလုံး၊ ရာဇ အမှုအားလုံး၊ တရားမျှတခြင်း၊ သစ္စာ ကြီးမားခြင်း၊ အများကို ကာကွယ်စောင့်ရှောက်တတ်ခြင်း၊ ငြိမ်းချမ်းစေတတ်ခြင်း၊ ကြွယ်ဝစေတတ်ခြင်း၊ ပျော်ရွှင်စေတတ်ခြင်းတို့ကို စိုးမိုးပေးအပ်တတ်သည်။'
  },
  north: {
    id: 'north',
    name: 'မြောက်အရပ်',
    rulerId: 'jupiter',
    rulerName: 'ကြာသပတေးဂြိုဟ်',
    element: 'အာပေါဓာတ်',
    season: 'ဆောင်းရာသီ',
    guardian: 'လိပ်',
    rangeLabel: 'ဓနသိဒ္ဓိနက္ခတ်အစ ဘရဏီနက္ခတ်အဆုံး',
    starIds: [23, 24, 25, 26, 27, 0, 1],
    meaning: 'ချစ်ခြင်းမေတ္တာ၊ ဖွဲ့စည်းခြင်း၊ စုစည်းခြင်း၊ လက်ဆင့်ကမ်းခြင်း၊ မျိုးရိုးကို ထူထောင်ခြင်းတို့ကို ပေးသည်။ ကမ္ဘာလောကမှာ ရှိရှိသမျှ ရေအားလုံးကို စိုးမိုးသည်။'
  }
};

// နက္ခတ်ပိုင်ဂြိုဟ်နှင့် စီး/ထွင်းသောဂြိုဟ် မိတ်/ရန်/ဥဒါသိန် (Naisargika Maitri)
const FRIENDS = {
  sun:     ['moon', 'mars', 'jupiter'],
  moon:    ['sun', 'mercury'],
  mars:    ['sun', 'moon', 'jupiter'],
  mercury: ['sun', 'venus'],
  jupiter: ['sun', 'moon', 'mars'],
  venus:   ['mercury', 'saturn', 'rahu'],
  saturn:  ['mercury', 'venus', 'rahu'],
  rahu:    ['venus', 'saturn', 'mercury'],
  ketu:    ['mars', 'jupiter', 'sun']
};

const ENEMIES = {
  sun:     ['venus', 'saturn', 'rahu'],
  moon:    ['rahu', 'ketu'],
  mars:    ['mercury', 'rahu'],
  mercury: ['moon'],
  jupiter: ['mercury', 'venus'],
  venus:   ['sun', 'moon'],
  saturn:  ['sun', 'moon', 'mars'],
  rahu:    ['sun', 'moon', 'mars'],
  ketu:    ['moon', 'venus', 'saturn']
};

export function planetRelation(actorId, rulerId) {
  if (actorId === rulerId) return { type: 'self', label: 'မိမိပိုင်နယ်ပယ် (ကိုယ်ပိုင်)' };
  if (FRIENDS[actorId]?.includes(rulerId)) return { type: 'friend', label: 'မိတ်သဘော' };
  if (ENEMIES[actorId]?.includes(rulerId)) return { type: 'enemy', label: 'ရန်သဘော' };
  return { type: 'neutral', label: 'ဥဒါသိန် (အလယ်အလတ်)' };
}

export function getSystem1Rule(moonIdx27, targetIdx27) {
  if (targetIdx27 === null || targetIdx27 === undefined) {
    // Abhijit falls on the boundary of Uttara Ashadha (20) & Shravana (21); evaluate via Uttara Ashadha (20)
    const offset = (20 - moonIdx27 + 27) % 27;
    const group = Math.floor(offset / 3);
    return { ...SYSTEM1_RULES[group], offset, isAbhijit: true };
  }
  const offset = (targetIdx27 - moonIdx27 + 27) % 27;
  const group = Math.floor(offset / 3);
  return { ...SYSTEM1_RULES[group], offset, isAbhijit: false };
}

export function getSystem1Distribution(moonIdx27) {
  return SYSTEM1_RULES.map((rule, g) => {
    const stars = [0, 1, 2].map(k => {
      const idx27 = (moonIdx27 + g * 3 + k) % 27;
      return NAKSHATRAS_27[idx27];
    });
    return { ...rule, stars };
  });
}

export function vedhaPada(pada) {
  return 5 - pada;
}

export function myanmarDigits(value) {
  const digits = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];
  return String(value).replace(/\d/g, d => digits[Number(d)]);
}
