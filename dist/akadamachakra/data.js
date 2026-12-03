// အ က ဍ မ စက် (A Ka Da Ma Chakra) — ကျမ်းပါ အချက်အလက်များ

export const MYANMAR_DIGITS = '၀၁၂၃၄၅၆၇၈၉';

export function toMM(value) {
  return String(value).replace(/[0-9]/g, (d) => MYANMAR_DIGITS[Number(d)]);
}

export const HOUSE_NAMES = [
  'တစ်တန့်',
  'နှစ်တန့်',
  'သုံးတန့်',
  'လေးတန့်',
  'ငါးတန့်',
  'ခြောက်တန့်',
  'ခုနစ်တန့်',
  'ရှစ်တန့်',
  'ကိုးတန့်',
  'ဆယ်တန့်',
  'ဆယ့်တစ်တန့်',
  'ဆယ့်နှစ်တန့်',
];

export const RASHIS = [
  {
    index: 0,
    num: 1,
    name: 'မိဿရာသီ',
    shortName: 'မိဿ',
    element: 'တေဇော',
    colorText: 'အနီရောင်',
    colorSwatch: '#dc2626',
    colorBg: '#fef2f2',
    colorBorder: '#fecaca',
    letters: [
      { id: 'r1_0', label: 'အ', value: 2 },
      { id: 'r1_1', label: 'က', value: 7 },
      { id: 'r1_2', label: 'ဍ', value: 4 },
      { id: 'r1_3', label: 'မ', value: 5 },
    ],
  },
  {
    index: 1,
    num: 2,
    name: 'ပြိဿရာသီ',
    shortName: 'ပြိဿ',
    element: 'ပထဝီ',
    colorText: 'အဝါရောင်',
    colorSwatch: '#eab308',
    colorBg: '#fefce8',
    colorBorder: '#fef08a',
    letters: [
      { id: 'r2_0', label: 'အာ', value: 3 },
      { id: 'r2_1', label: 'ခ', value: 6 },
      { id: 'r2_2', label: 'ဎ', value: 1 },
      { id: 'r2_3', label: 'ယ', value: 8 },
    ],
  },
  {
    index: 2,
    num: 3,
    name: 'မေထုန်ရာသီ',
    shortName: 'မေထုန်',
    element: 'ဝါယော',
    colorText: 'အပြာရောင်',
    colorSwatch: '#2563eb',
    colorBg: '#eff6ff',
    colorBorder: '#bfdbfe',
    letters: [
      { id: 'r3_0', label: 'အိ', value: 5 },
      { id: 'r3_1', label: 'ဂ', value: 4 },
      { id: 'r3_2', label: 'ဏ', value: 7 },
      { id: 'r3_3', label: 'ရ', value: 2 },
    ],
  },
  {
    index: 3,
    num: 4,
    name: 'ကရကဋ်ရာသီ',
    shortName: 'ကရကဋ်',
    element: 'အာပေါ',
    colorText: 'ပန်းရောင်',
    colorSwatch: '#ec4899',
    colorBg: '#fdf2f8',
    colorBorder: '#fbcfe8',
    letters: [
      { id: 'r4_0', label: 'အီ', value: 8 },
      { id: 'r4_1', label: 'ဃ', value: 1 },
      { id: 'r4_2', label: 'တ', value: 6 },
      { id: 'r4_3', label: 'လ', value: 3 },
    ],
  },
  {
    index: 4,
    num: 5,
    name: 'သိဟ်ရာသီ',
    shortName: 'သိဟ်',
    element: 'တေဇော',
    colorText: 'မိမိ ရိုးရာ ရေမြေ ယဉ်ကျေးမှုအလိုက် ကျက်သရေ မင်္ဂလာရှိသည်ဟု သတ်မှတ်ထားသော အရောင်များ အားလုံး',
    colorSwatch: 'linear-gradient(135deg, #f59e0b, #ef4444, #10b981, #3b82f6)',
    colorBg: '#fffbeb',
    colorBorder: '#fde68a',
    letters: [
      { id: 'r5_0', label: 'ဥ', value: 5 },
      { id: 'r5_1', label: 'င', value: 7 },
      { id: 'r5_2', label: 'ထ', value: 2 },
      { id: 'r5_3', label: 'ဝ', value: 4 },
    ],
  },
  {
    index: 5,
    num: 6,
    name: 'ကန်ရာသီ',
    shortName: 'ကန်',
    element: 'ပထဝီ',
    colorText: 'အပြာရောင်',
    colorSwatch: '#2563eb',
    colorBg: '#eff6ff',
    colorBorder: '#bfdbfe',
    letters: [
      { id: 'r6_0', label: 'ဥူ', value: 8 },
      { id: 'r6_1', label: 'စ', value: 3 },
      { id: 'r6_2', label: 'ဒ', value: 6 },
      { id: 'r6_3', label: 'ဂရှ', value: 1 },
    ],
  },
  {
    index: 6,
    num: 7,
    name: 'တူရာသီ',
    shortName: 'တူ',
    element: 'ဝါယော',
    colorText: 'အပြာရောင်',
    colorSwatch: '#2563eb',
    colorBg: '#eff6ff',
    colorBorder: '#bfdbfe',
    letters: [
      { id: 'r7_0', label: 'အေ', value: 2 },
      { id: 'r7_1', label: 'ဆ', value: 5 },
      { id: 'r7_2', label: 'ဓ', value: 4 },
      { id: 'r7_3', label: 'ပရှ', value: 7 },
    ],
  },
  {
    index: 7,
    num: 8,
    name: 'ဗြိစ္ဆာရာသီ',
    shortName: 'ဗြိစ္ဆာ',
    element: 'အာပေါ',
    colorText: 'အနီရောင်',
    colorSwatch: '#dc2626',
    colorBg: '#fef2f2',
    colorBorder: '#fecaca',
    letters: [
      { id: 'r8_0', label: 'အဲ', value: 3 },
      { id: 'r8_1', label: 'ဇ', value: 1 },
      { id: 'r8_2', label: 'န', value: 8 },
      { id: 'r8_3', label: 'သ', value: 6 },
    ],
  },
  {
    index: 8,
    num: 9,
    name: 'ဓနုရာသီ',
    shortName: 'ဓနု',
    element: 'တေဇော',
    colorText: 'အဝါရောင်',
    colorSwatch: '#eab308',
    colorBg: '#fefce8',
    colorBorder: '#fef08a',
    letters: [
      { id: 'r9_0', label: 'အို', value: 4 },
      { id: 'r9_1', label: 'ဈ', value: 5 },
      { id: 'r9_2', label: 'ပ', value: 2 },
      { id: 'r9_3', label: 'ဟ', value: 7 },
    ],
  },
  {
    index: 9,
    num: 10,
    name: 'မကာရရာသီ',
    shortName: 'မကာရ',
    element: 'ပထဝီ',
    colorText: 'အနက်',
    colorSwatch: '#1f2937',
    colorBg: '#f3f4f6',
    colorBorder: '#d1d5db',
    letters: [
      { id: 'r10_0', label: 'အောင်ဝ်', value: 1 },
      { id: 'r10_1', label: 'ည', value: 8 },
      { id: 'r10_2', label: 'ဖ', value: 3 },
      { id: 'r10_3', label: '(ချ)', value: 6 },
    ],
  },
  {
    index: 10,
    num: 11,
    name: 'ကုမ္ဘရာသီ',
    shortName: 'ကုမ္ဘ',
    element: 'ဝါယော',
    colorText: 'အပြာရောင်',
    colorSwatch: '#2563eb',
    colorBg: '#eff6ff',
    colorBorder: '#bfdbfe',
    letters: [
      { id: 'r11_0', label: 'အံ', value: 7 },
      { id: 'r11_1', label: 'ဋ', value: 2 },
      { id: 'r11_2', label: 'ဗ', value: 5 },
      { id: 'r11_3', label: '(တြ)', value: 4 },
    ],
  },
  {
    index: 11,
    num: 12,
    name: 'မိန်ရာသီ',
    shortName: 'မိန်',
    element: 'အာပေါ',
    colorText: 'အဝါရောင်နှင့် ထိုင်းမှိုင်းသော အရောင်များ',
    colorSwatch: 'linear-gradient(135deg, #ca8a04, #6b7280)',
    colorBg: '#fefce8',
    colorBorder: '#e5e7eb',
    letters: [
      { id: 'r12_0', label: 'အား', value: 6 },
      { id: 'r12_1', label: 'ဌ', value: 3 },
      { id: 'r12_2', label: 'ဘ', value: 8 },
      { id: 'r12_3', label: '(ဂျ)', value: 1 },
    ],
  },
];

