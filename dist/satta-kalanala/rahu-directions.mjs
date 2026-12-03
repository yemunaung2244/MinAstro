import { Body, Observer, SearchRiseSet } from './astronomy-engine.js';
import { myanmarMonth } from './myanmar-calendar.js';
import { DIRECTIONS } from './satta-data.mjs';

// 8-direction clockwise ring (0=North .. 7=NW)
export const COMPASS_8 = [
  { id: 'north',     name: 'မြောက်အရပ်',     short: 'မြောက်',     deg: 0   },
  { id: 'northeast', name: 'အရှေ့မြောက်အရပ်', short: 'အရှေ့မြောက်', deg: 45  },
  { id: 'east',      name: 'အရှေ့အရပ်',      short: 'အရှေ့',      deg: 90  },
  { id: 'southeast', name: 'အရှေ့တောင်အရပ်',  short: 'အရှေ့တောင်',  deg: 135 },
  { id: 'south',     name: 'တောင်အရပ်',      short: 'တောင်',      deg: 180 },
  { id: 'southwest', name: 'အနောက်တောင်အရပ်', short: 'အနောက်တောင်', deg: 225 },
  { id: 'west',      name: 'အနောက်အရပ်',     short: 'အနောက်',     deg: 270 },
  { id: 'northwest', name: 'အနောက်မြောက်အရပ်', short: 'အနောက်မြောက်', deg: 315 }
];

const DIR_INDEX = Object.fromEntries(COMPASS_8.map((d, i) => [d.id, i]));
export const DIR_MAP = Object.fromEntries(COMPASS_8.map(d => [d.id, d]));

// Keep Rahu on your RIGHT (+90°) or at your BACK (+180°)
export function facingOptionsForRahu(rahuDirId) {
  const idx = DIR_INDEX[rahuDirId];
  const faceToPutOnRight = COMPASS_8[(idx - 2 + 8) % 8];
  const faceToPutAtBack  = COMPASS_8[(idx + 4) % 8];
  return {
    rahuDir: COMPASS_8[idx],
    faceRight: faceToPutOnRight, // ညာဘက်မှာ ရာဟုထားရန် မျက်နှာမူရမည့်အရပ်
    faceBack: faceToPutAtBack    // ကျောဘက်မှာ ရာဟုထားရန် မျက်နှာမူရမည့်အရပ်
  };
}

// 12 Sidereal Rashis (0=Aries .. 11=Pisces)
export const RASHIS = [
  { id: 0,  name: 'မိဿ',   rahuDir: 'east'  },
  { id: 1,  name: 'ပြိဿ',  rahuDir: 'south' },
  { id: 2,  name: 'မေထုန်', rahuDir: 'west'  },
  { id: 3,  name: 'ကရကဋ်', rahuDir: 'north' },
  { id: 4,  name: 'သိဟ်',   rahuDir: 'east'  },
  { id: 5,  name: 'ကန်',    rahuDir: 'south' },
  { id: 6,  name: 'တူ',     rahuDir: 'west'  },
  { id: 7,  name: 'ဗြိစ္ဆာ',  rahuDir: 'north' },
  { id: 8,  name: 'ဓနု',    rahuDir: 'east'  },
  { id: 9,  name: 'မကာရ',  rahuDir: 'south' },
  { id: 10, name: 'ကုမ်',   rahuDir: 'west'  },
  { id: 11, name: 'မိန်',   rahuDir: 'north' }
];

export function rashiRahuFromSunLon(siderealSunLon) {
  const rashiIdx = Math.floor((((siderealSunLon % 360) + 360) % 360) / 30);
  const rashi = RASHIS[rashiIdx];
  return {
    rashi,
    ...facingOptionsForRahu(rashi.rahuDir)
  };
}

export function pakshaRahu(sunLon, moonLon) {
  const diff = (((moonLon - sunLon) % 360) + 360) % 360;
  const isWaxing = diff < 180; // လဆန်းပက္ခ
  const dirIds = isWaxing ? ['west', 'south'] : ['east', 'north'];
  return {
    isWaxing,
    pakshaName: isWaxing ? 'လဆန်းပက္ခ' : 'လပြည့်ကျော်ပက္ခ',
    tithiNumber: Math.floor(diff / 12) + 1,
    dirIds,
    options: dirIds.map(id => facingOptionsForRahu(id))
  };
}