// Flat lookup of all 48 letters by id
export const ALL_LETTERS = RASHIS.flatMap((r) =>
  r.letters.map((l) => ({
    ...l,
    rashiIndex: r.index,
    rashiName: r.name,
    rashiShort: r.shortName,
    element: r.element,
    colorText: r.colorText,
    colorSwatch: r.colorSwatch,
  }))
);

export const LETTER_BY_ID = Object.fromEntries(ALL_LETTERS.map((l) => [l.id, l]));

// ပထမအဆင့် — (၃) ဖြင့်စား အကြွင်းအဟောများ
export const REMAINDER_INFO = {
  1: {
    remainder: 1,
    remainderMM: '၁',
    gender: 'အဖို',
    category: 'ဇီဝ',
    fortune: 'လာဘ် ရခြင်း',
    realm: 'ကောင်းကင်',
    tone: 'good',
    badge: 'ဖိုဓာတ် · လာဘ်ရ',
    summary: 'ဖိုဓာတ်ရသော အမည်ဖြစ်ပြီး လာဘ်လာဘ ရရှိခြင်း၊ စီးပွားဥစ္စာ ဖြစ်ထွန်းခြင်းနှင့် ဇီဝ (သက်ရှိ) တို့၏ ကောင်းကျိုးကို ရရှိခြင်း သဘောဆောင်ပါသည်။',
  },
  2: {
    remainder: 2,
    remainderMM: '၂',
    gender: 'အမ',
    category: 'ဓာတု',
    fortune: 'လာဘ် မရခြင်း',
    realm: 'မြေအောက်',
    tone: 'neutral',
    badge: 'မဓာတ် · ဓာတု',
    summary: 'မဓာတ်ရသော အမည်ဖြစ်ပြီး ဓာတု (သတ္တု၊ မြေအောက်ပစ္စည်း၊ သက်မဲ့ဓာတ်) နှင့် ဆက်စပ်ကာ လာဘ်မရခြင်း သဘောဆောင်ပါသည်။',
  },
  0: {
    remainder: 0,
    remainderMM: '၀',
    gender: 'နပုန်း',
    category: 'မူလ',
    fortune: 'ဆုံးရှုံး ပျက်ပြားခြင်း',
    realm: 'မြေပေါ်',
    tone: 'caution',
    badge: 'နပုန်း · မူလ',
    summary: 'နပုန်းဓာတ်ရသော အမည်ဖြစ်ပြီး မူလ (မြေပေါ်ရှိ သစ်ပင်ပန်းမန်၊ မူလအခြေခံ) နှင့် ဆက်စပ်ကာ ဆုံးရှုံးပျက်ပြားခြင်း သဘောဆောင်ပါသည်။',
  },
};