export const DINA_RAHU_DIRS = [
  'east',      // 1. ပထမအပုံ - အရှေ့
  'northwest', // 2. ဒုတိယအပုံ - အနောက်မြောက်
  'south',     // 3. တတိယအပုံ - တောင်
  'northeast', // 4. စတုတ္ထအပုံ - အရှေ့မြောက်
  'west',      // 5. ပဉ္စမအပုံ - အနောက်
  'southeast', // 6. ဆဋ္ဌမအပုံ - အရှေ့တောင်
  'north',     // 7. သတ္တမအပုံ - မြောက်
  'southwest'  // 8. အဋ္ဌမအပုံ - အနောက်တောင်
];

export const NISHA_RAHU_DIRS = [
  'west',      // 1. ပထမအပုံ - အနောက်
  'southeast', // 2. ဒုတိယအပုံ - အရှေ့တောင်
  'north',     // 3. တတိယအပုံ - မြောက်
  'southwest', // 4. စတုတ္ထအပုံ - အနောက်တောင်
  'east',      // 5. ပဉ္စမအပုံ - အရှေ့
  'northwest', // 6. ဆဋ္ဌမအပုံ - အနောက်မြောက်
  'south',     // 7. သတ္တမအပုံ - တောင်
  'northeast'  // 8. အဋ္ဌမအပုံ - အရှေ့မြောက်
];

export const PART_NAMES = [
  'ပထမအပုံ (၁)', 'ဒုတိယအပုံ (၂)', 'တတိယအပုံ (၃)', 'စတုတ္ထအပုံ (၄)',
  'ပဉ္စမအပုံ (၅)', 'ဆဋ္ဌမအပုံ (၆)', 'သတ္တမအပုံ (၇)', 'အဋ္ဌမအပုံ (၈)'
];

const yangonDateFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Yangon', year: 'numeric', month: '2-digit', day: '2-digit'
});
const yangonTimeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Yangon', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});

export function formatShortTimeMMT(date) {
  const parts = Object.fromEntries(yangonTimeFmt.formatToParts(date).map(p => [p.type, p.value]));
  const h24 = Number(parts.hour);
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = String(h24 % 12 || 12).padStart(2, '0');
  return `${h12}:${parts.minute}:${parts.second} ${period}`;
}

// Compute solar day window (sunrise -> sunset -> next sunrise) for instant & location
export function computeSolarDayWindow(instant, latitude = 16.8409, longitude = 96.1735) {
  const observer = new Observer(latitude, longitude, 0);
  // Find most recent sunrise <= instant
  const prevSunrise = SearchRiseSet(Body.Sun, observer, +1, instant, -1.5);
  const sunrise = prevSunrise ? prevSunrise.date : new Date(instant.getTime() - 6 * 3600_000);
  // Find sunset after sunrise
  const nextSunset = SearchRiseSet(Body.Sun, observer, -1, sunrise, +1.5);
  const sunset = nextSunset ? nextSunset.date : new Date(sunrise.getTime() + 12 * 3600_000);
  // Find next sunrise after sunset
  const nextSunriseSearch = SearchRiseSet(Body.Sun, observer, +1, sunset, +1.5);
  const nextSunrise = nextSunriseSearch ? nextSunriseSearch.date : new Date(sunrise.getTime() + 24 * 3600_000);

  const isDay = instant >= sunrise && instant < sunset;
  const start = isDay ? sunrise : sunset;
  const end = isDay ? sunset : nextSunrise;
  const durationMs = end.getTime() - start.getTime();
  const partMs = durationMs / 8;
  const dirs = isDay ? DINA_RAHU_DIRS : NISHA_RAHU_DIRS;

  const slots = dirs.map((dirId, i) => {
    const slotStart = new Date(start.getTime() + i * partMs);
    const slotEnd = new Date(start.getTime() + (i + 1) * partMs);
    const active = instant >= slotStart && instant < slotEnd;
    return {
      index: i,
      label: PART_NAMES[i],
      start: slotStart,
      end: slotEnd,
      startText: formatShortTimeMMT(slotStart),
      endText: formatShortTimeMMT(slotEnd),
      active,
      ...facingOptionsForRahu(dirId)
    };
  });

  const activeSlot = slots.find(s => s.active) || slots[0];
  return {
    sunrise,
    sunset,
    nextSunrise,
    isDay,
    periodTitle: isDay ? 'ဒိန ရာဟု (နေ့ပိုင်း ၈ ပုံ)' : 'နိသျှား ရာဟု (ညပိုင်း ၈ ပုံ)',
    slots,
    activeSlot
  };
}

// Separate System (Image 4): Myanmar Month Rahu + Astrological Weekday Rahu
const MM_MONTH_INFO = {
  9:  { name: 'နတ်တော်',       dir: 'east'  },
  10: { name: 'ပြာသို',        dir: 'east'  },
  11: { name: 'တပို့တွဲ',       dir: 'east'  },
  12: { name: 'တပေါင်း',       dir: 'south' },
  1:  { name: 'တန်ခူး',        dir: 'south' },
  13: { name: 'နှောင်းတန်ခူး',   dir: 'south' },
  2:  { name: 'ကဆုန်',        dir: 'south' },
  14: { name: 'နှောင်းကဆုန်',   dir: 'south' },
  3:  { name: 'နယုန်',         dir: 'west'  },
  0:  { name: 'ပထမဝါဆို',     dir: 'west'  },
  4:  { name: 'ဝါဆို',         dir: 'west'  },
  5:  { name: 'ဝါခေါင်',       dir: 'west'  },
  6:  { name: 'တော်သလင်း',     dir: 'north' },
  7:  { name: 'သီတင်းကျွတ်',    dir: 'north' },
  8:  { name: 'တန်ဆောင်မုန်း',  dir: 'north' }
};

// Astrological weekday (0=Sun .. 6=Sat)
const WEEKDAY_RAHU = [
  { dow: 0, name: 'တနင်္ဂနွေနေ့',   dir: 'east'  },
  { dow: 1, name: 'တနင်္လာနေ့',    dir: 'south' },
  { dow: 2, name: 'အင်္ဂါနေ့',      dir: 'west'  },
  { dow: 3, name: 'ဗုဒ္ဓဟူးနေ့',    dir: 'north' },
  { dow: 4, name: 'ကြာသပတေးနေ့',  dir: 'east'  },
  { dow: 5, name: 'သောကြာနေ့',    dir: 'south' },
  { dow: 6, name: 'စနေနေ့',       dir: 'north' }
];

export function separateMonthAndWeekdayRahu(instant, sunriseDate) {
  // Astrological day starts at sunrise (so date of sunriseDate in Yangon defines the astrological day!)
  const astroDateStr = yangonDateFmt.format(sunriseDate);
  const mm = myanmarMonth(astroDateStr);
  const monthInfo = MM_MONTH_INFO[mm.mm] || { name: 'မြန်မာလ', dir: 'east' };
  const monthRahu = {
    monthName: monthInfo.name,
    myanmarYear: mm.my,
    myanmarDay: mm.md,
    ...facingOptionsForRahu(monthInfo.dir)
  };

  // Day of week of sunriseDate in Yangon
  const [y, m, d] = astroDateStr.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const wdInfo = WEEKDAY_RAHU[dow];
  const weekdayRahu = {
    weekdayName: wdInfo.name,
    astroDateStr,
    ...facingOptionsForRahu(wdInfo.dir)
  };

  const aligned = monthRahu.rahuDir.id === weekdayRahu.rahuDir.id;
  return { monthRahu, weekdayRahu, aligned };
}

export function sattaSalakaRahu(rahuPos, sunPos) {
  const dirId = rahuPos.star28.dir;
  const sunDirId = sunPos.star28.dir;
  return {
    rahuStar: rahuPos.star28,
    rahuDirInfo: DIRECTIONS[dirId],
    sunStar: sunPos.star28,
    sunDirInfo: DIRECTIONS[sunDirId],
    ...facingOptionsForRahu(dirId)
  };
}