// ဒုတိယအဆင့် — ရာသီထောက်ကြည့်ခြင်း (၁-၅-၉ ပထမ၊ ၂-၆-၁၀ ဒုတိယ၊ ၃-၇-၁၁ တတိယ၊ ၄-၈-၁၂ စတုတ္ထ)
export const QUADRANT_INFO = {
  1: {
    group: 1,
    title: 'ပထမရာသီ',
    housesText: '၁ တန့်၊ ၅ တန့်၊ ၉ တန့်',
    meaning: 'လိုရာ ပြီးမြောက်ခြင်း။',
    tone: 'good',
    pillText: 'လိုရာပြီးမြောက်',
  },
  2: {
    group: 2,
    title: 'ဒုတိယရာသီ',
    housesText: '၂ တန့်၊ ၆ တန့်၊ ၁၀ တန့်',
    meaning: 'လိုရာ အကျိုး ရရှိအောင် မိမိဘက်မှ ထိုက်သင့်သော ကံ၊ ဉာဏ်၊ လုံ့လ ဝီရိယ စိုက်ထုတ်ရခြင်း။',
    tone: 'neutral',
    pillText: 'လုံ့လစိုက်ထုတ်ရ',
  },
  3: {
    group: 3,
    title: 'တတိယရာသီ',
    housesText: '၃ တန့်၊ ၇ တန့်၊ ၁၁ တန့်',
    meaning: 'လိုရာ အကျိုး အလွန် လွယ်ကူစွာ ပြီးမြောက်ခြင်း။',
    tone: 'excellent',
    pillText: 'အလွန်လွယ်ကူစွာ ပြီးမြောက်',
  },
  4: {
    group: 4,
    title: 'စတုတ္ထရာသီ',
    housesText: '၄ တန့်၊ ၈ တန့်၊ ၁၂ တန့်',
    meaning: 'ရန်ဘက်ကျခြင်း။',
    tone: 'caution',
    pillText: 'ရန်ဘက်ကျ',
  },
};

export function getHouseCount(fromRashiIndex, toRashiIndex) {
  return ((toRashiIndex - fromRashiIndex) % 12 + 12) % 12 + 1;
}

export function getQuadrantForHouse(houseCount) {
  const q = ((houseCount - 1) % 4) + 1;
  return QUADRANT_INFO[q];
}

// စာအုပ်ပါ ဥပမာများ
export const BOOK_EXAMPLES = [
  {
    label: 'မင်းနိုင်',
    primary: 'မင်းနိုင်',
    target: '',
    note: 'မင်း (၅) + နိုင် (၈) = ၁၃ · အကြွင်း ၁ (အဖို/ဇီဝ/လာဘ်ရ) · မိဿ → ဗြိစ္ဆာ (၈ တန့်)',
  },
  {
    label: 'မင်းနိုင် × နက္ခတ်မှတ်စု',
    primary: 'မင်းနိုင်',
    target: 'နက္ခတ်မှတ်စု',
    note: 'မိဿ → ဗြိစ္ဆာ = ၈ တန့် (စတုတ္ထရာသီ) · နက္ခတ်မှတ်စု: ၈+၆+၅+၃ = ၂၂ (အကြွင်း ၁)',
  },
  {
    label: 'မင်းနိုင် × တနင်္ဂနွေ',
    primary: 'မင်းနိုင်',
    target: 'တနင်္ဂနွေ',
    note: 'တနင်္ဂနွေ: တ(၆)+န(၈)+ဂ(၄)+န(၈) = ၂၆ (အကြွင်း ၂) · မိဿ → ကရကဋ် = ၄ တန့် (စတုတ္ထရာသီ)',
  },
  {
    label: 'မင်းနိုင် × နှင်းဆီပန်း',
    primary: 'မင်းနိုင်',
    target: 'နှင်းဆီပန်း',
    note: 'ယတြာပစ္စည်း နှင်းဆီပန်းကို ဖို/မ/နပုန်းနှင့် ရာသီချိန်ဆရန်',
  },
];
