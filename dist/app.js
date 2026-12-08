import { readSavedCharts, savedBirth, savedBirthStarLabel, savedChartKey } from './saved-chart-input.js';
import { weekdays, yatraNames, yatraDescriptions, yatra2Descriptions, yatra3Descriptions, yatra4Descriptions, yatra5Descriptions, yatra7Title, yatra7Descriptions, yatra8Title, yatra8Groups, yatra8Descriptions, bookExtraSectionsByIndex, PARIYAYA_SECTION_TITLE, buildPariyayaViewer, connectStarInformation } from './star-information.js';
import { myanmarMonth } from './myanmar-calendar.js';
import { akhaIntervals, akhaMonths, akhaRashis, akhaSourceReading, akhaTimeDivisions } from './akha.js';
import { dailyPanchang, karanaName, panchangAt, tithiName, yogaNames } from './panchang.js';
import { upagraha28At, guruNakshatraAt, natalAscendant, janmaAt, myanmarBirthInstant, solarNakshatraAt, solarNakshatraWindow, suriyaSlot } from './janma.js';
import { foodTitle, foodDescriptions } from './yatra-food.js';
import { catalogs, getRuler, myanmarUtcOffset, nadikaPractices, solarTimes, toMinutes, windowsFor } from './nadika.js';
import { yatra6Title, yatra6Descriptions } from './yatra6.js';
import { tripatakiPlanetNames, tripatakiSingleReadings, tripatakiDoubleReadings, tripatakiTripleReadings, tripatakiChakraRoles, tripatakiCombinationReadings, ketuPatakiHouses, guruChakraHouses, ketuChakraGridHouses, tripatakiForAge, runningAgeAt } from './tripataki.js';
import { wishSelfDirections, wishBlessingDirections, wishDirectionForNakshatra } from './wish-direction.js';
import { lattaPlanetDefs, sunLattaOccupantReadings, computeLattaSnapshot, evaluateLattaOnStar } from './latta.js';
import { evaluateDashaYogaAt } from './dasha-yoga.js';
import { evaluateNatalJamitra, evaluateTransitJamitra, rashiNames } from './jamitra.js';
import { meinmamyatGridOrder, meinmamyatPairs, evaluateMeinmamyatAt, findMeinmamyatPair, pairsForStar } from './meinmamyat.js';
import { computeSnapshot as computeJanma6Snapshot } from './nakshatra-angaphala/ephemeris.js';
import { evaluateJanma6Upagraha, JANMA6_INTRO, JANMA6_ROLES, UPAGRAHA_LIST, JANMA6_UPA_READINGS } from './nakshatra-angaphala/janma6-upagraha-data.js';

const byId = (id) => document.getElementById(id);
const effectText = (name, effect) => {
  const practice = nadikaPractices.get(name);
  return practice ? effect + '\n\n' + practice : effect;
};
const planetName = (number) => weekdays[number - 1] + 'ဂြိုဟ်';

const nadikaPlanetItems = {
  1: {
    name: 'တနင်္ဂနွေဂြိုဟ် (သူရိယ)',
    subtitle: 'အာဏာ၊ ဘုန်းတန်ခိုး၊ အလင်းရောင်နှင့် ဦးဆောင်မှုကို စိုးမိုးသော ဂြိုဟ်',
    categories: [
      ['အရောင်အဆင်း', 'အနီရောင်၊ ကြေးနီရောင်၊ ရွှေဝါရောင်၊ လိမ္မော်ရောင်'],
      ['ရတနာ နှင့် သတ္တု', 'ပတ္တမြား၊ ရွှေ၊ ကြေးနီ'],
      ['အစားအစာ နှင့် ကောက်ပဲသီးနှံ', 'ဂျုံ၊ ထန်းလျက်၊ ပျားရည်၊ ချင်း၊ ငရုတ်ကောင်း၊ အပူစာများ'],
      ['အပင် နှင့် ပန်းများ', 'အုန်းပင်၊ ဥသျှစ်ပင်၊ ဧကရာဇ်ပင်၊ အနီရောင်ပန်းများ၊ ပဒုမ္မာကြာနီ'],
      ['အရသာ နှင့် ဓာတ်', 'စပ်သောအရသာ · တေဇောဓာတ် (မီးဓာတ်)'],
      ['အရပ်မျက်နှာ နှင့် နေရာ', 'အရှေ့မြောက်အရပ် (အရှေ့အရပ်) · အစိုးရရုံး၊ နန်းတော်၊ ဘုရားကျောင်း၊ တောင်ကုန်း၊ နေရောင်ထိုးရာနေရာ'],
      ['ပစ္စည်းအသုံးအဆောင် နှင့် လုပ်ငန်း', 'မီးအလင်းရောင်၊ လျှပ်စစ်ပစ္စည်း၊ ဆေးဝါး၊ ရွှေထည်၊ အုပ်ချုပ်ရေး/ရာထူးဆိုင်ရာ ပစ္စည်းများ၊ သစ်သားအမာ'],
      ['တိရစ္ဆာန် နှင့် ကိုယ်ခန္ဓာ', 'ဂဠုန်၊ ခြင်္သေ့၊ သမင်၊ မြင်း · နှလုံး၊ မျက်စိ၊ ဦးခေါင်း၊ အရိုး'],
    ],
  },
  2: {
    name: 'တနင်္လာဂြိုဟ် (စန္ဒြ)',
    subtitle: 'စိတ်နှလုံး၊ အေးချမ်းမှု၊ ရေဓာတ်နှင့် မိခင်မေတ္တာကို စိုးမိုးသော ဂြိုဟ်',
    categories: [
      ['အရောင်အဆင်း', 'အဖြူရောင်၊ ငွေရောင်၊ ပုလဲရောင်၊ နို့နှစ်ရောင်'],
      ['ရတနာ နှင့် သတ္တု', 'ပုလဲ၊ လကျောက် (Moonstone)၊ ငွေသတ္တု'],
      ['အစားအစာ နှင့် ကောက်ပဲသီးနှံ', 'ဆန်၊ စပါး၊ နို့နှင့် နို့ထွက်ပစ္စည်းများ၊ ရေ၊ ငါး/ပုစွန်၊ သကြား၊ ကြံ၊ အအေးစာများ'],
      ['အပင် နှင့် ပန်းများ', 'ကံ့ကော်ပင်၊ ကြာဖြူပန်း၊ စံပယ်ပန်း၊ ငွေပန်း၊ ရေပေါက်ပင်များ၊ ကြံပင်'],
      ['အရသာ နှင့် ဓာတ်', 'ငန်သောအရသာ (ချိုအေး) · အာပေါဓာတ် (ရေဓာတ်)'],
      ['အရပ်မျက်နှာ နှင့် နေရာ', 'အရှေ့အရပ် (အနောက်မြောက်) · မြစ်၊ ချောင်း၊ ကန်၊ ပင်လယ်၊ ရေတွင်း၊ ရေချိုးခန်း၊ စားသောက်ဆိုင်'],
      ['ပစ္စည်းအသုံးအဆောင် နှင့် လုပ်ငန်း', 'အရည်/အချိုရည်၊ ရေသန့်၊ အဝတ်အထည်အဖြူ၊ ငွေထည်၊ ခရု/ကမာ၊ ဟိုတယ်နှင့် ခရီးသွားလုပ်ငန်း'],
      ['တိရစ္ဆာန် နှင့် ကိုယ်ခန္ဓာ', 'ကျား၊ ရေနေသတ္တဝါများ၊ ငါး၊ ခရု · စိတ်၊ သွေးရည်ကြည်၊ အဆုတ်၊ ရင်သား၊ ဘယ်ဘက်မျက်စိ'],
    ],
  },
  3: {
    name: 'အင်္ဂါဂြိုဟ် (ဘုမ္မ)',
    subtitle: 'သတ္တိ၊ ခွန်အား၊ စက်မှုလက်မှုနှင့် မြေယာကို စိုးမိုးသော ဂြိုဟ်',
    categories: [
      ['အရောင်အဆင်း', 'ကြက်သွေးရောင်၊ အနီရင့်ရောင်၊ သန္တာရောင်'],
      ['ရတနာ နှင့် သတ္တု', 'သန္တာကျောက်၊ ကြေးနီ၊ သံမဏိ'],
      ['အစားအစာ နှင့် ကောက်ပဲသီးနှံ', 'ပဲစင်းငုံ၊ ပဲနီလေး၊ ငရုတ်သီး၊ ကြက်သွန်ဖြူ၊ ဟင်းခတ်အမွှေးအကြိုင် အစပ်များ'],
      ['အပင် နှင့် ပန်းများ', 'ဇီးပင်၊ ဆူးရှိသောအပင်များ၊ စံကားနီပန်း၊ နှင်းဆီနီ၊ ဆေးဖက်ဝင်အပူပင်များ'],
      ['အရသာ နှင့် ဓာတ်', 'ခါးသောအရသာ (စပ်) · တေဇောဓာတ် (မီးဓာတ်)'],
      ['အရပ်မျက်နှာ နှင့် နေရာ', 'အရှေ့တောင်အရပ် (တောင်အရပ်) · မီးဖိုချောင်၊ စက်ရုံ၊ ပန်းပဲဖို၊ စစ်တပ်၊ မြေယာ/ခြံဝင်း'],
      ['ပစ္စည်းအသုံးအဆောင် နှင့် လုပ်ငန်း', 'လက်နက်၊ ဓား/ကတ်ကြေး၊ စက်ကိရိယာ၊ အုတ်/သဲ/ကျောက်၊ အိမ်ခြံမြေ၊ ခွဲစိတ်ကိရိယာ၊ ယာဉ်စက်ပစ္စည်း'],
      ['တိရစ္ဆာန် နှင့် ကိုယ်ခန္ဓာ', 'ခြင်္သေ့၊ သိုး၊ ဆိတ်၊ ခွေး · သွေး၊ ကြွက်သား၊ ရိုးတွင်းခြင်ဆီ၊ ခွန်အား'],
    ],
  },
  4: {
    name: 'ဗုဒ္ဓဟူးဂြိုဟ် (ဗုဓ)',
    subtitle: 'ဉာဏ်ပညာ၊ ဆက်သွယ်ရေး၊ စာပေနှင့် ကုန်သွယ်မှုကို စိုးမိုးသော ဂြိုဟ်',
    categories: [
      ['အရောင်အဆင်း', 'အစိမ်းရောင်၊ မြစိမ်းရောင်'],
      ['ရတနာ နှင့် သတ္တု', 'မြကျောက်၊ ကျောက်စိမ်း၊ ကြေးဝါ၊ ပြဒါး/သတ္တုစပ်'],
      ['အစားအစာ နှင့် ကောက်ပဲသီးနှံ', 'ပဲတီစိမ်း၊ ပဲအမျိုးမျိုး၊ ဟင်းသီးဟင်းရွက်စိမ်းများ'],
      ['အပင် နှင့် ပန်းများ', 'ရွက်လှပင်၊ လက်ဖက်ပင်၊ ရေတမာ၊ ဝါးပင်၊ အစိမ်းရောင်အရွက်လှအပင်များ'],
      ['အရသာ နှင့် ဓာတ်', 'အရသာစုံ (ရောနှောအရသာ) · ပထဝီဓာတ် (မြေဓာတ်)'],
      ['အရပ်မျက်နှာ နှင့် နေရာ', 'တောင်အရပ် (မြောက်အရပ်) · စာသင်ကျောင်း၊ စာကြည့်တိုက်၊ ဈေး၊ ကုန်တိုက်၊ ဆက်သွယ်ရေးရုံး'],
      ['ပစ္စည်းအသုံးအဆောင် နှင့် လုပ်ငန်း', 'စာအုပ်၊ စာရေးကိရိယာ၊ ဖုန်း/ကွန်ပျူတာ၊ ငွေစာရင်း၊ ပုံနှိပ်လုပ်ငန်း၊ ကုန်သွယ်ရေးနှင့် ပွဲစားလုပ်ငန်း'],
      ['တိရစ္ဆာန် နှင့် ကိုယ်ခန္ဓာ', 'ဆင် (အစွယ်ရှိ)၊ ကြက်တူရွေး၊ ငှက်များ · အရေပြား၊ အာရုံကြော၊ လျှာ၊ စကားပြောအင်္ဂါ'],
    ],
  },
  5: {
    name: 'ကြာသပတေးဂြိုဟ် (ဂုရု)',
    subtitle: 'ပညာဉာဏ်၊ တရားဓမ္မ၊ ဥစ္စာကြွယ်ဝမှုနှင့် ကုသိုလ်ကံကို စိုးမိုးသော ဂြိုဟ်',
    categories: [
      ['အရောင်အဆင်း', 'အဝါရောင်၊ ရွှေရောင်၊ သင်္ကန်းရောင်'],
      ['ရတနာ နှင့် သတ္တု', 'ဥဿဖရား (Yellow Sapphire)၊ ရွှေ'],
      ['အစားအစာ နှင့် ကောက်ပဲသီးနှံ', 'ကုလားပဲ၊ ထောပတ်၊ ပဲဝါ၊ သစ်သီးချိုများ (ငှက်ပျော၊ သရက်)၊ နနွင်း'],
      ['အပင် နှင့် ပန်းများ', 'မေမြို့ပန်း၊ ပိတောက်ပင်၊ ဗောဓိညောင်ပင်၊ ပိန္နဲပင်၊ အဝါရောင်ပန်းများ'],
      ['အရသာ နှင့် ဓာတ်', 'ချိုသောအရသာ · အာကာသဓာတ်'],
      ['အရပ်မျက်နှာ နှင့် နေရာ', 'အနောက်အရပ် (အရှေ့မြောက်) · ဘုရားကျောင်းကန်၊ ဘုန်းကြီးကျောင်း၊ တက္ကသိုလ်၊ တရားရုံး၊ ဘဏ်/ငွေတိုက်'],
      ['ပစ္စည်းအသုံးအဆောင် နှင့် လုပ်ငန်း', 'ကျမ်းစာအုပ်၊ သင်္ကန်းပရိက္ခရာ၊ ဘဏ္ဍာငွေကြေး၊ ပညာရေး/ဥပဒေ/အကြံပေးလုပ်ငန်း၊ ရွှေငွေရတနာ'],
      ['တိရစ္ဆာန် နှင့် ကိုယ်ခန္ဓာ', 'ကြွက်၊ ဆင်၊ မြင်း · အသည်း၊ အဆီဓာတ်၊ နား၊ ပေါင်'],
    ],
  },
  6: {
    name: 'သောကြာဂြိုဟ် (သုကြ)',
    subtitle: 'အလှအပ၊ အနုပညာ၊ ချစ်ခြင်းမေတ္တာနှင့် ဇိမ်ခံပစ္စည်းများကို စိုးမိုးသော ဂြိုဟ်',
    categories: [
      ['အရောင်အဆင်း', 'အဖြူတောက်ပရောင်၊ ပန်းရောင်၊ အပြာနုရောင်၊ စုံလင်တောက်ပသောအရောင်များ'],
      ['ရတနာ နှင့် သတ္တု', 'စိန်၊ ငွေဖြူ၊ ပလက်တီနမ်'],
      ['အစားအစာ နှင့် ကောက်ပဲသီးနှံ', 'ပဲကြီး/ပဲဖြူ၊ သကြား၊ မုန့်ချိုမျိုးစုံ၊ သစ်သီးဖျော်ရည်၊ ချိုချဉ်အရသာရှိသော အစားအစာများ'],
      ['အပင် နှင့် ပန်းများ', 'သပြေပင်၊ သီးပင်စားပင်များ၊ စံပယ်/နှင်းဆီ စသည့် မွှေးကြိုင်သောပန်းများ'],
      ['အရသာ နှင့် ဓာတ်', 'ချဉ်သောအရသာ · အာပေါဓာတ် (ရေဓာတ်)'],
      ['အရပ်မျက်နှာ နှင့် နေရာ', 'မြောက်အရပ် (အရှေ့တောင်) · အလှပြင်ဆိုင်၊ ဇာတ်ရုံ/ရုပ်ရှင်ရုံ၊ ပန်းခြံ၊ ဖက်ရှင်ဆိုင်၊ အိပ်ခန်း'],
      ['ပစ္စည်းအသုံးအဆောင် နှင့် လုပ်ငန်း', 'အလှကုန်၊ ရေမွှေး၊ ပိုးထည်/ဖက်ရှင်အဝတ်အစား၊ ဂီတတူရိယာ၊ ကား/ဇိမ်ခံယာဉ်၊ ပန်းချီ/အနုပညာပစ္စည်း'],
      ['တိရစ္ဆာန် နှင့် ကိုယ်ခန္ဓာ', 'ပူး၊ ဥဒေါင်း၊ နွားမ · ကျောက်ကပ်၊ မျိုးပွားအင်္ဂါ၊ မျက်နှာအသားအရေ၊ လည်ချောင်း'],
    ],
  },
  7: {
    name: 'စနေဂြိုဟ် (သောရိ)',
    subtitle: 'သည်းခံမှု၊ တည်တံ့ခိုင်မြဲမှု၊ အလုပ်ကြိုးစားမှုနှင့် ရှေးဟောင်းပစ္စည်းများကို စိုးမိုးသော ဂြိုဟ်',
    categories: [
      ['အရောင်အဆင်း', 'အနက်ရောင်၊ အပြာရင့်ရောင် (နီလာရောင်)၊ မီးခိုးရောင်'],
      ['ရတနာ နှင့် သတ္တု', 'နီလာကျောက်၊ သံ၊ ခဲ၊ ကျောက်မီးသွေး'],
      ['အစားအစာ နှင့် ကောက်ပဲသီးနှံ', 'နှမ်းနက်၊ မတ်ပဲ၊ ဆီ၊ ချဉ်ဖတ်/အဖန်စာများ၊ အအေးခံအစားအစာ'],
      ['အပင် နှင့် ပန်းများ', 'ထန်းပင်၊ ဒန်းပင်၊ နှမ်းပင်၊ ထင်းရှူးပင်၊ အနက်/အပြာရင့်ပန်းများ'],
      ['အရသာ နှင့် ဓာတ်', 'ဖန်သောအရသာ · ဝါယောဓာတ် (လေဓာတ်)'],
      ['အရပ်မျက်နှာ နှင့် နေရာ', 'အနောက်တောင်အရပ် (အနောက်အရပ်) · သတ္တုတွင်း၊ ဂိုဒေါင်၊ ရှေးဟောင်းနေရာ၊ စက်မှုဇုန်၊ လယ်ယာမြေ'],
      ['ပစ္စည်းအသုံးအဆောင် နှင့် လုပ်ငန်း', 'သံထည်၊ စက်ပစ္စည်းအကြီးစား၊ ကျောက်/ဘိလပ်မြေ၊ ရေနံ/လောင်စာဆီ၊ သားရေ/ဖိနပ်၊ ထီး၊ စိုက်ပျိုးရေးနှင့် ဆောက်လုပ်ရေး'],
      ['တိရစ္ဆာန် နှင့် ကိုယ်ခန္ဓာ', 'နဂါး၊ ကျီးကန်း၊ ကျွဲ၊ ဆင် · အရိုးအဆစ်၊ ဒူး၊ သွား၊ ဆံပင်၊ အကြောအခြင်'],
    ],
  },
};

function openNadikaPlanetDialog(planetNumber) {
  const info = nadikaPlanetItems[planetNumber];
  const dialog = byId('nadika-planet-dialog');
  if (!info || !dialog) return;
  byId('nadika-planet-dialog-title').textContent = `${info.name} — စိုးမိုးပစ္စည်းများ`;
  const body = byId('nadika-planet-dialog-body');
  body.replaceChildren();
  if (info.subtitle) {
    const lead = document.createElement('p');
    lead.className = 'nadika-planet-lead';
    lead.textContent = info.subtitle;
    body.append(lead);
  }
  const dl = document.createElement('dl');
  dl.className = 'nadika-planet-list';
  for (const [label, value] of info.categories) {
    const row = document.createElement('div');
    row.className = 'nadika-planet-row';
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    row.append(dt, dd);
    dl.append(row);
  }
  body.append(dl);
  dialog.showModal();
}

function createNadikaRulerButton(planetNumber) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nadika-ruler-btn';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.textContent = planetName(planetNumber);
  btn.addEventListener('click', () => openNadikaPlanetDialog(planetNumber));
  return btn;
}
const digits = '၀၁၂၃၄၅၆၇၈၉';
const mm = (value) => String(value).replace(/[0-9]/g, (digit) => digits[Number(digit)]);
const ascii = (value) => value.replace(/[၀-၉]/g, (digit) => String(digits.indexOf(digit)));
const timeLabel = (minutes) => {
  const seconds = Math.round(minutes * 60);
  const clockSeconds = (seconds + 86400) % 86400;
  const parts = [Math.floor(clockSeconds / 3600), Math.floor(clockSeconds / 60) % 60, clockSeconds % 60];
  return mm(parts.map((part) => String(part).padStart(2, '0')).join(':'))
    + (seconds >= 86400 ? ' (နောက်နေ့)' : seconds < 0 ? ' (မနေ့က)' : '');
};
const towns = JSON.parse(byId('town-data').textContent);
const form = byId('inputs');
const date = byId('date');
const time = byId('time');
const timeMode = byId('time-mode');
const slotMode = byId('slot-mode');
slotMode.value = localStorage.getItem('nadika-slot-mode') === 'fixed' ? 'fixed' : 'equal';
const catalogSlotMode = byId('catalog-slot-mode');
catalogSlotMode.value = slotMode.value;
catalogSlotMode.addEventListener('input', () => {
  slotMode.value = catalogSlotMode.value;
  slotMode.dispatchEvent(new Event('input', { bubbles: true }));
});
const location = byId('location');
const townSearch = byId('town-search');
const latitude = byId('latitude');
const longitude = byId('longitude');
const search = byId('search');
const effectButtons = [...byId('effect-nav').querySelectorAll('button')];
let effectFilter = 'all';
const catalogDay = byId('catalog-day');
const catalogDays = Object.keys(catalogs);
const dayMilliseconds = 86400000;
const dayMinutes = 1440;
let lastUpdate = '';
let lastCatalogDate = '';
let catalogSlot = null;

function myanmarNow() {
  return new Date(Date.now() + myanmarUtcOffset * 60000).toISOString();
}

function offsetDate(value, days) {
  return new Date(Date.parse(value + 'T00:00:00Z') + days * dayMilliseconds).toISOString().slice(0, 10);
}

function weekdayFor(value) {
  return new Date(value + 'T00:00:00Z').getUTCDay();
}

function renderLocations(selected) {
  const query = townSearch.value.trim().normalize().toLowerCase();
  location.replaceChildren();
  towns.forEach(([name, english, region], index) => {
    const label = [name, english, region].filter(Boolean).join(' · ');
    if (label.normalize().toLowerCase().includes(query)) location.add(new Option(label, index));
  });
  if (location.options.length === 0) {
    location.add(new Option('ကိုက်ညီတဲ့ မြို့ မတွေ့ပါ', ''));
  }
  location.add(new Option('လတ္တီတွဒ်၊ လောင်ဂျီတွဒ် ထည့်ရန်', 'custom'));
  if ([...location.options].some((option) => option.value === selected)) location.value = selected;
}

function selectedCoordinates() {
  if (location.value === 'custom') return [latitude.valueAsNumber, longitude.valueAsNumber];
  return towns[Number(location.value)].slice(3);
}

function tag(element, type) {
  element.className = `pill ${type}`;
  element.textContent = type === 'good' ? 'သင့်တော်' : 'သတိပြု';
}

const savedChartTypes = {
  allchakras: ['စက်အားလုံး စုပေါင်းတွက်စက်', 'all-form'],
  calculator: ['နာဒီကာ', 'inputs'],
  suriya: ['သူရိယစက်', 'janma-form'],
  guru: ['ဂုရုစက်', 'janma-form'],
  upagraha: ['ဥပဂြဟ (၂၇) လုံးမူ', 'upagraha-form'],
  upagraha28: ['ဥပဂြဟ (၂၈) လုံးမူ', 'upagraha-form'],
  tripataki: ['တြိပတာကီစက်', 'tripataki-form'],
  latta: ['လတ္တာစက်', 'latta-natal-form'],
  dashayoga: ['ဒဿယောဂစက်', 'dasha-natal-form'],
  jamitra: ['ဇာမိတြနက္ခတ်', 'jamitra-natal-form'],
  meinmamyat: ['မိန်းမမြတ်စက်', 'meinmamyat-natal-form'],
  akha: ['အခါပဒေသာ', 'akha-form'],
  panchang: ['Panchang', 'panchang-form'],
};
let restoringChart = false;
let savedChartError = '';
let savedChartActiveTab = 'all';

const savedTransitFieldPattern = /^(all-tr-|jamitra-nt-|mm-nt-)|^(latta-natal-transit|dasha-natal-transit|tri-target-date)$/;

function savedChartSignature(record) {
  const fields = (record.fields ?? []).filter(([id]) => !savedTransitFieldPattern.test(id));
  const extra = record.extra ? { ...record.extra } : {};
  delete extra.transit;
  return JSON.stringify({ type: record.type, fields, extra });
}

function saveChart(type, extra = {}) {
  if (restoringChart) return;
  const [, formId] = savedChartTypes[type];
  const fields = [...byId(formId).elements]
    .filter(field => field.id && ['INPUT', 'SELECT'].includes(field.tagName) && field.type !== 'search')
    .map(field => [field.id, field.id === formId + '-name' ? field.value.trim() : field.value]);
  const record = { type, fields, extra, savedAt: new Date().toISOString() };
  try {
    const sig = savedChartSignature(record);
    const records = readSavedCharts().filter(saved => savedChartSignature(saved) !== sig);
    localStorage.setItem(savedChartKey, JSON.stringify([record, ...records]));
    savedChartError = '';
  } catch {
    savedChartError = 'ဘရောက်ဇာသိုလှောင်မှုတွင် ဇာတာ ထပ်သိမ်း၍ မရပါ။';
  }
}

function deleteSavedChart(record) {
  try {
    const sig = savedChartSignature(record);
    const remaining = readSavedCharts().filter(saved => savedChartSignature(saved) !== sig);
    localStorage.setItem(savedChartKey, JSON.stringify(remaining));
    savedChartError = '';
    renderSavedCharts();
  } catch {
    savedChartError = 'သိမ်းထားသော ဇာတာကို ဖျက်၍ မရပါ။';
    renderSavedCharts();
  }
}

function openSavedChart(record) {
  if (record.type === 'allchakras') {
    try {
      sessionStorage.setItem('all-chakras-open-record-v1', JSON.stringify(record));
    } catch { /* ignore */ }
    window.location.href = 'all-chakras/index.html';
    return;
  }
  const [, formId] = savedChartTypes[record.type];
  restoringChart = true;
  try {
    window.history.pushState(null, '', '#' + record.type);
    showPage();
    if (['latta', 'dashayoga', 'jamitra', 'meinmamyat'].includes(record.type)) {
      const tabBtn = byId(record.type)?.querySelector(`[data-${record.type === 'dashayoga' ? 'dasha' : record.type}-tab="natal"]`);
      tabBtn?.click();
    }
    const chartForm = byId(formId);
    const nameInput = byId(formId + '-name');
    if (nameInput) nameInput.value = '';
    for (const search of chartForm.querySelectorAll('input[type="search"]')) {
      if (search === townSearch) continue;
      search.value = '';
      search.dispatchEvent(new Event('input'));
    }
    if (record.type === 'calculator') {
      townSearch.value = '';
      renderLocations('');
    }
    for (const [id, value] of record.fields) {
      if (savedTransitFieldPattern.test(id)) continue;
      const field = byId(id);
      if (field?.form === chartForm) field.value = value;
    }
    if (record.type === 'calculator') {
      timeMode.value = 'manual';
      catalogSlot = record.extra?.slot ?? null;
      lastUpdate = '';
      updateResult();
      byId('result').focus();
      return;
    }
    // Always use live current transit when opening saved natal+transit charts
    if (formId === 'upagraha-form') {
      upaTransitInstant = undefined;
      byId('upa-transit-time').value = '';
    }
    if (formId === 'janma-form') {
      byId('goza-custom-time').value = '';
    }
    if (record.type === 'tripataki') {
      byId('tri-target-date').value = myanmarNow().slice(0, 10);
    }
    if (record.type === 'latta' && byId('latta-natal-transit')) {
      byId('latta-natal-transit').value = '';
    }
    if (record.type === 'dashayoga' && byId('dasha-natal-transit')) {
      byId('dasha-natal-transit').value = '';
    }
    if (record.type === 'jamitra') {
      for (const part of ['day', 'month', 'year', 'hour', 'minute', 'second', 'period']) {
        const el = byId('jamitra-nt-' + part);
        if (el) el.value = '';
      }
    }
    if (record.type === 'meinmamyat') {
      for (const part of ['day', 'month', 'year', 'hour', 'minute', 'second', 'period']) {
        const el = byId('mm-nt-' + part);
        if (el) el.value = '';
      }
    }
    chartForm.requestSubmit();
  } finally {
    restoringChart = false;
  }
}

function myanmarDateTimeValue(instant) {
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Yangon', dateStyle: 'short', timeStyle: 'medium',
  });
  return formatter.format(instant).replace(' ', 'T');
}

function extractSavedDetails(record) {
  const [label, formId] = savedChartTypes[record.type] ?? [record.type, ''];
  const fields = Object.fromEntries(record.fields ?? []);
  const name = (fields[formId + '-name'] ?? fields['all-name'] ?? '').trim();
  const birthPrefix = record.type === 'allchakras' ? 'all'
    : record.type === 'suriya' || record.type === 'guru' ? 'janma'
    : record.type === 'tripataki' ? 'tri'
    : record.type === 'latta' ? 'latta'
    : record.type === 'dashayoga' ? 'dasha'
    : record.type === 'jamitra' ? 'jamitra'
    : record.type === 'meinmamyat' ? 'mm'
    : record.type === 'akha' ? 'akha-birth'
    : 'upa';

  const joinPartsDate = (prefix) => {
    const d = fields[prefix + '-day'];
    const m = fields[prefix + '-month'];
    const y = fields[prefix + '-year'];
    return d && m && y ? `${d}/${m}/${y}` : '';
  };
  const joinPartsTime = (prefix) => {
    const h = fields[prefix + '-hour'];
    const mi = fields[prefix + '-minute'];
    const s = fields[prefix + '-second'];
    const p = fields[prefix + '-period'];
    return h ? `${h}:${mi || '00'}:${s || '00'}${p ? ' ' + p : ''}` : '';
  };

  const eventDate = fields.date || fields['akha-date'] || fields['panchang-date'] || '';
  const birthDate = joinPartsDate(birthPrefix);
  const birthTime = joinPartsTime(birthPrefix);
  const eventTime = fields.time || '';

  const cityVal = fields.location ?? fields['panchang-city'] ?? fields['akha-city'] ?? fields[birthPrefix + '-city'];
  const cityText = record.type === 'allchakras'
    ? (record.extra?.townName ? (record.extra.townRegion ? `${record.extra.townName} (${record.extra.townRegion})` : record.extra.townName) : '')
    : cityVal === 'custom'
      ? `${fields.latitude}°, ${fields.longitude}°`
      : (cityVal !== undefined && cityVal !== '' && towns[Number(cityVal)]
        ? `${towns[Number(cityVal)][0]} (${towns[Number(cityVal)][2]})` : '');
  const birthCityVal = record.type === 'akha' ? fields['akha-birth-city'] : undefined;
  const birthCityText = birthCityVal !== undefined && birthCityVal !== '' && towns[Number(birthCityVal)]
    ? towns[Number(birthCityVal)][0] : '';

  const transitPartsDate = record.type === 'allchakras' ? joinPartsDate('all-tr')
    : record.type === 'jamitra' ? joinPartsDate('jamitra-nt')
    : record.type === 'meinmamyat' ? joinPartsDate('mm-nt') : '';
  const transitPartsTime = record.type === 'allchakras' ? joinPartsTime('all-tr')
    : record.type === 'jamitra' ? joinPartsTime('jamitra-nt')
    : record.type === 'meinmamyat' ? joinPartsTime('mm-nt') : '';
  const transitText = record.extra?.transit
    ? myanmarDateTimeValue(new Date(record.extra.transit)).replace('T', ' ')
    : fields['latta-natal-transit']?.replace('T', ' ')
    || fields['dasha-natal-transit']?.replace('T', ' ')
    || fields['tri-target-date']
    || (transitPartsDate ? [transitPartsDate, transitPartsTime].filter(Boolean).join(' ') : '');

  const rows = [];
  if (eventDate) rows.push(['ရက်စွဲ', mm(eventDate.split('-').reverse().join('/'))]);
  if (eventTime) rows.push(['အချိန်', mm(eventTime)]);
  if (birthDate) rows.push(['မွေးသက္ကရာဇ်', mm(birthDate)]);
  if (birthTime) rows.push(['မွေးချိန်', mm(birthTime)]);
  if (cityText) rows.push([record.type === 'akha' ? 'အခါရွေးမြို့' : 'မြို့ / တည်နေရာ', cityText]);
  if (birthCityText) rows.push(['မွေးဖွားရာမြို့', birthCityText]);
  if (transitText) rows.push(['ကောဇာ / စစ်ဆေးချိန်', mm(transitText)]);
  if (record.savedAt) {
    const savedFmt = new Intl.DateTimeFormat('my-MM', {
      timeZone: 'Asia/Yangon', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
    rows.push(['သိမ်းဆည်းချိန်', savedFmt.format(new Date(record.savedAt))]);
  }
  const birthStar = savedBirthStarLabel(savedBirth(record));
  const searchBlob = [label, name, birthStar, ...rows.map(([, v]) => v)].join(' ').toLowerCase();
  return { label, name, birthStar, rows, searchBlob };
}

function renderSavedCharts() {
  const list = byId('saved-chart-list');
  const tabsNav = byId('saved-chart-tabs');
  const searchInput = byId('saved-chart-search');
  list.replaceChildren();
  tabsNav.replaceChildren();

  const records = readSavedCharts().filter(r => r && savedChartTypes[r.type]);
  const counts = new Map();
  for (const r of records) counts.set(r.type, (counts.get(r.type) ?? 0) + 1);

  if (savedChartActiveTab !== 'all' && !counts.has(savedChartActiveTab)) {
    savedChartActiveTab = 'all';
  }

  if (records.length) {
    const tabEntries = [
      ['all', 'အားလုံး', records.length],
      ...Object.entries(savedChartTypes)
        .filter(([type]) => counts.has(type))
        .map(([type, [label]]) => [type, label, counts.get(type)]),
    ];
    for (const [tabId, tabLabel, count] of tabEntries) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'saved-tab-btn';
      btn.setAttribute('aria-pressed', String(savedChartActiveTab === tabId));
      btn.textContent = `${tabLabel} (${mm(count)})`;
      btn.addEventListener('click', () => {
        savedChartActiveTab = tabId;
        renderSavedCharts();
      });
      tabsNav.append(btn);
    }
  }
  tabsNav.hidden = !records.length;

  const query = (searchInput?.value ?? '').trim().toLowerCase();
  const visible = records
    .filter(r => savedChartActiveTab === 'all' || r.type === savedChartActiveTab)
    .map(r => ({ record: r, details: extractSavedDetails(r) }))
    .filter(({ details }) => !query || details.searchBlob.includes(query));

  byId('saved-chart-status').textContent = savedChartError ||
    (!records.length
      ? 'သိမ်းထားသော တွက်ချက်မှု မရှိသေးပါ။'
      : !visible.length
        ? 'ရှာဖွေမှုနှင့် ကိုက်ညီသော ဇာတာ မတွေ့ပါ။'
        : `စုစုပေါင်း ${mm(visible.length)} ခု ပြသထားပါသည်။`);

  for (const { record, details } of visible) {
    const card = document.createElement('article');
    card.className = 'saved-card';

    const header = document.createElement('div');
    header.className = 'saved-card-header';
    const title = document.createElement('h2');
    title.className = details.name ? 'saved-card-name' : 'saved-card-name saved-card-unnamed';
    title.textContent = [details.name || 'အမည်မထည့်ထားပါ', details.birthStar].filter(Boolean).join(' — ');
    const badge = document.createElement('span');
    badge.className = 'saved-card-badge';
    badge.textContent = details.label;
    header.append(title, badge);

    const dl = document.createElement('dl');
    dl.className = 'saved-card-meta';
    for (const [k, v] of details.rows) {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = v;
      row.append(dt, dd);
      dl.append(row);
    }

    const actions = document.createElement('div');
    actions.className = 'saved-card-actions';
    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'saved-open-btn';
    openBtn.textContent = 'ဖွင့်ကြည့်မည်';
    openBtn.addEventListener('click', () => openSavedChart(record));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'saved-delete-btn';
    delBtn.textContent = 'ဖျက်မည်';
    delBtn.addEventListener('click', () => deleteSavedChart(record));

    actions.append(openBtn, delBtn);
    card.append(header, dl, actions);
    list.append(card);
  }
}

byId('saved-chart-search')?.addEventListener('input', () => renderSavedCharts());

function updateResult() {
  const fixed = slotMode.value === 'fixed';
  const live = timeMode.value === 'live';
  const now = myanmarNow();
  if (live) {
    date.value = now.slice(0, 10);
    time.value = now.slice(11, 19);
    byId('live-clock').textContent = mm(date.value.split('-').reverse().join('/') + ' · ' + time.value);
  }
  byId('live-clock').hidden = !live;
  byId('manual-time').hidden = live;
  const custom = location.value === 'custom';
  byId('coordinates').hidden = !custom;
  latitude.required = longitude.required = custom;
  latitude.disabled = longitude.disabled = !custom;

  const content = byId('result-content');
  const nameLink = byId('result-name');
  const status = byId('result-note');
  if (!form.checkValidity() || !Number.isFinite(weekdayFor(date.value))) {
    lastUpdate = '';
    content.hidden = true;
    status.hidden = false;
    for (const id of ['sunrise', 'sunset', 'next-rise']) byId(id).value = '—';
    byId('next-field').hidden = true;
    byId('result-note').textContent = 'စာရင်းထဲက မြို့တစ်မြို့ ရွေးပါ၊ သို့မဟုတ် တည်နေရာကို လတ္တီတွဒ်နဲ့ လောင်ဂျီတွဒ် ထည့်ပါ။';
    return;
  }

  const [lat, lon] = selectedCoordinates();
  const { sunrise, sunset } = solarTimes(date.value, lat, lon);
  const minute = toMinutes(time.value);
  const beforeSunrise = minute < sunrise;
  const night = beforeSunrise || minute >= sunset;
  const cycleDate = beforeSunrise ? offsetDate(date.value, -1) : date.value;
  const weekday = weekdayFor(cycleDate);
  const anchor = beforeSunrise ? solarTimes(cycleDate, lat, lon).sunset
    : night ? sunset : sunrise;
  const nextRise = night && !beforeSunrise ? solarTimes(offsetDate(date.value, 1), lat, lon).sunrise : sunrise;
  const limit = night ? dayMinutes + nextRise : sunset;
  const clockMinute = beforeSunrise ? dayMinutes + minute : minute;
  const windows = windowsFor(anchor, limit, slotMode.value);
  const slot = catalogSlot === null
    ? windows.find(({ start, end }) => clockMinute >= start && clockMinute < end)
    : windows[catalogSlot - 1];
  const signature = [slotMode.value, live, date.value, lat, lon, night, slot?.number, catalogSlot].join('|');
  if (signature === lastUpdate) return;
  lastUpdate = signature;

  if (cycleDate !== lastCatalogDate) {
    lastCatalogDate = cycleDate;
    catalogDay.value = weekday;
    renderCatalog();
  }
  byId('sunrise').value = timeLabel(sunrise);
  byId('sunset').value = timeLabel(sunset);
  byId('next-field').hidden = !night;
  if (night) byId('next-rise').value = timeLabel(nextRise + (beforeSunrise ? 0 : dayMinutes));
  content.hidden = true;
  status.hidden = false;
  if (!slot || slot.start >= limit) {
    status.textContent = fixed ? 'ဒီအချိန်မှာ ၂၄ မိနစ်စီ စနစ်ရဲ့ အပိုင်း ၃၀ အတွင်း မကျပါ။' : 'နာဒီကာအကွက် မရှိပါ။';
    return;
  }

  const [name, effect, type] = catalogs[weekday][slot.number - 1];
  const route = `#nakshatra/${weekday}/${slot.number}/calculator`;
  const dateOffset = beforeSunrise ? dayMinutes : 0;
  byId('result-label').textContent = `${weekdays[weekday]} · ${night ? 'ညပိုင်း' : 'နေ့ပိုင်း'} · အမှတ် ${mm(slot.number + (night ? 30 : 0))}`;
  byId('result-time').textContent = `${timeLabel(slot.start - dateOffset)} – ${timeLabel(slot.end - dateOffset)}`;
  const seconds = Math.round((slot.end - slot.start) * 60);
  const modeLabel = fixed ? '၂၄ မိနစ်စီ စနစ်' : 'နေ့/ည အညီအမျှ ၃၀ ပိုင်းစီ';
  byId('result-duration').textContent = `${modeLabel} · ဒီအပိုင်းကြာချိန် ${mm(Math.floor(seconds / 60))} မိနစ် ${mm(seconds % 60)} စက္ကန့်`;
  byId('result-effect').textContent = effectText(name, effect);
  const ruler = getRuler(weekday, slot.number, night ? 'night' : 'day');
  byId('result-ruler').replaceChildren('စိုးမိုးဂြိုဟ် - ', createNadikaRulerButton(ruler));
  tag(byId('result-tag'), type);
  nameLink.textContent = name;
  nameLink.href = route;
  let nextSlot = windows[slot.number];
  let nextWeekday = weekday;
  let nextNight = night;
  if (!nextSlot || nextSlot.start >= limit) {
    nextWeekday = night ? (weekday + 1) % 7 : weekday;
    nextNight = !night;
    const nextLimit = night
      ? dayMinutes + solarTimes(offsetDate(cycleDate, 1), lat, lon).sunset
      : dayMinutes + solarTimes(offsetDate(cycleDate, 1), lat, lon).sunrise;
    [nextSlot] = windowsFor(limit, nextLimit, slotMode.value);
  }
  const [nextName, nextEffect, nextType] = catalogs[nextWeekday][nextSlot.number - 1];
  const nextLink = byId('result-next-name');
  nextLink.textContent = nextName;
  nextLink.href = `#nakshatra/${nextWeekday}/${nextSlot.number}/calculator`;
  byId('result-next-time').textContent =
    `${timeLabel(nextSlot.start - dateOffset)} – ${timeLabel(nextSlot.end - dateOffset)}`;
  byId('result-next-effect').textContent = effectText(nextName, nextEffect);
  const nextRuler = getRuler(nextWeekday, nextSlot.number, nextNight ? 'night' : 'day');
  byId('result-next-ruler').replaceChildren('စိုးမိုးဂြိုဟ် - ', createNadikaRulerButton(nextRuler));
  tag(byId('result-next-tag'), nextType);
  content.hidden = false;
  status.hidden = true;
  if (window.location.hash === '#calculator') saveChart('calculator', {slot: catalogSlot});
}

function renderCatalog() {
  const query = ascii(search.value.trim()).normalize();
  const entries = byId('entries');
  const cards = document.createDocumentFragment();
  let visible = 0;

  const weekday = Number(catalogDay.value);
  catalogs[weekday].forEach(([name, effect, type], index) => {
    const id = index + 1;
    if (effectFilter !== 'all' && type !== effectFilter) return;
    const reading = effectText(name, effect);
    if (query && !`${id} ${name} ${reading}`.normalize().includes(query)) return;

    const card = byId('entry-template').content.cloneNode(true);
    card.querySelector('.badge').textContent = mm(id);
    const detailLink = document.createElement('a');
    detailLink.className = 'nakshatra-link';
    detailLink.href = `#nakshatra/${weekday}/${id}/catalog`;
    detailLink.textContent = name;
    card.querySelector('h3').append(detailLink);
    tag(card.querySelector('.pill'), type);
    card.querySelector('.effect').textContent = reading;
    const button = card.querySelector('.entry-footer > button');
    card.querySelector('small').replaceChildren(
      'စိုးမိုးဂြိုဟ် - နေ့ ',
      createNadikaRulerButton(getRuler(weekday, id, 'day')),
      ' / ည ',
      createNadikaRulerButton(getRuler(weekday, id, 'night'))
    );
    button.setAttribute('aria-label', `အမှတ် ${mm(id)} ${name} အချိန်ကြည့်`);
    button.addEventListener('click', () => {
      const today = myanmarNow().slice(0, 10);
      const baseDate = Number.isFinite(weekdayFor(date.value)) ? date.value : today;
      date.value = offsetDate(baseDate, (weekday - weekdayFor(baseDate) + 7) % 7);
      timeMode.value = 'manual';
      catalogSlot = id;
      const coordinates = location.value ? selectedCoordinates() : [];
      if (coordinates.length && coordinates.every(Number.isFinite)) {
        const { sunrise, sunset } = solarTimes(date.value, ...coordinates);
        const preview = Math.min(windowsFor(sunrise, sunset, slotMode.value)[id - 1].start, sunset - 1 / 60);
        time.value = new Date(Math.round(preview * 60) * 1000).toISOString().slice(11, 19);
      }
      updateResult();
      window.location.hash = 'calculator';
      showPage();
      byId('result').focus({ preventScroll: true });
      byId('calculator').scrollIntoView({ block: 'start' });
    });
    cards.append(card);
    visible += 1;
  });

  entries.replaceChildren(cards);
  byId('count').textContent = visible ? `${mm(visible)} ခု တွေ့ရှိသည်` : 'ကိုက်ညီတဲ့ နက္ခတ် မတွေ့ပါ။';
}

for (const day of catalogDays) {
  catalogDay.add(new Option(weekdays[day], day));
}
renderLocations(String(towns.findIndex(([, english]) => english === 'Yangon')));
form.addEventListener('input', (event) => {
  if (event.target.id === 'inputs-name') return;
  if (event.target === slotMode) {
    catalogSlotMode.value = slotMode.value;
    localStorage.setItem('nadika-slot-mode', slotMode.value);
  }
  if (event.target === townSearch) renderLocations(location.value);
  catalogSlot = null;
  updateResult();
});
function refreshNamedNadikaResult() {
  if (window.location.hash !== '#calculator') return;
  lastUpdate = '';
  updateResult();
}
byId('inputs-name').addEventListener('change', refreshNamedNadikaResult);
form.addEventListener('submit', event => {
  event.preventDefault();
  refreshNamedNadikaResult();
});
search.addEventListener('input', renderCatalog);
for (const button of effectButtons) {
  button.addEventListener('click', () => {
    effectFilter = button.dataset.effect;
    for (const item of effectButtons) item.setAttribute('aria-pressed', item === button);
    renderCatalog();
    byId('catalog').scrollIntoView({ block: 'start' });
  });
}
catalogDay.addEventListener('change', renderCatalog);
setInterval(() => {
  if (timeMode.value === 'live') updateResult();
  if (window.location.hash === '#akha-result') highlightCurrentAkhaSlots();
}, 1000);

// Chapter 31 begins with catalog slot 13 and wraps after slot 27.
function renderYatraCards(containerId, descriptions) {
  const yatraCards = document.createDocumentFragment();
  yatraNames.forEach((name, index) => {
    const card = document.createElement('article');
    card.className = 'entry';
    const heading = document.createElement('h3');
    heading.textContent = `${mm(index + 1)}။ ${name}နက္ခတ်`;
    const body = document.createElement('p');
    body.textContent = descriptions[index];
    card.append(heading, body);
    yatraCards.append(card);
  });
  byId(containerId).append(yatraCards);
}

renderYatraCards('yatra-entries', yatraDescriptions);
renderYatraCards('yatra2-entries', yatra2Descriptions);
renderYatraCards('yatra3-entries', yatra3Descriptions);
renderYatraCards('yatra4-entries', yatra4Descriptions);
renderYatraCards('yatra5-entries', yatra5Descriptions);
renderYatraCards('yatra6-entries', yatra6Descriptions);
renderYatraCards('yatra7-entries', yatra7Descriptions);
renderYatraCards('yatra-food-entries', foodDescriptions);
byId('yatra-food-title').textContent = foodTitle;
byId('yatra7-title').textContent = yatra7Title;
renderYatraCards('yatra8-entries', yatra8Descriptions);
byId('yatra8-title').textContent = yatra8Title;
byId('yatra6-title').textContent = yatra6Title;
const abhijit = document.createElement('article');
abhijit.className = 'entry';
abhijit.innerHTML = '<h3>အဘိဇိနက္ခတ်</h3><p>နို့ထမင်း လှူခြင်း။</p>';
byId('yatra3-entries').children[20].after(abhijit);
const yatra7Abhijit = abhijit.cloneNode(true);
yatra7Abhijit.querySelector('p').textContent = 'ထောပတ်ထမင်း။';
byId('yatra7-entries').children[20].after(yatra7Abhijit);

const yatra8Abhijit = abhijit.cloneNode(true);
yatra8Abhijit.querySelector('p').textContent = yatra8Groups[0][1];
byId('yatra8-entries').children[20].after(yatra8Abhijit);

updateResult();

function renderNakshatraDetail([name], source) {
  byId('nakshatra-back').href = '#' + source;
  byId('nakshatra-title').textContent = 'နက္ခတ် - ' + name;
  const list = byId('nakshatra-yatras');
  list.replaceChildren();
  const index = yatraNames.indexOf(name);
  if (index < 0) {
    list.textContent = 'ဒီနက္ခတ်အတွက် ကျမ်းပါ ယတြာ မရှိပါ။';
    return;
  }
  const descriptions = [yatraDescriptions, yatra2Descriptions, yatra3Descriptions, yatra4Descriptions, yatra5Descriptions, yatra6Descriptions, yatra7Descriptions, yatra8Descriptions, foodDescriptions];
  const titles = ["ဇောတိတတ္ထ နိဿရည်းကျမ်းမှ နက္ခတ်ယတြာ", "နက္ခတ်ညံ့လျှင် လုပ်ရသော ယတြာများ", "နက္ခတ် ညံ့လျှင် လုပ်ရသော ယတြာများ။ (မူကွဲ။)", "နက္ခတ်ကောင်းကျိုးရစေသော ယတြာများ", "နက္ခတ်၏ ထူးခြားသော စနစ်တစ်ခု", yatra6Title, yatra7Title, yatra8Title, foodTitle];
  titles.forEach((title, position) => {
    const heading = document.createElement('h4');
    heading.textContent = title;
    const body = document.createElement('p');
    body.textContent = descriptions[position][index];
    list.append(heading, body);
  });
  const extraSections = bookExtraSectionsByIndex[index];
  if (extraSections) {
    for (const [title, value] of extraSections) {
      if (!value) continue;
      const heading = document.createElement('h4');
      heading.textContent = title;
      if (title === PARIYAYA_SECTION_TITLE) {
        list.append(heading, buildPariyayaViewer(value));
      } else {
        const body = document.createElement('p');
        body.textContent = value;
        list.append(heading, body);
      }
    }
  }
}

const suriyaRegions = [
  ['ဦးခေါင်းပိုင်း', 3, [[120, 23]]],
  ['မျက်နှာ', 3, [[120, 43]]],
  ['ပခုံးနှစ်ဖက်', 2, [[89, 77], [151, 77]]],
  ['လက်မောင်းနှစ်ဖက်', 2, [[86, 108], [154, 108]]],
  ['လက်ဖျံနှစ်ဖက်', 2, [[79, 139], [161, 139]]],
  ['ရင်ဘတ်', 5, [[120, 89]]],
  ['ဝမ်းဗိုက်', 1, [[120, 132]]],
  ['အင်္ဂါစပ်', 1, [[120, 170]]],
  ['ခြေထောက်ပိုင်း', 6, [[100, 280], [140, 280]]],
  ['ခြေဖမိုးနှစ်ဖက်', 2, [[94, 341], [146, 341]]],
];
const suriyaReadings = [
  "ဦးခေါင်းမှာ ရှိရင် – ချမ်းသာကြွယ်ဝမယ်။",
  "မျက်နှာမှာ ရှိရင် – စားကောင်းသောက်ဖွယ်တွေ စားရမယ်။ စည်းစိမ်ရှိရှိ နေရမယ်။ မျက်နှာ ပွင့်မယ်။ ပြုံးပျော် ရွှင်လန်းနေမယ်။",
  "ပခုံးမှာ ရှိရင် – အလွန် သတ္တိရှိမယ်။ အလှူဒါန ရက်ရောမယ်။ လွတ်လပ်သော အတွေးအခေါ် အယူအဆ ရှိမယ်။ မိသားစုထဲမှာ/ ကျင်လည်ရာ အသိုင်းအဝိုင်းကြားမှာ နှစ်သက်မြတ်နိုးခြင်း ခံရမယ်။",
  "လက်မောင်းနှစ်ဖက်မှာ ရှိရင် – ဇာတိမြေကို စွန့်ခွာသွားလိမ့်မယ်။ ရေခြား မြေခြားမှာ အခြေချ နေထိုင်လိမ့်မယ်။ အဲလို နေထိုင်ပြီးရင် အဲဒီ နေရာဒေသမှာ အင်မတန် နာမည်ဂုဏ်သတင်း ထင်ရှားကျော်ကြားလိမ့်မယ်။ ဒေါသလဲ အလွန် ကြီးသလို သတ္တိလဲ အလွန်ကောင်းပါတယ်။ ဒီလူတွေဟာ ဇာတိမြေမှာ နေထိုင်တယ်ဆိုရင် စွန့်ခွာသင့်ချိန်ကို ဉာဏ်နဲ့ ချိန်ဆပြီး သိရပါမယ်။ မသိခဲ့ရင် ဇာတိမြေမှာ အားလုံး ပျက်စီး ဆုံးရှုံးပြီးမှ ရေခြား မြေခြားကို ထွက်သွားရ တတ်ပါတယ်။",
  "လက်ဖျံနှစ်ဖက်မှာ ရှိရင် – ရာဖြတ် လုပ်ငန်း အလွန် ထူးချွန်လိမ့်မယ်။ ရိုးသားဖြောင့်မတ်မှုဟာ ရှိတစ်လှည့် မရှိတစ်လှည့် ဖြစ်နေတတ်တယ်။ ဒီအချက်ကို သတိထားသင့်တယ်။",
  "ရင်ဘတ်မှာ ရှိရင် – မိသားစု/ ကျင်လည်ရာ အသိုင်းအဝိုင်း ကြားထဲမှာ ဩဇာအာဏာ အလွန် ကြီးပါလိမ့်မယ်။ ကိုယ်ကျင့်သိက္ခာ ကောင်းမွန်မယ်။ ပညာရှိမယ်။",
  "ဝမ်းဗိုက်မှာ ရှိရင် – ကရုဏာတရား ကြီးမားတယ်။ သည်းခံ ခွင့်လွှတ်တတ်တယ်။ အလှူဒါန ရက်ရောတာများဆိုရင် ဝတ်ထားတဲ့ အဝတ်တွေတောင် ချွတ်ပြီး လှူခဲ့တတ်သူ ဖြစ်တယ်။ ပညာရပ်တွေမှာ အထူးသဖြင့် အနုပညာမှာ အင်မတန် ထူးချွန် ထက်မြက်လိမ့်မယ်။ အားကစားဘက်ကို လိုက်စားရင်လဲ အလွန် ပေါက်မြောက်ပါလိမ့်မယ်။",
  "အင်္ဂါစပ်မှာ ရှိခဲ့ရင် – ဆန့်ကျင်ဘက်လိင်တွေ ဝိုင်းဝိုင်းလည်နေလိမ့်မယ်။ ကာမဆက်ဆံမှု အတတ် သူမတူအောင် ထူးချွန်မယ်။ အနုပညာ အရည်အသွေးကောင်းမယ်။ သီချင်းဆိုတာ၊ ကတာ သိပ်တော်မယ်။ ရုပ်ရည် အင်မတန် ချောမယ်။ နာမည် ကျော်ကြားမယ်။",
  "ခြေထောက်တွေမှာ ရှိရင် – ခရီးသွားနေမယ်။ လိင်မှုကို အလွန်အကဲ လိုက်စားသူ ဖြစ်မယ်။ ဖြောင့်မတ် မှန်ကန်မှု နည်းမယ်။",
  "ခြေဖမိုး နှစ်ဖက်မှာ ရှိရင် – အသက်တိုတတ်တယ်။ ဘာသာ သာသနာ သိပ်စိတ်မဝင်စားတတ်ပါ။ စိုက်ပျိုးရေး ဝါသနာပါမယ်။ မိမိရဲ့ တာဝန်များကို ရှောင်ပယ်လေ့ ရှိပါတယ်။"
];
const guruRegions = [
  ['ဦးခေါင်း', 4, [[120, 23]]],
  ['ညာဘက်လက်', 4, [[79, 139]]],
  ['လည်ပင်း', 1, [[120, 62]]],
  ['ရင်ဘတ်', 5, [[120, 89]]],
  ['ညာဘက်ခြေ', 3, [[100, 280]]],
  ['လိင်အင်္ဂါ', 1, [[120, 170]]],
  ['ဘယ်ဘက်ခြေ', 3, [[140, 280]]],
  ['ဘယ်ဘက်လက်', 4, [[161, 139]]],
  ['မျက်လုံး', 3, [[120, 40]]],
];
const guruReadings = [
  `မူလ/ကောဇာ ဇာတာမှာ ကိုယ့်ရဲ့ ဇနမနက္ခတ်ဟာ ဦးခေါင်းမှာ ရှိတိုင်း ဘုရင်ဖြစ်နေတာ မဟုတ်ပါဘူး။ ဘုန်းတန်ခိုး ဩဇာအာဏာ ကြီးမယ်။ စိတ်က ကြံစည်ထားတာထက် ပိုပြီး ထမြောက်အောင်မြင်မယ်လို့ နားလည်ရပါတယ်။ ဒါကြောင့် ကောဇာမှာ ဒီနက္ခတ် စန်းစီးနေချိန်မှာ မိမိ စိတ်က ဖြစ်ချင်/ရချင်တာတွေကို စပြီး အကောင်အထည် ဖော်ပါ။

ကောဇာမှာ ဒီနက္ခတ်လေးလုံးထဲက တစ်လုံးကို အစင်အကြယ် ရွေးယူပြီး အဲဒီကာလမှာ စီးပွားရေးလုပ်ငန်း စပြီး ထူထောင်ရင် အဲဒီ လုပ်ငန်းဟာ အင်မတန် အောင်မြင် ကျယ်ပြန့်ပါလိမ့်မယ်။ သူ လုပ်နေတဲ့ စီးပွားရေးနယ်ပယ်မှာ သူဆုံးဖြတ်ချက်နောက်ကို သူနဲ့ လုပ်ငန်းတူ သူများက လိုက်နာ လုပ်ဆောင်ရပါတယ်။ တစ်နည်းအားဖြင့် ပြောရရင် သူ့ကို ကျော်နိုင်ဖို့ ခက်ပါတယ်။`,
  `ခု ပြောမှာက ညာဘက်လက်အကြောင်းပါ။ အထာ သိပြီဆိုတော့ အကျဉ်းချုပ်ပဲ ရေးပါတော့မယ်။ မူလ/ကောဇာ ဘယ်မှာမဆို ဒီနက္ခတ်တွေမှာ မိမိ ရလို ဖြစ်လိုသမျှကို စပြီး လုပ်ယူပါ။ အနှောင့်အယှက်ကင်းကင်းနဲ့ အောင်လွယ်ပါတယ်။

ဒီနက္ခတ်တွေနဲ့ ဆက်စပ်ပတ်သက်လာတိုင်း နယ်တော်ရှင်၊ မြို့တော်ရှင်အစရှိသော နတ်များရဲ့ မေတ္တာဓာတ်ကို အမြဲ ခံယူရပါတယ်။ သူတို့ မေတ္တာရှိအောင် နေတတ်ရင် ဘဝမှာ ဘာမဆို အရာရာ အောင်လွယ်စေတတ်ပါတယ်။

ဇနမနက္ခတ်ဟာ (မူလ/ကောဇာ) ဒီညာဘက်လက်မှာ ရှိနေရင် ဂါထာမန္တန်တစ်ခုခုကို အောင်ထား/သိဒ္ဓိမြောက်ထားဖို့ လုပ်ထားပါ။ ဘယ်ဂါထာကို လုပ်ထားတယ်ဆိုတာတော့ လူမသိလေ ကောင်းလေပါပဲ။ အဲဒီဂါထာကို အသုံးပြုပြီး ဘဝမှာ မိမိ ဖြစ်လိုရာကို လုပ်ယူနိုင်ပါတယ်။ ဒီလို လုပ်ယူနေလို့ အောင်နေတာကိုလဲ လူမသိပါစေနဲ့။ အတတ်နိုင်ဆုံး လျှို့ဝှက်ထားပါ။ ဘာကြောင့် ဒီစကား ပြောနေရသလဲဆိုရင် ဒီလူတွေဟာ သူတစ်ပါး မနာလို ခံရတာ များလို့ပါ။ ဒါကြောင့် ဒီလူတွေဟာ သိုသိုသိပ်သိပ်၊ နှိမ့်နှိမ့်ချချ နေတတ်ဖို့ သိပ် အရေးကြီးပါတယ်။

ဒီနက္ခတ်တွေမှာ ရောဂါဖြစ်ရင် ပျောက်ကင်းလွယ်ပါတယ်။ အဲဒီလိုပဲ ဒီနက္ခတ်တွေမှာ ဆေးလှူခဲ့ရင် ဆေးလှူကျိုးအပြင် ကျန်းမာသက်ရှည်စေတတ်သော အကျိုးပေးကိုလဲ ရပါတယ်။ ဒီနက္ခတ်တွေမှာ မိမိကိုယ်မိမိ ယဉ်ကျေးအောင် ဆုံးမခြင်း၊ သူတစ်ပါးကို ယဉ်ကျေးအောင် ဆုံးမခြင်းဟာ သိပ်ကောင်းပါတယ်။

ဒီနက္ခတ်ရဲ့ ထူးခြားချက်ဟာ ငွေသတ္တုကို ပလ္လင် ထုလုပ်ပြီး ဘုရား လှူထားပါ။ တစ်သက်လုံး ဘယ်တော့မှ ဘာအတွက်နဲ့မှ မျက်နှာ မငယ်တော့ပါဘူး။ ကျမ်းအလိုအရ ပြောရရင် ဒီဘဝ ပြီးသွားလို့ နောက်ထပ်ဘဝပေါင်း ရှစ်ဆယ်အနည်းဆုံး ထားပြီး အဲဒီ အကျိုးပေးပါလိမ့်မယ်။ ပလ္လင် လုပ်ဖို့ ကုန်ကျစရိတ် မတတ်နိုင်ရင် အပြားခတ်ပြီး ဘုရားရှင် ရုပ်ပွားတော်အောက်မှာ ခင်းလှူလို့ ရပါတယ်။

ဒီနက္ခတ်တွေမှာ သတိကပ်ရတာက ကိုယ်နဲ့ မတန်မရာ/မအပ်မစပ်ဖြစ်တာတွေကို ရချင်စိတ်ကြောင့် ဒုက္ခရောက်ရတတ်တဲ့ ပြဿနာပါ။ အခန့်မသင့်ရင် လူအဖွဲ့အစည်းကိုပါ တော်လှန်ပစ်တတ်တဲ့ သူပုန်ကြီးတွေ ဖြစ်သွားတတ်ပါတယ်။ ဒါလေး တစ်ချက် သတိကပ် ရပါတယ်။`,
  `လည်ပင်းဟာ ချမ်းသာမယ်လို့ ပြောထားတယ်။ အသေးစိတ်တွေ ဆက်ပြောကြတာပေါ့လေ။

– အလွန် အင်မတန် ကံကောင်းခြင်း။
– အရည်အချင်း၊ အစွမ်းအစ အထူး ကြီးမားခြင်း။
– ဂုဏ်သိက္ခာ အလွန် ကြီးမားခြင်း။

ဒီသုံးခုကို ဒီနက္ခတ်က ပေးစွမ်းပါတယ်။ မူလ/ကောဇာ နှစ်မျိုးလုံးကို သိပါ။ အခါရွေးတာတွေကိုလဲ သိပါ။ ဒီနက္ခတ်စန်းယှဉ်ချိန်ကို အစင်အကြယ် ရွေးပြီး စီးပွားတက်စေတတ်သော အစီအရင်များ လုပ်ပါ။ စီးပွားဥစ္စာ ဆတိုးတက်ပါတယ်။

ဒီနက္ခတ်မှာ အဗြဟ္မစရိယာသီလနဲ့ တွဲဖက်ပြီး စရဏ ကျင့်နိုင်ခဲ့ရင် သဘာဝလွန် တန်ခိုးသိဒ္ဓိ တစ်မျိုးမျိုးကို ထင်ထင်ရှားရှား ရရှိစေတတ်ပါတယ်။ မိမိ အလိုရှိသော တန်ခိုးအတွက်လဲ အဓိဋ္ဌာန် တင်နိုင်ပါတယ်။ ဒါမှမဟုတ် ကိုယ့်ဟာကိုယ် နိုင်တဲ့ စရဏလေး ဆောင်ရွက်နေလဲ ဒီနက္ခတ် မိမိ ဇာတာခွင်မှာ ရပ်တည်ရာ ဘာဝအလိုက် သင့်လျော်သော/အတိတ်ကပါသော တန်ခိုးသိဒ္ဓိကို ရမယ်လို့ ပြောနိုင်ပါတယ်။

ဘယ်သူမဆို ဒီနက္ခတ် စန်းယှဉ်ချိန်မှာ မိမိ ရရှိထားပြီးသော/စံစားနေဆဲဖြစ်သော စည်းစိမ်ချမ်းသာကို စွန့်လှူတတ်ခဲ့ရင် – အင်မတန် ချမ်းသာကြွယ်ဝစေတတ်ပါတယ်။ သိပ်အကြီးအကျယ် မစဉ်းစားပါနဲ့။ နမူနာ ရိုးရိုးလေး ပြပါမယ်။ ကိုယ့်အိမ်ထဲမှာ ကိုယ်ထိုင်နေချိန်၊ အိမ်ထဲကို မိမိထက် သက်ကြီးဝါကြီး တစ်ဦးတစ်ယောက် ရောက်လာရင် ကိုယ့်ထိုင်ခုံလေး သူ့အတွက် ဖယ်ပေးလိုက်တာပါပဲ။ ကိုယ်က စားသောက်ဆိုင်မှာ စားစရာ မှာပြီးလို့ ရောက်လာချိန် ဆွမ်းခံကြွလာတဲ့ ရဟန်းကို တွေ့ရင် ကိုယ်မစားတော့ဘဲနဲ့ ဆွမ်းလောင်းလိုက်ပါတယ်။

ဘယ်သူမဆို ဒီနက္ခတ် စန်းယှဉ်ချိန်မှာ မိမိကို လာကန်တော့တဲ့ ပစ္စည်းဥစ္စာများကို မိမိထက် သက်ကြီးဝါကြီးများ၊ နောက်တစ်နည်း ပြောရရင် မိမိကိုယ်တိုင် ရိုသေ ကန်တော့ထိုက်သူများကို လှူရပါတယ်။ ဒါဆိုရင် ဘုန်းတန်ခိုး ဩဇာအာဏာ အင်မတန် ကြီးမားစေပါတယ်။ ပြီးတော့ ကျန်းမာသက်ရှည်စေပါတယ်။ ဒီစနစ်ကို ဆောင်ရွက်ခဲ့ရင် ဇနမနက္ခတ် ဦးခေါင်းရောက်ချိန်မှာ ဘုန်းတန်ခိုး ဩဇာ အာဏာ ဆတိုး တက်စေပါတယ်။

မူလဇာတာအရ ကိုယ့်ရဲ့ ဇနမနက္ခတ် ဒီဌာနမှာ ရှိနေရင် အပေါ်က စနစ်နှစ်မျိုးကို တစ်သက်တာလုံးအတွက် လုပ်နိုင်ပါတယ်။ ကောဇာအရ ဒီဌာနကို ကိုယ့်ရဲ့ ဇနမနက္ခတ် ရောက်လာရင် အဲဒီဌာနမှာ ရှိနေသမျှကာလပတ်လုံး လုပ်နိုင်ပါတယ်။`,

  `ကောဇာမှာ ဇနမနက္ခတ် ညာဘက်လက်မှာ ရှိချိန် လုပ်ထားသမျှ၊ စရဏ၊ သီလ၊ ဒါန အစရှိတာတွေအားလုံးရဲ့ အကျိုးပေးကို ရင်ဘတ်မှာ အကျိုးပေး အပြည့်ခံစားရပါတယ်။

ရင်ဘတ်နက္ခတ်တွေမှာ ပါတိမောက်သီလကို အထူးစင်ကြယ်အောင် စောင့်ထိန်းခဲ့ရင် ဦးခေါင်းနက္ခတ်မှာ ဘုန်းတန်ခိုး ဩဇာအာဏာကို အထူး ကြီးမားစေပါတယ်။

ရင်ဘတ်နက္ခတ်တွေမှာ မေတ္တာနဲ့ ကရုဏာကို ကျင့်ဆောင်တတ်ခဲ့ရင် လည်ပင်းနက္ခတ်မှာ အင်မတန် ချမ်းသာကြွယ်ဝစေတတ်ပါတယ်။

ရင်ဘတ်နက္ခတ်တွေမှာ အစာရေစာ လှူခဲ့ရင် ခြေနှစ်ဖက်မှာ ပြောထားတဲ့ ဆိုးကျိုးတွေကနေ ကင်းစင်ပါလိမ့်မယ်။`,
  `ဒီနက္ခတ်တွေမှာ ဇနမနက္ခတ် ရှိနေတာဟာ စိုးရိမ်စရာ မရှိပါဘူး။ အပေါ်မှာလဲ ပြောခဲ့ပြီးပါပြီ။ သီးခြား ခွဲပြီး ပြောစရာကတော့ ဒီလူတွေဟာ ရန်သဘော ရှိတယ်လို့ သိရသော နေရာတွေကို မသွားဘဲ ရှောင်ရပါတယ်။ ဥပမာ – အရက်ဆိုင်/ကလပ်/ဘားလို နေရာမျိုးပေါ့။ ရန်ပွဲတွေမှာလဲ ဝင်မပါသင့်ပါဘူး။ အခန့်မသင့်ရင် အသက်ပါ ဆုံးတတ်ပါတယ်။ စစ်သားတွေ ရှေ့တန်းထွက်တာမှာတော့ အလုပ်သဘောဖြစ်လို့ ထည့်စဉ်းစားစရာ မလိုပါဘူး။

ဒီနက္ခတ်တွေမှာ ကာယဒါန ပြုရင် ရင်ဘတ်နက္ခတ်မှာ သေချာပေါက် ချမ်းသာကြွယ်ဝပါတယ်။ ကိုယ့်ဇနမနက္ခတ် ဘယ်မှာပဲ ရှိနေ ရှိနေ၊ ဒီခြေထောက်နက္ခတ်တွေမှာ ကောဇာစန်းစီးချိန် ရောက်လာရင် ကာယဒါန လုပ်ရုံနဲ့ ရင်ဘတ်နက္ခတ်တွေမှာ ကောဇာစန်းရောက်ချိန် ငွေဝင်လာမှာ သေချာပါတယ်။ စဉ်းစားနည်းတွေကို အကျဉ်းပဲ ပြောပြနေတာပါ။ ချိန်ဆပြီး သုံးတတ်စေချင်ပါတယ်။`,
  `ဒီနက္ခတ်မှာ အဗြဟ္မစရိယာသီလနဲ့ တွဲဖက်ပြီး စရဏ ကျင့်နိုင်ခဲ့ရင် ဦးခေါင်းနက္ခတ်မှာ ဘုန်းတန်ခိုး ဩဇာအာဏာ အင်မတန် ကြီးမားပါလိမ့်မယ်။ ဘယ်လောက်ထိ ကြီးမားတတ်သလဲဆိုတာကို မြင်သာအောင် ဥပမာ အလွယ်ပေးရရင် မြန်မာရာဇဝင်မှာ နာမည်ကျော်တဲ့ ဒွတ္တဘောင်မင်းကို ဥပမာ ပေးရပါလိမ့်မယ်။

အဲဒီတော့ ဇနမနက္ခတ် ဦးခေါင်းမှာ ရှိနေသူဟာလဲ ဒီလိင်အင်္ဂါနက္ခတ်ကို ကောဇာစန်းစီးချိန်မှာ အဗြဟ္မစရိယာသီလလေး စောင့်ထိန်းရင် မူလက ရှိပြီးဖြစ်သော ဘုန်းတန်ခိုးကို ပိုတက်စေပါတယ်။

မူလဇာတာမှာကိုက ဇနမနက္ခတ် ဒီနေရာမှာ ရှိနေတယ်။ အိမ်ထောင်ကလဲ ပြုမယ်/ပြုတယ်ဆိုရင်လဲ ဒီနက္ခတ် စန်းယှဉ်ချိန်မှာ အဗြဟ္မစရိယာသီလလေး ကျင့်ကြည့်ပေါ့။ အင်မတန် ထူးခြားတာတွေ တွေ့ရပါလိမ့်မယ်။

မူလ/ကောဇာ နှစ်ခုလုံးပေါ့လေ ... ဒီဌာနမှာ ဇနမနက္ခတ် ရှိရင် လိင်ပိုင်းဆိုင်ရာ ကျူးကျော် စော်ကား နှောင့်ယှက်မှုကို ခံရတတ်ပါတယ်။ ဒါမှမဟုတ် ကိုယ်က သူတစ်ပါးကို ကျူးကျော် စော်ကားမိတတ်ပါတယ်။ ဒါတွေကို ဇာတာပါ အခြားနက္ခတ်များနဲ့ ချိန်ပါ။

ခု နမူနာ တွက်ပြထားတဲ့ စက်မှာ မူလနက္ခတ်ဟာ လိင်အင်္ဂါမှာ ရှိနေတယ်။ ဒီနက္ခတ်ဟာ
– အတိတ်နက္ခတ် ဖြစ်တယ် (ပထမတွဲ – အခန်း ၇)
– ဒလိဒ္ဒနက္ခတ် ဖြစ်တယ် (ပထမတွဲ – အခန်း ၁၀)
– ဘီလူးနက္ခတ် ဖြစ်တယ် (ပထမတွဲ – အခန်း ၁၁)
– ကာမနက္ခတ် ဖြစ်တယ် (ပထမတွဲ – အခန်း ၁၃)

လောလောဆယ် စိတ်ကူးပေါက်တဲ့ ပရိယာယ်လေး လေးမျိုး ဆွဲထုတ် ပြလိုက်ပါတယ်။ ဇနမနက္ခတ်ကနေ ကြည့်လိုက်ရင် – အဿဝဏီနက္ခတ် စန်းယှဉ်မွေးသူအတွက်က ဒီမူလနက္ခတ်ဟာ အာခါနက္ခတ်ပါဗျာ။ အဲဒီမယ် မူလ/ကောဇာ ဂြိုဟ်တွေပါ ထည့်လိုက်ဦး။ ပျော်စရာကြီးပေါ့လေ။

အဲသလိုတွေ အဖက်ဖက်က စဉ်းစားတွေးခေါ် ဝေဖန်ချိန်ဆကြရတာပါ။ စာအုပ်ထဲက အလွတ်ကျက် အဟောတွေနဲ့ကတော့ ဈေးထဲက သရောဒယဆရာတွေဆီ သွားပေါ့ဗျာ။`,
  '',
  `သေမယ်ပြောထားပေမယ့် စိုးရိမ်စရာ မရှိပါဘူး။ ခု ဒီစာရေးနေတဲ့ ကျွန်တော်တောင် မူလဇာတာမှာ ဒီနက္ခတ်နဲ့ မွေးတာပါ။ ငယ်စဉ်က ကျန်းမာရေး ညံ့တာတို့၊ သေဘေးတွေ တာတို့ ဘာတို့တွေ ဟောချင် ဟောကြပေါ့။ ကောဇာအရ ဒီကာလမှာ ကျန်းမာရေး ဂရုစိုက်ရတယ်တို့ ဘာတို့ ဒီလိုတွေလဲ ပြောချင် ပြောကြပေါ့။ ဒါတွေက ဗေဒင်ဆရာတွေ ဉာဏ်ကောင်းကြပါတယ်။ အထူး ပြောစရာ မရှိပါဘူး။

ဒီလို စက်တွေဆိုတာက ကျမ်းမှာ ပါတဲ့ အလွတ်ကျက် အဟောတွေ ဟောချင်လဲ ဟော၊ မဟောရင်လဲ ခု ဒီစာအုပ်မှာ ရေးပြနေသလို အစီအရင်တွေအတွက် ဒီစက်တွေကို သုံးချင်သုံးပေါ့။ အနိမိတ် ဟောချင်ရင်တော့ ဒီစက်တွေကို အခြားသော နက္ခတ်များနဲ့ ညှိပြီး ကိုင်ပေါ့။ ဥပမာ မူလဇာတာမှာ ဇနမနက္ခတ်က ခေါင်းကို ရောက်နေပြီး အာခါနက္ခတ်က ဘယ်မှာ၊ သံယောဂနက္ခတ်က ဘယ်မှာ စသည်ဖြင့်တွေ ညှိတတ်ရမယ်လေ။ ဘယ်ဂြိုဟ်က ဘယ်နက္ခတ်မှာ စီးနေပြီး အဲဒီနက္ခတ်က လိင်အင်္ဂါကို ရောက်နေချိန် ဘယ်လို လိင်စိတ်မျိုး ဖြစ်တတ်ပါတယ်တို့ ဘာတို့။ အဲလိုမဟုတ်ဘဲ ငါက သရောဒယတတ်တယ်ကွဆိုပြီး စာအုပ်ထဲ ပါသလောက်နဲ့ အလွတ်ကျက် ဟောတွေ လာဟောလို့ကတော့ မောင်မင်းနိုင်က အရင် ပြုံးစိစိ လုပ်ပြမှာပါပဲ။

ကဲပါလေ ... ထားပါတော့ .... ဒီဘက် ဘယ်ဘက်လက်မှာ ကျွန်တော် ပြောချင်တာက ဒီနက္ခတ်တွေဟာ စရဏနဲ့ ဒါနကို တွဲဖက်ရပါတယ်။ နောက်တစ်နည်းက သက်ကြီးဝါကြီးများရဲ့ မေတ္တာရိပ် ခိုလို့ရပါတယ်။ ဒါဆိုရင် ကျန်းမာရေး ညံ့တဲ့ဘေးတို့၊ အသက်ဘေးတို့က ကင်းပါတယ်။`,
  `တကယ်တော့ ဒီစက်ကို ရေးရခြင်း အကြောင်းက ခုမှ စမှာပါ။ ဒီဌာနမှာ နက္ခတ် သုံးလုံး ရှိပါတယ်။ ပထမဦးဆုံးသော နက္ခတ်ဟာ – ခု ဒီမှာ နမူနာ တွက်ပြထားတာနဲ့ ပြောရမယ်ဆိုရင် ဥတ္တရာဘဒြပုဒ်နက္ခတ်ဟာ ‘တတိယမျက်လုံး’ နက္ခတ် ဖြစ်ပါကြောင်း။ ဖွင့်ချင်ကြရင်ဖြင့် ဖွင့်နိုင်ကြပါကြောင်း။ အခြားသော နက္ခတ်များနဲ့ အနိမိတ် မချိန်ဆခဲ့ရင်၊ ဆရာကောင်း မရှိရင်၊ လောဘတွေကြီးပြီး ထင်ရာစိုင်းခဲ့ရင် ကိုယ့်ထိုက်နဲ့ ကိုယ့်ကံပေါ့လေ။

နောက်တစ်နည်း ပြောရရင် ဒီနက္ခတ်ဟာ ‘အမြင်နက္ခတ်’ ဖြစ်ပါကြောင်း။ ထူးခြားသော အမြင်အာရုံတစ်ခုခု ရှိတတ်တယ်လို့ ပြောချင်တာပါ။ ဒီလို ဇာတာရှင် နှစ်ဦး ကျွန်တော့်ဘဝမှာ တွေ့ဖူးပါတယ်။ တစ်ယောက်က တစ္ဆေ၊ သရဲများကို ရုပ်ရှင်ကြည့်ချိန် မြင်နေရသလိုကို မြင်တတ်သူပါ။ နောက်တစ်ယောက်ကတော့ နတ်လို၊ ရုက္ခစိုးလိုဟာတွေကို မြင်ရသူပါ။ သူကတော့ အစပိုင်းမှာ အလင်းတွေပဲ တွေ့ရတာပါ။ နောက်မှ စရဏတွေ ကျင့်လာပြီးတော့မှ ဒီအလင်းဟာ ရုက္ခစိုး၊ ဒီအလင်းဟာ ဘာ ... အဲလို ခွဲခြား သိမြင်လာတာပါ။ ကောဇာရဲ့ အမြင်သဘောကိုတော့ ပြောမနေတော့ပါဘူးလေ။ ကိုယ်တိုင် သတိထားကြည့်ရင် သိသွားတာပါပဲ။

ကျန်နက္ခတ် နှစ်လုံးကို ကျွန်တော် မသိပါ။ ပြီးတော့ ဒီနက္ခတ် သုံးလုံးမှာ ချမ်းသာမယ်လို့ ပြောခဲ့တာဟာ ဘယ်လိုချမ်းသာမှုမျိုးလဲဆိုတာ ကျွန်တော် မသိပါ။ မူလ/ကောဇာ နှစ်မျိုးလုံးမှာ ဒီလူတွေဟာ ငွေကြေး အပူသောက မရှိသလောက် နည်းတာကိုတော့ သတိထားမိပါတယ်။

လည်ပင်းနက္ခတ်ဟာ ဇနမစန်းရှိသူဟာ ဘဝမှာ တစ်ကြိမ်တစ်ခါတော့ စီးပွား အကြီးအကျယ် ပျက်ရလိမ့်မယ်လို့ ကျမ်းတစ်စောင်မှာ တွေ့ပါတယ်။ ဒီအချက်ကို ကျွန်တော် လက်တွေ့ ဇာတာများနဲ့ မလေ့လာဖူးလို့ ဘာမှ မပြောနိုင်ပါ။ ဒီလည်ပင်းနက္ခတ် စန်းယှဉ်ချိန်မှာ လုပ်ငန်း စတင်ခဲ့ရင် အဲဒီလုပ်ငန်းဟာ တစ်ကြိမ်တစ်ခါပဲဖြစ်ဖြစ် ပြိုကျပျက်စီးမလား .... ဒါလဲ ကျွန်တော် မသိသေးပါဘူး။ ဒါတွေဟာ ဆက်ပြီး လေ့လာရမယ့် အကြောင်းအရာများ ဖြစ်ပါတယ်။

ဒီဂုရုစက်ကို စပြီး တွေ့ခဲ့တာ ဇောတိတတ္ထကျမ်းမှာပါ။ တွေ့တုန်းက အမှတ်တမဲ့ပါပဲ။ ဒီလို ပုံသေဆန်တဲ့ အဟောတွေ မကြိုက်လို့လဲ သရောဒယကျမ်းထဲက ပုံသေ အဟောနဲ့ သွားနေတဲ့ စက်တွေကိုပါ မလေ့လာဘဲ ထားခဲ့တာပါ။ (၂၀၀၉) လောက်ကျမှ တန်တြကျမ်းတစ်စောင်မှာ ဒီဂုရုစက်ကို ပုံသေမဆန်တဲ့ စနစ်နဲ့ တွေ့မိလို့ မှတ်စု ယူထားပြီး သုံးဖြစ်တာပါ။ ရလိုက်တဲ့ မှတ်စုလေးက ပြည့်စုံပြီဆိုတဲ့ အထင်နဲ့ပေါ့လေ။ နောက်တော့မှ ကျမ်းတွေထဲက ဟိုတစ်စ ဒီတစ်စဆိုသလို အချက်အသစ်လေးတွေ တွေ့လာရတာပါ။ (၂၀၂၁) မှာ ဗေဒင်ကို ရသေ့စိတ်ဖြေ လုပ်တော့ချိန်မှာ ဒီဂုရုစက်နဲ့ ပတ်သက်ပြီးတော့ နောက်ထပ် အစအန ရလာတာလေးတွေ ရှိပါတယ်။ ဒါတွေကိုတော့ ကျွန်တော် လက်တွေ့ဇာတာများနဲ့ စနစ်တကျ လေ့လာ မှတ်တမ်းတင်ဖို့ မလွယ်ကူတော့ပါဘူး။

ဟုတ်ကဲ့ ... ဂုရုစက်နဲ့ ပတ်သက်ပြီး ကျွန်တော် လေ့လာ မှတ်သား စုဆောင်းထားမိသမျှ ကုန်ပါပြီ ခင်ဗျာ။`,

];
guruReadings[6] = guruReadings[4] + `

ဘယ်ခြေအတွက် သီးခြား ခွဲပြီး ပြောစရာကတော့ ဒီနက္ခတ်တွေမှာ အကုသိုလ် ထူပြောသော နေရာကို အတတ်နိုင်ဆုံး မသွားရပါဘူး။ ဥပမာ – ပြည့်တန်ဆာခန်း/သားသတ်ရုံဆိုတာတွေပေါ့။ ကိုယ်တိုင်က ဒါကို စီးပွားဖြစ် လုပ်နေတယ်/ရှောင်မရဘူးဆိုရင်လဲ အန္တရာယ်ကင်း အဆောင် ဘာညာလေးတွေ လိုအပ်ပါတယ်။ မမေ့ပါနဲ့။`;
const guruShortReadings = [
  'မင်းအဖြစ်ကို ရစေတတ်တယ်။',
  'ချမ်းသာမယ်။',
  'ချမ်းသာမယ်။',
  'ဇနီးရခြင်းကအစ၊ မိမိ နှစ်လိုသော အရာများ/ မိမိအတွက် နှစ်လိုဖွယ် ဖြစ်စေမယ့် အရာများကို ရမယ်။',
  'ဆင်းရဲမယ်။',
  'ဆင်းရဲမယ်။',
  'ဆင်းရဲမယ်။',
  'သေမယ်။',
  'ချမ်းသာမယ်။',
];
guruReadings.forEach((reading, index) => {
  guruReadings[index] = guruShortReadings[index] + '\n\n' + reading;
});
const guruNames = [...yatraNames.slice(0, 21), 'အဘိဇိ', ...yatraNames.slice(21)];
let chartNames = yatraNames;
let chartRegions = suriyaRegions;
let chartReadings = suriyaReadings;
let chartPlanetAt = solarNakshatraAt;
let chartMode = 'suriya';
let resultMode;
const regionSlots = () => chartRegions.flatMap(([, count], index) => Array(count).fill(index));
const chartSlot = (star, start) => chartMode === 'guru' ? (star - start + 28) % 28 : suriyaSlot(star, start);

function renderSuriyaStars(sunIndex) {
  const markers = byId('suriya-all-markers');
  markers.replaceChildren();
  const svg = 'http://www.w3.org/2000/svg';
  regionSlots().forEach((regionIndex, slot) => {
    const left = slot % 2 === 0;
    const rowY = 13 + Math.floor(slot / 2) * 25;
    const [x, y] = chartRegions[regionIndex][2][0];
    const arrow = document.createElementNS(svg, 'path');
    arrow.setAttribute('d', `M ${left ? -4 : 244} ${rowY} L ${x} ${y}`);
    arrow.setAttribute('class', 'suriya-star-line');
    arrow.setAttribute('marker-end', 'url(#suriya-neutral-arrowhead)');
    const label = document.createElementNS(svg, 'text');
    label.setAttribute('x', left ? -149 : 389);
    label.setAttribute('y', rowY + 3);
    label.setAttribute('text-anchor', left ? 'start' : 'end');
    label.setAttribute('class', 'suriya-marker-label');
    label.textContent = chartNames[(sunIndex + slot) % chartNames.length] + ' (' + chartRegions[regionIndex][0] + ')';
    const group = document.createElementNS(svg, 'g');
    group.setAttribute('role', 'button');
    group.setAttribute('tabindex', '0');
    group.setAttribute('aria-label', label.textContent + ' အဟော');
    const showReading = () => {
      byId('suriya-star-title').textContent = group.dataset.gozaName || label.textContent;
      byId('suriya-star-reading').textContent = chartReadings[regionIndex];
      byId('suriya-star-dialog').showModal();
    };
    group.addEventListener('click', showReading);
    group.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        showReading();
      }
    });
    group.dataset.slot = slot;
    group.append(arrow);
    if (chartMode === 'guru') group.append(label);
    markers.append(group);
  });
}

function highlightSuriyaSlot(slot, kind) {
  const group = byId('suriya-all-markers').children[slot];
  if (group) group.classList.add(kind);
}

function updateSuriya(starIndex, sunIndex) {
  const regionIndex = regionSlots()[chartSlot(starIndex, sunIndex)];
  const region = chartRegions[regionIndex];
  const starName = chartNames[starIndex];
  byId('suriya-result').textContent = starName + ' — ' + region[0];
  byId('suriya-reading').hidden = false;
  byId('natal-reading-title').textContent = 'မူလအရအဟော';
  byId('natal-reading-info').textContent = 'ဇနမနက္ခတ် - ' + starName + 'နက္ခတ်\nခန္ဓာကိုယ်အစိတ်အပိုင်း - ' + region[0];
  byId('suriya-reading-text').textContent = chartReadings[regionIndex];
  renderSuriyaStars(sunIndex);
  highlightSuriyaSlot(chartSlot(starIndex, sunIndex), 'natal-marker');
}
const readingButtons = [...document.querySelectorAll('[data-reading]')];

function showReadingTab(tab) {
  for (const button of readingButtons) {
    const active = button.dataset.reading === tab;
    button.setAttribute('aria-pressed', String(active));
    byId('reading-' + button.dataset.reading).hidden = !active;
  }
}

for (const button of readingButtons) {
  button.addEventListener('click', () => showReadingTab(button.dataset.reading));
}

function renderChartReadings() {
byId('reading-natal').querySelectorAll('.entry').forEach(card => card.remove());
for (const [index, reading] of chartReadings.entries()) {
  const card = document.createElement('article');
  card.className = 'entry';
  const heading = document.createElement('h3');
  heading.textContent = chartRegions[index][0];
  const paragraph = document.createElement('p');
  paragraph.textContent = reading;
  card.append(heading, paragraph);
  byId('reading-natal').append(card);
}
}

let birthStarIndex;
let chartBirthInstant;
const gozaResult = byId('goza-result');
function updateGoza(instant = new Date()) {
  const markers = byId('suriya-all-markers');
  const previous = markers.querySelector('.goza-marker');
  if (previous) {
    previous.classList.remove('goza-marker');
    previous.setAttribute('aria-label', previous.dataset.originalLabel);
    delete previous.dataset.gozaName;
  }
  byId('goza-time').textContent = new Intl.DateTimeFormat('my-MM', {
    timeZone: 'Asia/Yangon', dateStyle: 'medium', timeStyle: 'medium',
  }).format(instant) + ' (မြန်မာစံတော်ချိန်)';
  byId('goza-panel').hidden = false;
  try {
    const sun = chartPlanetAt(instant);
    const slot = chartSlot(birthStarIndex, sun.index);
    const regionIndex = regionSlots()[slot];
    if (chartMode !== 'guru') highlightSuriyaSlot(slot, 'goza-marker');
    const position = document.createElement('p');
    const starName = chartNames[(sun.index + slot) % chartNames.length];
    const separateMarker = byId('guru-goza-marker');
    separateMarker.hidden = chartMode !== 'guru';
    separateMarker.toggleAttribute('hidden', chartMode !== 'guru');
    if (chartMode === 'guru') {
      const [[x, y]] = chartRegions[regionIndex][2];
      const labelY = 382;
      byId('guru-goza-arrow').setAttribute('d', `M 120 369 L 244 357 L 244 ${y} L ${x} ${y}`);
      const label = byId('guru-goza-label');
      label.setAttribute('x', 120);
      label.setAttribute('y', labelY);
      label.setAttribute('text-anchor', 'middle');
      label.textContent = starName + ' (' + chartRegions[regionIndex][0] + ') (ကောဇာ)';
    }
    const marker = markers.children[slot];
    marker.dataset.gozaName = starName + ' (' + chartRegions[regionIndex][0] + ')';
    marker.dataset.originalLabel = marker.getAttribute('aria-label');
    marker.setAttribute('aria-label', starName + ' အဟော');
    position.textContent = 'ဇနမနက္ခတ် - ' + starName + 'နက္ခတ်\nခန္ဓာကိုယ်အစိတ်အပိုင်း - ' + chartRegions[regionIndex][0];
    byId('goza-reading-title').textContent = 'ကောဇာအရအဟော';
    const reading = document.createElement('p');
    reading.textContent = chartReadings[regionIndex];
    byId('goza-solar-star').textContent = 'ကောဇာ' + chartPlanetLabel() + ' — ' + chartNames[sun.index] + '၊ ပါဒ ' + mm(sun.pada);
    byId('goza-longitude').textContent = chartPlanetName() + ' လောင်ဂျီတွဒ် — ' + mm(sun.longitude.toFixed(4)) + '°';
    const { entry, exit } = solarNakshatraWindow(instant, chartPlanetAt);
    const boundaryFormat = new Intl.DateTimeFormat('my-MM', {
      timeZone: 'Asia/Yangon', dateStyle: 'full', timeStyle: 'short',
    });
    byId('goza-solar-entry').textContent = boundaryFormat.format(entry);
    byId('goza-solar-exit').textContent = boundaryFormat.format(exit);
    byId('goza-solar-window').hidden = false;
    gozaResult.replaceChildren(position, reading);
    byId('suriya-upagraha').hidden = chartMode !== 'suriya';
    if (chartMode === 'suriya') renderSuriyaUpagraha(chartBirthInstant, instant, boundaryFormat);
    saveChart(chartMode, {transit: instant.toISOString()});
  } catch {
    byId('goza-solar-window').hidden = true;
    gozaResult.textContent = 'ကောဇာအဟောကို တွက်မရပါ။';
    byId('suriya-upagraha').hidden = true;
  }
}

byId('goza-custom-form').addEventListener('submit', event => {
  event.preventDefault();
  if (birthStarIndex === undefined) return;
  const [date, time] = byId('goza-custom-time').value.split('T');
  const error = byId('goza-custom-error');
  try {
    updateGoza(myanmarBirthInstant(date, time));
    error.textContent = '';
  } catch {
    error.textContent = 'ရွေးထားတဲ့ ရက်နဲ့ အချိန်ကို ပြန်စစ်ပါ။';
  }
});

byId('goza-now').addEventListener('click', () => {
  if (birthStarIndex === undefined) return;
  byId('goza-custom-time').value = '';
  byId('goza-custom-error').textContent = '';
  updateGoza();
});

function connectTownSearch(prefix) {
  const city = byId(prefix + '-city');
  const search = byId(prefix + '-city-search');
  function renderCities() {
    const selected = city.value;
    const query = search.value.trim().normalize().toLowerCase();
    city.replaceChildren(new Option('မြို့ရွေးပါ', ''));
    for (const [index, [name, english, region]] of towns.entries()) {
      const label = [name, english, region].filter(Boolean).join(' · ');
      if (label.normalize().toLowerCase().includes(query)) {
        city.add(new Option(label, String(index)));
      }
    }
    if (city.options.length === 1) {
      city.options[0].text = 'ကိုက်ညီတဲ့ မြို့ မတွေ့ပါ';
    }
    city.value = [...city.options].some(option => option.value === selected) ? selected : '';
  }
  search.addEventListener('input', renderCities);
  renderCities();
  return city;
}

function readBirthInstant(prefix) {
  const readPart = (name, min, max) => {
    const value = ascii(byId(prefix + '-' + name).value.trim());
    const number = Number(value);
    if (!/^\d+$/.test(value) || number < min || number > max) {
      throw new RangeError('Invalid birth ' + name);
    }
    return number;
  };
  const pad = number => String(number).padStart(2, '0');
  const day = readPart('day', 1, 31);
  const month = readPart('month', 1, 12);
  const year = readPart('year', 1900, 2100);
  const hour = readPart('hour', 1, 12);
  const minute = readPart('minute', 0, 59);
  const second = readPart('second', 0, 59);
  const period = byId(prefix + '-period').value;
  if (!['AM', 'PM'].includes(period)) throw new RangeError('Invalid birth period');
  const hour24 = hour % 12 + (period === 'PM' ? 12 : 0);
  const birthDate = [year, pad(month), pad(day)].join('-');
  const birthTime = [hour24, minute, second].map(pad).join(':');
  return myanmarBirthInstant(birthDate, birthTime);
}

connectTownSearch('janma');

byId('janma-form').addEventListener('submit', event => {
  event.preventDefault();
  const result = byId('janma-result');
  try {
    const instant = readBirthInstant('janma');
    const { index, pada, longitude } = chartMode === 'guru' ? guruNakshatraAt(instant, true) : janmaAt(instant);
    const sun = chartPlanetAt(instant);
    birthStarIndex = index;
    chartBirthInstant = instant;
    showReadingTab('current');
    updateSuriya(index, sun.index);
    updateGoza();
    const degree = mm(longitude.toFixed(4));
    result.textContent = '';
    byId('suriya-calculation').textContent = chartNames[index] + 'နက္ခတ် · ပါဒ ' + mm(pada) + ' · လ ' + degree + '° · ' + chartPlanetLabel() + ' ' + chartNames[sun.index] + ' · ပါဒ ' + mm(sun.pada) + ' · ' + chartPlanetName() + ' ' + mm(sun.longitude.toFixed(4)) + '°';
    resultMode = chartMode;
    window.location.hash = chartMode + '-result';
  } catch {
    birthStarIndex = undefined;
    byId('suriya-all-markers').replaceChildren();
    byId('suriya-result').textContent = '';
    byId('suriya-reading').hidden = true;
    byId('goza-panel').hidden = true;
    gozaResult.replaceChildren();
    result.textContent = 'မွေးရက်၊ မွေးချိန်နှင့် မြို့ကို ပြန်စစ်ပါ။';
  }
});

const chartPlanetName = () => chartMode === 'guru' ? 'ကြာသပတေးဂြိုဟ်' : 'တနင်္ဂနွေဂြိုဟ်';
const chartPlanetLabel = () => chartMode === 'guru' ? 'ကြာသပတေးစီးနက္ခတ်' : 'နေစီးနက္ခတ်';

function selectChart(mode) {
  if (chartMode !== mode) byId('guru-goza-marker').setAttribute('hidden', '');
  chartMode = mode;
  byId('suriya').classList.toggle('guru-chart', mode === 'guru');
  byId('suriya').querySelector('.suriya-figure').setAttribute('viewBox', mode === 'guru' ? '-155 0 550 400' : '-12 0 264 360');
  const guru = mode === 'guru';
  chartNames = guru ? guruNames : yatraNames;
  chartRegions = guru ? guruRegions : suriyaRegions;
  chartReadings = guru ? guruReadings : suriyaReadings;
  chartPlanetAt = guru ? guruNakshatraAt : solarNakshatraAt;
  const title = guru ? 'ဂုရုစက်' : 'သူရိယစက်';
  byId('chart-title').textContent = title;
  byId('suriya-output-title').textContent = title + ' ရလဒ်';
  byId('chart-edit').href = '#' + mode;
  byId('chart-entry-label').textContent = chartPlanetName() + ' နက္ခတ်ထဲ ဝင်ချိန်';
  byId('chart-exit-label').textContent = chartPlanetName() + ' နက္ခတ်မှ ထွက်ချိန်';
  renderChartReadings();
}

const upaReadings = [
`နေစီးနက္ခတ်ကနေ (၅) လုံးမြောက် နက္ခတ်ဟာ ဝိဒြုမနက္ခတ်လို့ ခေါ်ပါတယ်။ ဝိဒြုမဆိုတာ အဆင်းကနေ အလင်းရောင်တွေ ပြိုးပြိုးပြက်ပြက်ထွက်နေတဲ့ နတ်သစ်ပင်ကြီးက သူ့ရဲ့ အဆင်းထဲ ထည့်ပြီး ဝှက်ထားတဲ့ နက္ခတ်လို့ ပြောချင်တာပါ။ ဒီနက္ခတ်မှာ အကျိုးပေးကို ဘာပြောထားလဲဆိုတော့ သားသမီး သေမယ်လို့ ပြောထားပါတယ်။ မူလဇာတာမှာ ဒီနက္ခတ်နဲ့ စန်းယှဉ်မွေးထားသူဟာ သားသမီး သေတတ်ပါတယ်။ ဒီလို သေရမှာ ပထမသားဦးလေး သေတာ ဖြစ်ဖို့ ရာခိုင်နှုန်း အများဆုံးပါ။ သေရမှာလဲ ပိုက်ထဲ သေတာ၊ မွေးပြီးပြီးချင်း လေးငါးလကနေ တစ်နှစ်အတွင်း သေတာ ဖြစ်ဖို့ ရာခိုင်နှုန်း အများဆုံးပါ။ ဒီအတွက်က လင်မယား နှစ်ယောက်လုံးရဲ့ ဇာတာကို စစ်ရပါတယ်။ တစ်ယောက်မှာ ဒီအချက်ပါလာရင်တောင် အဲဒီလို သားဦးကလေး ပျက်စီးဖို့ သေချာသလောက်ပါပဲ။ ကလေး ဘယ်တော့ သေမယ်ဆိုတာ ကလေးဇာတာကနေ စစ်ရပါတယ်။

ဒီကလေးဟာ မသေဘူးဆိုရင်တောင် လုံးဝ အမှီပြု ဖြေနိုင်တာက ဟောဒီကလေးဟာ မိဘအိမ်က ထွက်သွားပါလိမ့်မယ်။ ထွက်သွားပြီးရင် ပြန်မလာတော့ပါ။ ပြန်လာရင်လဲ သူ့သဘောနဲ့ သူပဲ ပြန်လာတာ ဖြစ်ပါလိမ့်မယ်။ ဒါမှမဟုတ် ယတြာတွေ ဘာတွေနဲ့ မရမက ခေါ်ထားလို့ ပြန်လာတာပါ။ ပြန်လာပြီးရင်လဲ သခင့်တေ့လိုပဲ နေသွားပါလိမ့်မယ်။ သေချာတာက ဒီကလေးမျိုးဟာ ဘယ်တော့မှ မိဘ လက်ထက်လက်ရင်း အမွေ မဆက်ခံပါ။ နောက်ပြီး ဒီကလေးဟာ မိဘတွေနဲ့ အနေအထိုင် အကျင့်အကြံများအားလုံးနဲ့ ဖြောင့်ဖြောင့်ကြီး ဆန့်ကျင်ပါလိမ့်မယ်။ ဒီလို မပြောလို့ မကောင်းဘူး ဘာညာကချည်း တွေးမနေကြပါနဲ့။ မိဘတွေကို ပစ်သွားပြီး တောထွက် တရားရှာနေတဲ့ သူတော်စင်ကြီးတွေမှာလဲ သူတို့မိဘ နှစ်ပါးထဲက တစ်ပါးဟာ ဝိဒြုမ သင့်ထားသူတွေပါ။

ကျွန်တော် မွေးလာတော့ ရပ်ကွက်ထဲက ဗေဒင်ဆရာကြီး တစ်ယောက်က အဖေနဲ့ အမေကို မေးပါတယ်။ ကိုယ်ဝန်ပျက်ဖူးသလားတဲ့။ ပျက်မကျဖူးပါဘူးဆိုတော့ ‘ဒါဆို ဒီကလေးကို နင်တို့ သားအရင်းလို မမှတ်ပါနဲ့တော့။ ကိုယ့်ဆီ ခဏ လာလည်တဲ့ ဧည့်သည်အဖြစ် မှတ်ကြပါ။ ဒီဘဝကို သူ့အလုပ် သူလုပ်ဖို့ပဲ လာတာပါ။ နင်တို့ အလုပ် လုပ်ဖို့ လာတာ မဟုတ်ပါဘူး။ အလုပ်မရ နင်တို့ဆီ ဆက်နေတာပြီး အားဖြည့်တဲ့ သဘောပါ’ လို့ ပြောပါတယ်။

ဆက်ပြောဦးမယ်။ ဝိဒြုမ သင့်ထားသူဟာ အမြင့်ကနေ ပြုတ်ကျပြီး ခြေထောက်ကျိုးတာ၊ သေတာပါ ဒုက္ခရတာ ဖြစ်တတ်ပါတယ်။ မူလဇာတာမှာ ဝိဒြုမသင့်ထားသူတွေကို ကျွန်တော် လေ့လာမိသလောက်က ခါးအောက်ပိုင်းမှာ ဖြစ်ကြတာ များပါတယ်။

လောကမှာ အကောင်းနဲ့ မကောင်းဟာ အမြဲ နှစ်တွဲနေတတ်ပါတယ်။ ဝိဒြုမဟာလဲ အင်မတန် ကောင်းတာတွေ ရှိပါတယ်။ မူလဇာတာမှာ ဝိဒြုမ သင့်ထားသူများဟာ ‘အလိုလို ကြိုတင်သိတဲ့ စိတ်’ အလွန် အားကောင်းပါတယ်။ ပြီးတော့ သူတို့တွေ စဉ်းစားဆင်ခြင်ပြီး မေ့လိုက်တဲ့ အနာဂတ်ကို ခန့်မှန်းစကားတွေဟာ ကြောက်စရာ ကောင်းအောင် မှန်တတ်ပါတယ်။ ဒီလူတွေမှာ နောက်ထပ် ထူးခြားချက်က ဘာလဲဆိုရင် စဉ်းစားတွေးခေါ် အကွက်ချတာ သိပ်တော်တဲ့ အချက်ပါ။ နောက်ပြီး သူတို့ဟာ ဘဝမှာ အခွင့်အလမ်းကောင်းတွေကို လမ်းသွားရင်း ခလုတ်တိုက် ကောက်ရသလို မကြာခဏ ရလေ့ရှိကြပါတယ်။ ဒီလူတွေဟာ ပစ္စည်းပျောက် ရှာတာကအစ ပြဿနာတွေကို အဖြေရှာတာအဆုံး စိတ်ကို လျှော့ပေး လွှတ်ပေးပြီးရင် စိတ်က ပေါ်လာသလို လိုက်လုပ်တဲ့အခါ ချက်ချင်းပဲ သူများ မသိနိုင် မရနိုင်တာတွေကို ရတတ်ကြပါတယ်။ အရေးကြီး အလုပ်တစ်ခုခုကို (ဘာအစီအစဉ်မှ ကြိုတင်ချထားလို့ မရတာတွေမှာ) လုပ်တော့မယ်ဆိုရင်လဲ စောစောက ပြောထားတဲ့ အလိုလို ကြိုတင်သိတဲ့ စိတ် အားကိုးနဲ့ လုပ်သွားရင် စိတ်ထဲက ပေါ်လာသလို လျှောက်လုပ်သွားရင် အံ့ဩစရာ အောင်မြင်မှုတွေ ရကြပါတယ်။

ဒါကြောင့် .... မိမိရဲ့ ဇနမနက္ခတ်ဟာ ကောဇာတနင်္ဂနွေကနေ ကြည့်လို့ ဝိဒြုမ သင့်ချိန်မှာ အကြားအမြင် ရဖို့ အဓိဋ္ဌာန် စပြီး ဝင်နိုင်ပါတယ်။ ဗေဒင်ဆရာတွေကလဲ ဗေဒင် အဟောမှန်ဖို့ ဒီကာလမှာ အဓိဋ္ဌာန် ဝင်နိုင်ပါတယ်။ အပေါ်မှာ ပြောထားတဲ့ ကောင်းကျိုးတွေအတွက်လဲ ဒီကာလမှာ ဆောင်ရွက်နိုင်ပါတယ်။ ကိုယ့်ရဲ့ ဇနမနက္ခတ်နဲ့ မကြည့်ဘဲ ကောဇာ စန်းစီးနက္ခတ်နဲ့ ကြည့်ပြီး လုပ်လဲ ရတာပါပဲ။ အခွင့်သင့် နည်းနည်းပဲ ကွာတာပါ။

ဝိဒြုမ မကောင်းကျိုးတွေ ပယ်ဖို့ ယတြာ လုပ်ချင်ရင် တနင်္ဂနွေ ယတြာကို လုပ်ရပါတယ်။ မူလဇာတာအတွက်ဆိုရင်တော့ တစ်သက်တာ လုပ်နေရပါလိမ့်မယ်။ ကောဇာ တနင်္ဂနွေစီး နက္ခတ်ကနေ ကိုယ့်ရဲ့ ဇနမနက္ခတ် ဝိဒြုမ သင့်တာဆိုရင်တော့ သင့်နေတဲ့ ရက်ကလေးတွေမှာ လုပ်ရင် ရပါတယ်။

တနင်္ဂနွေဟာ နက္ခတ် တစ်လုံးပေါ်ကို ပျမ်းမျှ (၁၃) ရက်ခွဲပါတယ်။ ဒီကာလတွေမှာ မိမိ မောင်းနေကျ မဟုတ်တဲ့ ယာဉ်တွေ မောင်းတာမျိုး၊ တက်နေကျမဟုတ်တဲ့ အမြင့် တက်တာမျိုးကို ရှောင်ရပါတယ်။ မဖြစ်မနေ လုပ်ရမယ်ဆိုရင်တော့ တနင်္ဂနွေ ယတြာ နဝနဝင်း၊ ဘေးကင်းစေတဲ့ အဆောင်တွေ ဆောင်ပြီးမှ လုပ်သင့်ပါတယ်။

စကားစပ်မိလို့ ပြောရရင် ကောဇာတနင်္ဂနွေဟာ ကိုယ့်ရဲ့ ဇနမနက္ခတ်ပေါ် စီးလာရင်လဲ တနင်္ဂနွေ ယတြာပဲ ချေရပါတယ်။ အခြားသော ပါပဂြိုဟ်များမှာလဲ ဒီသဘောတရားအတိုင်းပဲ ဒီဂြိုဟ်တွေရဲ့ ယတြာကိုပဲ ချေရပါတယ်။

မိမိရဲ့ မူလဇာတာက တနင်္ဂနွေစီးသော နက္ခတ်ကို ကောဇာတနင်္ဂနွေ လာစီးရင်လဲ တနင်္ဂနွေယတြာပဲ ချေရပါတယ်။ အဲသလိုပဲ မူလနဲ့ ကောဇာဇာတာမှာ အခြားဂြိုဟ်များကိုလဲ သိထားပါ။`,
`နေစီးနက္ခတ်ကနေ (၈) လုံးမြောက် နက္ခတ်ဟာ သူလနက္ခတ်လို့ ခေါ်ပါတယ်။ သူလနက္ခတ်မှာ ပြောထားတဲ့ အကျိုးပေးကတော့ ဆွေထွက်မျိုး ဖြစ်မယ်၊ ပင်ပန်းဒုက္ခတွေ့ရမယ်၊ စိတ်ဒဏ်ရာတွေ ရမယ်။ mental trauma လို့ခေါ်တဲ့ စိတ်ဒဏ်ရာတွေဟာ ဘယ်လောက်ဆိုးရွားတယ်ဆိုတာကို ခံစားဖူးသူတွေမှာ သိကြတာပါ။

အမျိုးသမီးများဟာ မူလဇာတာမှာ သူလသင့်ထားရင် မုဆိုးမ ဖြစ်မယ်။ မင်္ဂလာဆောင်ချိန်မှာ စန်းယှဉ်နက္ခတ်ဟာ သူလသင့်နေရင်လဲ ယောကျ်ားဖြစ်သူ သေမယ်။ သူ့ဇာတာမှာ သေဖို့ ကံပါခဲ့ရင် လင်မယား ကွဲမယ်။ မကွဲရင် အဲဒီယောကျ်ား တဖြည်းဖြည်းနဲ့ အသက်တိုမယ်။

မူလဇာတာမှာ သူလသင့်ထားသူတွေဟာ သွေးထွက်သံယို ခဏခဏ ဖြစ်တတ်တာက အသေးစားမှားများ၊ ဆရာဝန်တွေ၊ ဆေးတွေ ရှိတယ်။ သေခါနီးလို သွေးသားလဲ သေချင်နဲ့ သေလုမတတ်ဖြစ်လာမှကြားရေး သုံးပါးဆိုတဲ့ အသုဘာ ကမ္မဋ္ဌာန်းကို ထိုင်ဖို့မဟုတ်ဘဲ ကိုယ့်လက်လေးပါ ရေးထားတယ်။ အင်မတန် ဆိုးတာက ငယ်စဉ်မှာ ဘာမှမရှိ စိတ်ထဲကိုက်တတ်၊ စိတ်ဒဏ်ရာ ရတတ်တာက အရူးမ လင်လိုချင်သလို အသေကို အနေနဲ့အထိုင် ခက်တာပါဗျာ။ ဒါပေမယ့် ဒီလူတွေဟာ သူတို့ကို ချစ်အောင် စွဲအောင် နည်းနည်းလေး ပြောပေး၊ လုပ်ပေးလိုက်တာနဲ့ အင်မတန် စွဲလမ်း ချစ်ခင် တွယ်တာနေတတ်ကြပါတယ်။

မူလဇာတာတွေကို ဘေးကပ်ထား .... ကောဇာမှာ သူလသင့်ထားသော နက္ခတ်မှာ စကားပြောတာကအစ အပြုအမူများ အားလုံးကို အထူး ဆင်ခြင်ရပါတယ်။ ကိုယ်က သာမန် ပြောလိုက်/လုပ်လိုက်တာဟာ တစ်ဖက်သား ရင်ထဲ အင်မတန် ထိခိုက်နာကျင် ဝမ်းနည်းစရာ ဖြစ်တတ်ပါတယ်။ အဲသလိုပဲ ကိုယ့်ရင်ထဲမှာလဲ စိတ်ထိခိုက်ဝမ်းနည်းလွယ်၊ စိတ်ဒဏ်ရာ ရလွယ်စေတတ်ပါတယ်။ စွဲလမ်း ချစ်ခင် တွယ်တာစေတတ်တာလဲ အပေါ်မှာ ရေးခဲ့သလိုပဲ နားလည်ပြီး သုံးတတ်စေချင်ပါတယ်။ ကောဇာမှာ သူ့တစ်ပါးရင်ထဲ နေရာယူဖို့ အကောင်းဆုံး နက္ခတ်ပါ။

မူလဇာတာမှာ သူလသင့်ထားသူဟာ တံတွေးထွေးတတ်၊ ချွဲဟပ်တတ်တဲ့ အကျင့်ရှိရင် ပိုဆိုးတတ်ပါတယ်။ သူလသင့်ရင် ရတတ်တယ်ဆိုတဲ့ ဆိုးကျိုးတွေ ပိုရမယ်လို့ ပြောတာပါ။ ကွမ်းစားပြီး ကွမ်းတံတွေး ထွေးတာရင် ပိုဆိုးပါပြီ။ ဘာလို့လဲဆိုတော့ သူလဆိုတာ တံတွေးလိုလဲ အနက်ရလို့ပါ။ လက်တွေ့ ဇာတာတွေနဲ့ လူပေါင်းများစွာကို လေ့လာပြီးမှ ဒီစကား ကျွန်တော် ပြောတာပါ။

ကောဇာ တနင်္ဂနွေစီးနက္ခတ်ကနေ ကိုယ့်ရဲ့ ဇနမနက္ခတ် သူလသင့်တာဆိုရင် အဲဒီရက်တွေမှာ မိမိ ကိုင်တွယ်နေကျ မဟုတ်သော ချွန်ထက်တဲ့ ပစ္စည်းများကို ကိုင်တွယ်မယ်ဆိုရင် အထူး သတိထား ကိုင်တွယ်ရပါတယ်။

သူလဆိုတာ တံကျင်လိုလဲ အနက်ရပါတယ်။ ရှေးခေတ်မှာ တံကျင်လျှိုပြီး သတ်စေလို အပေးခံရသူတွေဟာ ဒီနက္ခတ်နဲ့ သက်ဆိုင်ပါတယ်။ ဒါကြောင့် ဒီနက္ခတ်သဘောတရားဟာ ပင့် တစ်မျိုးမျိုးနဲ့ မင်းပြစ်မင်းဒဏ် သင့်တတ်ပါတယ်။ စူးဒဏ်အရာမှာ ဒဏ်ပေးခံရတယ်ဆိုတာလဲ ဒီနက္ခတ်နဲ့ သက်ဆိုင်ပါတယ်။ သူလသင့်နေချိန်မှာ အကုသိုလ်စေလိုလို့ပဲ လယ်သမားဖြစ်စေ၊ မဆိုင်လို လယ်သမားဖြစ်စေ၊ အဲဒီလူတွေဟာ လိပ်ခေါင်း ထတတ်ပါတယ်။ လိပ်ခေါင်း တက်တဲ့ဆိုမှဟာ တံကျင်လျှိုခံရသလိုမျိုး။

သူလဆိုတာ ဝံ့ရံ့၊ အလိုလိုလဲ အနက်ရပါတယ်။ ဒါကြောင့် သူလမကောင်းကျိုးများ ကျေပျောက်/လျော့ပါးစေဖို့ ဝံ့ရံ့၊ သဘောနဲ့အလိုလိုသူတွေလဲ ဆက်သွယ်အဆင် အကျိုးပေးပါတယ်။ ဒါကြောင့် သူလ သင့်ထားသူများဟာ တာဝန်ထမ်းဆောင်နေလို့ နာမည်ဂုဏ်သတင်း ကျော်ကြားမှုကို ရတတ်ပါတယ်။ ဒါပေမယ့် ကောဇာမှာ သူလသင့်ချိန်မှာတော့ နာမည်ကြီးဖို့ အဓိဋ္ဌာန်လုပ်တာများ မလုပ်သင့်ပါဘူး။ နာမည်ကြီးလာရင်လဲ စိတ်ထိခိုက်လွယ်တာက တွဲပါလာတတ်တာမျိုးလို့ပါ။

သူလဆိုတာ လှံတံလို့ ပြောနေတော့ပါ။ ဒီကာလမှာ မိမိ ကိုးကွယ်ရာ နတ်များမှာ လှံကိုင်တဲ့ နတ်ကို လှံတံ လှူခဲ့ရင် ပြောခဲ့သမျှ ဆိုးကျိုးတွေ အကုန်လုံးနီးပါး ကျေပျောက်ပါတယ်။ ပြီးတော့ စိတ်မှာ ရှိပြီး ဒဏ်ရာများလဲ ကျေပျောက်လွယ်သလို စိတ်နှလုံးကြံ့ခိုင်လာပြီး နောင်မှာ စိတ်ဒဏ်ရာ အလွယ်တကူ မရတော့ပါ။

သီဝဟာ ခရင်းခွ သုံးခွပါတဲ့ လှံတံကို ကိုင်တာပါ။ ဒေဝသယျကို တနင်္လာ စီးမိုးပါတယ်။ သီဝဟာ တနင်္ဂနွေဂြိုဟ်ကို စီးမိုးပါတယ်။ အဲဒီတော့ ဒေဝလုပ်ထားတဲ့ သုံးခွပါတဲ့ လှံကလေးတစ်ချောင်းကို ဟောဒီ သူလသင့်ထားချိန်မှာ သူ့ကို လှူထားခဲ့ရင် ....

သူလနက္ခတ်အတွက်က တနင်္လာ ယတြာကို ချေနေရပါတယ်။`,
`နေစီးနက္ခတ်ကနေ ၁၄ လုံးမြောက် နက္ခတ်ဟာ သန္နိပါတနက္ခတ်လို့ ခေါ်ပါတယ်။ သန္နိပါတဆိုတာ အဖျားပါ။ တိုက်ဖွိုက်/ငှက်ဖျား/ကိုဗစ်လို အဖျားမျိုးတွေကို ပြောတာပါ။ တကယ်တမ်းက ကျမ်းက ပြောချင်တဲ့ အဖျားဆိုတာက မြန်မာဆေးပညာမှာ သန္နိပါတအဖျားလို့ ခေါ်တဲ့ အဖျားပါ။ ဒီအဖျားအကြောင်း အတိအကျ သိချင်ရင် ဆေးကျမ်းတွေမှာ သွားကြည့်ပါလို့ပဲ ပြောရမယ်။ ဗေဒင်ပညာရှင်ကတော့ ဒီလူတွေဟာ မကြာခဏ ဖျားတတ်ပါတယ်။ သေရင်လဲ အဖျားနဲ့ သေတာက များပါတယ်။ ကောဇာမှာ စန်းယှဉ်နက္ခတ်ဟာ မူလ/ကောဇာ တနင်္ဂနွေကနေ သန္နိပါတသင့်ထားတယ်ဆိုရင် အဲဒီကာလမှာ မဖျားဖို့ အထူးဂရုစိုက်ရပါတယ်။ ဖျားရင် အဖျား တအားကြီးပါလိမ့်မယ်။

မူလဇာတာမှာ စန်းယှဉ်နက္ခတ်ဟာ သန္နိပါတသင့်နေတဲ့ မိန်းမတွေဟာ လင်သေသော ဖြစ်မယ်လို့ ဆိုပါတယ်။ ယောကျ်ားတွေမှာတော့ မယားသေတတ် မရှိဘူးလို့ ဆိုပါတယ်။ သဘာဝက ရှိမရှိ မသိပါ။ ဒီစာအုပ်မှာ ရေးထားတာတွေကို ကျွန်တော် အနိမိတ် မလေ့လာဖူးပါ။

မူလဇာတာမှာ စန်းယှဉ်နက္ခတ်ဟာ သန္နိပါတသင့်နေရင် အပြင်းအထန် ထိခိုက် ဒဏ်ရာ ရတတ်ပါတယ်။ ကောဇာမှာလဲ ဒီအချက်ကို အထူး သတိကပ်ရပါတယ်။

မူလဇာတာမှာ စန်းယှဉ်နက္ခတ်ဟာ သန္နိပါတသင့်နေရင် ဒီလူဟာ တစ်သက်မှာ အနည်းဆုံး တစ်ကြိမ်ဖြစ်စေ စီးပွားရေးဟာ လုံးဝ ပြိုလဲ ပျက်စီးပါလိမ့်မယ်။ သန္နိပါတသင့်နေချိန် ဆောက်တဲ့အိမ်ဟာ ပြိုကျခြင်း/မီးလောင်ခြင်းဘေး အထူးသတိထားရပါတယ်။ ဘာလို့လဲဆိုတော့ သန္နိပါတဟာ ပြိုကျပျက်စီးခြင်းပါ။

သန္နိပါတဟာ အဆောက်အဦပြိုလဲခြင်းလို့လဲ အနက်ရပါတယ်။ ဒါကြောင့် ကောဇာမှာ သန္နိပါတသင့်ချိန်မှာ ခေါင်မိုး မိုးရတာသစ်၊ အထူး အခွင့်အရေး ရှိတာပါဗျာ။ သုံးကြည့်ကြပေါ့လေ။ ဒီတော့ ကောဇာမှာ သန္နိပါတသင့်သူများဟာ မုဆိုး/ကိုယ်စားလှယ်/သဘာဝန်/ဓာတုဗေဒပစ္စည်းများ ရောင်းဝယ်သူ စသည်ဖြင့် အလုပ်များ လုပ်ခဲ့ရင် .... စွန့်ဦးတီထွင်မှု လုပ်ရင်မှာလဲ ဒီလူတွေဟာ သိပ်တော်တာပါ။ ဒါဖြင့် ကောဇာမှာ သန္နိပါတသင့်ချိန်မှာ ဘယ်သူမဆို စွန့်ဦးတီထွင်မှု လုပ်ခဲ့ရင် ....

သန္နိပါတဆိုတာ စုစည်းခြင်း/စုဝေးခြင်းလို့လဲ အနက်ရပါတယ်။ ဘုရားရှင်တို့ရဲ့ လက်ထက်တော်ပိုင်းမှာ မဟာသန္နိပါတအစည်းအဝေးဆိုပြီး ကျမ်းတော်ထဲမှာ သိကြမှာပါ။ အဲဒီ စုပြီး ဖျားကြတာ မဟုတ်ရပါဘူးဗျာ။ ဒါကြောင့် မူလဇာတာမှာ သန္နိပါတ သင့်ထားသူများဟာ အစုအဝေး အစုအဆောင်း အလွန်ကောင်းပါတယ်။ ပျောက်ထားလိုမျိုးကအစ ဘာကိစ္စအတွက်မဆို လူစုချင်ရင်လဲ သူတို့ကို ခိုင်းရင် အလွန်လွယ်တာပါ။

သန္နိပါတဆိုတာ အပ်ကျသံမကြားရလောက်အောင် တိတ်ဆိတ်ငြိမ်သက်ခြင်းကို ခေါ်ပါတယ်။ ဒါကြောင့် ဒီလူတွေဟာ စကားနည်းပြီး အတွေးများကြပါတယ်။ ကျမ်းတွေမှာ ဘယ်လောက်ထိ ပြောလဲဆိုရင် ဒီလူတွေဟာ သေတာတောင် ထူးပါးပါး အော်ဟစ်သေစရာ မရှိကြပါဘူးတဲ့ဗျာ။

မူလဇာတာမှာ စန်းယှဉ်နက္ခတ် သန္နိပါတသင့်နေသူများဟာ လိင်ဆက်ဆံရာမှာ ပြင်းထန် ကြမ်းတမ်းတတ်ပါတယ်။ မမှန် မဟုတ်သော လိင်ဆက်ဆံမှုတွေ ပြုတတ်ပါတယ်။ ဒါဟာ ဖြစ်တတ်သော သဘောတရားကိုပဲ ပြောတာပါ။ တွေ့သမျှ ပုံသေ ထင်မနေကြစေချင်ပါ။

ကောဇာမှာ သန္နိပါတသင့်နေချိန်မှာ (မူလဇာတာတွေ လုံးဝ ထည့်မစဉ်းစားဘဲ) မမှန်မဟုတ်သော လိင်ဆက်ဆံမှုများကို ဖတ်မစဉ်းစားခဲ့ရင် အဆင်ပြေ လွယ်ပါတယ်။ အဲဒီတော့ပဲ ဘာလုပ်လို့ လုပ်ဖို့ပါ။ အိမ်တံခါးကိုတော့ ဖွင့်နေရင် သွားမပစ်ပါနဲ့။ အဲလို အဖတ်ကို မိန်းကလေးတစ်ယောက်နဲ့ တွေ့လို့ အကြိမ်မှာ အားမစားပဲ ဒါကြီး ကြိုနေတာ အဲလို အကြောင်းတွေ ပြောမိချိန်မှာ .... မောင်မင်းနိုင်ပဲ တို့ကို ကျောက်ကပ်ခွဲရင်တောင် ပြန်ကောက်ကြွားသလိုပြောခဲ့ရတယ်လို့ သိပါတယ်။

အယူအဆ မမှားမလို့ ထပ်ပြောဦးမယ်။ ခု ဒီမှာ ပြောနေတဲ့ လိင်ကိစ္စဆိုင်ရာ အချက်တွေဟာ သန္နိပါတသင့်ထားတိုင်း ဖြစ်ရမယ်လို့ မဟုတ်ပါ။ ပညာ သက်နဲ့ ထိန်းတတ်သူများကိုလဲ တွေ့ဖူးပါတယ်။

သန္နိပါတဟာ စနေလို ဆိုးကျိုးပေးတယ်လို့ ကျမ်းတွေက ပြောကြပါတယ်။ ဒီနက္ခတ်ပေါ်မှာ မူလ စနေလွန်းအား၊ မူလ စနေစီးနေရင် ဇာတာရှင်ကို စနေခိုလို့ပဲ မွေးသဘောအဖြစ် သတ်မှတ်ပါတယ်။ မူလဇာတာမှာ စန်းယှဉ်နက္ခတ်ဟာ သန္နိပါတ မဟုတ်ဘဲ မူလ စနေက ဟောဒီ နက္ခတ်ပေါ် စီးနေရင်လဲ ဇာတာရှင်ဟာ တစ်သက်လုံးမှာ အပေါ်က ပြောခဲ့တဲ့ ဆိုးကျိုးများကို အမြဲ သတိကပ်ရပါတယ်။ ကောဇာမှာ ဒီနက္ခတ်ပေါ် စနေစီးနေချိန်တွေမှာလဲ အထူး သတိကပ်ပြီး နေထိုင်ရပါတယ်။ အဲဒီကာလမှာ ဘာစီးပွားရေးမှ မချဲ့ပါနဲ့။ ကလေးလဲ မယူသင့်ပါ။

ဒီနက္ခတ်အတွက် အင်္ဂါ ယတြာ ချေရပါတယ်။`,
`နေစီးနက္ခတ်ကနေ (၁၈) လုံးမြောက် နက္ခတ်ဟာ ကေတုနက္ခတ်ပါ။ ဒီနေရာမှာ ပြောနေတဲ့ ကေတုဟာ ကိတ်ဂြိုဟ်ကို ပြောနေတာ မဟုတ်ပါဘူး။

ဇနမနက္ခတ်ဟာ ကေတုနက္ခတ် သင့်လာရင် အင်မတန်မှ နာမည်ဂုဏ်သတင်းကောင်း ထင်ရှား ကျော်ကြားပါလိမ့်မယ်။ ရိုးရိုး လာဘ်လာဘများတာ မဟုတ်ဘဲ မိမိရဲ့ ကောင်းမြတ်တဲ့ စွမ်းဆောင်ရည် တစ်ခုခုကြောင့် နာမည်ကျော်ကြား ထင်ရှားတာမျိုးပါ။ ဒီလူတွေဟာ ဂုဏ်ပြုမှု အမျိုးမျိုး ချီးမြှင့်မြှောက်စားမှု အမျိုးမျိုးကိုလဲ မကြာခဏ ရတတ်ကြပါတယ်။

ကောဇာ တနင်္ဂနွေကနေ ကြည့်လို့ မိမိရဲ့ ဇနမနက္ခတ် ကေတုသင့်ချိန်မှာ အပေါ်က စာပိုဒ်မှာ ပြောထားတဲ့ ကောင်းကျိုးတွေ ရဖို့ ဆောင်ရွက်နိုင်ပါတယ်။ ဇနမနက္ခတ်ကို မကြည့်ဘဲ ကောဇာ တနင်္ဂနွေနဲ့ တနင်္လာစီးထားသော နက္ခတ်များကို ကြည့်ပြီးတော့လဲ လိုသလို လုပ်ယူနိုင်ပါတယ်။ ဒါပေမယ့် ပင်ကိုယ် အရည်အသွေး မရှိဘဲ နာမည်ကြီးချင်တာဆိုရင်တော့လဲ ....

ကေတုဟာ တံခွန်တိုင်လို့လဲ အနက်ရပါတယ်။ ဒီတော့ ဒီနက္ခတ်မှာ ထီး၊ တံခွန် လှူခြင်းများဟာဖြင့်ရင် ....

ကေတုဆိုတဲ့ စကားလုံးရဲ့ အနက်ဟာ လင်းလက်တောက်ခြင်းလို့လဲ ပါတယ်။ အဲဒီတော့ မီးအလင်းဓာတ် လူရင် .... ဒီကာလမှာ နာမည်ကျော်ချင်တဲ့ နာမည်ကို နီယွန်မီးဆိုင်းဘုတ်ကလေးနဲ့ ရေးပြီး ချိတ်လိုက်ရင် .... လုပ်ငန်းနာမည်ကို ဒီကာလမှာ မီးထောင်တဲ့ ဆိုင်းဘုတ်ကလေး လုပ်ပြီး ချိတ်ရင် .... တနင်္ဂနွေ ယူထားသော နက္ခတ်များဆိုတဲ့ အခန်းမှာ ဒီနက္ခတ်ကို အဂ္ဂိဂြိုဟ် စီးမိုးကြောင်း ပြောခဲ့ပါတယ်။ အဲဒီတော့ ဆိုင်းဘုတ်က မီးအလင်းရောင်ကို အနီရောင် သုံးရင် .... ကျွန်တော် ပြောခဲ့တယ် ... ချိန်ဆတတ်ပါစေတော့ဗျာ။

ဒီနက္ခတ်ဟာ ခန့်မှန်းရ ခက်ခဲခြင်းကိုလဲ ပေးတတ်ပါတယ်။ ဒီတစ်ချက်ကို ဉာဏ်ရှိသလောက် စိတ်ကြိုက်ချဲ့ပြီး သုံးကြည့်ပါ။ အရသာ ရှိလိုက်တာလို့ ပြောရပါလိမ့်မယ်။

ဒါပေမယ့် မူလဇာတာမှာ ကေတုသင့်ထားသူများဟာ ရောဂါဖြစ်ရင်တော့ ဆရာကောင်း၊ သမားကောင်းနဲ့ စနစ်တကျ ကုရပါတယ်။ အလွယ်ဆေး ဆရာနဲ့ တွေ့ရင် ရောဂါကို ခန့်မှန်းတာတွေ လွဲပြီး အနာတရ ဆေးတစ်ခြား သေတတ်တယ်ပေါ့လေ။ ရောဂါပျောက်တာကို ပြန်နာတာကအစ ကောဇာမှာ ကေတုသင့်နေချိန် ဖြစ်နိုင်ရင် ရောဂါကုဆရာက အရမ်းအဆင်ဆင် လွဲတာက ကိုယ်တွေ့ပါပဲ ခင်ဗျာ။

ဒီနက္ခတ်ဟာ အမျိုးသမီးဖြစ်သူရဲ့ ဇာတာမှာ ရှိနေချိန်မှာ ဖခင်လင်ဆောင်တယ်ဆိုရင် လင်ဖြစ်သူရဲ့ အသက် သိပ်မကြာဘူး။ သင်္ဂြိုဟ် သေပေါက်မယ်။ ဒီနက္ခတ်ဟာ အမျိုးသားဖြစ်သူရဲ့ ဇာတာမှာ ရှိနေချိန်မှာ မင်္ဂလာဆောင်တယ်ဆိုရင် မယားဖြစ်သူရဲ့ မောင်ကြီး သို့မဟုတ် မောင်ငယ် သေပါလိမ့်မယ်။ ဒီအတွက်က လက်ထပ်သူတို့ရဲ့ မင်္ဂလာဇာတာမှာ တနင်္ဂနွေစီးနေတဲ့ နက္ခတ်နဲ့ လက်ထပ်ချိန်ရဲ့ စန်းစီးနက္ခတ်ကို ကြည့်တာပါ။ လက်ထပ်တဲ့ အခါမှာ ကေတုသင့်နေတော့ အခါ မကောင်းအပ်ပါ။

ဒီနက္ခတ်အတွက် မကောင်းကျိုးတွေ ပယ်ဖို့ ဗုဒ္ဓဟူးဂြိုဟ် ယတြာ လုပ်နေရပါတယ်။`,
`နေစီးနက္ခတ်ကနေ (၂၂) လုံးမြောက် နက္ခတ်ဟာ ဥက္ကလနက္ခတ်ပါ။ ဘေးသင့်မယ် ဒါမှမဟုတ် စီးပွားဥစ္စာ ပျက်စီးဆုံးရှုံးမယ်လို့ ကျမ်းတွေက ပြောပါတယ်။

ဥက္ကပျံ ကြယ်တံခွန် ဘာတို့ဆိုတာတွေ ကြားဖူးကြမှာပေါ့။ အဲဒီ ဥက္ကပျံနဲ့ ဒီဥက္ကလနဲ့ အတူတူပါပဲ။ အဲဒီတော့ အလင်းရောင်ပေါ့လေ။ ဟိုအရင်မှာ ပြောခဲ့တဲ့ ကေတုကလဲ အလင်း၊ ခု ဒီမှာ ပြောနေတဲ့ ဥက္ကလကလဲ အလင်းပါပဲ။ ဒီတော့ ဒီနက္ခတ်တွေမှာ ချွေးထွက်အလွန်သော အမှုများ ပြုရင် .... ဝင်ဝင်ကြီးပေါ့ဗျာ။ ပြီးတော့ ဒီနက္ခတ်တွေမှာ သူတစ်ပါး ချွေးထွက်ထားတာတွေကို လိုက်မလို့ အလွန် လွယ်ပါတယ်။ အဲဒီမှာ ကောဇာထက် ဒီ ဥက္ကလက ပိုလွယ်ပါတယ်။ အဲဒါ ဘာကြောင့်မှန်း မသိပါ။ ပြန်နိုင်တာကိုပဲ ပြောပြပါတယ်။ ဥက္ကလဟာ အလွန်အကျွံဖြစ်ခြင်း၊ ပိုက်ကိုမှားခြင်းကို အထူး ပေးတတ်ပါတယ်။ ဒါကြောင့် မိမိကလုပ်တာ ပြန်နိုင်ပါတယ်။ တစ်ဖက်မှာ ကေတုကလဲ တံခွန်တိုင်ဆိုတော့ ထင်ရှားပေါ်လွင်နေပြန်ရော .... အဲဒီတော့ ချွေးထွက်သော အမှုကို ဒီနက္ခတ်မှာ ပြုမရ ....

သူလနက္ခတ်မှာ အခိုးခံရ/ပျောက်တဲ့ ပစ္စည်းကို ပြန်ရနိုင်တယ်ဆိုတာကို ဟောဒီ နက္ခတ်မှာ ယတြာလုပ်ပြီး ရှာပေးဖူးပါတယ်။ ခက်တာက ကြာတာ နည်းနည်းပဲ ရတတ်ပါတယ်။ ဘယ်လောက်ထိ ချိန်ဆစရာ ကောင်းသလဲဆိုရင် ပစ္စည်းပျောက် ပြန်ရဖို့ ယတြာလုပ်တဲ့ ဒီဥက္ကလနက္ခတ်ဟာ သလေယာနက္ခတ် ဖြစ်နေရင်တော့ ပျောက်တဲ့ပစ္စည်း ပြန်ရတတ်ပါတယ်။ ဗေဒင်မှာ ပစ္စည်းပျောက် ဟောတာမှန်ချင်ရင် ဒီကာလမှာ အဓိဋ္ဌာန် စပြီး ဝင်ရပါတယ်။ စိတ်ဝင်စားရင် လုပ်ကြည့်ပါ။ တကယ် သိတာ ထင်ရှားပါတယ်။

အဲဒါ စကားစပ်မိလို့ ပြောပြဦးမယ်။ ပစ္စည်းပျောက်ရှာ ဗေဒင်ကိန်းတွေကို စနစ်တကျ သုတေသန လုပ်ထားတဲ့ အိန္ဒိယက ဗေဒင်ဆရာ တစ်ယောက်ဟာ ဒီကိန်းတွေကို အသုံးပြုပြီး မြေအောက်က ရွှေတို့၊ သတ္တုတို့ ရှာပေးကြောင်း ကျွန်တော် သတင်းသဲ့သဲ့ ကြားဖူးပါတယ်။ ဘာဆိုင်လိုက်နဲ့ဟာလိုပဲ တွေးမိပါတယ်။ ဟုတ်ရင်လဲ ဟုတ်နေမှာလို့လဲ တွေးမိပြန်ပါတယ်။ ပညာရှင်ချင်းသာ မန်းမ ဝန်ခံကြ မကျတတ်တဲ့ ဗေဒင်လောကမှာ ဒီလို မရေရာ မသေချာတာက တစ်ခုနှစ်ခု ကြားရဖို့တောင် သိပ်ခက်တာပါ။ ဒါကြောင့် မရေရာတဲ့ စကားလေးကိုပဲ ချရေးပေးလိုက်ပါတယ်။ စိတ်ဝင်စားရင် ဆက်ပြီး စူးစမ်းကြည့်စေချင်ပါတယ်။

မူလဇာတာမှာ ဥက္ကလသင့်ပြီး မွေးထားသူများဟာ စိတ်ကူးတွေ လွယ်လွယ်ကြပါတယ်။ စိတ်ကူးများရင် အလွန်အကျွံတွေ လုပ်တတ်ကြပါတယ်။ ဥက္ကလနက္ခတ် စန်းယှဉ်မွေးထားတာ သနားစရာ မျက်နှာ ရှိတတ်ပါတယ်။ သူတို့ ပရိယာယ်/မာယာအတတ်ကိုလဲ ကောင်းတတ်ကြပါတယ်။ သူတို့ရဲ့ အားနည်းချက်က ဘာလဲဆိုရင် သူတစ်ပါးအတွက် အရမ်း စွမ်းစွမ်းပေးတတ်တာပါ။ ဒီအပေါ်မှာ သူတို့ကို ယုံကြည်မြတ်နိုးစွာ လိုက်ပါနေတတ်တဲ့ နောက်လိုက်နောက်ပါများ အနည်းနဲ့အများ ရှိတတ်ကြပါတယ်။

မူလကတည်းက ဒီနက္ခတ်တွေကို ဥပပေးလာနေပြီးဆိုတော့ မူလ/ကောဇာတွေမှာ သုံးပြီး ချိန်ဆနည်းများကို သိနေတော့ကြပြီမို့ အသေးစိတ် မရေးတော့ပါဘူး။ ဒီနက္ခတ်အတွက် ကြာသပတေးဂြိုဟ်ယတြာကို ချေရပါတယ်။`,
`နေစီးနက္ခတ်ကနေ (၂၃) လုံးမြောက် နက္ခတ်ကို ကမ္ပနက္ခတ်လို့ ခေါ်ပါတယ်။ ကမ္ပဆိုတာ တုန်လှုပ် ချောက်ချားတာကို ခေါ်ပါတယ်။ ဒါကြောင့် ဒီနက္ခတ်နဲ့ စန်းယှဉ်မွေးသူတွေဟာ စိတ်နှလုံး တုန်လှုပ်ချောက်ချားတာ၊ နှလုံးခုန်မမှန်တာ၊ နှလုံး လေဝင်ပြီး သေတာတွေ ဖြစ်လွယ်ပါတယ်။ အဲဒီတော့ ကောဇာမှာ ဒီနက္ခတ် ရှိနေချိန် စိတ်ဓာတ်အားကို ကြောက်အောင် ခြောက်ရင် .... သူ့ကိုခြောက်တတ်တယ်လို့ သိထားတဲ့ နေရာတွေကို သွားမိရင် .... အဲလိုတွေ အကျယ်ချဲ့ပြီး ရေးပေးမနေတော့ပါဘူး။ ဉာဏ်ကြီးသူတွေအတွက် ရေးပေးနေတဲ့ စာတွေအဖြစ် ခံယူထားလို့ပါ။

နတ်ပူး/သူပူး/နဂါးပူးဆိုတာတွေမှာ အဲဒီလူတွေ ခန္ဓာကိုယ် တုန်နေတတ်တာ တွေ့ဖူးကြပါလိမ့်မယ်။ ဒါကလဲ မူလ/ကောဇာမှာ ဒီကမ္ပနက္ခတ်နဲ့ ဆက်စပ်နေတာ သတိထားမိပါတယ်။ ဒါပေမယ့် မူလဇာတာမှာ ကမ္ပနက္ခတ် သင့်နေသူတိုင်း နတ်ပူးမယ်လို့ ပုံသေ မပြောနိုင်ပါဘူး။

ကမ္ပဆိုတာ ပျက်စီးတာကိုလဲ ခေါ်ပါတယ်။ ဒါကြောင့် ဒီလူတွေဟာ အငြိမ်မနေနဲ့ တစ်ခုခု လုပ်နေတတ်ပါတယ်။ ပတ်စိတ်/ပုတီးစိတ် အစရှိတာတွေ လုပ်နေချိန်မှာ ခန္ဓာကိုယ် လှုပ်နေတတ်သူတွေဟာ ဒီနက္ခတ်နဲ့ ဆက်စပ်နေသူတွေ ဖြစ်ဖို့ များပါတယ်။

ကမ္ပဟာ စက်ပစ္စည်းတွေနဲ့ သက်ဆိုင်ပါတယ်။ ဒါကြောင့် ဒီလူတွေဟာ စက်မှုလုပ်ငန်းတွေနဲ့ စက်ပစ္စည်းအသစ် တီထွင်တာတွေနဲ့ သိပ္ပံကို အကျိုးပေးပါတယ်။ နောက်ပြီး လေဟာ အနိမ့်အမြင့် အမျိုးမျိုး၊ လေထုလေတိုက် အမျိုးမျိုးကို လွယ်လင့်တကူ ပြောင်းလဲ လှုပ်ရှားတတ်ခြင်းဟာ ဒီနက္ခတ်နဲ့ ဆိုင်ပါတယ်။ စကားပြောကောင်းခြင်းဟာလဲ ဒီနက္ခတ်နဲ့ ဆိုင်ပါတယ်။

ဒီနက္ခတ် မကောင်းကျိုးတွေ ပယ်ဖို့ စနေယတြာ ချေရပါတယ်။`,
`နေစီးနက္ခတ်ကနေ (၂၄) လုံးမြောက် နက္ခတ်ကို ဝဇိရနက္ခတ်လို့ ခေါ်ပါတယ်။ ဝဇိရကို ဝရဇိန်လို့လဲ ရေးကြပါသေးတယ်။ သိကြားမင်းကိုင်တဲ့ ဝရဇိန်လက်နက်ပေါ့လေ။ ဒီနက္ခတ်မှာ အခိုးအငွေ့ အလုပ်/စီးပွားရေးတွေမှာ ဆောင်ရွက်တတ်တယ်။ မယုံကြည်နိုင်လောက်အောင် အထူးအစွမ်းအကောင်းကို ရတယ်။ လက်နက်ဘေး သင့်မယ်။ လိင်ဆက်ဆံမှုကနေ အန္တရာယ် သင့်မယ်လို့ ကျမ်းတွေက ရေးကြပါတယ်။ မူလဇာတာမှာ ဝဇိရသင့်ထားသူများအနေနဲ့ ဒီအကျိုးပေးများကို ပြောထားပါတယ်။

မိုးကြိုးကိုလဲ ဝဇိရလို့ ခေါ်ပါတယ်။ ဒါလဲ သိသင့်ပါတယ်။ ဒီလူတွေက ဝဇိရသင့်ထားတော့ ဝရဇိန်လက်နက် ကိုင်ရမလား အောင့်မေ့ပေါ့မယ် .... လက်နက်ကောင်း သင်မယ်ဆိုတော့ ..... အဲဒီတော့ ဒီလူတွေကို ပန်းတိမ်ထည် မတပ်ခိုင်းပါဘူး။ စိန်လောကမှာ ရင်းနှီးမြှုပ်နှံတာ မလုပ်ခိုင်းရပါဘူး။ ဘာလို့လဲဆိုတော့ ဝဇိရဆိုတာ စိန်ကိုလဲ ခေါ်သေးတယ်။ မောင်မင်းနိုင် အားခါနည်းပြီး စိတ်ကူးယဉ်ပြီး ရေးနေတာ မဟုတ်ပါ .... လက်တွေ့တွေ ကျောက်ကပ်လောက်ပြီးမှ ရေးတာ ဖြစ်ပါကြောင်း ....

ဝဇိရသင့်ထားသူများဟာ စိတ်ဓာတ် အင်မတန် လေးနက် တည်ကြည်ပါတယ်။ အပြုံးအရယ် အတော် နည်းပါတယ်။ သူတို့ဟာ ဘယ်အရာကိုမဆို စိတ်ပါဝင်စားပြီး လုပ်ပြီဆိုရင် အဆုံးထိ ဇောက်ချလုပ်တတ်ပါတယ်။ ပညာတစ်ခုကို သင်ယူရင်လဲ လိုက်နိုင်သမျှ တစ်ဆင့်ပိုလှမ်းဖို့ အမြဲကြိုးစားနေတတ်ကြပါတယ်။

ဝဇိရဟာ ပေါင်းစည်းတတ်ခြင်းမှာ အင်မတန် တော်ပါတယ်။ ဒီကက အယူအဆတစ်ခုကို ဟိုဘက်က ပစ္စည်းနဲ့ လာပေါင်းကြည့်ပြီး ပစ္စည်းသစ် ထွင်တာ/အယူအဆ သဘောတစ်ခု ရှာဖွေတာတို့ဆိုတာတွေဟာ ဒီနက္ခတ်နဲ့ အဓိက သက်ဆိုင်ပါတယ်။

ဝဇိရဟာ မီးဆိုတဲ့ ဓာတ်အရှိန်ကို အလွန်နိုင်နင်းပါတယ်။ ဒါကြောင့် ဒီလူတွေဟာ/ဒီကာလမှာ မီးနဲ့ ပတ်သက်တဲ့ အလုပ်တွေ လုပ်ရင် အလွန် အောင်လွယ်စေတတ်ပါတယ်။ ဥပမာ – အရက်ချက်တာတို့၊ ဓာတ်ဆေးများ ဖော်တာတို့ပေါ့လေ ... အဲဒီမယ် လက်တွေ့ ဘေးသင့်စေတတ်တယ်ပြောထားတော့ အခါရွေးအပ် အခန့်မသင့်ရင် ထပြီး ပေါက်ကွဲတတ်သော အရာတွေကိုတော့ သတိကပ်ပေါ့။

ဝဇိရဟာ ထူးခြားတာက ပြောရတာ အားနာလောက်ပါတယ်။ ဒီတစ်ချက်ကို တန်ဖိုးထား သုံးတတ်ကြရင်ဖြင့် .... မူလဇာတာမှာ ဝဇိရသင့်သူများဟာ စကားပြော ရင်ခွင်ထဲ ကြမ်းတမ်းတာက တစ်ဖက်သားကို အင်မတန် နာကျင်အောင် ပြောတတ်တာတွေ မရှိသင့်ဘူး။ ရှိတတ်တာ များပါတယ်။ ရှိခဲ့ရင် ပြောထား အာဏာ မတည်တဲ့အပြင် လက်နက်ဘေးလဲ သေချာပေါက် သင့်ပါလိမ့်မယ်။

ဝဇိရဟာ ရောဂါတွေကို ပျောက်ကင်းစေတတ်သော အနိသင်လဲ ရှိပါတယ်။ ဒီတော့ အပေါ်မှာ ပြောခဲ့တဲ့ အချက်အလက်တွေကို ပေါင်းစပ်ကြည့်ကြရအောင် .... ဒီလူတွေဟာ မီးနဲ့ချက်သော ဆေးမျိုး ဖော်စပ်ပြီး သူ့ရင် တစ်သက်လုံး လက်နက်ဘေးက လွတ်ပါတယ်။ ဒီလူတွေဟာ ဆေးကျရမှာ သုံးတဲ့ စက်ပစ္စည်းတွေကို တီထွင်ရင် .... ဒီလူတွေဟာ ကောဇာမှာ ဝဇိရသင့်ချိန်မှာ အဓိဋ္ဌာန်ဝင်ပြီး ရောဂါများကို ပျောက်စေလို ပြုလုပ်ပေးသော အနိသင်ကို ရယူရင် .... ဒီလို အဓိဋ္ဌာန်မျိုးကို ကျွန်တော့်ဆရာ ပေးလို့ လုပ်ဖူးပြီး အောင်မြင်သွားသူ တကယ် ရှိပါတယ်။ မူလဇာတာမှာ ဝဇိရသင့်ထားသူများအဖို့ ပိုပြီး ပိုကောင်းပါတယ်။

အိန္ဒိယက ဆရာတစ်ယောက်က ဝဇိရ ယောဂမှာ ဝဇိရဒါသလို့ ခေါ်တဲ့ဟာ တစ်ခုကို ဒီနက္ခတ်သဘောတွေမှာ ဆိုးကျိုးတွေ ပြေပျောက်ဖို့ လုပ်နိုင်တယ်လို့ ဆိုပါတယ်။ ဝရဇိန်လို့ ခေါ်တဲ့ အပင်တစ်မျိုး ရှိတယ်လို့ ပြောတယ်။ အဲဒီ အပင် စိုက်ခဲ့ရင် ဒီနက္ခတ်ရဲ့ ဆိုးကျိုးတွေ ကျေမယ်လို့ ပြောပါတယ်။ တချို့က ပြောကြတာတော့ ရှားစောင်းလက်ပတ်က ဝရဇိန်အပင်ပါတဲ့။ သိကြားမင်းကိုင်တဲ့ ဝရဇိန်ဟာ အနိမ့်အရာလည်းရှိလို့ အနိမ့်ရင် ရှိသော လျှပ်စစ်တွေ လုပ်မယ်လို့လဲ ပြောကြပါတယ်။

အပေါ်က စာပိုဒ်မှာ ရေးခဲ့သမျှတော့ အားလုံး ကျွန်တော် ဘာမှ မသိပါ။ အခွင့်ရရင် အသေးစိတ် လေ့လာမိပြီး စုဆောင်းထားတဲ့ မှတ်စုတွေက ရေးပေးလိုက်တာပါ။ ဗုဒ္ဓဟူးဂြိုဟ်ကတော့ ဒီနက္ခတ်အတွက်က သောကြာဂြိုဟ် ယတြာချေရတယ်လို့ပဲ ဆိုပါတယ်။

ဒီနက္ခတ်မှာ ကျွန်တော် သတိထားတာက လိင်ဆက်ဆံရာက ဘေးသင့်မယ်ဆိုတာရယ်၊ ဒီလူတွေဟာ ဝရဇိန်လိုပဲ စိတ်ဓာတ် ကြံ့ခိုင်ရာကနေ ခေါင်းမာတဲ့ဘက်ကို ရောက်သွားတတ်သလားဆိုတာပါပဲ .... စနစ်တကျ လေ့လာခွင့် မရခဲ့ပါဘူး။ ခက်တာက သူတို့ စိတ်ဓာတ်က မာ၊ ခေါင်းပဲ မာမာ .... မောင်မင်းနိုင်ရဲ့ ခြေဖျားကိုတော့ မမီကြသေးတော့ အနုနည်းပါပဲလေ .....`,
`နေစီးနက္ခတ်ကနေ (၂၅) လုံးမြောက် နက္ခတ်ကို နိရ္ဃာတနက္ခတ်လို့ ခေါ်ပါတယ်။ ဒီနက္ခတ်နဲ့ ပတ်သက်လို့ ရေးစရာ အဓိက စာကြောင်း တစ်ကြောင်းပဲ ရှိပါတယ်။ သူဟာ ရှေးမှာ ရေးခဲ့တဲ့ ဝဇိရနဲ့ အကုန်လုံးနီးပါး တူပါတယ်။ မတူတာတွေ သီးခြား ရေးပေးပါမယ်။

နိရ္ဃာတမှာ မိသားစုနဲ့ ခွဲရမယ်လို့ ဆိုပါတယ်။
နိရ္ဃာတဟာ ဆိုးကျိုးပေးရင် ဝဇိရထက် ဆိုးပါတယ်။
နိရ္ဃာတဟာ ဝဇိရလောက် ခေါင်းမမာပါ။ နှုတ်မကြမ်းပါ။
နိရ္ဃာတဟာ စီမံခန့်ခွဲမှုရော ကြိုတင် ပြင်ဆင်မှုရော အလွန်ကောင်းပါတယ်။
နိရ္ဃာတဆိုးကျိုးများ ကျေဖို့ ရာဟုယတြာ လုပ်ရပါတယ်။

ဥပဂြဟတွေနဲ့ ပတ်သက်လာရင် ဘယ်ကျမ်းထဲမှာမှ မတွေ့ရမယ့် စကားတစ်ခွန်းကို ကျွန်တော် ဒီမှာ ထပ်ပြောပေးပါဦးမယ်။ ဇနမနက္ခတ်ကနေ ကြည့်ပြီး မဟိတ်နက္ခတ်တွေကို သိထားပါ။ ဒီမဟိတ်နက္ခတ် တစ်လုံးလုံးပေါ်မှာ မူလ တနင်္ဂနွေစီးထားတယ်။ အဲဒီ တနင်္ဂနွေစီးနက္ခတ်ကနေ ပြန်ကြည့်လိုက်လို့ ကိုယ့်ရဲ့ ဇနမနက္ခတ်ဟာ ဥပဂြဟ သင့်နေတယ်ဆိုရင် ဥပဂြဟရဲ့ ဆိုးကျိုး အားလုံးကနေ ကင်းလွတ်ငြိမ်းပါတယ်။ ကောင်းကျိုးတွေကတော့ အပြည့်အဝ ရပါတယ်။ ကျွန်တော် အမှတ်မရှိ လက်မှတ်ထိုးပေးပါတယ်။ ဒီအမျိုးတွေ ရေးရတာဟာ ပညာဒါနပြုနေတာ ဖြစ်လို့ အင်မတန် ကြည်နူး ကျေနပ်စွာ ရေးပါတယ်။ ဒီတော့ နောက်ထပ်တစ်ချက် ဆက်ပြောပါဦးမယ်ဗျာ။

ဥပဂြဟတွေကို ကိုင်တွယ်ရင် သူရိယစက်ကိုလဲ ကိုင်တွယ်ရပါတယ်။ ဒါကို သီးခြား ရေးပေးပါဦးမယ်။`,
];

const upaDefinitions = [
  ['ဝိဒြုမ', 4], ['သူလ', 7], ['သန္နိပါတ', 13], ['ကေတု', 17],
  ['ဥက္ကလ', 21], ['ကမ္ပ', 22], ['ဝဇိရ', 23], ['နိရ္ဃာတ', 24],
];
const upa28Definitions = [
  ['နေစီးနက္ခတ် (ဘူကမ္ပ၊ မြေလျှော၊ လုပ်ငန်းနှင့် ကုလ)', 0],
  ['ဝိဒြုမ / နိရ္ဃာတ', 4], ['သူလ', 6], ['ဝဇိရ / နိရ္ဃာတ', 8],
  ['သန္နိပါတ', 13], ['စဏ္ဍာလ', 14], ['ကေတု', 17], ['ဥက္ကလ', 18],
  ['သောက', 19], ['ဥက္ကလ / နိရ္ဃာတ', 20], ['ကမ္ပ', 21], ['ဝဇိရ', 22],
  ['နိရ္ဃာတ / ပရိဝေသ', 23],
];
const upa28Readings = [
  'ဤနက္ခတ်သည် ဇာတာရှင်ကို ဆောက်တည်ရာမရ ဖြစ်စေတတ်သည်။ ပတ်ဝန်းကျင်နှင့် သဘောထားများ ပြောင်းလဲလာတိုင်း အတွင်းစိတ်လှုပ်ရှားမှု၊ ပြဿနာနှင့် စိတ်မတည်ငြိမ်မှု ဖြစ်စေတတ်သည်။',
  'နက္ခတ်တူသော်လည်း ၂၇ လုံးမူ ဝိဒြုမနှင့် သဘောတရားချင်း အနည်းငယ်ကွာသည်။ နိရ္ဃာတနက္ခတ်ဟုလည်း ခေါ်သည်။',
  'သူလ။',
  'ဝဇိရ၊ နိရ္ဃာတ။',
  'သန္နိပါတ။',
  'အလွန် ရက်စက် ကြမ်းကြုတ်မယ်။ အဲသလို ရက်စက် ကြမ်းကြုတ်ရင် ဘဝဟာ ဆင်းရဲနွမ်းပါးမယ်။ ဒါမှမဟုတ် အနေအထိုင်အစားအသောက် ညစ်ညမ်း ပတ်တတ်မယ်။ အဲသလို ညစ်ညမ်း ပတ်တတ်ခဲ့ရင် ရောဂါကြီး တစ်မျိုးမျိုး ဝင်လိမ့်မယ်။ အသက်တိုမယ်။ ဒါမှမဟုတ် အောက်လမ်း အပြင်းအထန် အတိုက်ခံရမယ်။ အကျိုးပေး သုံးမျိုး ပြောထားပါတယ်။ ဇာတာပါ နက္ခတ်များနဲ့ ညှိယူ ချိန်ဆပြီးမှ ဆုံးဖြတ်ရပါတယ်။',
  'ကေတု။',
  'ဥက္ကလ။',
  'ဇာတာရှင်ကို မောဟ ကြီးကျယ်စွာ ဖုံးလွှမ်းစေသော နက္ခတ် ဖြစ်သည်။ ဥပဂြဟအားလုံးထဲတွင် ကြောက်စရာ အကောင်းဆုံးဟု ကျမ်းက ဖော်ပြထားသည်။',
  'ဥက္ကလ၊ နိရ္ဃာတ။',
  'ကမ္ပနက္ခတ်ကို မဟာကမ္ပဟုလည်း ခေါ်သည်။',
  'ဝဇိရ။',
  'ပရိဒေသမှာ ရေကြောင်း ဘေးသင့်ခြင်း၊ ကြွေးတင် ကျွန်ဖြစ်ခြင်း၊ အချုပ်အနှောင်ခံရခြင်းတို့ကို ပြောပါတယ်။ အစာရေစာ လှူခြင်း၊ အဝတ်အထည် လှူခြင်းများ လုပ်ရမယ်လို့ ပြောပါတယ်။',
];
const upa28Extra = {
  1: 'နက္ခတ် တူကွဲပေမယ့် ဝိဒြုမရဲ့ သဘောတရားချင်း အတူတူပါပဲ။ နောင်မှာ အဲလို သဘောတရားချင်း ကွာတာတွေကို ပြည့်စုံနားလည်ပေးတော့ပါ။ အဲလို ညှိနားလည်ရင် သဘာဝပေါက်စေချင်ပါတယ်။ ဒီနက္ခတ်ကို နိရ္ဃာတနက္ခတ်လို့လဲ ခေါ်ပါသေးတယ်။ ဒီမှာလဲ သဘောတရား တူပါတယ်။',
  5: 'အလွန် ရက်စက် ကြမ်းကြုတ်မယ်။ အဲလို ရက်စက် ကြမ်းကြုတ်ရင် ဘဝဟာ ဆင်းရဲနွမ်းပါးမယ်။ ဒါမှမဟုတ် အနေအထိုင် အစားအသောက် ညစ်ညမ်း ပတ်တတ်မယ်။ အဲလို ညစ်ညမ်း ပတ်တတ်ခဲ့ရင် ရောဂါကြီးတွေ တစ်မျိုးပြီး တစ်မျိုး ဝင်လိမ့်မယ်။ အသက်တိုမယ်။ ဒါမှမဟုတ် အောက်လမ်း အပြင်းအထန် အတိုက်ခံရမယ်။\n\nအကျိုးပေး သုံးမျိုး ပြောထားပါတယ်။ ဒါကို ဇာတာပါ နက္ခတ်များနဲ့ ညှိယူ ချိန်ဆပြီးမှ ဆုံးဖြတ်ရပါတယ်။',
  8: 'ဇာတာရှင်ကို မောဟ ကြီးကျယ်စွာ ဖုံးလွှမ်းစေသော နက္ခတ် ဖြစ်ပါတယ်။ ဥပဂြဟတွေ အားလုံးထဲမှာ ကြောက်စရာ အကောင်းဆုံး ဖြစ်တယ်လို့ ကျမ်းက ပြောပါတယ်။',
  10: 'ဒီနက္ခတ်ကို မဟာကမ္ပလို့လဲ ခေါ်ပါသေးတယ်။',
  12: 'ပရိဝေသမှာ ရေကြောင်း ဘေးသင့်ခြင်း၊ ကြွေးတင် ကျွန်ဖြစ်ခြင်း၊ အချုပ်အနှောင် ခံရခြင်းတို့ကို ပြောပါတယ်။ ဒီမှာက အစာရေစာ လှူခြင်း၊ အဝတ်အထည် လှူခြင်းများ လုပ်ရမယ်လို့ ပြောပါတယ်။',
};
for (const [index, text] of Object.entries(upa28Extra)) upa28Readings[index] = text;

const upa28Marriage = {
  1: 'ဝိဒြုမ သင့်နေရင် — သား သေမယ်။',
  2: 'သူလ သင့်နေရင် — လင် သေမယ်။',
  4: 'သန္နိပါတ သင့်နေရင် — လက်ထပ်ပြီး ဆယ်ရက်မြောက်နေ့မှာ လင်ဖြစ်သူ သေရာသေ မသေရင် ဒဏ်ရာ အကြီးအကျယ် ရမယ်။',
  6: 'ကေတု သင့်နေရင် — မတ်ဖြစ်သူ သေရာသေ မသေရင် ဒဏ်ရာ အကြီးအကျယ် ရမယ်။',
  7: 'ဥက္ကလ သင့်နေရင် — စီးပွား ပျက်မယ်။',
  11: 'ဝဇိရ သင့်နေရင် — လင်ငယ် နေမိမယ်။ ဒါမှမဟုတ် တခြားသော ယောကျ်ားက မုဒိမ်းကျင့်တာ ခံရမယ်။',
  10: 'ကမ္ပ သင့်နေရင် — အိုးအိမ်နေရာ ပျက်စီးမယ်။',
  12: 'နိရ္ဃာတ သင့်နေရင် — တစ်မျိုး တစ်ဆွေလုံး သေမယ်။',
};
for (const [index, text] of Object.entries(upa28Marriage)) {
  upa28Readings[index] += '\n\nမင်္ဂလာဆောင်ချိန်၏ နက္ခတ်အတွက် ကျမ်းဖော်ပြချက်\n' + text;
}
const nameOnly = [2, 3, 4, 6, 7, 9, 11];
for (const index of nameOnly) {
  const note = 'ပေးထားသော ၂၈ လုံးမူစာမျက်နှာတွင် ဤရေတွက်နေရာအတွက် ဥပဂြဟအမည်ကို ဖော်ပြထားပြီး သီးခြားအဟောရှည် မဖော်ပြထားပါ။';
  upa28Readings[index] += '\n\n' + note;
}

let upaMode = 'upagraha';
let upaResultMode;
const upaNames = (mode = upaMode) => mode === 'upagraha28' ? guruNames : yatraNames;
const upaRules = (mode = upaMode) => mode === 'upagraha28' ? upa28Definitions : upaDefinitions;
const upaPosition = (instant, moon = false, mode = upaMode) => mode === 'upagraha28'
  ? upagraha28At(instant, moon) : moon ? janmaAt(instant) : solarNakshatraAt(instant);
const upaCity = byId('upa-city');
function renderUpaCities() {
  const selected = upaCity.value;
  const query = byId('upa-city-search').value.trim().normalize().toLowerCase();
  upaCity.replaceChildren(new Option('မြို့ရွေးပါ', ''));
  towns.forEach(([name, english, region], index) => {
    const label = [name, english, region].filter(Boolean).join(' · ');
    if (label.normalize().toLowerCase().includes(query)) upaCity.add(new Option(label, String(index)));
  });
  if (upaCity.options.length === 1) upaCity.options[0].text = 'ကိုက်ညီတဲ့ မြို့ မတွေ့ပါ';
  upaCity.value = [...upaCity.options].some(option => option.value === selected) ? selected : '';
}
byId('upa-city-search').addEventListener('input', renderUpaCities);
renderUpaCities();
const upaTargets = (start, mode = upaMode) => upaRules(mode).map(([name, offset], ruleIndex) => ({
  name, ruleIndex, index: (start + offset) % upaNames(mode).length,
}));

function appendUpaChecks(output, mode, {birth, transit, birthSun, transitSun, star, transitMoon}, formatter) {
  const names = upaNames(mode);
  const readings = mode === 'upagraha28' ? upa28Readings : upaReadings;
  const checks = [
    ['မူလနေစီးနက္ခတ် → မူလဇနမနက္ခတ်', birthSun, star, birth],
    ['ကောဇာနေစီးနက္ခတ် → မူလဇနမနက္ခတ်', transitSun, star, transit],
    ['မူလနေစီးနက္ခတ် → ကောဇာစန်းယှဉ်နက္ခတ်', birthSun, transitMoon.index, transit],
    ['ကောဇာနေစီးနက္ခတ် → ကောဇာစန်းယှဉ်နက္ခတ်', transitSun, transitMoon.index, transit],
  ];
  for (const [title, sun, targetIndex, instant] of checks) {
    const card = document.createElement('article');
    card.className = 'entry';
    const heading = document.createElement('h2');
    heading.textContent = title;
    const info = document.createElement('p');
    const distance = (targetIndex - sun.index + names.length) % names.length;
    info.textContent = formatter.format(instant) + '။ နေစီးနက္ခတ် - ' + names[sun.index]
      + '။ စစ်ဆေးသောနက္ခတ် - ' + names[targetIndex]
      + '။ နေစီးနက္ခတ်ကို ၁ အဖြစ် ထည့်ရေတွက်လျှင် ' + mm(distance + 1) + ' လုံးမြောက်။';
    card.append(heading, info);
    const match = upaTargets(sun.index, mode).find(target => target.index === targetIndex);
    if (match) {
      const result = document.createElement('h3');
      result.className = 'upa-match';
      result.textContent = match.name + ' သင့်နေသည်။';
      const reading = document.createElement('div');
      reading.className = 'upa-reading';
      const text = document.createElement('p');
      text.textContent = readings[match.ruleIndex];
      reading.append(text);
      card.append(result, reading);
    } else {
      const note = document.createElement('p');
      note.textContent = 'ဤတိုက်ဆိုင်စစ်ဆေးမှုတွင် ဥပဂြဟသင့်ခြင်း မရှိပါ။';
      card.append(note);
    }
    output.append(card);
  }
}

function renderSuriyaUpagraha(birth, transit, formatter) {
  const output = byId('suriya-upagraha-results');
  const open = [...output.children].map(panel => panel.open);
  output.replaceChildren();
  for (const [index, mode] of ['upagraha', 'upagraha28'].entries()) {
    const names = upaNames(mode);
    const panel = document.createElement('details');
    panel.open = open[index] ?? true;
    const title = document.createElement('summary');
    title.textContent = 'ဥပဂြဟ (' + mm(names.length) + ') လုံးမူ';
    const birthSun = upaPosition(birth, false, mode);
    const transitSun = upaPosition(transit, false, mode);
    const star = upaPosition(birth, true, mode).index;
    const transitMoon = upaPosition(transit, true, mode);
    const solarPosition = mode === 'upagraha28' ? upagraha28At : solarNakshatraAt;
    const { entry, exit } = solarNakshatraWindow(transit, solarPosition);
    const solarWindow = document.createElement('p');
    solarWindow.textContent = 'ကောဇာနေစီးနက္ခတ် ဝင်ချိန် – ထွက်ချိန် · '
      + formatter.format(entry) + ' – ' + formatter.format(exit);
    panel.append(title, solarWindow);

    const table = document.createElement('table');
    const header = table.createTHead().insertRow();
    const body = table.createTBody();
    for (const label of ['ဥပဂြဟ', 'မူလ', 'ကောဇာ']) {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = label;
      header.append(cell);
    }
    const natalTargets = upaTargets(birthSun.index, mode);
    const transitTargets = upaTargets(transitSun.index, mode);
    for (const [label, natal, goza] of [
      ['နေစီးနက္ခတ်', birthSun.index, transitSun.index],
      ['စန်းယှဉ်နက္ခတ်', star, transitMoon.index],
      ...natalTargets.map((target, column) => [target.name, target.index, transitTargets[column].index]),
    ]) {
      const row = body.insertRow();
      const heading = document.createElement('th');
      heading.scope = 'row';
      heading.textContent = label;
      row.append(heading);
      for (const star of [natal, goza]) {
        const cell = row.insertCell();
        if (names[star] === 'မူလ') {
          const link = document.createElement('a');
          link.href = '#';
          link.dataset.starInformation = names[star];
          link.textContent = names[star];
          cell.append(link);
        } else {
          cell.textContent = names[star];
        }
      }
    }
    panel.append(table);
    appendUpaChecks(panel, mode, {birth, transit, birthSun, transitSun, star, transitMoon}, formatter);
    output.append(panel);
  }
}

function upaTable(starts) {
  const table = document.createElement('table');
  const header = table.createTHead().insertRow();
  for (const name of ['နေစီးနက္ခတ်', ...upaRules().map(([name]) => name)]) {
    const cell = document.createElement('th');
    cell.textContent = name;
    header.append(cell);
  }
  const body = table.createTBody();
  for (const start of starts) {
    const row = body.insertRow();
    for (const name of [upaNames()[start], ...upaTargets(start).map(target => upaNames()[target.index])]) {
      row.insertCell().textContent = name;
    }
  }
  return table;
}

byId('upa-fullscreen').addEventListener('click', async () => {
  const panel = byId('upa-table-panel');
  if (document.fullscreenElement === panel) {
    await document.exitFullscreen();
  } else if (panel.requestFullscreen) {
    try { await panel.requestFullscreen(); }
    catch { panel.classList.toggle('upa-expanded'); }
  } else {
    panel.classList.toggle('upa-expanded');
  }
  byId('upa-fullscreen').textContent = document.fullscreenElement === panel || panel.classList.contains('upa-expanded')
    ? 'ပိတ်ရန်' : 'မျက်နှာပြင်အပြည့်';
});
document.addEventListener('fullscreenchange', () => {
  byId('upa-fullscreen').textContent = document.fullscreenElement ? 'ပိတ်ရန်' : 'မျက်နှာပြင်အပြည့်';
});
window.addEventListener('hashchange', () => byId('upa-table-panel').classList.remove('upa-expanded'));

function showUpaTab(tab) {
  byId('upa-result').hidden = tab !== 'result';
  byId('upa-all-readings').hidden = tab !== 'all';
  for (const button of document.querySelectorAll('[data-upa-tab]')) {
    button.setAttribute('aria-pressed', String(button.dataset.upaTab === tab));
  }
}
for (const button of document.querySelectorAll('[data-upa-tab]')) {
  button.addEventListener('click', () => showUpaTab(button.dataset.upaTab));
}
function appendJanma6UpaSection(output, mode, birth, transit) {
  const janmaIdx27 = janmaAt(birth).index;
  const transitSnap = computeJanma6Snapshot(transit);
  const natalSnap = computeJanma6Snapshot(birth);
  const tEval = evaluateJanma6Upagraha(janmaIdx27, transitSnap, transitSnap.planets);
  const nEval = evaluateJanma6Upagraha(janmaIdx27, natalSnap, natalSnap.planets);
  const is28 = mode === 'upagraha28';
  const modeLabel = is28 ? '၂၈ လုံးမူ' : '၂၇ လုံးမူ';

  const sectionTitle = document.createElement('h3');
  sectionTitle.className = 'tri-section-title';
  sectionTitle.textContent = `ဇနမ ခြောက်ပါး နှင့် ဥပဂြဟ အဟောများ (${modeLabel})`;
  output.append(sectionTitle);

  const intro = document.createElement('p');
  intro.className = 'hint';
  intro.textContent = JANMA6_INTRO;
  output.append(intro);

  const blocks = [
    ['ကောဇာနေစီး → ဇနမ ခြောက်ပါး', is28 ? tEval.sun28Name : tEval.sun27Name, is28 ? tEval.hits28 : tEval.hits27, 'ကောဇာ စီးဂြိုဟ်'],
    ['မူလနေစီး → ဇနမ ခြောက်ပါး', is28 ? nEval.sun28Name : nEval.sun27Name, is28 ? nEval.hits28 : nEval.hits27, 'မူလ စီးဂြိုဟ်'],
  ];

  for (const [blockTitle, sunName, hits, occLabel] of blocks) {
    const card = document.createElement('article');
    card.className = 'entry';
    const h = document.createElement('h3');
    h.textContent = `${blockTitle} (${modeLabel} · နေစီး - ${sunName}နက္ခတ်)`;
    card.append(h);

    const matched = hits.filter(it => it.readings.length > 0);
    if (!matched.length) {
      const ok = document.createElement('p');
      ok.textContent = `ဤ${blockTitle} စစ်ဆေးမှုတွင် ဥပဂြဟသင့်ခြင်း မရှိပါ။`;
      card.append(ok);
    } else {
      for (const item of matched) {
        for (const r of item.readings) {
          const matchH = document.createElement('h4');
          matchH.className = 'upa-match';
          matchH.textContent = `${item.name} (${item.name27}နက္ခတ် · ${mm(item.ordinal)} လုံးမြောက်) — ${r.upaName} သင့်နေသည် (${mm(item.countFromSun)} လုံးမြောက်)`;
          card.append(matchH);
          if (item.specialMoonHit) {
            const sp = document.createElement('p');
            sp.className = 'latta-combo-alert';
            sp.textContent = '★ ဇနမနက္ခတ် ဥက္ကာလ သင့်နေချိန် ကောဇာစန်းစီးနေသည် — ထီပေါက်ခြင်း၊ ငွေရခြင်း ရှိမည်။';
            card.append(sp);
          }
          const p = document.createElement('p');
          p.textContent = r.text;
          card.append(p);
        }
        if (item.occupants.length) {
          const occ = document.createElement('p');
          occ.className = 'hint';
          occ.textContent = `${occLabel}များ — ` + item.occupants.map(o => `${o.symbol}${o.name}`).join('၊ ');
          card.append(occ);
        }
      }
    }

    const scroll = document.createElement('div');
    scroll.className = 'tri-table-scroll';
    const table = document.createElement('table');
    table.className = 'tri-readings-table latta-table';
    const thead = table.createTHead().insertRow();
    for (const col of ['ဇနမ ခြောက်ပါး', 'နက္ခတ်', `ဥပဂြဟ (${modeLabel})`, occLabel]) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = col;
      thead.append(th);
    }
    const tbody = table.createTBody();
    for (const item of hits) {
      const tr = tbody.insertRow();
      if (item.rule) tr.className = 'latta-row-hit';
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = `${item.name} (${mm(item.ordinal)})`;
      tr.append(th);
      tr.insertCell().textContent = item.name27 + 'နက္ခတ်';
      tr.insertCell().textContent = item.rule ? `⚠ ${item.rule.label}` : `ကင်း (${mm(item.countFromSun)} လုံးမြောက်)`;
      tr.insertCell().textContent = item.occupants.map(o => `${o.symbol}${o.name}`).join('၊ ') || '—';
    }
    scroll.append(table);
    card.append(scroll);
    output.append(card);
  }
}

function renderAllUpaReadings() {
  const container = byId('upa-all-readings');
  container.replaceChildren();
  const readings = upaMode === 'upagraha28' ? upa28Readings : upaReadings;
  if (upaMode === 'upagraha28') {
    const notes = document.createElement('p');
    notes.className = 'upa-reading-notes';
    notes.textContent = 'မင်္ဂလာဆောင်ချိန်၏ နက္ခတ်အဟောများကို ကျမ်းတွင် ဖော်ပြထားသည်။ ယင်းအဟောကို မွေးဖွားမှု သို့မဟုတ် လက်ရှိကောဇာတစ်ခုတည်းနှင့် မင်္ဂလာအခါအဖြစ် အလိုအလျောက်မယူဘဲ သက်ဆိုင်ရာ အခါနက္ခတ်နှင့် ချိန်ဆရန် လိုသည်။ စာရေးသူက နက္ခတ်ပေါ် ဂြိုဟ်စီးမှု၊ သက်ဆိုင်ရာနက္ခတ်၏ အခြားသဘောများကိုပါ ပေါင်းစပ်ချိန်ဆရန် ဖော်ပြထားသည်။ ဥပမာတွင် ပါပဂြိုဟ်စီးနက္ခတ်၊ ဂြိုဟ်၏ ဝေဓနက္ခတ်တို့နှင့် တွဲဖက်၍ စဉ်းစားထားသည်။';
    container.append(notes);
  }
  upaRules().forEach(([name, offset], index) => {
    const card = document.createElement('article');
    card.className = 'entry upa-reading';
    const heading = document.createElement('h3');
    heading.textContent = name;
    const position = document.createElement('p');
    position.textContent = 'နေစီးနက္ခတ်မှ ' + mm(offset + 1) + ' လုံးမြောက်';
    const text = document.createElement('p');
    text.textContent = readings[index];
    card.append(heading, position, text);
    container.append(card);
  });

  const j6Heading = document.createElement('h3');
  j6Heading.className = 'tri-section-title';
  j6Heading.textContent = 'ဇနမ ခြောက်ပါး နှင့် ဥပဂြဟ အဟောအားလုံး (၄၈ ချက်)';
  const j6Note = document.createElement('p');
  j6Note.className = 'upa-reading-notes';
  j6Note.textContent = JANMA6_INTRO;
  container.append(j6Heading, j6Note);

  for (const role of JANMA6_ROLES) {
    const card = document.createElement('article');
    card.className = 'entry upa-reading';
    const rh = document.createElement('h3');
    rh.textContent = `${role.name} (ဇနမမှ ${mm(role.ordinal)} လုံးမြောက်)`;
    card.append(rh);
    for (const upa of UPAGRAHA_LIST) {
      const r = JANMA6_UPA_READINGS[role.id][upa.id];
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = `${upa.name} — `;
      p.append(strong, r.text);
      card.append(p);
    }
    container.append(card);
  }
}
let upaHasResult = false;
let upaTransitInstant;
byId('upa-transit-form').addEventListener('submit', event => {
  event.preventDefault();
  try {
    const [date, time] = byId('upa-transit-time').value.split('T');
    upaTransitInstant = myanmarBirthInstant(date, time);
    byId('upa-transit-error').textContent = '';
    byId('upagraha-form').requestSubmit();
  } catch {
    byId('upa-transit-error').textContent = 'ရက်နှင့် အချိန်ကို ပြန်စစ်ပါ။';
  }
});
byId('upa-transit-now').addEventListener('click', () => {
  upaTransitInstant = undefined;
  byId('upa-transit-time').value = '';
  byId('upa-transit-error').textContent = '';
  byId('upagraha-form').requestSubmit();
});

byId('upagraha-form').addEventListener('submit', event => {
  event.preventDefault();
  const output = byId('upa-result');
  output.replaceChildren();
  try {
    const readPart = (name, min, max) => {
      const value = ascii(byId('upa-' + name).value.trim());
      const number = Number(value);
      if (!/^\d+$/.test(value) || number < min || number > max) throw new RangeError('Invalid birth input');
      return number;
    };
    const pad = number => String(number).padStart(2, '0');
    const day = readPart('day', 1, 31);
    const month = readPart('month', 1, 12);
    const year = readPart('year', 1900, 2100);
    const hour = readPart('hour', 1, 12);
    const minute = readPart('minute', 0, 59);
    const second = readPart('second', 0, 59);
    const hour24 = hour % 12 + (byId('upa-period').value === 'PM' ? 12 : 0);
    const birth = myanmarBirthInstant([year, pad(month), pad(day)].join('-'), [hour24, minute, second].map(pad).join(':'));
    const star = upaPosition(birth, true).index;
    const transit = upaTransitInstant || new Date();
    const formatter = new Intl.DateTimeFormat('my-MM', {timeZone: 'Asia/Yangon', dateStyle: 'full', timeStyle: 'short'});
    const birthSun = upaPosition(birth);
    const transitSun = upaPosition(transit);
    const transitMoon = upaPosition(transit, true);
    const solarPosition = upaMode === 'upagraha28' ? upagraha28At : solarNakshatraAt;
    const { entry, exit } = solarNakshatraWindow(transit, solarPosition);
    byId('upa-solar-name').textContent = 'ကောဇာနေစီးနက္ခတ် - ' + upaNames()[transitSun.index] + ' (နက္ခတ်ပြောင်းချိန်)';
    byId('upa-solar-at').textContent = 'ကြည့်ရှုချိန် - ' + formatter.format(transit);
    byId('upa-solar-degree').textContent = 'နေလောင်ဂျီတွဒ် - ' + mm(transitSun.longitude.toFixed(4)) + '°';
    byId('upa-solar-entry').textContent = formatter.format(entry);
    byId('upa-solar-exit').textContent = formatter.format(exit);

    byId('upa-table').replaceChildren(upaTable([birthSun.index, transitSun.index]));
    const rows = byId('upa-table').querySelectorAll('tbody tr');
    rows.forEach((row, rowIndex) => {
      const start = rowIndex === 0 ? birthSun.index : transitSun.index;
      const natal = rowIndex === 0;
      const goza = rowIndex === 1;
      row.classList.toggle('upa-natal-row', natal);
      row.classList.toggle('upa-goza-row', goza);
      row.cells[0].textContent = upaNames()[start]
        + (natal ? ' (မူလ)' : '') + (goza ? ' (ကောဇာ)' : '');
      upaTargets(start).forEach((target, column) => {
        const cell = row.cells[column + 1];
        cell.replaceChildren(document.createTextNode(upaNames()[target.index]));
        cell.classList.remove('upa-hit', 'upa-hit-janma', 'upa-hit-moon');
        cell.removeAttribute('aria-label');
        const matches = [];
        if ((natal || goza) && target.index === star) matches.push('ဇနမနက္ခတ်');
        if ((natal || goza) && target.index === transitMoon.index) matches.push('စန်းယှဉ်နက္ခတ်');
        if (matches.length) {
          cell.classList.add('upa-hit');
          cell.classList.toggle('upa-hit-janma', target.index === star);
          cell.classList.toggle('upa-hit-moon', target.index === transitMoon.index);
          const pointer = document.createElement('span');
          pointer.className = 'upa-cell-arrow';
          pointer.textContent = '➜';
          pointer.setAttribute('aria-hidden', 'true');
          cell.prepend(pointer);
          cell.setAttribute('aria-label', target.name + ' - ' + upaNames()[target.index]
            + '။ ' + matches.join('၊ ') + ' သင့်နေသည်');
          cell.title = matches.join('၊ ') + ' သင့်နေသည်';
        }
      });
    });

    const comparison = document.createElement('table');
    comparison.className = 'upa-comparison';
    const comparisonHeader = comparison.createTHead().insertRow();
    for (const name of ['ဥပဂြဟ', 'မူလ', 'ကောဇာ']) {
      const heading = document.createElement('th');
      heading.scope = 'col';
      heading.textContent = name;
      comparisonHeader.append(heading);
    }
    const comparisonBody = comparison.createTBody();
    const originalHeaders = byId('upa-table').querySelectorAll('thead th');
    originalHeaders.forEach((original, index) => {
      const row = comparisonBody.insertRow();
      const heading = document.createElement('th');
      heading.scope = 'row';
      if (index === 0) {
        heading.textContent = original.textContent;
      } else {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'upa-reading-link';
        button.textContent = original.textContent.replaceAll(' / ', '\n');
        button.setAttribute('aria-haspopup', 'dialog');
        button.addEventListener('click', () => {
          const readings = upaMode === 'upagraha28' ? upa28Readings : upaReadings;
          byId('upa-reading-dialog-title').textContent = upaRules()[index - 1][0];
          byId('upa-reading-dialog-text').textContent = readings[index - 1];
          byId('upa-reading-dialog').showModal();
        });
        heading.append(button);
      }
      row.append(heading);
      rows.forEach((source, column) => {
        const cell = source.cells[index].cloneNode(true);
        cell.classList.add(column === 0 ? 'upa-natal-cell' : 'upa-goza-cell');
        if (index === 0) cell.textContent = upaNames()[column === 0 ? birthSun.index : transitSun.index];
        row.append(cell);
      });
    });
    byId('upa-table').replaceChildren(comparison);

    const overview = document.createElement('p');
    overview.textContent = 'မူလဇနမနက္ခတ် - ' + upaNames()[star] + '။ လက်ရှိစန်းယှဉ်နက္ခတ် - '
      + upaNames()[transitMoon.index] + '၊ ပါဒ ' + mm(transitMoon.pada) + '။';
    output.append(overview);
    appendUpaChecks(output, upaMode, {birth, transit, birthSun, transitSun, star, transitMoon}, formatter);
    appendJanma6UpaSection(output, upaMode, birth, transit);
    byId('upa-error').textContent = '';
    renderAllUpaReadings();
    showUpaTab('result');
    upaHasResult = true;
    upaResultMode = upaMode;
    saveChart(upaMode, {transit: transit.toISOString()});
    window.location.hash = upaMode + '-result';
  } catch {
    byId('upa-error').textContent = 'ရက်နှင့် အချိန်ကို ပြန်စစ်ပါ။';
  }
});

const panchangCity = byId('panchang-city');
function panchangCities() {
  const current = panchangCity.value;
  const query = byId('panchang-search').value.trim().toLowerCase();
  panchangCity.replaceChildren();
  towns.forEach(([name, english, region], index) => {
    const label = [name, english, region].join(' · ');
    if (label.toLowerCase().includes(query)) panchangCity.add(new Option(label, String(index)));
  });
  if ([...panchangCity.options].some(option => option.value === current)) panchangCity.value = current;
}
panchangCities();
const mandalay = towns.findIndex(town => town[1] === 'Mandalay');
if (mandalay >= 0) panchangCity.value = String(mandalay);
byId('panchang-date').value = myanmarNow().slice(0, 10);
byId('panchang-search').addEventListener('input', panchangCities);
let panchangHasResult = false;
byId('panchang-form').addEventListener('submit', event => {
  event.preventDefault();
  const container = byId('panchang-result');
  container.replaceChildren();
  try {
    const town = towns[Number(panchangCity.value)];
    if (!town || panchangCity.value === '') throw new RangeError('Select city');
    const date = byId('panchang-date').value;
    const data = dailyPanchang(date, town[3], town[4]);
    const clock = byId('panchang-clock').value;
    const format = instant => {
      if (!instant) return 'ဤပြက္ခဒိန်ရက်အတွင်း မရှိ';
      const days = Math.floor((instant - data.midnight) / 86400000);
      if (clock === 'plus') {
        const minutes = Math.floor((instant - data.midnight) / 60000);
        return mm(String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')) + (days ? '+' : '');
      }
      return new Intl.DateTimeFormat('my-MM', {timeZone:'Asia/Yangon', hour:'2-digit', minute:'2-digit', hour12:clock === '12'}).format(instant)
        + (days > 0 ? ' (နောက်နေ့)' : '');
    };
    const heading = document.createElement('h2');
    heading.textContent = new Intl.DateTimeFormat('my-MM', {timeZone:'Asia/Yangon', dateStyle:'full'}).format(data.midnight) + ' · ' + town[0];
    container.append(heading);
    const phase = document.createElement('p');
    phase.textContent = tithiName(data.periods.tithi[0].index) + ' · လအလင်း ' + mm(Math.round(data.illumination * 100)) + '%';
    container.append(phase);
    const table = document.createElement('table');
    table.className = 'panchang-table';
    const row = (label, value) => {
      const line = table.insertRow();
      const title = document.createElement('th');
      title.scope = 'row';
      title.textContent = label;
      const text = document.createElement('td');
      text.textContent = value;
      line.append(title, text);
    };
    for (const [label, key] of [['နေထွက်ချိန်','sunrise'],['နေဝင်ချိန်','sunset'],['လထွက်ချိန်','moonrise'],['လဝင်ချိန်','moonset']]) row(label, format(data[key]));
    for (const [label, key, name] of [
      ['တီထိ','tithi',tithiName],
      ['နက္ခတ်','nakshatra', index => yatraNames[index] + 'နက္ခတ်'],
      ['ယောဂ','yoga', index => yogaNames[index]],
      ['ကရဏ','karana',karanaName],
    ]) data.periods[key].forEach((period, index) => row(label + (key === 'karana' ? ' ' + mm(index + 1) : ''), name(period.index) + ' — ' + format(period.end) + ' အထိ'));
    row('နေ့အမည်', weekdays[new Date(date + 'T12:00:00Z').getUTCDay()]);
    const nak = data.periods.nakshatra[0].index;
    row('ပဉ္စက', nak >= 23 || (nak === 22 && janmaAt(data.sunrise).pada >= 3) ? 'ရှိ' : 'မရှိ');
    container.append(table);
    byId('panchang-error').textContent = '';
    panchangHasResult = true;
    saveChart('panchang');
    window.location.hash = 'panchang-result';
  } catch {
    byId('panchang-error').textContent = 'ရက်စွဲနဲ့ မြို့ကို ပြန်စစ်ပါ။';
  }
});

const akhaCity = connectTownSearch('akha');
if (mandalay >= 0) akhaCity.value = String(mandalay);
byId('akha-date').value = myanmarNow().slice(0, 10);
const akhaBirthCity = connectTownSearch('akha-birth');
let akhaHasResult = false;

function highlightCurrentAkhaSlots() {
  const now = Date.now();
  for (const row of byId('akha-result').querySelectorAll('.akha-time-divisions[open] tr[data-slot-start]')) {
    const current = now >= Number(row.dataset.slotStart) && now < Number(row.dataset.slotEnd);
    if (current === row.hasAttribute('aria-current')) continue;
    if (current) row.setAttribute('aria-current', 'time');
    else row.removeAttribute('aria-current');
    row.querySelector('.akha-current-label').hidden = !current;
  }
}

function akhaSlotStarButton(index) {
  const name = yatraNames[index];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'akha-slot-star';
  button.dataset.starInformation = name;
  button.setAttribute('aria-haspopup', 'dialog');
  button.textContent = name + 'နက္ခတ်';
  return button;
}

function renderAkhaTimeDivisions(data) {
  const dateFormat = new Intl.DateTimeFormat('my-MM', {
    timeZone: 'Asia/Yangon', day: '2-digit', month: '2-digit', year: 'numeric',
  });
  const timeFormat = new Intl.DateTimeFormat('my-MM', {
    timeZone: 'Asia/Yangon', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const section = document.createElement('details');
  section.className = 'akha-time-divisions';
  const summary = document.createElement('summary');
  summary.textContent = 'နက္ခတ်အခါပိုင်း တွက်နည်း ၃ မျိုး';
  section.append(summary);
  section.addEventListener('toggle', () => {
    if (!section.open) return;
    if (section.children.length > 1) {
      highlightCurrentAkhaSlots();
      return;
    }
    for (const method of akhaTimeDivisions(data)) {
      const detail = document.createElement('details');
      const label = document.createElement('summary');
      label.textContent = method.title;
      const description = document.createElement('p');
      description.className = 'akha-reading-text';
      description.textContent = method.description;
      const table = document.createElement('table');
      table.setAttribute('aria-label', method.title);
      const heading = table.createTHead();
      const groups = heading.insertRow();
      for (const [text, grouped] of [
        ['လွှမ်းမိုးနက္ခတ်', false], ['စချိန်', true], ['ဆုံးချိန်', true], ['ကြာချိန်', false],
      ]) {
        const cell = document.createElement('th');
        cell.scope = grouped ? 'colgroup' : 'col';
        if (grouped) cell.colSpan = 2;
        else cell.rowSpan = 2;
        cell.textContent = text;
        groups.append(cell);
      }
      const columns = heading.insertRow();
      for (const text of ['ရက်စွဲ', 'နာရီ', 'ရက်စွဲ', 'နာရီ']) {
        const cell = document.createElement('th');
        cell.scope = 'col';
        cell.textContent = text;
        columns.append(cell);
      }
      const body = table.createTBody();
      for (const slot of method.slots) {
        const row = body.insertRow();
        row.dataset.slotStart = String(+slot.from);
        row.dataset.slotEnd = String(+slot.to);
        const starCell = row.insertCell();
        starCell.append(akhaSlotStarButton(slot.star));
        const currentLabel = document.createElement('span');
        currentLabel.className = 'akha-current-label';
        currentLabel.textContent = 'ရောက်ဆဲ';
        currentLabel.hidden = true;
        starCell.append(currentLabel);
        if (slot.sourceStar !== undefined) {
          const source = document.createElement('small');
          source.append('မူလ ', akhaSlotStarButton(slot.sourceStar));
          if (slot.pada) source.append(' · ပါဒ ' + mm(slot.pada));
          row.cells[0].append(source);
        }
        for (const [period, instant] of [['စချိန်', slot.from], ['ဆုံးချိန်', slot.to]]) {
          for (const [label, formatter] of [['ရက်စွဲ', dateFormat], ['နာရီ', timeFormat]]) {
            const cell = row.insertCell();
            cell.className = 'akha-slot-value';
            const mobileLabel = document.createElement('span');
            mobileLabel.className = 'akha-slot-mobile-label';
            mobileLabel.setAttribute('aria-hidden', 'true');
            mobileLabel.textContent = period + ' · ' + label;
            cell.append(mobileLabel, formatter.format(instant));
          }
        }
        const seconds = Math.round((slot.to - slot.from) / 1000);
        row.insertCell().textContent = mm(Math.floor(seconds / 60)) + ' မိနစ်'
          + (seconds % 60 ? ' ' + mm(seconds % 60) + ' စက္ကန့်' : '');
      }
      const scroll = document.createElement('div');
      scroll.className = 'akha-slot-scroll';
      scroll.tabIndex = 0;
      scroll.setAttribute('role', 'region');
      scroll.setAttribute('aria-label', method.title);
      scroll.append(table);
      detail.append(label, description, scroll);
      section.append(detail);
    }
    highlightCurrentAkhaSlots();
  });
  return section;
}

byId('akha-form').addEventListener('submit', event => {
  event.preventDefault();
  const output = byId('akha-result');
  const error = byId('akha-error');
  akhaHasResult = false;
  error.textContent = '';
  output.replaceChildren();
  try {
    const date = byId('akha-date').value;
    const [name,,, latitude, longitude] = towns[Number(akhaCity.value)];
    const weekday = new Date(date + 'T12:00:00Z').getUTCDay();
    const data = dailyPanchang(date, latitude, longitude);
    const format = new Intl.DateTimeFormat('my-MM', {
      timeZone: 'Asia/Yangon', dateStyle: 'short', timeStyle: 'medium',
    });
    const overview = document.createElement('header');
    overview.className = 'akha-overview';
    const heading = document.createElement('h3');
    heading.textContent = name;
    const calendar = document.createElement('p');
    const dateFormat = new Intl.DateTimeFormat('my-MM', {
      timeZone: 'Asia/Yangon', dateStyle: 'full',
    });
    calendar.textContent = dateFormat.format(data.sunrise);
    overview.append(calendar, heading);
    const lunar = myanmarMonth(date);
    const month = lunar.mm === 0 ? 3 : (lunar.mm - 1) % 12;
    const monthName = lunar.mm === 0 ? 'ပထမဝါဆို' : lunar.mm === 4 && lunar.myt
      ? 'ဒုတိယဝါဆို' : (lunar.mm > 12 ? 'နှောင်း' : '') + akhaMonths[month];
    const hasBirthDetails = ['day', 'month', 'year', 'hour', 'minute', 'second', 'period', 'city']
      .some(part => byId('akha-birth-' + part).value.trim());
    const filters = {month};
    const notice = document.createElement('p');
    notice.textContent = 'မြန်မာလ — ' + monthName;
    if (hasBirthDetails) {
      try {
        if (!akhaBirthCity.value) throw new RangeError('Missing birth city');
        const [, , , lat, lon] = towns[Number(akhaBirthCity.value)];
        const birthInstant = readBirthInstant('akha-birth');
        filters.ascendant = natalAscendant(birthInstant, lat, lon);
        filters.birthStar = janmaAt(birthInstant).index + 1;
      } catch {
        error.textContent = 'မွေးရက်၊ မွေးချိန်နှင့် မွေးမြို့ကို ပြည့်စုံမှန်ကန်အောင် ဖြည့်ပါ။';
        return;
      }
      notice.textContent += ' · မူလလဂ် — ' + akhaRashis[filters.ascendant] + 'ရာသီ'
        + ' · မွေးနက္ခတ် — ' + yatraNames[filters.birthStar - 1] + 'နက္ခတ်';
    } else {
      notice.textContent += '။ မူလလဂ်၊ မွေးနက္ခတ်နှင့် ဆိုင်သော အဟောအတွက် မွေးရက်၊ မွေးချိန်နှင့် မွေးမြို့ကို ဖြည့်ပါ။';
    }
    overview.append(notice);
    output.append(overview, renderAkhaTimeDivisions(data));
    const timeline = document.createElement('section');
    timeline.className = 'akha-timeline';
    const timelineTitle = document.createElement('h3');
    timelineTitle.textContent = 'အချိန်ပိုင်းအလိုက် အဟော';
    timeline.append(timelineTitle);
    for (const interval of akhaIntervals(data, weekday, filters)) {
      const card = document.createElement('article');
      card.className = 'akha-interval';
      const header = document.createElement('header');
      const time = document.createElement('h4');
      time.textContent = format.format(interval.from) + ' – ' + format.format(interval.to);
      const basis = document.createElement('p');
      basis.className = 'akha-basis';
      for (const value of [
        tithiName(interval.tithi),
        yatraNames[interval.nakshatra] + 'နက္ခတ် · ပါဒ ' + mm(interval.pada),
      ]) {
        const chip = document.createElement('span');
        chip.textContent = value;
        basis.append(chip);
      }
      header.append(time, basis);
      card.append(header);
      const readings = document.createElement('ul');
      readings.className = 'akha-readings';
      const yuga = interval.yuga;
      const yugaMatch = {
        name: 'ယုဂ် ၂၈ မျိုး · ' + mm(yuga.number) + '။ ' + yuga.name,
        type: yuga.avoid ? 'caution' : yuga.type,
        reading: yuga.reading,
        note: guruNames[yuga.starIndex] + 'နက္ခတ်',
      };
      if (yuga.avoidMinutes) {
        yugaMatch.note += ' · ' + (yuga.avoid
          ? 'ပထမ ' + mm(yuga.avoidMinutes / 24) + ' ယာမ (' + mm(yuga.avoidMinutes) + ' မိနစ်) ရှောင်ရန် · ' + format.format(yuga.avoidUntil) + ' အထိ'
          : 'ပထမ ' + mm(yuga.avoidMinutes / 24) + ' ယာမ ရှောင်ရမည့်အချိန် ကျော်လွန်ပြီး · ' + format.format(yuga.avoidUntil) + ' အထိ');
      }
      for (const match of [yugaMatch, ...interval.matches, ...interval.events]) {
        const item = document.createElement('li');
        const title = document.createElement('p');
        title.className = 'akha-reading-title';
        if (match.type === 'caution' || match.type === 'good') {
          const badge = document.createElement('span');
          badge.className = 'akha-status';
          badge.dataset.type = match.type;
          badge.textContent = match.type === 'caution' ? 'သတိပြု' : 'ကောင်း';
          title.append(badge);
        }
        const name = document.createElement('strong');
        name.textContent = match.name + (match.time ? ' · ' + format.format(match.time) : '');
        title.append(name);
        item.append(title);
        if (match.note) {
          const note = document.createElement('p');
          note.className = 'akha-match-note';
          note.textContent = match.note;
          item.append(note);
        }
        const original = match.reading ?? akhaSourceReading(match.name);
        if (original) {
          const reading = document.createElement('p');
          reading.className = 'akha-reading-text';
          reading.textContent = original;
          item.append(reading);
        }
        if (match === yugaMatch && (yuga.remedy || yuga.upagraha || yuga.avoidMinutes)) {
          const remedy = document.createElement('details');
          remedy.className = 'upa-reading';
          const heading = document.createElement('summary');
          heading.textContent = 'သက်ဆိုင်ရာ ယတြာ';
          remedy.append(heading);
          if (yuga.remedy || yuga.upagraha) {
            const text = document.createElement('p');
            text.textContent = yuga.remedy ?? upaReadings[upaDefinitions.findIndex(([name]) => name === yuga.upagraha)];
            remedy.append(text);
          }
          if (yuga.avoidMinutes) {
            const timing = document.createElement('p');
            timing.textContent = 'ယတြာတွေမှာက ဒီယုဂ်အတွက် ယတြာ လုပ်တာပါဆိုရင်တော့ ဒီယာမတွေကိုပဲ အမိအရဖမ်းပြီး လုပ်ရမှာပေါ့။';
            remedy.append(timing);
          }
          item.append(remedy);
        }
        readings.append(item);
      }
      card.append(readings);
      timeline.append(card);
    }
    output.append(timeline);
    akhaHasResult = true;
    saveChart('akha');
    window.location.hash = 'akha-result';
  } catch {
    error.textContent = 'ရက်စွဲနှင့် မြို့ကို ပြန်စစ်ပါ။';
  }
});

const bookCacheName = 'minastro-book-downloads-v1';
for (const link of byId('books').querySelectorAll('.book-download')) {
  if (!('caches' in window)) continue;
  const label = link.querySelector('span');
  const source = link.href;
  const filename = link.download;
  const status = byId('book-download-status');
  let downloaded = false;
  let busy = false;
  const markDownloaded = value => {
    downloaded = value;
    label.textContent = value ? 'Open' : 'Download PDF';
  };
  caches.open(bookCacheName).then(cache => cache.match(source)).then(response => {
    if (!busy) markDownloaded(Boolean(response));
  }).catch(() => { /* The download link remains available. */ });

  link.addEventListener('click', async event => {
    event.preventDefault();
    if (busy) return;
    const opening = downloaded;
    const viewer = opening ? window.open('about:blank', '_blank') : null;
    if (viewer) viewer.opener = null;
    busy = true;
    link.setAttribute('aria-busy', 'true');
    label.textContent = 'Loading…';
    status.textContent = opening ? 'စာအုပ်ဖွင့်နေပါသည်။' : 'စာအုပ် ဒေါင်းလုဒ်ဆွဲနေပါသည်။';
    try {
      const cache = await caches.open(bookCacheName);
      let response = await cache.match(source);
      if (!response) {
        response = await fetch(source);
        if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf')) {
          throw new Error('PDF unavailable');
        }
        await cache.put(source, response.clone());
      }
      const objectURL = URL.createObjectURL(await response.blob());
      if (opening) {
        if (viewer) viewer.location.replace(objectURL);
        else window.location.assign(objectURL);
      } else {
        const download = document.createElement('a');
        download.href = objectURL;
        download.download = filename;
        document.body.append(download);
        download.click();
        download.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectURL), 60000);
      }
      markDownloaded(true);
      status.textContent = opening ? '' : 'ဒေါင်းလုဒ်ပြီးပါပြီ။';
    } catch {
      viewer?.close();
      markDownloaded(false);
      status.textContent = 'စာအုပ်ဖိုင်ကို ရယူ၍ မရပါ။ ထပ်မံကြိုးစားပါ။';
    } finally {
      busy = false;
      link.removeAttribute('aria-busy');
    }
  });
}

connectTownSearch('tri');
byId('tri-target-date').value = myanmarNow().slice(0, 10);
const triQuickStar = byId('tri-quick-star');
yatraNames.forEach((name, idx) => {
  triQuickStar.add(new Option(`${mm(idx + 1)}။ ${name}နက္ခတ်`, String(idx)));
});
triQuickStar.add(new Option('အဘိဇိနက္ခတ် (၂၈ လုံးမူ)', 'abhijit'));

let triHasResult = false;
let triCurrentTab = 'birth';
const triTabButtons = [...document.querySelectorAll('[data-tri-tab]')];

function showTriTab(tab) {
  triCurrentTab = tab;
  for (const button of triTabButtons) {
    const active = button.dataset.triTab === tab;
    button.setAttribute('aria-pressed', String(active));
  }
  byId('tri-panel-birth').hidden = tab !== 'birth';
  byId('tri-panel-quick').hidden = tab !== 'quick';
  byId('tri-panel-reference').hidden = tab !== 'reference';
  if (tab === 'reference' && !byId('tri-reference-content').childElementCount) {
    renderTripatakiReference();
  }
}

for (const button of triTabButtons) {
  button.addEventListener('click', () => showTriTab(button.dataset.triTab));
}

function buildTriHouseCard(planet, starIndices, names, startMatch, currentMatch, extraClass = '') {
  const cell = document.createElement('div');
  cell.className = 'tri-house' + (extraClass ? ' ' + extraClass : '')
    + (startMatch ? ' tri-house-natal' : '') + (currentMatch ? ' tri-house-current' : '');
  const header = document.createElement('div');
  header.className = 'tri-house-planet';
  header.textContent = tripatakiPlanetNames[planet] + 'ဂြိုဟ်ပိုင်';
  const badges = document.createElement('div');
  badges.className = 'tri-house-badges';
  if (startMatch) {
    const b = document.createElement('span');
    b.className = 'tri-badge tri-badge-natal';
    b.textContent = 'မူလ';
    badges.append(b);
  }
  if (currentMatch) {
    const b = document.createElement('span');
    b.className = 'tri-badge tri-badge-current';
    b.textContent = 'ရောက်ဆဲ';
    badges.append(b);
  }
  const list = document.createElement('ul');
  list.className = 'tri-house-stars';
  for (const idx of starIndices) {
    const li = document.createElement('li');
    li.textContent = names[idx];
    list.append(li);
  }
  cell.append(header);
  if (badges.childElementCount) cell.append(badges);
  cell.append(list);
  return cell;
}

function renderTriChakraDiagrams(container, result) {
  const wrap = document.createElement('div');
  wrap.className = 'tri-chakras';

  // 1. Ketu Pataki Chakra (Page 63 — 4x3 grid with blank center)
  const kpSection = document.createElement('section');
  kpSection.className = 'tri-chakra-card';
  const kpTitle = document.createElement('h3');
  kpTitle.textContent = 'ကေတုပတာကီစက်';
  const kpScroll = document.createElement('div');
  kpScroll.className = 'tri-board-scroll';
  const kpGrid = document.createElement('div');
  kpGrid.className = 'tri-board tri-ketupataki-grid';
  const kpCenter = document.createElement('div');
  kpCenter.className = 'tri-chakra-center tri-kp-center';
  kpCenter.setAttribute('aria-hidden', 'true');
  kpGrid.append(kpCenter);
  ketuPatakiHouses.forEach((h, i) => {
    const cell = buildTriHouseCard(
      h.planet, h.nakshatras, yatraNames,
      result && result.ketuPataki.startIndex === i,
      result && result.ketuPataki.currentIndex === i
    );
    cell.style.gridArea = h.area;
    kpGrid.append(cell);
  });
  kpScroll.append(kpGrid);
  kpSection.append(kpTitle, kpScroll);

  // 2. Guru Chakra (Page 64 — 5x2 horizontal grid)
  const guruSection = document.createElement('section');
  guruSection.className = 'tri-chakra-card';
  const guruTitle = document.createElement('h3');
  guruTitle.textContent = 'ဂုရုစက်';
  const guruScroll = document.createElement('div');
  guruScroll.className = 'tri-board-scroll';
  const guruGrid = document.createElement('div');
  guruGrid.className = 'tri-board tri-guru-grid';
  guruChakraHouses.forEach((h, i) => {
    const cell = buildTriHouseCard(
      h.planet, h.nakshatras, yatraNames,
      result && result.guruChakra.startIndex === i,
      result && result.guruChakra.currentIndex === i
    );
    cell.style.gridArea = h.area;
    guruGrid.append(cell);
  });
  guruScroll.append(guruGrid);
  guruSection.append(guruTitle, guruScroll);

  // 3. Ketu Chakra (Page 65 — 4x5 perimeter grid with blank center)
  const ketuSection = document.createElement('section');
  ketuSection.className = 'tri-chakra-card';
  const ketuTitle = document.createElement('h3');
  ketuTitle.textContent = 'ကေတုစက်';
  const ketuScroll = document.createElement('div');
  ketuScroll.className = 'tri-board-scroll';
  const ketuGrid = document.createElement('div');
  ketuGrid.className = 'tri-board tri-ketu-grid';
  const ketuCenter = document.createElement('div');
  ketuCenter.className = 'tri-chakra-center tri-ketu-center';
  ketuCenter.setAttribute('aria-hidden', 'true');
  ketuGrid.append(ketuCenter);
  ketuChakraGridHouses.forEach((h, i) => {
    const cell = buildTriHouseCard(
      h.planet, h.nakshatras, guruNames,
      result && result.ketuChakra.startIndex === i,
      result && result.ketuChakra.currentIndex === i,
      h.area === '2 / 4 / 5 / 5' ? 'tri-house-vcenter' : ''
    );
    cell.style.gridArea = h.area;
    ketuGrid.append(cell);
  });
  ketuScroll.append(ketuGrid);
  ketuSection.append(ketuTitle, ketuScroll);

  wrap.append(kpSection, guruSection, ketuSection);
  container.append(wrap);
}

function renderTripatakiResult({ star27Index, star28Index, starLabel, birthDateLabel, targetDateLabel, ageInfo, quickMode }) {
  const output = byId('tri-result');
  output.replaceChildren();
  const age = ageInfo.running;
  const res = tripatakiForAge(star27Index, star28Index, age);

  const overview = document.createElement('header');
  overview.className = 'akha-overview';
  const heading = document.createElement('h3');
  heading.textContent = starLabel;
  const ageLine = document.createElement('p');
  ageLine.textContent = quickMode
    ? `ရောက်ဆဲအသက် — ${mm(age)} နှစ် (${mm(age - 1)} နှစ်ပြည့်ပြီး ${mm(age)} နှစ်ထဲ)`
    : `ရောက်ဆဲအသက် — ${mm(age)} နှစ် (${mm(ageInfo.completed)} နှစ်ပြည့်ပြီး)`;
  overview.append(heading, ageLine);
  if (!quickMode) {
    const datesLine = document.createElement('p');
    datesLine.textContent = `မွေးသက္ကရာဇ် ${birthDateLabel} · စစ်ဆေးသည့်ရက် ${targetDateLabel} · အသက် ${mm(age)} နှစ်ကာလ (${mm(ageInfo.periodStart.split('-').reverse().join('/'))} – ${mm(ageInfo.periodEnd.split('-').reverse().join('/'))})`;
    overview.append(datesLine);
  }
  output.append(overview);

  const periodByKey = Object.fromEntries((ageInfo.periods || []).map(p => [p.key, p]));
  const fmtDate = iso => mm(iso.split('-').reverse().join('/'));
  const cards = document.createElement('div');
  cards.className = 'tri-summary-grid';
  for (const [key, title, periodLabel, cycleText, data] of [
    ['ketuPataki', 'ကေတုပတာကီစက်', 'ပထမလေးလ', '၉ နှစ်စက် (နာရီလက်တံ ပြောင်းပြန်)', res.ketuPataki],
    ['ketuChakra', 'ကေတုစက်', 'ဒုတိယလေးလ', '၁၂ နှစ်စက် (နာရီလက်တံ ပြောင်းပြန်)', res.ketuChakra],
    ['guruChakra', 'ဂုရုစက်', 'တတိယလေးလ', '၉ နှစ်စက် (နာရီလက်တံ ပြောင်းပြန်)', res.guruChakra],
  ]) {
    const period = periodByKey[key];
    const card = document.createElement('article');
    card.className = 'entry tri-planet-card' + (period?.active ? ' tri-planet-card-active' : '');
    const head = document.createElement('div');
    head.className = 'tri-card-head';
    const h = document.createElement('h3');
    h.textContent = title;
    head.append(h);
    if (period?.active) {
      const activeBadge = document.createElement('span');
      activeBadge.className = 'tri-period-badge';
      activeBadge.textContent = 'ရောက်ဆဲကာလ';
      head.append(activeBadge);
    }
    const periodLine = document.createElement('p');
    periodLine.className = 'tri-period-line';
    periodLine.textContent = !quickMode && period
      ? `${periodLabel} · ${fmtDate(period.start)} – ${fmtDate(period.end)}`
      : `${periodLabel} စိုးမိုးဂြိုဟ်`;
    const planet = document.createElement('p');
    planet.className = 'tri-planet-main';
    planet.textContent = `${tripatakiPlanetNames[data.planet]}ဂြိုဟ် (${mm(data.planet)})`;
    const readingBox = document.createElement('p');
    readingBox.className = 'tri-reading-box';
    readingBox.textContent = `ပုံသေအဟော — ${tripatakiSingleReadings[data.planet]}`;
    const roleNote = document.createElement('p');
    roleNote.className = 'tri-role-note';
    roleNote.textContent = tripatakiChakraRoles[key];
    const meta = document.createElement('p');
    meta.className = 'ruler';
    meta.textContent = `မူလအစဂြိုဟ် - ${tripatakiPlanetNames[data.startPlanet]}ဂြိုဟ် (${mm(data.startPlanet)}) · ${cycleText}`;
    card.append(head, periodLine, planet, readingBox, roleNote, meta);
    cards.append(card);
  }
  output.append(cards);

  const combos = tripatakiCombinationReadings(res);
  const comboPanel = document.createElement('section');
  comboPanel.className = 'entry tri-combo-panel';
  const comboTitle = document.createElement('h3');
  comboTitle.textContent = 'ပုံသေအဟော (တစ်နှစ်တာ ပေါင်းစပ်ချက်)';
  comboPanel.append(comboTitle);
  if (combos.length) {
    for (const item of combos) {
      const p = document.createElement('p');
      p.className = 'tri-combo-item';
      const strong = document.createElement('strong');
      strong.textContent = `${item.label} (${mm(item.planet)}) — `;
      p.append(strong, item.reading);
      comboPanel.append(p);
    }
  } else {
    const p = document.createElement('p');
    p.textContent = 'ဤအသက်တွင် စက်သုံးခုလုံး၏ စိုးမိုးဂြိုဟ်များ တစ်လုံးစီ ကွဲပြားနေပါသည်။ လေးလပိုင်းအလိုက် သက်ဆိုင်ရာ တစ်လုံးချင်း ပုံသေအဟောများကို တွဲဖက်ကြည့်ရှုပါ။';
    comboPanel.append(p);
  }
  const balanceNote = document.createElement('p');
  balanceNote.className = 'hint';
  balanceNote.textContent = 'မှတ်ချက် — ပုံသေအဟောတစ်ခုတည်းသာမက မူလဇာတာနှင့် ကောဇာဇာတာတွင် အဆိုပါ စိုးမိုးဂြိုဟ်များ ရပ်တည်နေပုံ (ဥစ်/နိစ်/ကသစ် စသည်) နှင့် ညှိနှိုင်းဟောကြားမှသာ ပိုမိုမှန်ကန်ပါသည်။';
  comboPanel.append(balanceNote);
  output.append(comboPanel);

  renderTriChakraDiagrams(output, res);

  const cycleTitle = document.createElement('h3');
  cycleTitle.className = 'tri-section-title';
  cycleTitle.textContent = `${starLabel} · အသက် ၁ မှ ၁၀၀ စိုးမိုးဂြိုဟ်ဇယား (၃၆ နှစ်စက်ဝန်း)`;
  output.append(cycleTitle);

  const scroll = document.createElement('div');
  scroll.className = 'tri-table-scroll';
  const table = document.createElement('table');
  table.className = 'tri-cycle-table';
  const thead = table.createTHead().insertRow();
  for (const label of ['ရောက်ဆဲအသက်', 'ကေတုပတာကီစက်', 'ကေတုစက်', 'ဂုရုစက်']) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = label;
    thead.append(th);
  }
  const tbody = table.createTBody();
  const activeCycleSlot = ((age - 1) % 36) + 1;
  for (let c = 1; c <= 36; c++) {
    const row = tbody.insertRow();
    if (c === activeCycleSlot) row.className = 'tri-row-active';
    const ages = [c, c + 36, c + 72].filter(a => a <= 100);
    const ageCell = document.createElement('th');
    ageCell.scope = 'row';
    ageCell.textContent = ages.map(a => mm(a)).join(' / ');
    row.append(ageCell);
    const r = tripatakiForAge(star27Index, star28Index, c);
    for (const p of [r.ketuPataki.planet, r.ketuChakra.planet, r.guruChakra.planet]) {
      row.insertCell().textContent = `${tripatakiPlanetNames[p]} (${mm(p)})`;
    }
  }
  scroll.append(table);
  output.append(scroll);
}

function renderTripatakiReference() {
  const container = byId('tri-reference-content');
  container.replaceChildren();

  const legend = document.createElement('p');
  legend.className = 'hint';
  legend.textContent = 'ဂြိုဟ်အမှတ်အသား — ' + Object.entries(tripatakiPlanetNames).map(([n, name]) => `${mm(n)} = ${name}`).join(' · ') + '။ (အကွက်တစ်ခုစီတွင် အပေါ် = ကေတုပတာကီ၊ အလယ် = ကေတုစက်၊ အောက် = ဂုရုစက်)';
  container.append(legend);

  renderTriChakraDiagrams(container, null);

  const readingsTitle = document.createElement('h3');
  readingsTitle.className = 'tri-section-title';
  readingsTitle.textContent = 'ပုံသေအဟောများ (တစ်လုံး / နှစ်လုံး / သုံးလုံး)';
  container.append(readingsTitle);
  const rScroll = document.createElement('div');
  rScroll.className = 'tri-table-scroll';
  const rTable = document.createElement('table');
  rTable.className = 'tri-readings-table';
  const rHead = rTable.createTHead().insertRow();
  for (const col of ['ဂြိုဟ်', 'တစ်လုံး', 'နှစ်လုံးတူ', 'သုံးလုံးတူ']) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = col;
    rHead.append(th);
  }
  const rBody = rTable.createTBody();
  for (let p = 1; p <= 9; p++) {
    const row = rBody.insertRow();
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = `${tripatakiPlanetNames[p]} (${mm(p)})`;
    row.append(th);
    row.insertCell().textContent = tripatakiSingleReadings[p];
    row.insertCell().textContent = tripatakiDoubleReadings[p];
    row.insertCell().textContent = tripatakiTripleReadings[p];
  }
  rScroll.append(rTable);
  container.append(rScroll);

  const tableTitle = document.createElement('h3');
  tableTitle.className = 'tri-section-title';
  tableTitle.textContent = 'တြိပတာကီစက် ဇယားအပြည့်အစုံ (နက္ခတ် ၂၇ လုံး · အသက် ၁ – ၁၀၀)';
  container.append(tableTitle);

  for (const [label, startCol, endCol] of [
    ['အသက် ၁–၁၂ / ၃၇–၄၈ / ၇၃–၈၄', 1, 12],
    ['အသက် ၁၃–၂၅ / ၄၉–၆၁ / ၈၅–၉၇', 13, 25],
    ['အသက် ၂၆–၃၆ / ၆၂–၇၂ / ၉၈–၁၀၀', 26, 36],
  ]) {
    const sub = document.createElement('h4');
    sub.textContent = label;
    container.append(sub);
    const scroll = document.createElement('div');
    scroll.className = 'tri-table-scroll';
    const table = document.createElement('table');
    table.className = 'tri-ref-table';
    const thead = table.createTHead().insertRow();
    const corner = document.createElement('th');
    corner.scope = 'col';
    corner.textContent = 'နေမနက္ခတ် \ အသက်';
    thead.append(corner);
    for (let c = startCol; c <= endCol; c++) {
      const th = document.createElement('th');
      th.scope = 'col';
      const ages = [c, c + 36, c + 72].filter(a => a <= 100);
      th.innerHTML = ages.map(a => mm(a)).join('<br>');
      thead.append(th);
    }
    const tbody = table.createTBody();
    yatraNames.forEach((starName, star27Index) => {
      const star28Index = star27Index + (star27Index >= 21 ? 1 : 0);
      const row = tbody.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = starName;
      row.append(th);
      for (let c = startCol; c <= endCol; c++) {
        const r = tripatakiForAge(star27Index, star28Index, c);
        const td = row.insertCell();
        td.innerHTML = `${mm(r.ketuPataki.planet)}<br>${mm(r.ketuChakra.planet)}<br>${mm(r.guruChakra.planet)}`;
      }
    });
    scroll.append(table);
    container.append(scroll);
  }
}

byId('tripataki-form').addEventListener('submit', event => {
  event.preventDefault();
  const error = byId('tri-error');
  try {
    const birthInstant = readBirthInstant('tri');
    const pad = n => String(n).padStart(2, '0');
    const bd = `${ascii(byId('tri-year').value.trim())}-${pad(Number(ascii(byId('tri-month').value.trim())))}-${pad(Number(ascii(byId('tri-day').value.trim())))}`;
    const targetDate = byId('tri-target-date').value;
    const ageInfo = runningAgeAt(bd, targetDate);
    const moon27 = janmaAt(birthInstant);
    const moon28 = upagraha28At(birthInstant, true);
    const birthDateLabel = mm(bd.split('-').reverse().join('/'));
    const targetDateLabel = mm(targetDate.split('-').reverse().join('/'));
    const starLabel = moon28.index === 21
      ? `ဥတြာသာန် / အဘိဇိနက္ခတ် · ပါဒ ${mm(moon27.pada)}`
      : `${yatraNames[moon27.index]}နက္ခတ် · ပါဒ ${mm(moon27.pada)}`;
    renderTripatakiResult({
      star27Index: moon27.index,
      star28Index: moon28.index,
      starLabel,
      birthDateLabel,
      targetDateLabel,
      ageInfo,
      quickMode: false,
    });
    error.textContent = '';
    triHasResult = true;
    saveChart('tripataki');
    window.location.hash = 'tripataki-result';
  } catch (err) {
    error.textContent = err instanceof RangeError && err.message.includes('Target date')
      ? 'စစ်ဆေးလိုသည့် ရက်စွဲသည် မွေးသက္ကရာဇ်ထက် နောက်ကျရမည်။'
      : 'မွေးရက်၊ မွေးချိန်နှင့် စစ်ဆေးလိုသည့် ရက်စွဲကို ပြန်စစ်ပါ။';
  }
});

byId('tri-quick-form').addEventListener('submit', event => {
  event.preventDefault();
  const val = triQuickStar.value;
  const age = Math.max(1, Math.min(100, Number(byId('tri-quick-age').value) || 1));
  const isAbhijit = val === 'abhijit';
  const star27Index = isAbhijit ? 20 : Number(val);
  const star28Index = isAbhijit ? 21 : star27Index + (star27Index >= 21 ? 1 : 0);
  const starLabel = isAbhijit ? 'အဘိဇိနက္ခတ် (၂၈ လုံးမူ)' : `${yatraNames[star27Index]}နက္ခတ်`;
  renderTripatakiResult({
    star27Index,
    star28Index,
    starLabel,
    ageInfo: { running: age, completed: age - 1 },
    quickMode: true,
  });
  triHasResult = true;
  window.location.hash = 'tripataki-result';
});

let wishTransitInstant;

const wishCompassDirNames = [
  'မြောက်အရပ်', 'အရှေ့မြောက်ထောင့်', 'အရှေ့အရပ်', 'အရှေ့တောင်ထောင့်',
  'တောင်အရပ်', 'အနောက်တောင်ထောင့်', 'အနောက်အရပ်', 'အနောက်မြောက်ထောင့်',
];

const wishCompassState = {
  active: false,
  heading: null,
  smoothHeading: null,
  hasAbsolute: false,
  sensorReceived: false,
  status: '',
  timeoutId: null,
  widgets: [],
};

function wishHeadingLabel(deg) {
  const normalized = ((deg % 360) + 360) % 360;
  return wishCompassDirNames[Math.round(normalized / 45) % 8];
}

function wishSignedAngleDiff(fromDeg, toDeg) {
  return ((toDeg - fromDeg + 540) % 360) - 180;
}

function extractCompassHeading(event) {
  if (typeof event.webkitCompassHeading === 'number' && !Number.isNaN(event.webkitCompassHeading)) {
    return ((event.webkitCompassHeading % 360) + 360) % 360;
  }
  if (typeof event.alpha === 'number' && !Number.isNaN(event.alpha)) {
    const screenAngle = window.screen?.orientation?.angle ?? window.orientation ?? 0;
    return ((360 - event.alpha + screenAngle) % 360 + 360) % 360;
  }
  return null;
}

function onWishCompassOrientation(event) {
  if (event.type === 'deviceorientationabsolute') {
    wishCompassState.hasAbsolute = true;
  } else if (wishCompassState.hasAbsolute && !event.webkitCompassHeading) {
    return;
  }
  const heading = extractCompassHeading(event);
  if (heading === null) return;
  wishCompassState.sensorReceived = true;
  if (wishCompassState.timeoutId) {
    clearTimeout(wishCompassState.timeoutId);
    wishCompassState.timeoutId = null;
  }
  wishCompassState.status = '';
  wishCompassState.heading = heading;
  if (wishCompassState.smoothHeading === null) {
    wishCompassState.smoothHeading = heading;
  } else {
    const currentMod = ((wishCompassState.smoothHeading % 360) + 360) % 360;
    wishCompassState.smoothHeading += wishSignedAngleDiff(currentMod, heading);
  }
  syncWishCompassWidgets();
}

function stopWishCompassSensor() {
  wishCompassState.active = false;
  wishCompassState.heading = null;
  wishCompassState.smoothHeading = null;
  wishCompassState.hasAbsolute = false;
  wishCompassState.sensorReceived = false;
  wishCompassState.status = '';
  if (wishCompassState.timeoutId) {
    clearTimeout(wishCompassState.timeoutId);
    wishCompassState.timeoutId = null;
  }
  window.removeEventListener('deviceorientationabsolute', onWishCompassOrientation, true);
  window.removeEventListener('deviceorientation', onWishCompassOrientation, true);
  syncWishCompassWidgets();
}

async function startWishCompassSensor() {
  if (typeof window.DeviceOrientationEvent === 'undefined') {
    wishCompassState.status = 'ဤစက်တွင် သံလိုက်အိမ်မြှောင် ဆင်ဆာ မပါဝင်ပါ — အပေါ်ဘက်သည် မြောက်အရပ် (၀°) ဖြစ်ပြီး မျှားပြရာအရပ်သို့ မျက်နှာမူပါ။';
    syncWishCompassWidgets();
    return;
  }
  try {
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      const permission = await DeviceOrientationEvent.requestPermission();
      if (permission !== 'granted') {
        wishCompassState.status = 'သံလိုက်အိမ်မြှောင် ဖတ်ခွင့် မရရှိပါ။ စက်၏ Motion & Orientation ခွင့်ပြုချက်ကို ဖွင့်ပေးပါ။';
        syncWishCompassWidgets();
        return;
      }
    }
  } catch {
    wishCompassState.status = 'သံလိုက်အိမ်မြှောင် ဖတ်ခွင့် တောင်းခံ၍ မရပါ။ HTTPS စာမျက်နှာတွင် ဖွင့်သုံးပါ။';
    syncWishCompassWidgets();
    return;
  }
  wishCompassState.active = true;
  wishCompassState.hasAbsolute = false;
  wishCompassState.sensorReceived = false;
  wishCompassState.heading = null;
  wishCompassState.smoothHeading = null;
  wishCompassState.status = 'သံလိုက်အိမ်မြှောင် ချိတ်ဆက်နေပါသည်… ဖုန်းကို ရေပြင်ညီထားပြီး လှည့်ကြည့်ပါ။';
  window.addEventListener('deviceorientationabsolute', onWishCompassOrientation, true);
  window.addEventListener('deviceorientation', onWishCompassOrientation, true);
  if (wishCompassState.timeoutId) clearTimeout(wishCompassState.timeoutId);
  wishCompassState.timeoutId = setTimeout(() => {
    if (wishCompassState.active && !wishCompassState.sensorReceived) {
      wishCompassState.status = 'သံလိုက်အိမ်မြှောင် ဆင်ဆာ မတွေ့ပါ (ဖုန်း/တက်ဘလက်တွင်သာ အလိုအလျောက် လှည့်နိုင်ပါသည်) — အပေါ်ဘက်သည် မြောက်အရပ် (၀°) ဖြစ်ပါသည်။';
      syncWishCompassWidgets();
    }
  }, 1800);
  syncWishCompassWidgets();
}

function syncWishCompassWidgets() {
  const { active, heading, smoothHeading, status } = wishCompassState;
  for (const w of wishCompassState.widgets) {
    w.toggleBtn.setAttribute('aria-pressed', String(active));
    w.toggleBtn.textContent = active ? 'သံလိုက်အိမ်မြှောင် ပိတ်မည်' : 'သံလိုက်အိမ်မြှောင် ဖွင့်မည်';
    w.wrapEl.classList.toggle('is-live', active && heading !== null);
    if (active && heading !== null && smoothHeading !== null) {
      const roundedHeading = Math.round(((heading % 360) + 360) % 360) % 360;
      const diff = wishSignedAngleDiff(heading, w.targetAngle);
      const absDiff = Math.abs(diff);
      const aligned = absDiff <= 15;
      w.dialEl.style.transform = `rotate(${-smoothHeading.toFixed(1)}deg)`;
      w.wrapEl.classList.toggle('is-aligned', aligned);
      w.headingEl.textContent = `လက်ရှိမျက်နှာမူရာ — ${mm(roundedHeading)}° (${wishHeadingLabel(roundedHeading)})`;
      w.guidanceEl.hidden = false;
      w.guidanceEl.className = 'wish-compass-guidance ' + (aligned ? 'is-ok' : 'is-turn');
      w.guidanceEl.textContent = aligned
        ? `✓ ${w.targetName}သို့ မှန်ကန်စွာ မျက်နှာမူနေပါပြီ`
        : diff > 0
          ? `ညာဘက်သို့ ${mm(Math.round(absDiff))}° လှည့်ပါ ↻`
          : `ဘယ်ဘက်သို့ ${mm(Math.round(absDiff))}° လှည့်ပါ ↺`;
    } else {
      w.dialEl.style.transform = 'rotate(0deg)';
      w.wrapEl.classList.remove('is-aligned');
      w.headingEl.textContent = `ဦးတည်ရန် — ${w.targetName} (${mm(w.targetAngle)}°)`;
      w.guidanceEl.hidden = true;
      w.guidanceEl.textContent = '';
    }
    w.statusEl.textContent = status;
    w.statusEl.hidden = !status;
  }
}

function createWishCompassWidget({ targetAngle, targetName, accent, softFill, ariaLabel }) {
  const ns = 'http://www.w3.org/2000/svg';
  const wrap = document.createElement('div');
  wrap.className = 'wish-card-compass';
  wrap.style.setProperty('--compass-accent', accent);

  const pointerHint = document.createElement('div');
  pointerHint.className = 'wish-compass-pointer';
  pointerHint.innerHTML = '<span class="wish-pointer-tri" aria-hidden="true">▲</span><span>သင်မျက်နှာမူရာ</span>';

  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '-48 -24 356 308');
  svg.setAttribute('class', 'wish-compass-svg');
  svg.setAttribute('aria-label', ariaLabel);
  const cx = 130, cy = 130, r = 84;

  const dial = document.createElementNS(ns, 'g');
  dial.setAttribute('class', 'wish-compass-dial');
  dial.style.transformOrigin = `${cx}px ${cy}px`;

  const ring = document.createElementNS(ns, 'circle');
  ring.setAttribute('cx', cx); ring.setAttribute('cy', cy); ring.setAttribute('r', r);
  ring.setAttribute('fill', '#ffffff'); ring.setAttribute('stroke', '#9fcce8'); ring.setAttribute('stroke-width', '2');
  dial.append(ring);

  const inner = document.createElementNS(ns, 'circle');
  inner.setAttribute('cx', cx); inner.setAttribute('cy', cy); inner.setAttribute('r', 44);
  inner.setAttribute('fill', 'none'); inner.setAttribute('stroke', '#d7ebf8'); inner.setAttribute('stroke-dasharray', '3 3');
  dial.append(inner);

  // Target ±22.5° highlighted sector wedge
  const startRad = (targetAngle - 22.5 - 90) * Math.PI / 180;
  const endRad = (targetAngle + 22.5 - 90) * Math.PI / 180;
  const sx = cx + Math.cos(startRad) * (r - 2);
  const sy = cy + Math.sin(startRad) * (r - 2);
  const ex = cx + Math.cos(endRad) * (r - 2);
  const ey = cy + Math.sin(endRad) * (r - 2);
  const wedge = document.createElementNS(ns, 'path');
  wedge.setAttribute('d', `M ${cx} ${cy} L ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r - 2} ${r - 2} 0 0 1 ${ex.toFixed(2)} ${ey.toFixed(2)} Z`);
  wedge.setAttribute('fill', softFill);
  dial.append(wedge);

  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg - 90) * Math.PI / 180;
    const isMajor = deg % 45 === 0;
    const tick = document.createElementNS(ns, 'line');
    tick.setAttribute('x1', cx + Math.cos(rad) * (r - (isMajor ? 8 : 4)));
    tick.setAttribute('y1', cy + Math.sin(rad) * (r - (isMajor ? 8 : 4)));
    tick.setAttribute('x2', cx + Math.cos(rad) * r);
    tick.setAttribute('y2', cy + Math.sin(rad) * r);
    tick.setAttribute('stroke', deg === 0 ? '#c62828' : isMajor ? '#546b7d' : '#b7d2e4');
    tick.setAttribute('stroke-width', deg === 0 ? '2.5' : isMajor ? '1.6' : '1');
    dial.append(tick);
  }

  // Red North marker triangle on rim
  const nTri = document.createElementNS(ns, 'polygon');
  nTri.setAttribute('points', `${cx},${cy - r - 5} ${cx - 5},${cy - r + 5} ${cx + 5},${cy - r + 5}`);
  nTri.setAttribute('fill', '#c62828');
  dial.append(nTri);

  const labels = [
    [0, 'မြောက်'], [45, 'အရှေ့မြောက်'], [90, 'အရှေ့'], [135, 'အရှေ့တောင်'],
    [180, 'တောင်'], [225, 'အနောက်တောင်'], [270, 'အနောက်'], [315, 'အနောက်မြောက်'],
  ];
  for (const [deg, text] of labels) {
    const rad = (deg - 90) * Math.PI / 180;
    const lbl = document.createElementNS(ns, 'text');
    lbl.setAttribute('x', cx + Math.cos(rad) * (r + 22));
    lbl.setAttribute('y', cy + Math.sin(rad) * (r + 22) + 4);
    lbl.setAttribute('text-anchor', 'middle');
    const isTarget = deg === targetAngle;
    lbl.setAttribute('class', 'wish-compass-label' + (deg === 0 ? ' is-north' : '') + (isTarget ? ' is-target' : ''));
    if (isTarget) lbl.setAttribute('fill', accent);
    lbl.textContent = text;
    dial.append(lbl);
  }

  // Target prayer direction arrow
  const tRad = (targetAngle - 90) * Math.PI / 180;
  const len = r - 12;
  const x2 = cx + Math.cos(tRad) * len;
  const y2 = cy + Math.sin(tRad) * len;
  const line = document.createElementNS(ns, 'line');
  line.setAttribute('x1', cx); line.setAttribute('y1', cy);
  line.setAttribute('x2', x2); line.setAttribute('y2', y2);
  line.setAttribute('stroke', accent); line.setAttribute('stroke-width', '4.5');
  line.setAttribute('stroke-linecap', 'round');
  const headLen = 12;
  const a1 = tRad + Math.PI * 0.82;
  const a2 = tRad - Math.PI * 0.82;
  const poly = document.createElementNS(ns, 'polygon');
  poly.setAttribute('points', `${x2},${y2} ${x2 + Math.cos(a1) * headLen},${y2 + Math.sin(a1) * headLen} ${x2 + Math.cos(a2) * headLen},${y2 + Math.sin(a2) * headLen}`);
  poly.setAttribute('fill', accent);
  dial.append(line, poly);

  const dot = document.createElementNS(ns, 'circle');
  dot.setAttribute('cx', cx); dot.setAttribute('cy', cy); dot.setAttribute('r', 5.5);
  dot.setAttribute('fill', '#142e45');
  dial.append(dot);

  svg.append(dial);

  const headingEl = document.createElement('p');
  headingEl.className = 'wish-compass-heading';
  headingEl.textContent = `ဦးတည်ရန် — ${targetName} (${mm(targetAngle)}°)`;

  const guidanceEl = document.createElement('p');
  guidanceEl.className = 'wish-compass-guidance';
  guidanceEl.hidden = true;

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'wish-compass-toggle';
  toggleBtn.setAttribute('aria-pressed', 'false');
  toggleBtn.textContent = 'သံလိုက်အိမ်မြှောင် ဖွင့်မည်';
  toggleBtn.addEventListener('click', () => {
    if (wishCompassState.active) stopWishCompassSensor();
    else startWishCompassSensor();
  });

  const statusEl = document.createElement('p');
  statusEl.className = 'hint wish-compass-status';
  statusEl.setAttribute('role', 'status');
  statusEl.hidden = true;

  wrap.append(pointerHint, svg, headingEl, guidanceEl, toggleBtn, statusEl);
  wishCompassState.widgets.push({ targetAngle, targetName, accent, wrapEl: wrap, dialEl: dial, headingEl, guidanceEl, statusEl, toggleBtn });
  return wrap;
}

function renderWishDirection(instant = wishTransitInstant || new Date()) {
  const live = byId('wish-live');
  const tableWrap = byId('wish-table');
  live.replaceChildren();
  wishCompassState.widgets = [];
  const moon = janmaAt(instant);
  const info = wishDirectionForNakshatra(moon.index);
  const { entry, exit } = solarNakshatraWindow(instant, janmaAt);
  const fullFmt = new Intl.DateTimeFormat('my-MM', { timeZone: 'Asia/Yangon', dateStyle: 'full', timeStyle: 'short' });
  const timeFmt = new Intl.DateTimeFormat('my-MM', { timeZone: 'Asia/Yangon', dateStyle: 'medium', timeStyle: 'medium' });

  const overview = document.createElement('header');
  overview.className = 'akha-overview';
  const h = document.createElement('h3');
  h.textContent = `${yatraNames[moon.index]}နက္ခတ် · ပါဒ ${mm(moon.pada)}`;
  const atLine = document.createElement('p');
  atLine.textContent = `ကြည့်ရှုချိန် — ${timeFmt.format(instant)} (မြန်မာစံတော်ချိန်) · ကောဇာစန်း လောင်ဂျီတွဒ် ${mm(moon.longitude.toFixed(4))}°`;
  const winLine = document.createElement('p');
  winLine.textContent = `ကောဇာစန်း နက္ခတ်ကာလ — ${fullFmt.format(entry)} မှ ${fullFmt.format(exit)} အထိ`;
  overview.append(h, atLine, winLine);
  live.append(overview);

  const grid = document.createElement('div');
  grid.className = 'wish-summary-grid';
  const selfCard = document.createElement('article');
  selfCard.className = 'entry wish-card-self';
  selfCard.innerHTML = `<h3>မိမိအတွက် ဆုတောင်းပြည့် အရပ်မျက်နှာ</h3><p class="wish-dir-main">${info.selfText}</p><p class="hint">မိမိ လိုရာ ဆုတစ်ခုတည်းကိုသာ တောင်းပါ။</p>`;
  selfCard.append(createWishCompassWidget({
    targetAngle: info.selfAngle,
    targetName: info.self,
    accent: '#15547b',
    softFill: 'rgba(21, 84, 123, 0.16)',
    ariaLabel: 'မိမိအတွက် ဆုတောင်းပြည့် သံလိုက်အိမ်မြှောင်',
  }));
  const blessCard = document.createElement('article');
  blessCard.className = 'entry wish-card-blessing';
  blessCard.innerHTML = `<h3>သူတစ်ပါးကို ဆုပေးလျှင်လည်း ပြည့်စေသော အရပ်</h3><p class="wish-dir-main">${info.blessingText}</p><p class="hint">သူတစ်ပါးကို ဆုပေးရန်နှင့် မိမိအတွက်ပါ အသုံးပြုနိုင်ပါသည်။</p>`;
  blessCard.append(createWishCompassWidget({
    targetAngle: info.blessingAngle,
    targetName: info.blessing,
    accent: '#854078',
    softFill: 'rgba(133, 64, 120, 0.16)',
    ariaLabel: 'သူတစ်ပါးကို ဆုပေးရန် သံလိုက်အိမ်မြှောင်',
  }));
  grid.append(selfCard, blessCard);
  live.append(grid);
  syncWishCompassWidgets();

  const table = document.createElement('table');
  table.className = 'tri-readings-table latta-table wish-table';
  table.setAttribute('role', 'table');
  const columns = ['ကောဇာ စန်းယှဉ်နက္ခတ်', 'မိမိအတွက် ဆုတောင်းရန်', 'သူတစ်ပါးကို ဆုပေးရန် (မိမိအတွက်လည်းရ)'];
  const mobileLabels = ['မိမိအတွက်', 'သူတစ်ပါး / မိမိ'];
  const head = table.createTHead();
  head.setAttribute('role', 'rowgroup');
  const thead = head.insertRow();
  thead.setAttribute('role', 'row');
  for (const col of columns) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = col;
    thead.append(th);
  }
  const tbody = table.createTBody();
  tbody.setAttribute('role', 'rowgroup');
  yatraNames.forEach((name, idx) => {
    const row = tbody.insertRow();
    row.setAttribute('role', 'row');
    if (idx === moon.index) row.className = 'tri-row-active';
    const th = document.createElement('th');
    th.scope = 'row';
    th.setAttribute('role', 'rowheader');
    th.textContent = `${mm(idx + 1)}။ ${name}နက္ခတ်` + (idx === moon.index ? ' (ရောက်ဆဲ)' : '');
    row.append(th);
    [wishSelfDirections[idx] + ' မျက်နှာမူပါ။', wishBlessingDirections[idx] + ' မျက်နှာမူပါ။'].forEach((value, colIdx) => {
      const cell = row.insertCell();
      cell.setAttribute('role', 'cell');
      const label = document.createElement('span');
      label.className = 'latta-cell-label';
      label.setAttribute('aria-hidden', 'true');
      label.textContent = mobileLabels[colIdx];
      const content = document.createElement('span');
      content.textContent = value;
      cell.append(label, content);
    });
  });
  tableWrap.replaceChildren(table);
}

byId('wish-time-form').addEventListener('submit', event => {
  event.preventDefault();
  const err = byId('wish-time-error');
  try {
    const [d, t] = byId('wish-custom-time').value.split('T');
    wishTransitInstant = myanmarBirthInstant(d, t);
    err.textContent = '';
    renderWishDirection(wishTransitInstant);
    window.location.hash = 'wish-result';
  } catch {
    err.textContent = 'ရွေးထားသည့် ရက်နှင့် အချိန်ကို ပြန်စစ်ပါ။';
  }
});

byId('wish-now').addEventListener('click', () => {
  wishTransitInstant = undefined;
  byId('wish-custom-time').value = '';
  byId('wish-time-error').textContent = '';
  renderWishDirection(new Date());
  window.location.hash = 'wish-result';
});

connectTownSearch('latta');
let lattaTab = 'transit';
let lattaTransitInstant;
const lattaTabButtons = [...document.querySelectorAll('[data-latta-tab]')];

function showLattaTab(tab) {
  lattaTab = tab;
  for (const btn of lattaTabButtons) {
    btn.setAttribute('aria-pressed', String(btn.dataset.lattaTab === tab));
  }
  byId('latta-panel-transit').hidden = tab !== 'transit';
  byId('latta-panel-natal').hidden = tab !== 'natal';
}

for (const btn of lattaTabButtons) {
  btn.addEventListener('click', () => showLattaTab(btn.dataset.lattaTab));
}

function buildLattaTable(snapshot, highlightStarIndex) {
  const scroll = document.createElement('div');
  scroll.className = 'latta-table-wrap';
  const table = document.createElement('table');
  table.className = 'tri-readings-table latta-table';
  table.setAttribute('role', 'table');
  const columns = ['ဂြိုဟ်', 'စီးနက္ခတ်', 'တွက်ပုံ', 'လတ္တာသင့် နက္ခတ်'];
  const head = table.createTHead();
  head.setAttribute('role', 'rowgroup');
  const thead = head.insertRow();
  thead.setAttribute('role', 'row');
  for (const col of columns) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = col;
    thead.append(th);
  }
  const tbody = table.createTBody();
  tbody.setAttribute('role', 'rowgroup');
  for (const p of snapshot.planets) {
    const row = tbody.insertRow();
    row.setAttribute('role', 'row');
    const hitTarget = highlightStarIndex !== undefined && p.lattaIndex === highlightStarIndex;
    if (hitTarget) row.className = 'latta-row-hit';
    const th = document.createElement('th');
    th.scope = 'row';
    th.setAttribute('role', 'rowheader');
    th.textContent = p.name + (p.retrograde && p.id !== 'rahu' && p.id !== 'ketu' ? ' (ဝကြ)' : '');
    row.append(th);
    const values = [
      `${yatraNames[p.starIndex]}နက္ခတ် · ပါဒ ${mm(p.pada)}`,
      p.ruleText,
      yatraNames[p.lattaIndex] + 'နက္ခတ်' + (hitTarget ? ' ⚠' : ''),
    ];
    values.forEach((value, index) => {
      const cell = row.insertCell();
      cell.setAttribute('role', 'cell');
      const label = document.createElement('span');
      label.className = 'latta-cell-label';
      label.setAttribute('aria-hidden', 'true');
      label.textContent = columns[index + 1];
      const content = document.createElement('span');
      content.textContent = value;
      cell.append(label, content);
    });
  }
  scroll.append(table);
  const aspects = document.createElement('details');
  aspects.className = 'entry';
  const summary = document.createElement('summary');
  summary.textContent = 'ဇယားအလိုက် မြင်ရသောနက္ခတ်များ';
  aspects.append(summary);
  for (const { planet, targets } of snapshot.aspects) {
    const heading = document.createElement('h4');
    heading.textContent = `${planet.name} · ${yatraNames[planet.starIndex]}နက္ခတ်`;
    const list = document.createElement('ul');
    for (const { label, count, starIndex } of targets) {
      const item = document.createElement('li');
      item.textContent = `${label} · ${mm(count)} လုံးမြောက် · ${yatraNames[starIndex]}နက္ခတ်`;
      list.append(item);
    }
    aspects.append(heading, list);
  }
  const result = document.createDocumentFragment();
  result.append(scroll, aspects);
  return result;
}

function buildLattaEvaluationCards(container, title, targetStarIndex, snapshot) {
  const evalRes = evaluateLattaOnStar(targetStarIndex, snapshot);
  const card = document.createElement('article');
  card.className = 'entry latta-eval-card' + (evalRes.lattaHits.length ? ' latta-card-alert' : ' latta-card-clear');
  const h = document.createElement('h3');
  h.textContent = `${title} — ${yatraNames[targetStarIndex]}နက္ခတ်`;
  card.append(h);
  if (evalRes.occupants.length) {
    const occLine = document.createElement('p');
    occLine.className = 'hint';
    occLine.textContent = 'စီးနေသောဂြိုဟ်များ — ' + evalRes.occupants.map(p => p.name + (p.retrograde && p.id !== 'rahu' && p.id !== 'ketu' ? ' (ဝကြ)' : '')).join('၊ ');
    card.append(occLine);
  }
  if (!evalRes.lattaHits.length) {
    const ok = document.createElement('p');
    ok.textContent = 'ဤနက္ခတ်ကို လတ္တာသင့်နေသော ဂြိုဟ် မရှိပါ။';
    card.append(ok);
  } else {
    const list = document.createElement('ul');
    list.className = 'latta-hit-list';
    for (const p of evalRes.lattaHits) {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${p.name} လတ္တာသင့် (${yatraNames[p.starIndex]}မှ ${p.ruleText}) — `;
      li.append(strong, p.janmaReading);
      list.append(li);
    }
    card.append(list);
  }
  for (const combo of evalRes.combinations) {
    const box = document.createElement('p');
    box.className = 'latta-combo-alert';
    const strong = document.createElement('strong');
    strong.textContent = `ပေါင်းစပ်အဟော (${combo.title}) — `;
    box.append(strong, combo.reading);
    card.append(box);
  }
  if (evalRes.aspectHits.length) {
    const heading = document.createElement('h4');
    heading.textContent = 'ဤနက္ခတ်ကို မြင်သောဂြိုဟ်များ';
    const list = document.createElement('ul');
    for (const { planet, targets } of evalRes.aspectHits) {
      const item = document.createElement('li');
      const matches = targets.map(({ label, count }) => `${label} ${mm(count)} လုံးမြောက်`);
      item.textContent = `${planet.name} · ${matches.join('၊ ')}`;
      list.append(item);
    }
    card.append(heading, list);
  }
  container.append(card);
}

function appendSunLattaAndUpaChecks(container, labelPrefix, snapshot) {
  const sunCard = document.createElement('article');
  sunCard.className = 'entry';
  const h = document.createElement('h3');
  h.textContent = `${labelPrefix} တနင်္ဂနွေ လတ္တာသင့် နက္ခတ် (${yatraNames[snapshot.sunLattaIndex]}နက္ခတ်) တွင် ဂြိုဟ်စီးမှု`;
  sunCard.append(h);
  if (!snapshot.sunLattaOccupants.length) {
    const p = document.createElement('p');
    p.textContent = `${yatraNames[snapshot.sunLattaIndex]}နက္ခတ်တွင် အခြားဂြိုဟ် စီးနေခြင်း မရှိပါ။`;
    sunCard.append(p);
  } else {
    const ul = document.createElement('ul');
    ul.className = 'latta-hit-list';
    for (const { planet, reading } of snapshot.sunLattaOccupants) {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${planet.name} ရှိနေသည် — `;
      li.append(strong, reading);
      ul.append(li);
    }
    sunCard.append(ul);
  }
  container.append(sunCard);

  if (snapshot.upagrahaHits.length) {
    const upaCard = document.createElement('article');
    upaCard.className = 'entry latta-card-alert';
    const uh = document.createElement('h3');
    uh.textContent = `${labelPrefix} အထူးသတိပြုချက် — ဥပဂြဟ + လတ္တာ + ပါပဂြိုဟ်စီး`;
    upaCard.append(uh);
    const ul = document.createElement('ul');
    ul.className = 'latta-hit-list';
    for (const hit of snapshot.upagrahaHits) {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${yatraNames[hit.starIndex]}နက္ခတ် (${hit.upaName} · လတ္တာ: ${hit.lattaBy.map(p => p.name).join('၊ ')} · စီး: ${hit.maleficsHere.map(p => p.name).join('၊ ')}) — `;
      li.append(strong, hit.reading);
      ul.append(li);
    }
    upaCard.append(ul);
    container.append(upaCard);
  }
}

function renderLattaTransit(instant = lattaTransitInstant || new Date()) {
  const out = byId('latta-transit-result');
  out.replaceChildren();
  const snap = computeLattaSnapshot(instant);
  const timeFmt = new Intl.DateTimeFormat('my-MM', { timeZone: 'Asia/Yangon', dateStyle: 'full', timeStyle: 'medium' });
  const overview = document.createElement('header');
  overview.className = 'akha-overview';
  const h = document.createElement('h3');
  h.textContent = `ကောဇာစန်း — ${yatraNames[snap.byId.moon.starIndex]}နက္ခတ် · ပါဒ ${mm(snap.byId.moon.pada)}`;
  const p1 = document.createElement('p');
  p1.textContent = `ကြည့်ရှုချိန် — ${timeFmt.format(instant)} (မြန်မာစံတော်ချိန်)`;
  const uniqueLattaStars = [...new Set(snap.planets.map(p => p.lattaIndex))].map(i => yatraNames[i] + 'နက္ခတ်').join('၊ ');
  const p2 = document.createElement('p');
  p2.textContent = `အခါရွေးရာတွင် ရှောင်ရန် လတ္တာသင့် နက္ခတ်များ — ${uniqueLattaStars}`;
  overview.append(h, p1, p2);
  out.append(overview);

  buildLattaEvaluationCards(out, 'ကောဇာ စန်းယှဉ်နက္ခတ် စစ်ဆေးချက်', snap.byId.moon.starIndex, snap);
  appendSunLattaAndUpaChecks(out, 'ကောဇာ', snap);

  const tTitle = document.createElement('h3');
  tTitle.className = 'tri-section-title';
  tTitle.textContent = 'ကောဇာ ဂြိုဟ် ၉ လုံး လတ္တာဇယား';
  out.append(tTitle, buildLattaTable(snap, snap.byId.moon.starIndex));
}

byId('latta-transit-form').addEventListener('submit', event => {
  event.preventDefault();
  const err = byId('latta-transit-error');
  try {
    const [d, t] = byId('latta-transit-time').value.split('T');
    lattaTransitInstant = myanmarBirthInstant(d, t);
    err.textContent = '';
    renderLattaTransit(lattaTransitInstant);
    window.location.hash = 'latta-transit-result';
  } catch {
    err.textContent = 'ရွေးထားသည့် ရက်နှင့် အချိန်ကို ပြန်စစ်ပါ။';
  }
});

byId('latta-transit-now').addEventListener('click', () => {
  lattaTransitInstant = undefined;
  byId('latta-transit-time').value = '';
  byId('latta-transit-error').textContent = '';
  renderLattaTransit(new Date());
  window.location.hash = 'latta-transit-result';
});

byId('latta-natal-form').addEventListener('submit', event => {
  event.preventDefault();
  const err = byId('latta-natal-error');
  const out = byId('latta-natal-result');
  out.replaceChildren();
  try {
    const birthInstant = readBirthInstant('latta');
    const customTransitVal = byId('latta-natal-transit').value;
    const transitInstant = customTransitVal ? myanmarBirthInstant(...customTransitVal.split('T')) : new Date();
    const natalSnap = computeLattaSnapshot(birthInstant);
    const transitSnap = computeLattaSnapshot(transitInstant);
    const janmaIndex = natalSnap.byId.moon.starIndex;
    const timeFmt = new Intl.DateTimeFormat('my-MM', { timeZone: 'Asia/Yangon', dateStyle: 'medium', timeStyle: 'short' });

    const overview = document.createElement('header');
    overview.className = 'akha-overview';
    const h = document.createElement('h3');
    h.textContent = `မူလ ဇနမနက္ခတ် — ${yatraNames[janmaIndex]}နက္ခတ် · ပါဒ ${mm(natalSnap.byId.moon.pada)}`;
    const p = document.createElement('p');
    p.textContent = `မွေးချိန် ${timeFmt.format(birthInstant)} · ကောဇာစစ်ချိန် ${timeFmt.format(transitInstant)}`;
    overview.append(h, p);
    out.append(overview);

    buildLattaEvaluationCards(out, 'မူလဇာတာ → မူလဇနမနက္ခတ် လတ္တာစစ်ဆေးချက်', janmaIndex, natalSnap);
    buildLattaEvaluationCards(out, 'ကောဇာ → မူလဇနမနက္ခတ် လတ္တာစစ်ဆေးချက်', janmaIndex, transitSnap);
    appendSunLattaAndUpaChecks(out, 'မူလ', natalSnap);
    appendSunLattaAndUpaChecks(out, 'ကောဇာ', transitSnap);

    const nTitle = document.createElement('h3');
    nTitle.className = 'tri-section-title';
    nTitle.textContent = 'မူလ ဂြိုဟ် ၉ လုံး လတ္တာဇယား';
    out.append(nTitle, buildLattaTable(natalSnap, janmaIndex));

    const tTitle = document.createElement('h3');
    tTitle.className = 'tri-section-title';
    tTitle.textContent = 'ကောဇာ ဂြိုဟ် ၉ လုံး လတ္တာဇယား';
    out.append(tTitle, buildLattaTable(transitSnap, janmaIndex));

    err.textContent = '';
    saveChart('latta');
    window.location.hash = 'latta-natal-result';
  } catch {
    err.textContent = 'မွေးရက်၊ မွေးချိန်နှင့် မြို့ကို ပြန်စစ်ပါ။';
  }
});

connectTownSearch('dasha');
let dashaTab = 'transit';
let dashaTransitInstant;
const dashaTabButtons = [...document.querySelectorAll('[data-dasha-tab]')];

function showDashaTab(tab) {
  dashaTab = tab;
  for (const btn of dashaTabButtons) {
    btn.setAttribute('aria-pressed', String(btn.dataset.dashaTab === tab));
  }
  byId('dasha-panel-transit').hidden = tab !== 'transit';
  byId('dasha-panel-natal').hidden = tab !== 'natal';
}

for (const btn of dashaTabButtons) {
  btn.addEventListener('click', () => showDashaTab(btn.dataset.dashaTab));
}

function formatPlanetBadgeList(planets) {
  return planets.map(p => p.name + (p.retrograde && p.id !== 'rahu' && p.id !== 'ketu' ? ' (ဝကြ)' : '')).join('၊ ');
}

function appendDashaStatusCard(container, title, res, sunLabel) {
  const card = document.createElement('article');
  const alertClass = res.status === 'severe' || res.status === 'fault'
    ? ' latta-card-alert'
    : ' latta-card-clear';
  card.className = 'entry dasha-status-card' + alertClass;

  const h = document.createElement('h3');
  h.textContent = title;
  card.append(h);

  const formula = document.createElement('p');
  formula.className = 'hint';
  formula.textContent = `${sunLabel} ${yatraNames[res.sun27Index]} (${mm(res.sunNum)}) + တနင်္လာ ${yatraNames[res.moon27Index]} (${mm(res.moonNum)}) = ${mm(res.rawSum)}` +
    (res.rawSum >= 27 ? ` → ၂၇ ဖြင့်စား အကြွင်း ${mm(res.remainder)}` : ` → အကြွင်း ${mm(res.remainder)}`);
  card.append(formula);

  const verdict = document.createElement('p');
  verdict.className = 'dasha-verdict';
  if (res.status === 'ravi_yoga') {
    verdict.textContent = '✦ ရဝိယုဂ် နိုင်သည် — တနင်္ဂနွေမှ ၉ လုံးမြောက်နက္ခတ်တွင် တနင်္လာစီးနေသဖြင့် ဒဿယောဂစက်ကို ထည့်စဉ်းစားစရာ လုံးဝ မလိုပါ။' +
      (res.hasFault ? ` (အကြွင်း ${mm(res.remainder)} “${res.reading}” ကျသော်လည်း ရဝိယုဂ်က နိုင်ပါသည်။)` : '');
  } else if (res.status === 'clear') {
    verdict.textContent = `✓ ဒဿယောဂ အပြစ်မရှိပါ — အကြွင်း ${mm(res.remainder)} တွင် ပြဿနာမရှိပါ။`;
  } else if (res.status === 'cancelled') {
    const cancelText = res.beneficCancels.map(c => `${c.planet.name} (${c.mode})`).join('၊ ');
    verdict.textContent = `✓ ဒဿယောဂ အပြစ် ဖြေဖျောက်ပြီး — အကြွင်း ${mm(res.remainder)} (${res.reading}) ကျသော်လည်း ${cancelText} ကြောင့် ဒဿယောဂ အပြစ်မသင့်ပါ။`;
  } else if (res.status === 'severe') {
    verdict.textContent = `⚠ ဒဿယောဂ အပြစ်ကြီး — အကြွင်း ${mm(res.remainder)} · ${res.reading}`;
  } else {
    verdict.textContent = `⚠ ဒဿယောဂ သင့်နေသည် — အကြွင်း ${mm(res.remainder)} · ${res.reading} (အခါမဆောင်ဘဲ ရှောင်ရန်)`;
  }
  card.append(verdict);

  if (res.sunPiercesMoon && res.status !== 'ravi_yoga') {
    const box = document.createElement('p');
    box.className = 'latta-combo-alert';
    box.textContent = 'တနင်္ဂနွေက တနင်္လာစီးနက္ခတ်ကို သမသတ်ထွင်းထားသဖြင့် အလွန်အပြစ်ကြီးပါသည်။ အခါရွေးရာတွင် လုံးဝရှောင်ပါ။';
    card.append(box);
  }
  if (res.maleficsPiercingMoon.length && res.status !== 'ravi_yoga') {
    const box = document.createElement('p');
    box.className = 'latta-combo-alert';
    box.textContent = `ပါပဂြိုဟ် သမသတ်ထွင်း (${formatPlanetBadgeList(res.maleficsPiercingMoon)}) — ဒဿယောဂဆိုးကျိုး ပိုမိုထင်ရှားစေနိုင်သဖြင့် အထူးသတိပြုပါ။`;
    card.append(box);
  }

  const vedhaInfo = document.createElement('p');
  vedhaInfo.className = 'hint';
  const oppName = res.moonOpposite28Index >= 0 ? guruNames[res.moonOpposite28Index] + 'နက္ခတ်' : '—';
  const occStr = res.moonOccupants.length ? formatPlanetBadgeList(res.moonOccupants) : 'မရှိ';
  const pierceStr = res.moonPiercers.length ? formatPlanetBadgeList(res.moonPiercers) : 'မရှိ';
  vedhaInfo.textContent = `သမသတ်စစ်ချက် (${guruNames[res.moon28Index]} ↔ ${oppName}) · တနင်္လာနက္ခတ်တွင် စီး: ${occStr} · မျက်နှာချင်းဆိုင် ထွင်း: ${pierceStr}`;
  card.append(vedhaInfo);

  container.append(card);
}

function buildDashaSamasattaTable(res) {
  const wrap = document.createElement('div');
  wrap.className = 'dasha-samasatta-wrap';

  const steps = document.createElement('p');
  steps.className = 'hint';
  steps.textContent = `တွက်ချက်မှု — ပေါင်းရကိန်း ${mm(res.rawSum)}` +
    (res.rawSum % 2 === 1 ? ` + ၁ = ${mm(res.evenSum)} (စုံ)` : ' (စုံ)') +
    ` → ထက်ဝက် ${mm(res.half)} → + ၁၄ = ${mm(res.with14)} → ၂၈ လုံးမူ စမှတ်: ${guruNames[res.start28Index]} (${mm(res.start28Num)})`;
  wrap.append(steps);

  const table = document.createElement('table');
  table.className = 'tri-readings-table dasha-vedha-table';
  const thead = table.createTHead().insertRow();
  for (const col of ['စဉ်', 'ဘယ် (အထက် → အောက်)', 'ညာ (အောက် → အထက်)']) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = col;
    thead.append(th);
  }
  const tbody = table.createTBody();
  for (const row of res.rows) {
    const tr = tbody.insertRow();
    const isMoonRow = row.rowNumber === res.moonRowNumber;
    if (isMoonRow) tr.className = res.status === 'severe' || res.status === 'fault' ? 'latta-row-hit' : 'tri-row-active';
    const numCell = tr.insertCell();
    numCell.className = 'dasha-row-num';
    numCell.textContent = mm(row.rowNumber);

    for (const s28 of [row.left28Index, row.right28Index]) {
      const td = tr.insertCell();
      const nameEl = document.createElement('div');
      nameEl.className = 'dasha-star-name';
      nameEl.textContent = guruNames[s28];
      td.append(nameEl);
      const occ = res.planetsByStar28.get(s28) ?? [];
      if (occ.length) {
        const badges = document.createElement('div');
        badges.className = 'dasha-planet-badges';
        for (const p of occ) {
          const b = document.createElement('span');
          b.className = 'dasha-p-badge' +
            (p.id === 'moon' ? ' dasha-p-moon' : p.id === 'sun' ? ' dasha-p-sun' : (p.id === 'jupiter' || p.id === 'venus') ? ' dasha-p-benefic' : p.malefic ? ' dasha-p-malefic' : '');
          b.textContent = p.name;
          badges.append(b);
        }
        td.append(badges);
      }
    }
  }
  wrap.append(table);
  return wrap;
}

function buildDashaSunStarsTable(res, headingText) {
  const frag = document.createDocumentFragment();
  const h = document.createElement('h3');
  h.className = 'tri-section-title';
  h.textContent = headingText;
  frag.append(h);

  const wrap = document.createElement('div');
  wrap.className = 'latta-table-wrap';
  const table = document.createElement('table');
  table.className = 'tri-readings-table latta-table dasha-stars-table';
  table.setAttribute('role', 'table');
  const columns = ['အကြွင်း', 'ဒဿယောဂ နက္ခတ်', 'အကျိုးပေး', 'ကောဇာဂြိုဟ် စီး / ထွင်း'];
  const head = table.createTHead();
  head.setAttribute('role', 'rowgroup');
  const thead = head.insertRow();
  thead.setAttribute('role', 'row');
  for (const col of columns) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = col;
    thead.append(th);
  }
  const tbody = table.createTBody();
  tbody.setAttribute('role', 'rowgroup');
  for (const item of res.sunDashaStars) {
    const row = tbody.insertRow();
    row.setAttribute('role', 'row');
    if (item.isTransitMoon) row.className = item.raviYoga ? 'tri-row-active' : 'latta-row-hit';
    const th = document.createElement('th');
    th.scope = 'row';
    th.setAttribute('role', 'rowheader');
    th.textContent = `အကြွင်း ${mm(item.remainder)}`;
    row.append(th);

    const tags = [];
    if (item.isTransitMoon) tags.push('ကောဇာစန်း');
    if (item.raviYoga) tags.push('ရဝိယုဂ်');
    if (item.upagraha) tags.push(`ဥပဂြဟ: ${item.upagraha}`);
    const starText = `${yatraNames[item.star27Index]}နက္ခတ် (${mm(item.starNum)})` + (tags.length ? ` · ${tags.join(' · ')}` : '');
    const occText = item.occupants.length ? `စီး: ${formatPlanetBadgeList(item.occupants)}` : '';
    const pierceText = item.piercers.length ? `ထွင်း: ${formatPlanetBadgeList(item.piercers)}` : '';
    const statusText = [occText, pierceText].filter(Boolean).join(' / ') || '—';

    [starText, item.reading, statusText].forEach((value, idx) => {
      const cell = row.insertCell();
      cell.setAttribute('role', 'cell');
      const label = document.createElement('span');
      label.className = 'latta-cell-label';
      label.setAttribute('aria-hidden', 'true');
      label.textContent = columns[idx + 1];
      const content = document.createElement('span');
      content.textContent = value;
      cell.append(label, content);
    });
  }
  wrap.append(table);
  frag.append(wrap);
  return frag;
}

function renderDashaTransit(instant = dashaTransitInstant || new Date()) {
  const out = byId('dasha-transit-result');
  out.replaceChildren();
  const res = evaluateDashaYogaAt(instant);
  const timeFmt = new Intl.DateTimeFormat('my-MM', { timeZone: 'Asia/Yangon', dateStyle: 'full', timeStyle: 'medium' });

  const overview = document.createElement('header');
  overview.className = 'akha-overview';
  const h = document.createElement('h3');
  h.textContent = `တနင်္ဂနွေ ${yatraNames[res.sun27Index]} (${mm(res.sunNum)}) · တနင်္လာ ${yatraNames[res.moon27Index]} (${mm(res.moonNum)})`;
  const p1 = document.createElement('p');
  p1.textContent = `ကြည့်ရှုချိန် — ${timeFmt.format(instant)} (မြန်မာစံတော်ချိန်)`;
  overview.append(h, p1);
  out.append(overview);

  appendDashaStatusCard(out, 'ကောဇာ ဒဿယောဂ စစ်ဆေးချက်', res, 'ကောဇာတနင်္ဂနွေ');

  const tTitle = document.createElement('h3');
  tTitle.className = 'tri-section-title';
  tTitle.textContent = '၁၄ တန်း သမသတ်ထွင်းဇယား (နက္ခတ် ၂၈ လုံးမူ)';
  out.append(tTitle, buildDashaSamasattaTable(res));

  out.append(buildDashaSunStarsTable(res, `ကောဇာတနင်္ဂနွေ (${yatraNames[res.sun27Index]}) မှ ဒဿယောဂ နက္ခတ် (၁၀) လုံး`));
}

byId('dasha-transit-form').addEventListener('submit', event => {
  event.preventDefault();
  const err = byId('dasha-transit-error');
  try {
    const [d, t] = byId('dasha-transit-time').value.split('T');
    dashaTransitInstant = myanmarBirthInstant(d, t);
    err.textContent = '';
    renderDashaTransit(dashaTransitInstant);
    window.location.hash = 'dashayoga-transit-result';
  } catch {
    err.textContent = 'ရွေးထားသည့် ရက်နှင့် အချိန်ကို ပြန်စစ်ပါ။';
  }
});

byId('dasha-transit-now').addEventListener('click', () => {
  dashaTransitInstant = undefined;
  byId('dasha-transit-time').value = '';
  byId('dasha-transit-error').textContent = '';
  renderDashaTransit(new Date());
  window.location.hash = 'dashayoga-transit-result';
});

byId('dasha-natal-form').addEventListener('submit', event => {
  event.preventDefault();
  const err = byId('dasha-natal-error');
  const out = byId('dasha-natal-result');
  out.replaceChildren();
  try {
    const birthInstant = readBirthInstant('dasha');
    const customTransitVal = byId('dasha-natal-transit').value;
    const transitInstant = customTransitVal ? myanmarBirthInstant(...customTransitVal.split('T')) : new Date();
    const natalRes = evaluateDashaYogaAt(birthInstant);
    const natalToTransitRes = evaluateDashaYogaAt(transitInstant, natalRes.sun27Index);
    const timeFmt = new Intl.DateTimeFormat('my-MM', { timeZone: 'Asia/Yangon', dateStyle: 'medium', timeStyle: 'short' });

    const overview = document.createElement('header');
    overview.className = 'akha-overview';
    const h = document.createElement('h3');
    h.textContent = `မူလတနင်္ဂနွေ ${yatraNames[natalRes.sun27Index]} (${mm(natalRes.sunNum)}) · ကောဇာတနင်္လာ ${yatraNames[natalToTransitRes.moon27Index]} (${mm(natalToTransitRes.moonNum)})`;
    const p = document.createElement('p');
    p.textContent = `မွေးချိန် ${timeFmt.format(birthInstant)} · ကောဇာစစ်ချိန် ${timeFmt.format(transitInstant)}`;
    overview.append(h, p);
    out.append(overview);

    appendDashaStatusCard(out, 'မူလတနင်္ဂနွေ → ကောဇာတနင်္လာ စစ်ဆေးချက် (စာမျက်နှာ ၃၇ နည်း)', natalToTransitRes, 'မူလတနင်္ဂနွေ');
    appendDashaStatusCard(out, 'မူလဇာတာကိုယ်တိုင်၏ ဒဿယောဂစက် (မူလနေ + မူလလ)', natalRes, 'မူလတနင်္ဂနွေ');

    out.append(buildDashaSunStarsTable(natalToTransitRes, `မူလတနင်္ဂနွေ (${yatraNames[natalRes.sun27Index]}) မှ ကိုယ်ပိုင် ဒဿယောဂ နက္ခတ် (၁၀) လုံး (ပျော့ကွက် / ခံတပ်)`));

    const tTitle = document.createElement('h3');
    tTitle.className = 'tri-section-title';
    tTitle.textContent = 'မူလတနင်္ဂနွေ + ကောဇာတနင်္လာ · ၁၄ တန်း သမသတ်ထွင်းဇယား';
    out.append(tTitle, buildDashaSamasattaTable(natalToTransitRes));

    err.textContent = '';
    saveChart('dashayoga');
    window.location.hash = 'dashayoga-natal-result';
  } catch {
    err.textContent = 'မွေးရက်၊ မွေးချိန်နှင့် မြို့ကို ပြန်စစ်ပါ။';
  }
});

// --- Jamitra Nakshatra (ဇာမိတြနက္ခတ် · စာမျက်နှာ ၆၀–၆၁) ---
let jamitraTransitInstant;

connectTownSearch('jamitra');
connectTownSearch('jamitra-transit');
const defaultJamitraTownIndex = towns.findIndex(([, en]) => en === 'Yangon');
if (defaultJamitraTownIndex >= 0 && byId('jamitra-transit-city')) {
  byId('jamitra-transit-city').value = String(defaultJamitraTownIndex);
}

function fillBirthPartsFromInstant(prefix, instant = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Yangon',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  });
  const p = Object.fromEntries(fmt.formatToParts(instant).map(({ type, value }) => [type, value]));
  const h24 = Number(p.hour);
  const h12 = h24 % 12 || 12;
  byId(prefix + '-day').value = String(Number(p.day));
  byId(prefix + '-month').value = String(Number(p.month));
  byId(prefix + '-year').value = p.year;
  byId(prefix + '-hour').value = String(h12);
  byId(prefix + '-minute').value = p.minute;
  byId(prefix + '-second').value = p.second;
  byId(prefix + '-period').value = h24 >= 12 ? 'PM' : 'AM';
}

fillBirthPartsFromInstant('jamitra-tr');

const jamitraTabButtons = [...document.querySelectorAll('[data-jamitra-tab]')];
jamitraTabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.jamitraTab;
    jamitraTabButtons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    byId('jamitra-panel-natal').hidden = tab !== 'natal';
    byId('jamitra-panel-transit').hidden = tab !== 'transit';
  });
});

function jamitraPlanetListText(planets) {
  return planets.length ? planets.map(p => p.name + (p.retrograde ? ' (ဝကြ)' : '')).join('၊ ') : 'ဂြိုဟ်မရှိ';
}

function jamitraFmtClock(instant) {
  return new Intl.DateTimeFormat('my-MM', {
    timeZone: 'Asia/Yangon',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(instant);
}

function buildJamitraCard(title, rows, badgeText, badgeKind) {
  const card = document.createElement('article');
  card.className = 'entry';
  const head = document.createElement('div');
  head.className = 'detail-heading';
  const h = document.createElement('h3');
  h.textContent = title;
  head.append(h);
  if (badgeText) {
    const pill = document.createElement('span');
    pill.className = `pill ${badgeKind || 'good'}`;
    pill.textContent = badgeText;
    head.append(pill);
  }
  card.append(head);
  const table = document.createElement('table');
  table.className = 'tri-readings-table jamitra-summary-table';
  const body = table.createTBody();
  for (const [label, value] of rows) {
    const row = body.insertRow();
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;
    row.append(heading);
    row.insertCell().textContent = value;
  }
  card.append(table);
  return card;
}

function renderJamitraTransit() {
  const out = byId('jamitra-transit-result');
  if (!out) return;
  const instant = jamitraTransitInstant ?? new Date();
  if (!jamitraTransitInstant) fillBirthPartsFromInstant('jamitra-tr', instant);
  const citySelect = byId('jamitra-transit-city');
  const townIdx = citySelect && citySelect.value !== '' ? Number(citySelect.value) : defaultJamitraTownIndex;
  const town = towns[townIdx >= 0 ? townIdx : 0];
  const res = evaluateTransitJamitra(instant, town[3], town[4]);
  const timeFmt = new Intl.DateTimeFormat('my-MM', {
    timeZone: 'Asia/Yangon', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  out.replaceChildren();

  const lagnaName = yatraNames[res.lagna.index];
  const jamitraName = yatraNames[res.jamitraIndex];
  const moonName = yatraNames[res.moon.starIndex];
  const samghatikaName = yatraNames[res.samghatikaIndex];

  out.append(buildJamitraCard(
    `ကောဇာ ဇာမိတြနက္ခတ် (${town[0]})`,
    [
      ['စစ်ဆေးချိန်', timeFmt.format(instant) + ' (မြန်မာစံတော်ချိန်)'],
      ['ကောဇာ လဂ်စီးနက္ခတ်', `${lagnaName}နက္ခတ် (${rashiNames[res.lagna.rashiIndex]}ရာသီ · ပါဒ ${mm(res.lagna.pada)})`],
      ['ကောဇာ ဇာမိတြနက္ခတ် (လဂ်မှ ၁၂ လုံးမြောက်)', `${jamitraName}နက္ခတ်`],
      ['ကောဇာ စန်းစီးနက္ခတ်', `${moonName}နက္ခတ်`],
      ['ကောဇာ သံဃာဋိကနက္ခတ် (စန်းမှ ၁၆ လုံးမြောက်)', `${samghatikaName}နက္ခတ်`],
      ['ဇာမိတြနက္ခတ်ပေါ်ရှိ ကောဇာဂြိုဟ်များ', jamitraPlanetListText(res.occupantsOnJamitra)],
    ],
    res.hasJamitraDosha ? 'ပါပဂြိုဟ် စီးနေသည်' : 'ပါပဂြိုဟ် စီးနေခြင်း မတွေ့ပါ',
    res.hasJamitraDosha ? 'caution' : 'good'
  ));

  if (res.hasJamitraDosha) {
    out.append(buildJamitraCard(
      'ကောဇာ ဇာမိတြဒေါသ စစ်ဆေးချက် (မင်္ဂလာ / အခါရွေး)',
      [
        ['ပါပဂြိုဟ်စီးနင်းမှု', `${jamitraName}နက္ခတ်ပေါ်တွင် ${jamitraPlanetListText(res.maleficsOnJamitra)} စီးနေပါသည်။`],
        ['ကျမ်းအဆို', 'ကောဇာအခါရွေးအရ ဇာမိတြနက္ခတ်ကို ပါပဂြိုဟ်စီးနေချိန်တွင် မင်္ဂလာဆောင်ခဲ့ပါက ဇာမိတြဒေါသ သင့်တတ်ပါသည်။'],
      ],
      'သတိပြု',
      'caution'
    ));
  }

  const windowRows = res.windows.length
    ? res.windows.map((w, i) => [
        `အချိန်ပိုင်း ${mm(i + 1)}`,
        `${jamitraFmtClock(w.start)} မှ ${jamitraFmtClock(w.end)} အထိ (မြန်မာစံတော်ချိန်)`,
      ])
    : [['ယနေ့အချိန်ပိုင်း', 'ရွေးထားသောနေ့အတွင်း တိုက်ဆိုင်ချိန် မတွေ့ပါ။']];
  windowRows.push(['ကျမ်းမှတ်ချက် (စာမျက်နှာ ၆၁)', 'ကောဇာလဂ်မှ ကြည့်၍ ကောဇာစန်းသည် ဇာမိတြနက္ခတ် (၁၂ လုံးမြောက်) တွင် စီးနေချိန်ကို အစဉ်အကြယ် ရွေးချယ်အသုံးချနိုင်ကြောင်း ဆိုထားပါသည်။']);
  out.append(buildJamitraCard(
    'ရွေးထားသည့်နေ့တွင် ကောဇာစန်း ဇာမိတြနက္ခတ်ပေါ် စီးချိန်',
    windowRows,
    res.moonInJamitra ? 'ရွေးထားသည့်အချိန်၌ စီးနေသည်' : undefined,
    'good'
  ));
}

byId('jamitra-transit-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const err = byId('jamitra-transit-error');
  try {
    jamitraTransitInstant = readBirthInstant('jamitra-tr');
    err.textContent = '';
    renderJamitraTransit();
    window.location.hash = 'jamitra-transit-result';
  } catch {
    err.textContent = 'ရက်၊ လ၊ နှစ်၊ အချိန်နှင့် မြို့ကို ပြန်စစ်ပါ။';
  }
});

byId('jamitra-transit-now')?.addEventListener('click', () => {
  jamitraTransitInstant = undefined;
  fillBirthPartsFromInstant('jamitra-tr');
  byId('jamitra-transit-error').textContent = '';
  renderJamitraTransit();
  window.location.hash = 'jamitra-transit-result';
});

byId('jamitra-natal-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const err = byId('jamitra-natal-error');
  const out = byId('jamitra-natal-result');
  try {
    const birthInstant = readBirthInstant('jamitra');
    const cityVal = byId('jamitra-city').value;
    const town = towns[Number(cityVal)];
    if (!town) throw new RangeError('missing town');
    const hasCustomTransit = ['day', 'month', 'year', 'hour', 'minute', 'second', 'period'].some(
      part => byId('jamitra-nt-' + part).value.trim() !== ''
    );
    const transitInstant = hasCustomTransit ? readBirthInstant('jamitra-nt') : new Date();
    const res = evaluateNatalJamitra(birthInstant, town[3], town[4], transitInstant);
    const nameVal = byId('jamitra-natal-form-name').value.trim();
    const timeFmt = new Intl.DateTimeFormat('my-MM', {
      timeZone: 'Asia/Yangon', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
    out.replaceChildren();

    const lagnaName = yatraNames[res.natalLagna.index];
    const natalMoonName = yatraNames[res.natalMoon.starIndex];
    const jamitraName = yatraNames[res.natalJamitraIndex];
    const samghatikaName = yatraNames[res.natalSamghatikaIndex];
    const transitMoonName = yatraNames[res.transitMoon.starIndex];

    out.append(buildJamitraCard(
      (nameVal ? `${nameVal} · ` : '') + 'မူလ ဇာမိတြနှင့် သံဃာဋိက အနှစ်ချုပ်',
      [
        ['မွေးချိန် / မြို့', `${timeFmt.format(birthInstant)} · ${town[0]}`],
        ['ကောဇာ စစ်ဆေးချိန်', `${timeFmt.format(transitInstant)} (ကောဇာစန်း — ${transitMoonName}နက္ခတ်)`],
        ['မူလ လဂ်စီးနက္ခတ် (ခန္ဓာကိုယ်)', `${lagnaName}နက္ခတ် (${rashiNames[res.natalLagna.rashiIndex]}ရာသီ · ပါဒ ${mm(res.natalLagna.pada)})`],
        ['မူလ ဇာမိတြနက္ခတ် (လဂ်မှ ၁၂ လုံးမြောက်)', `${jamitraName}နက္ခတ်`],
        ['မူလ စန်းစီး / ဇနမနက္ခတ် (စိတ်)', `${natalMoonName}နက္ခတ်`],
        ['မူလ သံဃာဋိကနက္ခတ် (စန်းမှ ၁၆ လုံးမြောက်)', `${samghatikaName}နက္ခတ်`],
      ],
      res.hasNatalDosha ? 'မူလ ဇာမိတြဒေါသ သတိပြု' : 'မူလ ပါပဂြိုဟ် စီးနေခြင်း မတွေ့ပါ',
      res.hasNatalDosha ? 'caution' : 'good'
    ));

    const compareRows = [
      ['မူလ ဇာမိတြပေါ်ရှိ မူလဂြိုဟ်များ', jamitraPlanetListText(res.natalOnJamitra)],
      ['မူလ ဇာမိတြပေါ်ရှိ ကောဇာဂြိုဟ်များ', jamitraPlanetListText(res.transitOnJamitra)],
      ['မူလ သံဃာဋိကပေါ်ရှိ မူလဂြိုဟ်များ', jamitraPlanetListText(res.natalOnSamghatika)],
      ['မူလ သံဃာဋိကပေါ်ရှိ ကောဇာဂြိုဟ်များ', jamitraPlanetListText(res.transitOnSamghatika)],
    ];
    if (res.natalSunOnJamitra) {
      compareRows.push(['တနင်္ဂနွေ စီးနင်းမှု (ဇာမိတြ)', 'မူလလဂ်စီးမှ (၁၂) လုံးမြောက် ဇာမိတြနက္ခတ်တွင် တနင်္ဂနွေစီးနေသဖြင့် အိမ်ထောင်ဘက် ဖျားနာတတ်ကြောင်း ကျမ်းက ဆိုထားပါသည်။']);
    }
    if (res.natalSunOnSamghatika) {
      compareRows.push(['တနင်္ဂနွေ စီးနင်းမှု (သံဃာဋိက)', 'မူလစန်းစီးမှ (၁၆) လုံးမြောက် သံဃာဋိကနက္ခတ်တွင် တနင်္ဂနွေစီးနေသဖြင့် အိမ်ထောင်ဘက်က စကားမတည်ဟု စိတ်ပျက်ဒေါသထွက်တတ်ကြောင်း ဆိုထားပါသည်။']);
    }
    if (res.transitMoonOnNatalJamitra) {
      compareRows.push(['ကောဇာစန်း သတိပေးချက်', `ယခု ကောဇာစန်းသည် မိမိ၏ ဇာမိတြနက္ခတ် (${jamitraName}) ပေါ် စီးနေပါသည်။ အရက်သောက်ခြင်း၊ လောင်းကစားခြင်း စသည့် အလွန်အကျွံ စွဲလမ်းတပ်မက်မှုများကို သတိထားရှောင်ကြဉ်ပါ။`]);
    }
    if (res.transitMoonOnNatalSamghatika) {
      compareRows.push(['ကောဇာစန်း (သံဃာဋိက)', `ယခု ကောဇာစန်းသည် မိမိ၏ သံဃာဋိကနက္ခတ် (${samghatikaName}) ပေါ် စီးနေပါသည်။ အေးချမ်း၍ ကျက်သရေရှိသော စွဲမက်မှုကာလ ဖြစ်ပါသည်။`]);
    }
    compareRows.push(
      ['အိမ်ထောင်ဘက် စန်းယှဉ်နက္ခတ် မှတ်ချက်', `မိမိ၏ ဇာမိတြနက္ခတ် (${jamitraName}နက္ခတ်) နှင့် စန်းယှဉ်မွေးသူသည် ရေရှည်တွင် မနာလို၊ သဝန်တိုမှု ပူလောင်စေတတ်ပြီး သံသရာမှ လွတ်မြောက်လိုသူများ လက်မထပ်သင့်ကြောင်း ကျမ်းတစ်စောင်က ဆိုထားပါသည်။`],
      ['အိမ်ထောင်ဘက် ပျော်ရွှင်စေရန်', `${jamitraName}နက္ခတ်၏ ပရိယာယ်၊ သဘောသဘာဝများနှင့် ချိန်ဆပြီး အိမ်ထောင်ဘက်အား သင့်လျော်ရာ လက်ဆောင်များ ပေးနိုင်ပါသည်။`]
    );
    out.append(buildJamitraCard(
      'အိမ်ထောင်ဘက်၊ စွဲလမ်းမှုနှင့် ဒေါသ ချိန်ဆချက်',
      compareRows,
      res.transitMoonOnNatalJamitra ? 'ကောဇာစန်း ဇာမိတြပေါ်စီး' : res.hasTransitDosha ? 'ကောဇာ ပါပစီး' : undefined,
      res.transitMoonOnNatalJamitra || res.hasTransitDosha ? 'caution' : 'good'
    ));

    const tableHeading = document.createElement('h3');
    tableHeading.className = 'tri-section-title';
    tableHeading.textContent = 'မူလဂြိုဟ် (၉) လုံးအလိုက် ဇာမိတြ (၁၂) နှင့် သံဃာဋိက (၁၆) ဇယား (စာမျက်နှာ ၆၁)';
    const scroll = document.createElement('div');
    scroll.className = 'tri-table-scroll';
    const table = document.createElement('table');
    table.className = 'tri-readings-table latta-table';
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    const headers = ['မူလဂြိုဟ်', 'မူလစီးနက္ခတ်', 'ဇာမိတြ (၁၂ လုံးမြောက်)', 'သံဃာဋိက (၁၆ လုံးမြောက်)'];
    headers.forEach(text => {
      const th = document.createElement('th');
      th.textContent = text;
      headRow.append(th);
    });
    thead.append(headRow);
    const tbody = document.createElement('tbody');
    for (const row of res.planetMatrix) {
      const tr = document.createElement('tr');
      if (row.transitMoonOnJamitra || row.transitMoonOnSamghatika) tr.className = 'tri-row-active';
      const jStar = yatraNames[row.jamitraIndex];
      const sStar = yatraNames[row.samghatikaIndex];
      const jNote = [
        jStar + "နက္ခတ်",
        row.natalOnJamitra.length ? `မူလ: ${row.natalOnJamitra.map(p => p.name).join('၊ ')}` : '',
        row.transitOnJamitra.length ? `ကောဇာ: ${row.transitOnJamitra.map(p => p.name).join('၊ ')}` : '',
      ].filter(Boolean).join(' · ');
      const sNote = [
        sStar + "နက္ခတ်",
        row.natalOnSamghatika.length ? `မူလ: ${row.natalOnSamghatika.map(p => p.name).join('၊ ')}` : '',
        row.transitOnSamghatika.length ? `ကောဇာ: ${row.transitOnSamghatika.map(p => p.name).join('၊ ')}` : '',
      ].filter(Boolean).join(' · ');
      [row.planet.name + (row.planet.retrograde ? ' (ဝကြ)' : ''), yatraNames[row.planet.starIndex] + "နက္ခတ်", jNote, sNote].forEach((val, ci) => {
        const td = document.createElement('td');
        const lbl = document.createElement('span');
        lbl.className = 'latta-cell-label';
        lbl.textContent = headers[ci];
        lbl.setAttribute('aria-hidden', 'true');
        const value = document.createElement('span');
        value.textContent = val;
        td.append(lbl, value);
        tr.append(td);
      });
      tbody.append(tr);
    }
    table.append(thead, tbody);
    scroll.append(table);
    out.append(tableHeading, scroll);

    err.textContent = '';
    saveChart('jamitra');
    window.location.hash = 'jamitra-natal-result';
  } catch {
    err.textContent = 'မွေးရက်၊ မွေးချိန်နှင့် မြို့ကို ပြန်စစ်ပါ။';
  }
});

// --- Meinmamyat Chakra (မိန်းမမြတ်စက် · စာမျက်နှာ ၇၄–၇၈) ---
let mmTransitInstant;
connectTownSearch('mm');
fillBirthPartsFromInstant('mm-tr');

const mmPairFirst = byId('mm-pair-first');
const mmPairSecond = byId('mm-pair-second');
if (mmPairFirst && mmPairSecond) {
  yatraNames.forEach((name, idx) => {
    mmPairFirst.add(new Option(`${mm(idx + 1)}။ ${name}နက္ခတ်`, String(idx)));
    mmPairSecond.add(new Option(`${mm(idx + 1)}။ ${name}နက္ခတ်`, String(idx)));
  });
}

const mmTabButtons = [...document.querySelectorAll('[data-meinmamyat-tab]')];
mmTabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.meinmamyatTab;
    mmTabButtons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    for (const key of ['transit', 'natal', 'pairs']) {
      byId('meinmamyat-panel-' + key).hidden = tab !== key;
    }
  });
});

function buildMeinmamyatBoard(res, sunLabel, moonLabel) {
  const wrap = document.createElement('div');
  wrap.className = 'mm-board-wrap';
  const topDir = document.createElement('div');
  topDir.className = 'mm-dir-label';
  topDir.textContent = 'အရှေ့';
  const midRow = document.createElement('div');
  midRow.className = 'mm-compass-row';
  const leftDir = document.createElement('div');
  leftDir.className = 'mm-dir-label mm-dir-side';
  leftDir.textContent = 'မြောက်';
  const rightDir = document.createElement('div');
  rightDir.className = 'mm-dir-label mm-dir-side';
  rightDir.textContent = 'တောင်';
  const grid = document.createElement('div');
  grid.className = 'mm-grid';

  for (const boxIdx of meinmamyatGridOrder) {
    const box = res.boxes[boxIdx];
    const cell = document.createElement('div');
    cell.className = 'mm-cell';
    if (box.index === res.activeBox.index) {
      cell.classList.add(box.good ? 'mm-active-good' : 'mm-active-caution');
    }
    const dirEl = document.createElement('div');
    dirEl.className = 'mm-cell-dir';
    dirEl.textContent = box.direction;
    const ul = document.createElement('ul');
    ul.className = 'mm-cell-stars';
    for (const sIdx of box.stars) {
      const li = document.createElement('li');
      const marks = [];
      if (sIdx === res.sunIndex) {
        li.classList.add('mm-sun');
        marks.push(sunLabel || 'နေ');
      }
      if (sIdx === res.moonIndex) {
        li.classList.add('mm-moon');
        marks.push(moonLabel || 'စန်း');
      }
      li.textContent = yatraNames[sIdx] + 'နက္ခတ်' + (marks.length ? ` (${marks.join('·')})` : '');
      ul.append(li);
    }
    cell.append(dirEl, ul);
    grid.append(cell);
  }
  midRow.append(leftDir, grid, rightDir);
  const botDir = document.createElement('div');
  botDir.className = 'mm-dir-label';
  botDir.textContent = 'အနောက်';
  wrap.append(topDir, midRow, botDir);
  return wrap;
}

function buildMeinmamyatPairsTable(highlightFirst, highlightSecond) {
  const scroll = document.createElement('div');
  scroll.className = 'tri-table-scroll';
  const table = document.createElement('table');
  table.className = 'tri-readings-table latta-table';
  const headers = ['စဉ်', 'ပထမနက္ခတ်', 'ဒုတိယနက္ခတ်', 'အကျိုးပေး'];
  const thead = document.createElement('thead');
  const htr = document.createElement('tr');
  headers.forEach(text => {
    const th = document.createElement('th');
    th.textContent = text;
    htr.append(th);
  });
  thead.append(htr);
  const tbody = document.createElement('tbody');
  meinmamyatPairs.forEach(([a, b, reading], i) => {
    const tr = document.createElement('tr');
    if (a === highlightFirst && b === highlightSecond) tr.className = 'tri-row-active';
    [mm(i + 1), `${yatraNames[a]}နက္ခတ်`, `${yatraNames[b]}နက္ခတ်`, reading].forEach((val, ci) => {
      const td = document.createElement('td');
      const lbl = document.createElement('span');
      lbl.className = 'latta-cell-label';
      lbl.textContent = headers[ci];
      lbl.setAttribute('aria-hidden', 'true');
      const value = document.createElement('span');
      value.textContent = val;
      td.append(lbl, value);
      tr.append(td);
    });
    tbody.append(tr);
  });
  table.append(thead, tbody);
  scroll.append(table);
  return scroll;
}

function renderMeinmamyatTransit() {
  const out = byId('meinmamyat-transit-result');
  if (!out) return;
  const instant = mmTransitInstant ?? new Date();
  if (!mmTransitInstant) fillBirthPartsFromInstant('mm-tr', instant);
  const res = evaluateMeinmamyatAt(instant);
  const timeFmt = new Intl.DateTimeFormat('my-MM', {
    timeZone: 'Asia/Yangon', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  out.replaceChildren();

  const rows = [
    ['စစ်ဆေးချိန်', timeFmt.format(instant) + ' (မြန်မာစံတော်ချိန်)'],
    ['ကောဇာ တနင်္ဂနွေစီးနက္ခတ် (အလယ်ကွက် အစ)', `${yatraNames[res.sunIndex]}နက္ခတ်`],
    ['ကောဇာ တနင်္လာစီးနက္ခတ်', `${yatraNames[res.moonIndex]}နက္ခတ်`],
    ['ကျရောက်ရာအကွက်', res.activeBox.direction],
    ['အဟော (စာမျက်နှာ ၇၅)', res.activeBox.reading],
  ];
  if (res.activeBox.index === 7) {
    rows.push(['မြောက်အရပ် အထူးမှတ်ချက်', 'ချမ်းသာကြွယ်ဝရေးအတွက် သင့်လျော်သော အမျိုးသမီးများနှင့် တိုင်ပင်ဆွေးနွေးခြင်း၊ မေတ္တာပို့ပေးရန် တောင်းဆိုခြင်း ပြုနိုင်ပါသည်။']);
  }
  rows.push(['အရပ်မျက်နှာ အသုံးပြုပုံ', 'မိမိကိုယ်တိုင်အကျိုးအတွက် ကျောပေးခြင်းက အာနိသင်ပိုမြန်ပြီး၊ သူတစ်ပါးကို ဆွဲဆောင်သိမ်းသွင်း/မေတ္တာတောင်းခံရာတွင် မျက်နှာမူခြင်းက အာနိသင်ပိုမြန်ပါသည်။']);
  out.append(buildJamitraCard(
    `ကောဇာ မိန်းမမြတ်စက် · ${res.activeBox.direction}`,
    rows,
    res.activeBox.good ? 'ကောင်းမြတ်' : 'သတိပြု',
    res.activeBox.good ? 'good' : 'caution'
  ));
  out.append(buildMeinmamyatBoard(res, 'နေ', 'စန်း'));

  const pairHit = findMeinmamyatPair(res.sunIndex, res.moonIndex);
  if (pairHit) {
    out.append(buildJamitraCard(
      `နက္ခတ် ၂၃ တွဲ တိုက်ဆိုင်မှု (အမှတ် ${mm(pairHit.number)})`,
      [
        ['အတွဲ', `${yatraNames[pairHit.first]}နက္ခတ် – ${yatraNames[pairHit.second]}နက္ခတ်`],
        ['အကျိုးပေး', pairHit.reading],
      ],
      pairHit.good ? 'ကောင်းမြတ်' : 'သတိပြု',
      pairHit.good ? 'good' : 'caution'
    ));
  }
}

byId('meinmamyat-transit-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const err = byId('mm-transit-error');
  try {
    mmTransitInstant = readBirthInstant('mm-tr');
    err.textContent = '';
    renderMeinmamyatTransit();
    window.location.hash = 'meinmamyat-transit-result';
  } catch {
    err.textContent = 'ရက်၊ လ၊ နှစ်နှင့် အချိန်ကို ပြန်စစ်ပါ။';
  }
});

byId('mm-transit-now')?.addEventListener('click', () => {
  mmTransitInstant = undefined;
  fillBirthPartsFromInstant('mm-tr');
  byId('mm-transit-error').textContent = '';
  renderMeinmamyatTransit();
  window.location.hash = 'meinmamyat-transit-result';
});

byId('meinmamyat-natal-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const err = byId('mm-natal-error');
  const out = byId('meinmamyat-natal-result');
  try {
    const birthInstant = readBirthInstant('mm');
    const cityVal = byId('mm-city').value;
    const town = towns[Number(cityVal)];
    if (!town) throw new RangeError('missing town');
    const hasCustomTransit = ['day', 'month', 'year', 'hour', 'minute', 'second', 'period'].some(
      part => byId('mm-nt-' + part).value.trim() !== ''
    );
    const transitInstant = hasCustomTransit ? readBirthInstant('mm-nt') : new Date();
    const natalRes = evaluateMeinmamyatAt(birthInstant);
    const natalToTransitRes = evaluateMeinmamyatAt(transitInstant, natalRes.sunIndex);
    const nameVal = byId('meinmamyat-natal-form-name').value.trim();
    const timeFmt = new Intl.DateTimeFormat('my-MM', {
      timeZone: 'Asia/Yangon', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
    out.replaceChildren();

    const natalRows = [
      ['မွေးချိန် / မြို့', `${timeFmt.format(birthInstant)} · ${town[0]}`],
      ['မူလ တနင်္ဂနွေစီးနက္ခတ် (အလယ်ကွက် အစ)', `${yatraNames[natalRes.sunIndex]}နက္ခတ်`],
      ['မူလ တနင်္လာ / ဇနမနက္ခတ်', `${yatraNames[natalRes.moonIndex]}နက္ခတ်`],
      ['မူလ ကျရောက်ရာအကွက်', `${natalRes.activeBox.direction} — ${natalRes.activeBox.reading}`],
    ];
    if (natalRes.activeBox.index === 7) {
      natalRows.push(['ဇနမနက္ခတ် မြောက်အရပ် မှတ်ချက်', 'မိမိ၏ ဇနမနက္ခတ်သည် မြောက်အရပ်အကွက်တွင် ကျရောက်နေသဖြင့် သင့်လျော်ရာ မယ်တော်တစ်ပါးပါးကို ကိုးကွယ်ပူဇော်နိုင်ကြောင်း ဆိုထားပါသည်။']);
    }
    natalRows.push(
      ['ကောဇာ စစ်ဆေးချိန်', timeFmt.format(transitInstant) + ' (မြန်မာစံတော်ချိန်)'],
      ['ကောဇာ တနင်္လာစီးနက္ခတ် (မူလနေစက်ပေါ်)', `${yatraNames[natalToTransitRes.moonIndex]}နက္ခတ် → ${natalToTransitRes.activeBox.direction} (${natalToTransitRes.activeBox.reading})`]
    );
    out.append(buildJamitraCard(
      (nameVal ? `${nameVal} · ` : '') + 'မူလ + ကောဇာ မိန်းမမြတ်စက်',
      natalRows,
      natalRes.activeBox.good ? 'မူလ ကောင်းမြတ်' : 'မူလ သတိပြု',
      natalRes.activeBox.good ? 'good' : 'caution'
    ));
    out.append(buildMeinmamyatBoard(natalRes, 'မူလနေ', 'မူလစန်း'));

    const relatedPairs = pairsForStar(natalRes.moonIndex);
    if (relatedPairs.length) {
      out.append(buildJamitraCard(
        `မူလ ဇနမနက္ခတ် (${yatraNames[natalRes.moonIndex]}) နှင့် ဆက်စပ်သော နက္ခတ် ၂၃ တွဲ`,
        relatedPairs.map(p => [
          `အတွဲ ${mm(p.number)} (${yatraNames[p.first]} – ${yatraNames[p.second]})`,
          p.reading,
        ])
      ));
    }
    err.textContent = '';
    saveChart('meinmamyat');
    window.location.hash = 'meinmamyat-natal-result';
  } catch {
    err.textContent = 'မွေးရက်၊ မွေးချိန်နှင့် မြို့ကို ပြန်စစ်ပါ။';
  }
});

byId('meinmamyat-pairs-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const out = byId('meinmamyat-pairs-result');
  const a = Number(byId('mm-pair-first').value);
  const b = Number(byId('mm-pair-second').value);
  const hit = findMeinmamyatPair(a, b);
  const reverseHit = findMeinmamyatPair(b, a);
  out.replaceChildren();
  const rows = [
    ['ပထမနက္ခတ် (မူလ)', `${yatraNames[a]}နက္ခတ်`],
    ['ဒုတိယနက္ခတ် (မူလီ)', `${yatraNames[b]}နက္ခတ်`],
    ['စစ်ဆေးချက်', hit ? `အတွဲအမှတ် ${mm(hit.number)} — ${hit.reading}` : 'နက္ခတ် ၂၃ တွဲစာရင်းတွင် ဤအစဉ်အတိုင်း မပါဝင်ပါ။'],
  ];
  if (!hit && reverseHit) {
    rows.push(['ပြောင်းပြန်အစဉ် မှတ်ချက်', `(${yatraNames[b]} – ${yatraNames[a]}) အစဉ်အတိုင်းဆိုလျှင် အတွဲအမှတ် ${mm(reverseHit.number)} — ${reverseHit.reading}`]);
  }
  out.append(buildJamitraCard(
    'နက္ခတ် ၂၃ တွဲ စစ်ဆေးချက်',
    rows,
    hit ? (hit.good ? 'ကောင်းမြတ်' : 'သတိပြု') : 'စာရင်းပြင်ပ',
    hit ? (hit.good ? 'good' : 'caution') : 'good'
  ));
  const h3 = document.createElement('h3');
  h3.className = 'tri-section-title';
  h3.textContent = 'နက္ခတ် ၂၃ တွဲ ဇယားအပြည့်အစုံ (စာမျက်နှာ ၇၇ – ၇၈)';
  out.append(h3, buildMeinmamyatPairsTable(a, b));
  window.location.hash = 'meinmamyat-pairs-result';
});

// --- Metta (မေတ္တာပို့) ---
const mettaPlanets = [
  'တနင်္ဂနွေဂြိုဟ်', 'တနင်္လာဂြိုဟ်', 'အင်္ဂါဂြိုဟ်', 'ဗုဒ္ဓဟူးဂြိုဟ်',
  'ကြာသပတေးဂြိုဟ်', 'သောကြာဂြိုဟ်', 'စနေဂြိုဟ်', 'ရာဟုဂြိုဟ်', 'ကိတ်ဂြိုဟ်',
];
const mettaPlanetSelect = byId('metta-planet');
const mettaStarSelect = byId('metta-star');
let mettaCurrentTarget = { name: mettaPlanets[0], isPlanet: true };

const mettaGuardianDays = [
  { day: 0, label: 'တနင်္ဂနွေနေ့', east: 'ကြတ္တိကာနက္ခတ်', south: 'မာဃနက္ခတ်', west: 'အနုရာဓနက္ခတ်', north: 'ဓနသိဒ္ဓိနက္ခတ်' },
  { day: 1, label: 'တနင်္လာနေ့', east: 'ရောဟဏီနက္ခတ်', south: 'ပြုဗ္ဗာဖလဂုဏီနက္ခတ်', west: 'ဇေဋ္ဌနက္ခတ်', north: 'သတ္တဘိသနက္ခတ်' },
  { day: 2, label: 'အင်္ဂါနေ့', east: 'မိဂသီနက္ခတ်', south: 'ဥတြဖလဂုဏီနက္ခတ်', west: 'မူလနက္ခတ်', north: 'ပြုဗ္ဗာဘဒြပိုဒ်နက္ခတ်' },
  { day: 3, label: 'ဗုဒ္ဓဟူးနေ့', east: 'အဒြနက္ခတ်', south: 'ဟဿတနက္ခတ်', west: 'ပြုဗ္ဗာသာန်နက္ခတ်', north: 'ဥတြဘဒြပိုဒ်နက္ခတ်' },
  { day: 4, label: 'ကြာသပတေးနေ့', east: 'ပုဏ္ဏဖုသျှနက္ခတ်', south: 'စိတြနက္ခတ်', west: 'ဥတြသာန်နက္ခတ်', north: 'ရေဝတီနက္ခတ်' },
  { day: 5, label: 'သောကြာနေ့', east: 'ဖုသျှနက္ခတ်', south: 'သွာတိနက္ခတ်', west: 'အဘီဇိနက္ခတ်', north: 'အဿဝဏီနက္ခတ်' },
  { day: 6, label: 'စနေနေ့', east: 'အဿလိဿနက္ခတ်', south: 'ဝိသာခါနက္ခတ်', west: 'သရဝဏ်နက္ခတ်', north: 'ဘရဏီနက္ခတ်' },
];

const mettaTantraGroups = [
  {
    id: 'east-north',
    title: 'အရှေ့အရပ် သို့မဟုတ် မြောက်အရပ်',
    directions: [
      { name: 'အရှေ့အရပ်', note: 'မိမိအဖို့ လေးစားပူဇော်ထိုက်သော (သက်ရှိထင်ရှား ရှိနေဆဲ) အမိ၊ အဖ၊ ဆရာ၊ သက်ကြီးဝါကြီး၊ ကျေးဇူးရှင်များအား မေတ္တာပို့ရန်။' },
      { name: 'မြောက်အရပ်', note: 'မိမိ ကိုးကွယ်အားထားရာဖြစ်သော နတ်ဗြဟ္မာ အစရှိသည်တို့အား မေတ္တာပို့ရန်၊ မေတ္တာတောင်းခံရန်။' },
    ],
    practiceTitle: 'မြောက်အရပ် နက္ခတ်အုပ်စု ကျင့်စဉ်',
    practiceItems: [
      'အသုဘသညာ ပွားများခြင်း။',
      'မရဏာနုဿတိ ပွားများခြင်း။',
      'ယမမင်း (ပဉ္စမတွဲ ဘရဏီနက္ခတ်အကြောင်းမှ ကျင့်စဉ်များ)။',
    ],
    stars: [
      [0, 'အဿဝဏီနက္ခတ်'], [1, 'ဘရဏီနက္ခတ်'], [9, 'မာဃနက္ခတ်'],
      [10, 'ပြုဗ္ဗာဖလဂုဏီနက္ခတ်'], [11, 'ဥတြဖလဂုဏီနက္ခတ်'], [14, 'သွာတိနက္ခတ်'],
      [15, 'ဝိသာခါနက္ခတ်'], [24, 'ပြုဗ္ဗာဘဒြပိုဒ်နက္ခတ်'], [25, 'ဥတြဘဒြပိုဒ်နက္ခတ်'],
    ],
  },
  {
    id: 'center',
    title: 'အလယ်ဗဟို၊ အထက်နှင့် အောက်',
    directions: [
      { name: 'အလယ်ဗဟို (အထက် / အောက်)', note: 'မိမိကိုယ်မိမိ မေတ္တာပို့ရန်၊ သူတော်ကောင်းတို့ ပို့သသော မေတ္တာကို အထူးပြုခံယူရန် (အထက်အရပ်ဆိုလျှင် ပက်လက်လှဲလျောင်းရင်း မေတ္တာပို့နိုင်)။' },
    ],
    practiceTitle: 'အလယ်ဗဟို နက္ခတ်အုပ်စု ကျင့်စဉ်',
    practiceItems: [
      'မေတ္တာ ခံယူခြင်း။',
      'သစ်ပင် စိုက်ခြင်း။',
      'မိမိနှင့် ဆက်စပ်လာသမျှသော သက်ရှိ သက်မဲ့ အလုံးစုံကို မိမိ တတ်စွမ်းသည့်ဘက်မှ ကာကွယ်ခြင်း၊ ကူညီခြင်း၊ စောင့်ရှောက်ခြင်း။',
    ],
    stars: [
      [2, 'ကြတ္တိကာနက္ခတ်'], [3, 'ရောဟဏီနက္ခတ်'], [7, 'ဖုသျှနက္ခတ်'],
      [8, 'အဿလိဿနက္ခတ်'], [13, 'စိတြနက္ခတ်'], [21, 'သရဝဏ်နက္ခတ်'],
      [22, 'ဓနသိဒ္ဓိနက္ခတ်'], [23, 'သတ္တဘိသနက္ခတ်'], [26, 'ရေဝတီနက္ခတ်'],
    ],
  },
  {
    id: 'west-south',
    title: 'အနောက်အရပ် သို့မဟုတ် တောင်အရပ်',
    directions: [
      { name: 'အနောက်အရပ်', note: 'မိမိ၏ လက်အောက်ငယ်သား၊ တပြည့်၊ သားသမီး၊ အခြွေအရံတို့အား မေတ္တာပို့ရန်။' },
      { name: 'တောင်အရပ်', note: 'မိမိအဖို့ လေးစားပူဇော်ထိုက်သော (သေလွန်ပြီးဖြစ်သော) အမိအဖ၊ ဆရာ၊ သက်ကြီးဝါကြီး၊ ကျေးဇူးရှင်များအား မေတ္တာပို့ရန်။' },
    ],
    practiceTitle: 'တောင်အရပ် နက္ခတ်အုပ်စု ကျင့်စဉ်',
    practiceItems: [
      'ဝစီကံ သီလလေးပါး။',
      'ဗြဟ္မစိုရ်တရား လေးပါး။',
      'ကတိသစ္စာ အထူး တည်ကြည်ခြင်း။',
    ],
    stars: [
      [4, 'မိဂသီနက္ခတ်'], [5, 'အဒြနက္ခတ်'], [6, 'ပုဏ္ဏဖုသျှနက္ခတ်'],
      [12, 'ဟဿတနက္ခတ်'], [16, 'အနုရာဓနက္ခတ်'], [17, 'ဇေဋ္ဌနက္ခတ်'],
      [18, 'မူလနက္ခတ်'], [19, 'ပြုဗ္ဗာသာန်နက္ခတ်'], [20, 'ဥတြသာန်နက္ခတ်'],
    ],
  },
];

const mettaTantraJanmaSelect = byId('metta-tantra-janma');
if (mettaPlanetSelect && mettaStarSelect) {
  mettaPlanetSelect.add(new Option('— ဂြိုဟ် ရွေးပါ —', ''));
  mettaPlanets.forEach((p, idx) => mettaPlanetSelect.add(new Option(`${mm(idx + 1)}။ ${p}`, p)));
  mettaStarSelect.add(new Option('— နက္ခတ် ရွေးပါ —', ''));
  yatraNames.forEach((n, idx) => mettaStarSelect.add(new Option(`${mm(idx + 1)}။ ${n}နက္ခတ်`, `${n}နက္ခတ်`)));
  mettaStarSelect.add(new Option('၂၈။ အဘီဇိနက္ခတ်', 'အဘီဇိနက္ခတ်'));
}
if (mettaTantraJanmaSelect) {
  mettaTantraJanmaSelect.add(new Option('— မိမိ ဇနမနက္ခတ် ရွေးပါ —', ''));
  yatraNames.forEach((n, idx) => mettaTantraJanmaSelect.add(new Option(`${mm(idx + 1)}။ ${n}နက္ခတ်`, String(idx))));
  mettaTantraJanmaSelect.addEventListener('change', () => {
    const box = byId('metta-tantra-janma-result');
    if (!box) return;
    box.replaceChildren();
    if (mettaTantraJanmaSelect.value === '') return;
    const idx = Number(mettaTantraJanmaSelect.value);
    const grp = mettaTantraGroups.find(g => g.stars.some(([i]) => i === idx));
    if (!grp) return;
    const h = document.createElement('p');
    h.className = 'metta-tantra-live-title';
    h.textContent = `${yatraNames[idx]}နက္ခတ် → ${grp.practiceTitle}`;
    const ul = document.createElement('ul');
    ul.className = 'metta-tantra-janma-ul';
    for (const item of grp.practiceItems) {
      const li = document.createElement('li');
      li.textContent = item;
      ul.append(li);
    }
    box.append(h, ul);
  });
}

function buildMettaPlainText(targetName, isPlanet) {
  const rulerPhrase = isPlanet ? `${targetName}မင်းနှင့်တကွ ${targetName}၏` : `${targetName}နှင့်တကွ ${targetName}၏`;
  return [
    `${targetName}၏ လွှမ်းမိုးမှုမှ ကင်းလွတ်တော်မူပြီးကြသည်ဖြစ်၍ သံသရာ တစ်ဖက်ကမ်းသို့ ကူးမြောက် ရောက်ရှိတော်မူပြီးကြကုန်သော ဘုရားရှင်တို့နှင့်တကွ ရဟန္တာ အရှင်သူမြတ်များအား ရိုသေမြတ်နိုးစွာ ကန်တော့ပါ၏။`,
    `ဤသို့ ကန်တော့ရသော အကျိုးအားကြောင့် ဘုရားတပြည့်တော် နှင့်တကွ ဘုရားတပြည့်တော်အပေါ်တွင် ကျေးဇူးရှိကြကုန်သူ အလုံးစုံ၊ ဘုရားတပြည့်တော်နှင့် ဆက်စပ်ပတ်သက်ကြကုန်သူ အလုံးစုံ၊ ဘုရားတပြည့်တော် သွားလေရာ လာလေရာတွင် မှီတင်းနေထိုင်ကြကုန်သူ အလုံးစုံ - ထိုအလုံးစုံကုန်သော လူ နတ် ဗြဟ္မာ သတ္တဝါ ဝေနေယျာအားလုံးတို့သည် ${targetName}မှ ဖော်ပြသော ဆိုးကျိုး အထွေထွေတို့မှ ကင်းလွတ်ငြိမ်းလျက် ကောင်းကျိုး အထွေထွေတို့ကို ကောင်းမွန်ထင်ရှားစွာ ရရှိပိုင်ဆိုင်ကြရပါစေသတည်း။`,
    `${rulerPhrase} လွှမ်းမိုးမှုအောက်တွင် ရှိခဲ့ ရှိဆဲဖြစ်သော အလုံးစုံကုန်သော လူ နတ် ဗြဟ္မာ သတ္တဝါ ဝေနေယျာအားလုံးတို့သည် -`,
    'ကျန်းမာကြပါစေ။   ကျန်းမာကြပါစေ။   ကျန်းမာကြပါစေ။\nချမ်းသာကြပါစေ။   ချမ်းသာကြပါစေ။   ချမ်းသာကြပါစေ။\nကျန်းမာကြပါစေ။   ကျန်းမာကြပါစေ။   ကျန်းမာကြပါစေ။\nချမ်းသာကြပါစေ။   ချမ်းသာကြပါစေ။   ချမ်းသာကြပါစေ။\nကျန်းမာကြပါစေ။   ကျန်းမာကြပါစေ။   ကျန်းမာကြပါစေ။\nချမ်းသာကြပါစေ။   ချမ်းသာကြပါစေ။   ချမ်းသာကြပါစေ။',
    'အသင်တို့ ပေးပို့သော မေတ္တာဓါတ်များကို အကျွန်ုပ်မှ နှစ်သက်မြတ်နိုးစွာ ခံယူပါ၏။ အကျွန်ုပ်အား ရင်မှ ဖွားသော သားအရင်းပမာ မေတ္တာထားတော်မူနိုင်ကြပါစေ။',
    'အသင်တို့အား အကျွန်ုပ် ပြုခဲ့ပြီးသမျှသော ကုသိုလ်ကောင်းမှု အလုံးစုံတို့ကို ထပ်တူ ထပ်မျှ ရရှိကြစေရန် အမျှအတမ်း ပေးဝေပါ၏။ မကြားခြင်း၊ မသိခြင်း၊ မရရှိခြင်းဟူ၍ မရှိကြပါပဲ ကြားသိရရှိကြသည်ဖြစ်၍ ဝမ်းမြောက်ဝမ်းသာ သာဓု အနုမောဒနာ ခေါ်ဆိုတော်မူနိုင်ကြပါစေကုန်သတည်း။',
    'အကျွန်ုပ်မှလည်း အသင်တို့ ပေးဝေအပ်သော အမျှအတမ်းတို့ကို လှိုက်လှဲကြည်ညိုစွာဖြင့် သာဓုခေါ်ဆိုအပ်ပါကုန်၏။',
    'ကုသိုလ် အမျှ အမျှ အမျှ - သာဓု သာဓု သာဓု\nကုသိုလ် အမျှ အမျှ အမျှ - သာဓု သာဓု သာဓု\nကုသိုလ် အမျှ အမျှ အမျှ - သာဓု သာဓု သာဓု',
  ].join('\n\n');
}

function renderMettaPrayer(targetName, isPlanet) {
  mettaCurrentTarget = { name: targetName, isPlanet };
  const heading = byId('metta-prayer-heading');
  const body = byId('metta-prayer-body');
  if (!heading || !body) return;
  heading.textContent = `${targetName} မေတ္တာပို့ ဖတ်စာ`;
  const status = byId('metta-copy-status');
  if (status) status.hidden = true;
  body.replaceChildren();

  const rulerPhrase = isPlanet ? `${targetName}မင်းနှင့်တကွ ${targetName}၏` : `${targetName}နှင့်တကွ ${targetName}၏`;
  const addP = (text) => {
    const p = document.createElement('p');
    p.textContent = text;
    body.append(p);
  };
  addP(`${targetName}၏ လွှမ်းမိုးမှုမှ ကင်းလွတ်တော်မူပြီးကြသည်ဖြစ်၍ သံသရာ တစ်ဖက်ကမ်းသို့ ကူးမြောက် ရောက်ရှိတော်မူပြီးကြကုန်သော ဘုရားရှင်တို့နှင့်တကွ ရဟန္တာ အရှင်သူမြတ်များအား ရိုသေမြတ်နိုးစွာ ကန်တော့ပါ၏။`);
  addP(`ဤသို့ ကန်တော့ရသော အကျိုးအားကြောင့် ဘုရားတပြည့်တော် နှင့်တကွ ဘုရားတပြည့်တော်အပေါ်တွင် ကျေးဇူးရှိကြကုန်သူ အလုံးစုံ၊ ဘုရားတပြည့်တော်နှင့် ဆက်စပ်ပတ်သက်ကြကုန်သူ အလုံးစုံ၊ ဘုရားတပြည့်တော် သွားလေရာ လာလေရာတွင် မှီတင်းနေထိုင်ကြကုန်သူ အလုံးစုံ - ထိုအလုံးစုံကုန်သော လူ နတ် ဗြဟ္မာ သတ္တဝါ ဝေနေယျာအားလုံးတို့သည် ${targetName}မှ ဖော်ပြသော ဆိုးကျိုး အထွေထွေတို့မှ ကင်းလွတ်ငြိမ်းလျက် ကောင်းကျိုး အထွေထွေတို့ကို ကောင်းမွန်ထင်ရှားစွာ ရရှိပိုင်ဆိုင်ကြရပါစေသတည်း။`);
  addP(`${rulerPhrase} လွှမ်းမိုးမှုအောက်တွင် ရှိခဲ့ ရှိဆဲဖြစ်သော အလုံးစုံကုန်သော လူ နတ် ဗြဟ္မာ သတ္တဝါ ဝေနေယျာအားလုံးတို့သည် -`);

  const chantGrid = document.createElement('div');
  chantGrid.className = 'metta-chant-grid';
  for (let row = 0; row < 6; row++) {
    const phrase = row % 2 === 0 ? 'ကျန်းမာကြပါစေ။' : 'ချမ်းသာကြပါစေ။';
    for (let col = 0; col < 3; col++) {
      const span = document.createElement('span');
      span.textContent = phrase;
      chantGrid.append(span);
    }
  }
  body.append(chantGrid);

  addP('အသင်တို့ ပေးပို့သော မေတ္တာဓါတ်များကို အကျွန်ုပ်မှ နှစ်သက်မြတ်နိုးစွာ ခံယူပါ၏။ အကျွန်ုပ်အား ရင်မှ ဖွားသော သားအရင်းပမာ မေတ္တာထားတော်မူနိုင်ကြပါစေ။');
  addP('အသင်တို့အား အကျွန်ုပ် ပြုခဲ့ပြီးသမျှသော ကုသိုလ်ကောင်းမှု အလုံးစုံတို့ကို ထပ်တူ ထပ်မျှ ရရှိကြစေရန် အမျှအတမ်း ပေးဝေပါ၏။ မကြားခြင်း၊ မသိခြင်း၊ မရရှိခြင်းဟူ၍ မရှိကြပါပဲ ကြားသိရရှိကြသည်ဖြစ်၍ ဝမ်းမြောက်ဝမ်းသာ သာဓု အနုမောဒနာ ခေါ်ဆိုတော်မူနိုင်ကြပါစေကုန်သတည်း။');
  addP('အကျွန်ုပ်မှလည်း အသင်တို့ ပေးဝေအပ်သော အမျှအတမ်းတို့ကို လှိုက်လှဲကြည်ညိုစွာဖြင့် သာဓုခေါ်ဆိုအပ်ပါကုန်၏။');

  const shareBox = document.createElement('div');
  shareBox.className = 'metta-sharing-lines';
  for (let i = 0; i < 3; i++) {
    const line = document.createElement('p');
    line.textContent = 'ကုသိုလ် အမျှ အမျှ အမျှ - သာဓု သာဓု သာဓု';
    shareBox.append(line);
  }
  body.append(shareBox);
}

function selectMettaStarAndScroll(starName) {
  if (mettaPlanetSelect) mettaPlanetSelect.value = '';
  if (mettaStarSelect) {
    const match = [...mettaStarSelect.options].find(opt => opt.value === starName);
    mettaStarSelect.value = match ? match.value : '';
  }
  renderMettaPrayer(starName, false);
  byId('metta-prayer-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderMettaGuardianNakshatras(todayDay) {
  const todayWrap = byId('metta-guardian-today');
  const tableWrap = byId('metta-guardian-table');
  if (!todayWrap || !tableWrap) return;

  const todayEntry = mettaGuardianDays[todayDay] || mettaGuardianDays[0];
  const dirs = [
    ['east', '၁။ အရှေ့အရပ်'],
    ['south', '၂။ တောင်အရပ်'],
    ['west', '၃။ အနောက်အရပ်'],
    ['north', '၄။ မြောက်အရပ်'],
  ];

  todayWrap.replaceChildren();
  const todayTitle = document.createElement('h4');
  todayTitle.textContent = `ယနေ့ (${todayEntry.label}) အရပ်စောင့် နက္ခတ် (၄) လုံး — မနက် မိုးလင်းချိန် မေတ္တာပို့ရန် အစဉ်`;
  todayWrap.append(todayTitle);

  const grid = document.createElement('div');
  grid.className = 'metta-dir-grid';
  for (const [key, dirLabel] of dirs) {
    const starName = todayEntry[key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'metta-dir-card';
    btn.addEventListener('click', () => selectMettaStarAndScroll(starName));
    const lbl = document.createElement('span');
    lbl.className = 'metta-dir-label';
    lbl.textContent = dirLabel;
    const star = document.createElement('span');
    star.className = 'metta-dir-star';
    star.textContent = starName;
    const act = document.createElement('span');
    act.className = 'metta-dir-action';
    act.textContent = 'မေတ္တာပို့ ဖတ်စာ ဖွင့်ရန် →';
    btn.append(lbl, star, act);
    grid.append(btn);
  }
  todayWrap.append(grid);

  tableWrap.replaceChildren();
  const table = document.createElement('table');
  table.className = 'tri-readings-table latta-table';
  const headers = ['နေ့', 'အရှေ့အရပ်', 'တောင်အရပ်', 'အနောက်အရပ်', 'မြောက်အရပ်'];
  const thead = document.createElement('thead');
  const htr = document.createElement('tr');
  headers.forEach(text => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = text;
    htr.append(th);
  });
  thead.append(htr);
  const tbody = document.createElement('tbody');
  for (const item of mettaGuardianDays) {
    const tr = document.createElement('tr');
    if (item.day === todayDay) tr.className = 'tri-row-active';
    const dayTh = document.createElement('th');
    dayTh.scope = 'row';
    dayTh.textContent = item.label + (item.day === todayDay ? ' (ယနေ့)' : '');
    tr.append(dayTh);
    for (const [idx, key] of ['east', 'south', 'west', 'north'].entries()) {
      const td = document.createElement('td');
      const mLbl = document.createElement('span');
      mLbl.className = 'latta-cell-label';
      mLbl.setAttribute('aria-hidden', 'true');
      mLbl.textContent = headers[idx + 1];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'metta-tbl-star-btn';
      btn.textContent = item[key];
      btn.addEventListener('click', () => selectMettaStarAndScroll(item[key]));
      td.append(mLbl, btn);
      tr.append(td);
    }
    tbody.append(tr);
  }
  table.append(thead, tbody);
  tableWrap.append(table);
}

function renderMettaTantra(todayMoonIdx) {
  const liveWrap = byId('metta-tantra-live');
  const groupsWrap = byId('metta-tantra-groups');
  if (!liveWrap || !groupsWrap) return;

  const activeGrp = mettaTantraGroups.find(g => g.stars.some(([i]) => i === todayMoonIdx)) || mettaTantraGroups[0];
  const todayStarName = `${yatraNames[todayMoonIdx]}နက္ခတ်`;

  liveWrap.replaceChildren();
  const liveHead = document.createElement('div');
  liveHead.className = 'metta-tantra-live-head';
  const titleEl = document.createElement('p');
  titleEl.className = 'metta-tantra-live-title';
  titleEl.textContent = `ယခု ကောဇာစန်းယှဉ် — ${todayStarName} → ${activeGrp.title}`;
  const openBtn = document.createElement('button');
  openBtn.type = 'button';
  openBtn.className = 'akha-edit metta-copy-btn';
  openBtn.textContent = `${todayStarName} မေတ္တာပို့ ဖွင့်ရန်`;
  openBtn.addEventListener('click', () => selectMettaStarAndScroll(todayStarName));
  liveHead.append(titleEl, openBtn);
  liveWrap.append(liveHead);

  const dirList = document.createElement('ul');
  dirList.className = 'metta-tantra-live-dirs';
  for (const d of activeGrp.directions) {
    const li = document.createElement('li');
    const strong = document.createElement('strong');
    strong.textContent = `${d.name} — `;
    li.append(strong, d.note);
    dirList.append(li);
  }
  liveWrap.append(dirList);

  groupsWrap.replaceChildren();
  for (const grp of mettaTantraGroups) {
    const card = document.createElement('section');
    card.className = 'metta-tantra-group' + (grp.id === activeGrp.id ? ' is-active' : '');
    const h = document.createElement('h4');
    h.textContent = `${grp.title} (နက္ခတ် ၉ လုံး)` + (grp.id === activeGrp.id ? ' · ယခုရောက်ဆဲ' : '');
    card.append(h);
    const chips = document.createElement('div');
    chips.className = 'metta-tantra-chips';
    for (const [idx, label] of grp.stars) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'metta-tantra-chip' + (idx === todayMoonIdx ? ' is-today' : '');
      btn.textContent = label + (idx === todayMoonIdx ? ' ★' : '');
      btn.addEventListener('click', () => selectMettaStarAndScroll(label));
      chips.append(btn);
    }
    card.append(chips);
    groupsWrap.append(card);
  }
}

function refreshMettaLive() {
  const todayDate = myanmarNow().slice(0, 10);
  const todayDay = weekdayFor(todayDate);
  const todayPlanet = mettaPlanets[todayDay] || mettaPlanets[0];
  const todayMoonIdx = janmaAt(new Date()).index;
  const todayStar = `${yatraNames[todayMoonIdx]}နက္ခတ်`;
  const pBtn = byId('metta-today-planet');
  const sBtn = byId('metta-today-star');
  if (pBtn) {
    pBtn.textContent = `ယနေ့ နေ့နံ — ${todayPlanet}`;
    pBtn.dataset.target = todayPlanet;
  }
  if (sBtn) {
    sBtn.textContent = `ယနေ့ စန်းယှဉ် — ${todayStar}`;
    sBtn.dataset.target = todayStar;
  }
  if (mettaPlanetSelect && !mettaPlanetSelect.value && mettaStarSelect && !mettaStarSelect.value) {
    mettaPlanetSelect.value = todayPlanet;
    renderMettaPrayer(todayPlanet, true);
  }
  renderMettaGuardianNakshatras(todayDay);
  renderMettaTantra(todayMoonIdx);
}

mettaPlanetSelect?.addEventListener('change', () => {
  if (!mettaPlanetSelect.value) return;
  if (mettaStarSelect) mettaStarSelect.value = '';
  renderMettaPrayer(mettaPlanetSelect.value, true);
});
mettaStarSelect?.addEventListener('change', () => {
  if (!mettaStarSelect.value) return;
  if (mettaPlanetSelect) mettaPlanetSelect.value = '';
  renderMettaPrayer(mettaStarSelect.value, false);
});
byId('metta-today-planet')?.addEventListener('click', (event) => {
  const val = event.currentTarget.dataset.target || mettaPlanets[0];
  if (mettaPlanetSelect) mettaPlanetSelect.value = val;
  if (mettaStarSelect) mettaStarSelect.value = '';
  renderMettaPrayer(val, true);
});
byId('metta-today-star')?.addEventListener('click', (event) => {
  const val = event.currentTarget.dataset.target || `${yatraNames[0]}နက္ခတ်`;
  if (mettaStarSelect) mettaStarSelect.value = val;
  if (mettaPlanetSelect) mettaPlanetSelect.value = '';
  renderMettaPrayer(val, false);
});
byId('metta-copy-btn')?.addEventListener('click', async () => {
  const text = buildMettaPlainText(mettaCurrentTarget.name, mettaCurrentTarget.isPlanet);
  const status = byId('metta-copy-status');
  try {
    await navigator.clipboard.writeText(text);
    if (status) {
      status.textContent = `${mettaCurrentTarget.name} မေတ္တာပို့ ဖတ်စာကို ကူးယူပြီးပါပြီ။`;
      status.hidden = false;
    }
  } catch {
    if (status) {
      status.textContent = 'အလိုအလျောက် ကူးယူ၍ မရပါ — စာသားကို ဖိရွေးပြီး ကူးယူနိုင်ပါသည်။';
      status.hidden = false;
    }
  }
});

// --- Adhitthan (အဓိဌာန် · မန္တာန်သမားတို့ အတွက်) ---
const adhitthanRashiCounts = [
  ['မိဿရာသီ', 'တစ်သောင်း။', '၁၀,၀၀၀'],
  ['ပြိဿရာသီ', 'တစ်သိန်း။', '၁၀၀,၀၀၀'],
  ['မေထုန်ရာသီ', 'တစ်သိန်း။', '၁၀၀,၀၀၀'],
  ['ကရကဋ်ရာသီ', 'တစ်ထောင်။', '၁,၀၀၀'],
  ['သိဟ်ရာသီ', 'တစ်သောင်း။', '၁၀,၀၀၀'],
  ['ကန်ရာသီ', 'တစ်သောင်းနှစ်ထောင်။', '၁၂,၀၀၀'],
  ['တူရာသီ', 'တစ်ထောင်။', '၁,၀၀၀'],
  ['ဗြိစ္ဆာရာသီ', 'တစ်သောင်း။', '၁၀,၀၀၀'],
  ['ဓနုရာသီ', 'တစ်သောင်း။', '၁၀,၀၀၀'],
  ['မကာရရာသီ', 'လေးသောင်း။', '၄၀,၀၀၀'],
  ['ကုမ်ရာသီ', 'တစ်သောင်း။', '၁၀,၀၀၀'],
  ['မိန်ရာသီ', 'နှစ်သောင်း။', '၂၀,၀၀၀'],
];

const adhitthanStarCounts = [
  ['၁။', 'အဿဝဏီနက္ခတ်', 'တစ်ထောင်။'],
  ['၂။', 'ဘရဏီနက္ခတ်', 'နှစ်ထောင်။'],
  ['၃။', 'ကြတ္တိကာနက္ခတ်', 'နှစ်ထောင်။'],
  ['၄။', 'ရောဟဏီနက္ခတ်', 'တစ်ထောင်။'],
  ['၅။', 'မိဂသီနက္ခတ်', 'ငါးထောင်။'],
  ['၆။', 'အဒြနက္ခတ်', 'ခြောက်ထောင်။'],
  ['၇။', 'ပုဏ္ဏဖုသျှနက္ခတ်', 'တစ်ထောင်။'],
  ['၈။', 'ဖုသျှနက္ခတ်', 'ခုနစ်ထောင်။'],
  ['၉။', 'အဿလိဿနက္ခတ်', 'ခြောက်ထောင်။'],
  ['၁၀။', 'မာဃနက္ခတ်', 'တစ်သောင်း။'],
  ['၁၁။', 'ပြုဗ္ဗာဖလဂုဏီနက္ခတ်', 'တစ်သောင်းတစ်ထောင်။'],
  ['၁၂။', 'ဥတြဖလဂုဏီနက္ခတ်', 'တစ်သောင်းနှစ်ထောင်။'],
  ['၁၃။', 'ဟဿတနက္ခတ်', 'တစ်သောင်းသုံးထောင်။'],
  ['၁၄။', 'စိတြနက္ခတ်', 'နှစ်ထောင်။'],
  ['၁၅။', 'သွာတိနက္ခတ်', 'နှစ်ထောင်။'],
  ['၁၆။', 'ဝိသာခါနက္ခတ်', 'လေးထောင်။'],
  ['၁၇။', 'အနုရာဓနက္ခတ်', 'မိမိ သတ်မှတ်လိုသည့် အကြိမ်ရေအတိုင်း။'],
  ['၁၈။', 'ဇေဋ္ဌနက္ခတ်', 'နှစ်ထောင်။'],
  ['၁၉။', 'မူလနက္ခတ်', 'ငါးထောင်။'],
  ['၂၀။', 'ပြုဗ္ဗာသာန်နက္ခတ်', 'တစ်သောင်းတစ်ထောင်။'],
  ['၂၁။', 'ဥတြသာန်နက္ခတ်', 'တစ်သောင်းနှစ်ထောင်။'],
  ['—', 'အဘီဇိနက္ခတ်', 'တနင်္ဂနွေ စီးနေစဉ် တစ်လျှောက်လုံး ရွတ်နိုင်သမျှ ရွတ်ဖတ်ပူဇော်ရန်။'],
  ['၂၂။', 'သရဝဏ်နက္ခတ်', 'နှစ်ထောင်။'],
  ['၂၃။', 'ဓနသိဒ္ဓိနက္ခတ်', 'နှစ်ထောင်။'],
  ['၂၄။', 'သတ္တဘိသနက္ခတ်', 'နှစ်ထောင်။'],
  ['၂၅။', 'ပြုဗ္ဗာဘဒြပိုဒ်နက္ခတ်', 'တစ်သောင်းတစ်ထောင်။'],
  ['၂၆။', 'ဥတြဘဒြပိုဒ်နက္ခတ်', 'တစ်သောင်းနှစ်ထောင်။'],
  ['၂၇။', 'ရေဝတီနက္ခတ်', 'လေးထောင်။'],
];

const adhitthanRashiSelect = byId('adhitthan-rashi-select');
const adhitthanStarSelect = byId('adhitthan-star-select');
const adhitthanTithiSelect = byId('adhitthan-tithi-select');
let adhitthanCachedNextRaviPushya = null;

function adhitthanTithiInfo(tithiIndex) {
  const num = tithiIndex + 1;
  const wuddhi = num;
  const abhaya = tithiIndex < 15 ? num : 30 - tithiIndex;
  const phaseNum = (tithiIndex % 15) + 1;
  const isAung = phaseNum === 8 || phaseNum === 9 || phaseNum === 14;
  const label = tithiIndex === 14
    ? 'လပြည့်နေ့ (လဆန်း တိထိ ၁၅ လုံး)'
    : tithiIndex === 29
      ? 'လကွယ်နေ့ (လပြည့်ကျော် တိထိ ၁၅ လုံး / ၃၀)'
      : `${tithiName(tithiIndex)} (အလုံး ${mm(num)})`;
  return { num, wuddhi, abhaya, phaseNum, isAung, label };
}

function findNextRaviPushya(fromDate = new Date()) {
  const todayIso = myanmarNow().slice(0, 10);
  if (adhitthanCachedNextRaviPushya && adhitthanCachedNextRaviPushya.key === todayIso) {
    return adhitthanCachedNextRaviPushya.value;
  }
  const nowMs = fromDate.getTime();
  const todayDay = weekdayFor(todayIso);
  const isTodayRaviPushya = todayDay === 0 && janmaAt(fromDate).index === 7;
  let nextDate = null;
  if (!isTodayRaviPushya) {
    const daysUntilSun = (7 - todayDay) % 7;
    for (let w = 0; w < 56; w++) {
      const sunIso = offsetDate(todayIso, daysUntilSun + w * 7);
      for (const hh of ['06:00:00', '12:00:00', '18:00:00', '22:00:00']) {
        const t = myanmarBirthInstant(sunIso, hh);
        if (t.getTime() < nowMs) continue;
        if (janmaAt(t).index === 7) {
          nextDate = sunIso;
          break;
        }
      }
      if (nextDate) break;
    }
  }
  const value = { isTodayRaviPushya, nextDate };
  adhitthanCachedNextRaviPushya = { key: todayIso, value };
  return value;
}

if (adhitthanRashiSelect && adhitthanStarSelect && adhitthanTithiSelect) {
  adhitthanRashiCounts.forEach(([name], idx) => {
    adhitthanRashiSelect.add(new Option(`${mm(idx + 1)}။ ${name}`, String(idx)));
  });
  adhitthanStarCounts.forEach(([num, name], idx) => {
    adhitthanStarSelect.add(new Option(`${num === '—' ? '★' : num} ${name}`, String(idx)));
  });
  for (let i = 0; i < 30; i++) {
    adhitthanTithiSelect.add(new Option(adhitthanTithiInfo(i).label, String(i)));
  }
}

function renderAdhitthanLookup() {
  const box = byId('adhitthan-lookup-result');
  if (!box || !adhitthanRashiSelect || !adhitthanStarSelect || !adhitthanTithiSelect) return;
  const rIdx = Number(adhitthanRashiSelect.value) || 0;
  const sIdx = Number(adhitthanStarSelect.value) || 0;
  const tIdx = Number(adhitthanTithiSelect.value) || 0;
  const [rName, rCount, rNum] = adhitthanRashiCounts[rIdx];
  const [, sName, sCount] = adhitthanStarCounts[sIdx];
  const ti = adhitthanTithiInfo(tIdx);
  box.replaceChildren();
  const addLine = (label, text) => {
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = label + ' — ';
    p.append(strong, text);
    box.append(p);
  };
  addLine(`ရာသီ (${rName})`, `${rCount} (${rNum} ခေါက်)`);
  addLine(`နက္ခတ် (${sName})`, sCount);
  addLine(`တိထိ (${ti.label})`, `ဝုဍ္ဎိနည်း ${mm(ti.wuddhi)} ခေါက်/ပတ် · ဝုဍ္ဎိ+အဘယနည်း ${mm(ti.abhaya)} ခေါက်/ပတ်` + (ti.isAung ? ' · ★ အောင်ခြင်း မင်္ဂလာ တိထိ' : ''));
}

function renderAdhitthanTables(liveRashiIdx, liveStar28Idx, liveTithiIdx) {
  const rWrap = byId('adhitthan-rashi-table');
  if (rWrap) {
    const table = document.createElement('table');
    table.className = 'tri-readings-table';
    const thead = table.createTHead().insertRow();
    for (const h of ['စဉ်', 'တနင်္ဂနွေရှိရာ ရာသီ', 'ရွတ်ဖတ်ရမည့် အကြိမ်ရေ']) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = h;
      thead.append(th);
    }
    const tbody = table.createTBody();
    adhitthanRashiCounts.forEach(([name, count, num], idx) => {
      const tr = tbody.insertRow();
      if (idx === liveRashiIdx) tr.className = 'tri-row-active';
      tr.insertCell().textContent = mm(idx + 1);
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = name + (idx === liveRashiIdx ? ' (ကောဇာ)' : '');
      tr.append(th);
      tr.insertCell().textContent = `${count} (${num})`;
    });
    rWrap.replaceChildren(table);
  }

  const sWrap = byId('adhitthan-star-table');
  if (sWrap) {
    const table = document.createElement('table');
    table.className = 'tri-readings-table';
    const thead = table.createTHead().insertRow();
    for (const h of ['စဉ်', 'တနင်္ဂနွေစီး နက္ခတ်', 'ရွတ်ဖတ်ရမည့် အကြိမ်ရေ']) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = h;
      thead.append(th);
    }
    const tbody = table.createTBody();
    adhitthanStarCounts.forEach(([num, name, count], idx) => {
      const tr = tbody.insertRow();
      if (idx === liveStar28Idx) tr.className = 'tri-row-active';
      tr.insertCell().textContent = num;
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = name + (idx === liveStar28Idx ? ' (ကောဇာ)' : '');
      tr.append(th);
      tr.insertCell().textContent = count;
    });
    sWrap.replaceChildren(table);
  }

  const tWrap = byId('adhitthan-tithi-table');
  if (tWrap) {
    const table = document.createElement('table');
    table.className = 'tri-readings-table';
    const thead = table.createTHead().insertRow();
    for (const h of ['တိထိ', 'ဝုဍ္ဎိနည်း', 'ဝုဍ္ဎိ + အဘယနည်း', 'အောင်ခြင်း မင်္ဂလာ']) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = h;
      thead.append(th);
    }
    const tbody = table.createTBody();
    for (let i = 0; i < 30; i++) {
      const ti = adhitthanTithiInfo(i);
      const tr = tbody.insertRow();
      if (i === liveTithiIdx) tr.className = 'tri-row-active';
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = ti.label + (i === liveTithiIdx ? ' (ယနေ့)' : '');
      tr.append(th);
      tr.insertCell().textContent = `${mm(ti.wuddhi)} ခေါက် / ပုတီး ${mm(ti.wuddhi)} ပတ်`;
      tr.insertCell().textContent = `${mm(ti.abhaya)} ခေါက် / ပုတီး ${mm(ti.abhaya)} ပတ်`;
      tr.insertCell().textContent = ti.isAung ? '★ နေထွက်–နေဝင် / နေဝင်–နေထွက်' : '—';
    }
    tWrap.replaceChildren(table);
  }
}

const adhitthanTripleStars = [0, 4, 11, 12, 15, 21];
const adhitthanTripleStarSet = new Set(adhitthanTripleStars);
const adhitthanTripleTithis = new Set([2, 3, 5, 7, 10, 11, 13, 15]);
const adhitthanTripleWeekdays = new Set([0, 1, 3, 4, 5]);
const adhitthanTempleStars = [0, 2, 4, 5, 8, 10, 15, 19, 22, 24];
const adhitthanTempleStarSet = new Set(adhitthanTempleStars);
const adhitthanSuccessStars = [0, 3, 4, 6, 7, 11, 13, 14, 16, 20, 21, 22, 25, 26];
const adhitthanSuccessStarSet = new Set(adhitthanSuccessStars);
let adhitthanScheduleCache = null;

function adhitthanMmWeekday(instant) {
  const iso = new Date(instant.getTime() + myanmarUtcOffset * 60000).toISOString().slice(0, 10);
  return weekdayFor(iso);
}

function adhitthanIsTripleMatch(instant) {
  const wd = adhitthanMmWeekday(instant);
  if (!adhitthanTripleWeekdays.has(wd)) return null;
  const p = panchangAt(instant);
  if (!adhitthanTripleStarSet.has(p.nakshatra)) return null;
  const phaseNum = (p.tithi % 15) + 1;
  if (!adhitthanTripleTithis.has(phaseNum)) return null;
  return { wd, star: p.nakshatra, tithi: p.tithi };
}

function adhitthanBinaryEdge(loMs, hiMs, pred) {
  let lo = loMs;
  let hi = hiMs;
  while (Math.abs(hi - lo) > 60000) {
    const mid = Math.floor((lo + hi) / 2);
    if (pred(new Date(mid))) lo = mid;
    else hi = mid;
  }
  return new Date(lo);
}

function adhitthanFmtRange(start, end) {
  const fmt = new Intl.DateTimeFormat('my-MM', {
    timeZone: 'Asia/Yangon', day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
  return `${fmt.format(start)} မှ ${fmt.format(end)} အထိ`;
}

function adhitthanFmtDateWithDay(instant) {
  const iso = new Date(instant.getTime() + myanmarUtcOffset * 60000).toISOString().slice(0, 10);
  const wd = weekdayFor(iso);
  return `${mm(iso.split('-').reverse().join('/'))} (${weekdays[wd]})`;
}

function computeAdhitthanSchedules(now = new Date()) {
  const cacheKey = Math.floor(now.getTime() / 300000);
  if (adhitthanScheduleCache && adhitthanScheduleCache.key === cacheKey) {
    return adhitthanScheduleCache.value;
  }
  const nowMs = now.getTime();
  const thirtyDaysMs = nowMs + 30 * dayMilliseconds;

  // 1. Pre-calculate all Moon nakshatra windows for the next 30 days
  const templeWindows = [];
  const successWindows = [];
  let cursor = new Date(nowMs);
  for (let guard = 0; guard < 36 && cursor.getTime() < thirtyDaysMs; guard++) {
    const moon = janmaAt(cursor);
    const { entry, exit } = solarNakshatraWindow(cursor, janmaAt);
    const item = { star: moon.index, entry, exit, active: entry.getTime() <= nowMs && nowMs < exit.getTime() };
    if (adhitthanTempleStarSet.has(moon.index)) templeWindows.push(item);
    if (adhitthanSuccessStarSet.has(moon.index)) successWindows.push(item);
    cursor = new Date(exit.getTime() + 120000);
  }

  // 2. Pre-calculate upcoming Aung Chin Mingala (Tithi 8, 9, 14) windows for next 35 days
  const aungWindows = [];
  const aungEndMs = nowMs + 35 * dayMilliseconds;
  const isAungAt = (d) => {
    const ph = (panchangAt(d).tithi % 15) + 1;
    return ph === 8 || ph === 9 || ph === 14;
  };
  let tMs = nowMs;
  while (tMs < aungEndMs && aungWindows.length < 10) {
    const p = panchangAt(new Date(tMs));
    const ph = (p.tithi % 15) + 1;
    if (ph === 8 || ph === 9 || ph === 14) {
      const targetTithi = p.tithi;
      const sameTithi = (d) => panchangAt(d).tithi === targetTithi;
      let startMs = tMs;
      while (startMs > nowMs - 2 * dayMilliseconds && sameTithi(new Date(startMs - 3600000))) startMs -= 3600000;
      const entry = adhitthanBinaryEdge(startMs, startMs - 3600000, sameTithi);
      let endMs = tMs;
      while (endMs < aungEndMs + 2 * dayMilliseconds && sameTithi(new Date(endMs + 3600000))) endMs += 3600000;
      const exit = adhitthanBinaryEdge(endMs, endMs + 3600000, sameTithi);
      aungWindows.push({ tithi: targetTithi, entry, exit, active: entry.getTime() <= nowMs && nowMs < exit.getTime() });
      tMs = exit.getTime() + 1800000;
    } else {
      tMs += 3 * 3600000;
    }
  }

  // 3. Pre-calculate upcoming 3-way Triple Auspicious Windows (next 8 windows within 90 days)
  const tripleWindows = [];
  const tripleLimitMs = nowMs + 90 * dayMilliseconds;
  let sMs = nowMs;
  while (sMs < tripleLimitMs && tripleWindows.length < 8) {
    const hit = adhitthanIsTripleMatch(new Date(sMs));
    if (hit) {
      const pred = (d) => {
        const m = adhitthanIsTripleMatch(d);
        return Boolean(m && m.star === hit.star && m.tithi === hit.tithi && m.wd === hit.wd);
      };
      let backMs = sMs;
      while (backMs > nowMs - dayMilliseconds && pred(new Date(backMs - 3600000))) backMs -= 3600000;
      const entry = adhitthanBinaryEdge(backMs, backMs - 3600000, pred);
      let fwdMs = sMs;
      while (fwdMs < tripleLimitMs + dayMilliseconds && pred(new Date(fwdMs + 3600000))) fwdMs += 3600000;
      const exit = adhitthanBinaryEdge(fwdMs, fwdMs + 3600000, pred);
      tripleWindows.push({
        ...hit,
        entry,
        exit,
        active: entry.getTime() <= nowMs && nowMs < exit.getTime(),
      });
      sMs = exit.getTime() + 600000;
    } else {
      sMs += 2 * 3600000;
    }
  }

  const value = { templeWindows, successWindows, aungWindows, tripleWindows };
  adhitthanScheduleCache = { key: cacheKey, value };
  return value;
}

function renderAdhitthanStarChips(containerId, starIndices, liveMoonIdx) {
  const wrap = byId(containerId);
  if (!wrap) return;
  wrap.replaceChildren();
  for (const idx of starIndices) {
    const span = document.createElement('span');
    span.className = 'metta-tantra-chip' + (idx === liveMoonIdx ? ' is-today' : '');
    span.textContent = `${yatraNames[idx]}နက္ခတ်` + (idx === liveMoonIdx ? ' ★ ယခု' : '');
    wrap.append(span);
  }
}

function renderAdhitthanWindowTable(containerId, rows, headers, emptyText) {
  const wrap = byId(containerId);
  if (!wrap) return;
  if (!rows.length) {
    const p = document.createElement('p');
    p.className = 'hint';
    p.textContent = emptyText;
    wrap.replaceChildren(p);
    return;
  }
  const table = document.createElement('table');
  table.className = 'tri-readings-table';
  const thead = table.createTHead().insertRow();
  for (const h of headers) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = h;
    thead.append(th);
  }
  const tbody = table.createTBody();
  for (const r of rows) {
    const tr = tbody.insertRow();
    if (r.active) tr.className = 'tri-row-active';
    r.cells.forEach((val, idx) => {
      if (idx === 0) {
        const th = document.createElement('th');
        th.scope = 'row';
        th.textContent = val;
        tr.append(th);
      } else {
        tr.insertCell().textContent = val;
      }
    });
  }
  wrap.replaceChildren(table);
}

function refreshAdhitthanLive(resetSelectors = false) {
  const now = new Date();
  const sun27 = solarNakshatraAt(now);
  const sun28 = upagraha28At(now, false);
  const rashiIdx = Math.floor(((sun27.longitude % 360) + 360) % 360 / 30);
  const pData = panchangAt(now);
  const tithiIdx = pData.tithi;
  const moonIdx = pData.nakshatra;
  const ti = adhitthanTithiInfo(tithiIdx);
  const [rName, rCount] = adhitthanRashiCounts[rashiIdx];
  const [, sName, sCount] = adhitthanStarCounts[sun28.index];
  const ravi = findNextRaviPushya(now);
  const schedules = computeAdhitthanSchedules(now);
  const liveTriple = adhitthanIsTripleMatch(now);
  const liveTemple = adhitthanTempleStarSet.has(moonIdx);
  const liveSuccess = adhitthanSuccessStarSet.has(moonIdx);

  const liveWrap = byId('adhitthan-live');
  if (liveWrap) {
    liveWrap.replaceChildren();
    const head = document.createElement('div');
    head.className = 'adhitthan-live-head';
    const h = document.createElement('h2');
    h.textContent = 'လက်ရှိ ကောဇာ အဓိဌာန် အနှစ်ချုပ် (အသင့်တွက်ပြီး)';
    const timeEl = document.createElement('span');
    timeEl.className = 'adhitthan-live-time';
    timeEl.textContent = new Intl.DateTimeFormat('my-MM', { timeZone: 'Asia/Yangon', dateStyle: 'medium', timeStyle: 'short' }).format(now);
    head.append(h, timeEl);
    liveWrap.append(head);

    const grid = document.createElement('div');
    grid.className = 'adhitthan-live-grid adhitthan-live-grid-4';
    for (const [lbl, main, sub] of [
      ['ကောဇာ တနင်္ဂနွေ ရာသီ', rName, rCount],
      ['ကောဇာ တနင်္ဂနွေစီး နက္ခတ်', sName, sCount],
      ['ကောဇာ စန်းယှဉ်နက္ခတ်', `${yatraNames[moonIdx]}နက္ခတ်`, [liveTemple ? 'ဘုရားဖူး ၁၀ လုံး ✓' : '', liveSuccess ? 'လိုရာပြီးမြောက် ၁၄ လုံး ✓' : ''].filter(Boolean).join(' · ') || 'သာမန်နက္ခတ်'],
      ['ကောဇာ တိထိ', ti.label, `ဝုဍ္ဎိ ${mm(ti.wuddhi)} · အဘယတွဲ ${mm(ti.abhaya)} ခေါက်/ပတ်`],
    ]) {
      const card = document.createElement('div');
      card.className = 'adhitthan-stat';
      const l = document.createElement('span');
      l.className = 'adhitthan-stat-label';
      l.textContent = lbl;
      const m = document.createElement('span');
      m.className = 'adhitthan-stat-main';
      m.textContent = main;
      const s = document.createElement('span');
      s.className = 'adhitthan-stat-sub';
      s.textContent = sub;
      card.append(l, m, s);
      grid.append(card);
    }
    liveWrap.append(grid);

    const addBanner = (text) => {
      const banner = document.createElement('div');
      banner.className = 'adhitthan-alert-banner';
      banner.textContent = text;
      liveWrap.append(banner);
    };
    if (liveTriple) {
      addBanner(`★ ယခု ၃ မျိုးထပ် အဓိဋ္ဌာန် အခါကောင်း ရောက်နေပါသည် (${weekdays[liveTriple.wd]} · ${yatraNames[liveTriple.star]}နက္ခတ် · ${tithiName(liveTriple.tithi)}) — အစီအရင်/အဓိဋ္ဌာန် စတင်ရန် အထူးကောင်းပါသည်။`);
    }
    if (liveTemple) {
      addBanner(`★ ယခု ဘုရားဖူးသွားရုံနဲ့ ချမ်းသာကြွယ်ဝစေသော နက္ခတ် (${yatraNames[moonIdx]}နက္ခတ်) စန်းယှဉ်နေပါသည်။`);
    }
    if (liveSuccess) {
      addBanner(`★ ယခု လိုရာပြီးမြောက် နက္ခတ် (${yatraNames[moonIdx]}နက္ခတ်) စန်းယှဉ်နေပါသည် — စီးပွားရေး/အလုပ်သစ် စတင်ရန် သင့်တော်ပါသည်။`);
    }
    if (ti.isAung) {
      addBanner('★ ယနေ့ အောင်ခြင်း မင်္ဂလာ တိထိ (၈ / ၉ / ၁၄) ကျရောက်နေပါသည် — နေထွက်မှ နေဝင် သို့မဟုတ် နေဝင်မှ နောက်နေ့နေထွက်အထိ ဆက်တိုက်ပွားများရန် အထူးသင့်တော်ပါသည်။');
    }
    if (ravi.isTodayRaviPushya) {
      addBanner('★ ယနေ့ ရဝိဖုသျှယုဂ် (တနင်္ဂနွေ + ဖုသျှစန်း) ကျရောက်နေပါသည် — ထုံထားသော ဂါထာကို အထူးပြု ထပ်ထုံနိုင်ပါသည်။');
    }
  }

  const raviEl = byId('adhitthan-ravipushya-status');
  if (raviEl) {
    raviEl.classList.toggle('is-active', ravi.isTodayRaviPushya);
    raviEl.textContent = ravi.isTodayRaviPushya
      ? '★ ယနေ့ ရဝိဖုသျှယုဂ် (တနင်္ဂနွေနေ့ + ဖုသျှနက္ခတ် စန်းယှဉ်) ရရှိနေပါသည်။'
      : ravi.nextDate
        ? `လာမည့် ရဝိဖုသျှယုဂ် (တနင်္ဂနွေ + ဖုသျှစန်း) — ${mm(ravi.nextDate.split('-').reverse().join('/'))}`
        : 'ရဝိဖုသျှယုဂ် — တနင်္ဂနွေနေ့တွင် ကောဇာစန်း ဖုသျှနက္ခတ်စီးချိန်။';
  }

  const tripleStatus = byId('adhitthan-triple-status');
  if (tripleStatus) {
    tripleStatus.classList.toggle('is-active', Boolean(liveTriple));
    const nextT = schedules.tripleWindows[0];
    tripleStatus.textContent = liveTriple
      ? `★ ယခု ၃ မျိုးထပ် အခါကောင်း ရောက်ဆဲ — ${adhitthanFmtRange(nextT.entry, nextT.exit)}`
      : nextT
        ? `လာမည့် ၃ မျိုးထပ် အခါကောင်း — ${adhitthanFmtDateWithDay(nextT.entry)} · ${adhitthanFmtRange(nextT.entry, nextT.exit)} (${yatraNames[nextT.star]}နက္ခတ် · ${tithiName(nextT.tithi)})`
        : 'လာမည့် ရက် ၉၀ အတွင်း ၃ မျိုးထပ် အခါကောင်း မတွေ့ပါ။';
  }
  renderAdhitthanWindowTable(
    'adhitthan-triple-table',
    schedules.tripleWindows.map(w => ({
      active: w.active,
      cells: [
        adhitthanFmtDateWithDay(w.entry) + (w.active ? ' (ယခု)' : ''),
        adhitthanFmtRange(w.entry, w.exit),
        `${yatraNames[w.star]}နက္ခတ်`,
        tithiName(w.tithi),
      ],
    })),
    ['ရက်စွဲနှင့် နေ့', 'အချိန်ပိုင်း (မြန်မာစံတော်ချိန်)', 'နက္ခတ်', 'တိထိ'],
    'လာမည့် ရက် ၉၀ အတွင်း ၃ မျိုးထပ် အခါကောင်း မတွေ့ပါ။'
  );

  renderAdhitthanStarChips('adhitthan-temple-chips', adhitthanTempleStars, moonIdx);
  const templeStatus = byId('adhitthan-temple-status');
  if (templeStatus) {
    templeStatus.classList.toggle('is-active', liveTemple);
    const firstT = schedules.templeWindows[0];
    templeStatus.textContent = liveTemple && firstT
      ? `★ ယခု ဘုရားဖူး ချမ်းသာကြွယ်ဝ နက္ခတ် (${yatraNames[moonIdx]}နက္ခတ်) စန်းယှဉ်နေပါသည် — ${adhitthanFmtRange(firstT.entry, firstT.exit)}`
      : firstT
        ? `လာမည့် ဘုရားဖူး အခါကောင်း — ${yatraNames[firstT.star]}နက္ခတ် · ${adhitthanFmtRange(firstT.entry, firstT.exit)}`
        : '';
  }
  renderAdhitthanWindowTable(
    'adhitthan-temple-table',
    schedules.templeWindows.map(w => ({
      active: w.active,
      cells: [
        `${yatraNames[w.star]}နက္ခတ်` + (w.active ? ' (ယခု)' : ''),
        adhitthanFmtDateWithDay(w.entry),
        adhitthanFmtRange(w.entry, w.exit),
      ],
    })),
    ['စန်းယှဉ်နက္ခတ်', 'စတင်သည့်နေ့', 'ဝင်ချိန် – ထွက်ချိန် (မြန်မာစံတော်ချိန်)'],
    'လာမည့် ၃၀ ရက်အတွင်း အချိန်ဇယား မတွေ့ပါ။'
  );

  renderAdhitthanStarChips('adhitthan-success-chips', adhitthanSuccessStars, moonIdx);
  const successStatus = byId('adhitthan-success-status');
  if (successStatus) {
    successStatus.classList.toggle('is-active', liveSuccess);
    const firstS = schedules.successWindows[0];
    successStatus.textContent = liveSuccess && firstS
      ? `★ ယခု လိုရာပြီးမြောက် နက္ခတ် (${yatraNames[moonIdx]}နက္ခတ်) စန်းယှဉ်နေပါသည် — ${adhitthanFmtRange(firstS.entry, firstS.exit)}`
      : firstS
        ? `လာမည့် လိုရာပြီးမြောက် အခါကောင်း — ${yatraNames[firstS.star]}နက္ခတ် · ${adhitthanFmtRange(firstS.entry, firstS.exit)}`
        : '';
  }
  renderAdhitthanWindowTable(
    'adhitthan-success-table',
    schedules.successWindows.map(w => ({
      active: w.active,
      cells: [
        `${yatraNames[w.star]}နက္ခတ်` + (w.active ? ' (ယခု)' : ''),
        adhitthanFmtDateWithDay(w.entry),
        adhitthanFmtRange(w.entry, w.exit),
      ],
    })),
    ['စန်းယှဉ်နက္ခတ်', 'စတင်သည့်နေ့', 'ဝင်ချိန် – ထွက်ချိန် (မြန်မာစံတော်ချိန်)'],
    'လာမည့် ၃၀ ရက်အတွင်း အချိန်ဇယား မတွေ့ပါ။'
  );

  renderAdhitthanWindowTable(
    'adhitthan-aung-table',
    schedules.aungWindows.map(w => ({
      active: w.active,
      cells: [
        tithiName(w.tithi) + (w.active ? ' (ယခု)' : ''),
        adhitthanFmtDateWithDay(w.entry),
        adhitthanFmtRange(w.entry, w.exit),
      ],
    })),
    ['အောင်ခြင်း မင်္ဂလာ တိထိ', 'စတင်သည့်နေ့', 'ဝင်ချိန် – ထွက်ချိန် (မြန်မာစံတော်ချိန်)'],
    'လာမည့် ၃၅ ရက်အတွင်း မတွေ့ပါ။'
  );

  if (adhitthanRashiSelect && (resetSelectors || !adhitthanRashiSelect.dataset.userTouched)) {
    adhitthanRashiSelect.value = String(rashiIdx);
  }
  if (adhitthanStarSelect && (resetSelectors || !adhitthanStarSelect.dataset.userTouched)) {
    adhitthanStarSelect.value = String(sun28.index);
  }
  if (adhitthanTithiSelect && (resetSelectors || !adhitthanTithiSelect.dataset.userTouched)) {
    adhitthanTithiSelect.value = String(tithiIdx);
  }
  renderAdhitthanLookup();
  renderAdhitthanTables(rashiIdx, sun28.index, tithiIdx);
}

for (const sel of [adhitthanRashiSelect, adhitthanStarSelect, adhitthanTithiSelect]) {
  sel?.addEventListener('change', () => {
    sel.dataset.userTouched = 'true';
    renderAdhitthanLookup();
  });
}
byId('adhitthan-now-btn')?.addEventListener('click', () => {
  for (const sel of [adhitthanRashiSelect, adhitthanStarSelect, adhitthanTithiSelect]) {
    if (sel) delete sel.dataset.userTouched;
  }
  refreshAdhitthanLive(true);
});

function showPage() {
  const rawHash = window.location.hash.slice(1);
  if (rawHash !== 'wish-result' && wishCompassState.active) stopWishCompassSensor();
  const hash = machineResults.has(rawHash) ? rawHash.replace(/(?:-(?:natal|transit))?-result$/, '') : ['practice', 'yatra7', 'yatra-food', 'yatra8'].includes(rawHash) ? 'yatra'
    : ['suriya-result', 'guru-result', 'upagraha-result', 'upagraha28-result', 'tripataki-result', 'panchang-result', 'akha-result'].includes(rawHash) ? rawHash.slice(0, -7) : rawHash;
  const route = /^nakshatra\/([0-6])\/([1-9]|[12][0-9]|30)\/(calculator|catalog)$/.exec(hash);
  const entry = route && catalogs[Number(route[1])]?.[Number(route[2]) - 1];
  const yatraTabs = byId('yatra-tabs');
  const yatraLinks = [...yatraTabs.querySelectorAll('[data-yatra-tab]')];
  const isYatraPage = yatraLinks.some(link => link.dataset.yatraTab === hash);
  const generalTabs = byId('general-tabs');
  const generalLinks = [...generalTabs.querySelectorAll('[data-yatra-tab]')];
  const isGeneralPage = generalLinks.some(link => link.dataset.yatraTab === hash);
  const page = entry ? 'nakshatra-detail'
    : ['catalog', 'calculator', 'suriya', 'guru', 'upagraha', 'upagraha28', 'tripataki', 'latta', 'dashayoga', 'jamitra', 'meinmamyat', 'wish', 'metta', 'adhitthan', 'panchang', 'akha', 'saved', 'books'].includes(hash) || isGeneralPage || isYatraPage ? hash : 'home';
  byId('akha').hidden = page !== 'akha';
  const showAkhaResult = rawHash === 'akha-result' && akhaHasResult;
  byId('akha-form-title').hidden = showAkhaResult;
  byId('akha-form').hidden = showAkhaResult;
  byId('akha-output').hidden = !showAkhaResult;
  if (showAkhaResult) byId('akha-output-title').focus();
  else if (rawHash === 'akha-result') window.history.replaceState(null, '', '#akha');
  byId('panchang').hidden = page !== 'panchang';
  const showPanchangResult = page === 'panchang' && rawHash === 'panchang-result' && panchangHasResult;
  byId('panchang-form').hidden = showPanchangResult;
  byId('panchang-error').hidden = showPanchangResult;
  byId('panchang-output').hidden = !showPanchangResult;
  if (showPanchangResult) byId('panchang-output-title').focus();
  else if (rawHash === 'panchang-result') window.history.replaceState(null, '', '#panchang');
  const isUpa = page === 'upagraha' || page === 'upagraha28';
  if (isUpa && upaMode !== page) {
    upaTransitInstant = undefined;
    byId('upa-transit-time').value = '';
    byId('upa-transit-error').textContent = '';
  }
  if (isUpa) upaMode = page;
  byId('upa-title').textContent = upaMode === 'upagraha28' ? 'ဥပဂြဟ (၂၈) လုံးမူ' : 'ဥပဂြဟ (၂၇) လုံးမူ';
  byId('upa-edit').href = '#' + upaMode;
  byId('upagraha').hidden = !isUpa;
  const showUpaResult = isUpa && rawHash === page + '-result' && upaHasResult && upaResultMode === page;
  byId('upagraha-form').hidden = showUpaResult;
  byId('upa-output').hidden = !showUpaResult;
  for (const details of byId('upagraha').querySelectorAll(':scope > details')) details.hidden = !showUpaResult;
  if (showUpaResult) byId('upa-output-title').focus();
  else if (isUpa && rawHash.endsWith('-result')) window.history.replaceState(null, '', '#' + page);
  const isHome = page === 'home';
  byId('home').hidden = !isHome;
  byId('saved-chart-link').hidden = !isHome;
  const isBooks = page === 'books';
  byId('books').hidden = !isBooks;
  if (isBooks) byId('books-title').focus();
  const isMetta = page === 'metta';
  if (byId('metta')) byId('metta').hidden = !isMetta;
  if (isMetta) {
    refreshMettaLive();
    byId('metta-title')?.focus();
  }
  const isAdhitthan = page === 'adhitthan';
  if (byId('adhitthan')) byId('adhitthan').hidden = !isAdhitthan;
  if (isAdhitthan) {
    refreshAdhitthanLive();
    byId('adhitthan-title')?.focus();
  }
  const isSaved = page === 'saved';
  byId('saved-charts').hidden = !isSaved;
  if (isSaved) renderSavedCharts();
  if (page === 'calculator' && !restoringChart) {
    lastUpdate = '';
    updateResult();
  }
  byId('back-home').hidden = isHome;
  const isSuriya = page === 'suriya' || page === 'guru';
  if (isSuriya) selectChart(page);
  byId('suriya').hidden = !isSuriya;
  const showSuriyaResult = isSuriya && rawHash === page + '-result' && resultMode === page && birthStarIndex !== undefined;
  byId('janma-form').hidden = showSuriyaResult;
  byId('suriya-output').hidden = !showSuriyaResult;
  if (showSuriyaResult) byId('suriya-output-title').focus();
  else if (isSuriya && rawHash.endsWith('-result')) window.history.replaceState(null, '', '#' + page);
  byId('tripataki').hidden = page !== 'tripataki';
  const showTriResult = page === 'tripataki' && rawHash === 'tripataki-result' && triHasResult;
  byId('tripataki').querySelector('.tri-mode-tabs').hidden = showTriResult;
  byId('tri-panel-birth').hidden = showTriResult || triCurrentTab !== 'birth';
  byId('tri-panel-quick').hidden = showTriResult || triCurrentTab !== 'quick';
  byId('tri-panel-reference').hidden = showTriResult || triCurrentTab !== 'reference';
  byId('tripataki-output').hidden = !showTriResult;
  if (showTriResult) byId('tri-output-title').focus();
  else if (page === 'tripataki' && rawHash === 'tripataki-result') window.history.replaceState(null, '', '#tripataki');
  for (const id of Object.keys(machineResultIds)) {
    const machine = byId(id);
    machine.hidden = page !== id;
    if (page !== id) continue;
    const output = machine.querySelector('[data-machine-output]');
    const result = machineResults.get(rawHash);
    const showResult = Boolean(result?.childElementCount);
    for (const child of machine.children) child.hidden = child === output ? !showResult : false;
    if (showResult) {
      for (const child of machine.children) if (child !== output) child.hidden = true;
      for (const item of machineResultIds[id]) byId(item).hidden = byId(item) !== result;
      output.querySelector('h2').focus();
    } else if (machineResults.has(rawHash)) {
      history.replaceState(null, '', '#' + id);
    }
    const prefix = id === 'dashayoga' ? 'dasha' : id;
    if (id !== 'wish') {
      const active = machine.querySelector('button[aria-pressed="true"]').dataset[prefix + 'Tab'];
      for (const tab of ['natal', 'transit', 'pairs']) {
        const panel = byId(prefix + '-panel-' + tab);
        if (panel) panel.hidden = showResult || active !== tab;
      }
    }
  }
  byId('nadika-hero').hidden = isHome || isSuriya || isUpa || isYatraPage || page === 'tripataki' || page === 'latta' || page === 'dashayoga' || page === 'jamitra' || page === 'meinmamyat' || page === 'wish' || page === 'panchang' || page === 'akha' || isSaved || isBooks || isMetta || isAdhitthan;
  byId('nadika-tabs').hidden = isHome || isSuriya || isUpa || isYatraPage || page === 'tripataki' || page === 'latta' || page === 'dashayoga' || page === 'jamitra' || page === 'meinmamyat' || page === 'wish' || page === 'panchang' || page === 'akha' || isSaved || isBooks || isMetta || isAdhitthan;
  byId('nakshatra-detail').hidden = !entry;
  if (entry) {
    renderNakshatraDetail(entry, route[3]);
    byId('nakshatra-title').focus();
  }
  yatraTabs.hidden = true;
  generalTabs.hidden = !isGeneralPage;
  for (const link of [...yatraLinks, ...generalLinks]) {
    const active = yatraLinks.includes(link) ? isYatraPage && link.dataset.yatraTab === 'yatra' : link.dataset.yatraTab === page;
    byId(link.dataset.yatraTab).hidden = !active;
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  byId('calculator').hidden = page !== 'calculator';
  byId('calculator-intro').hidden = page !== 'calculator';
  byId('catalog').hidden = page !== 'catalog';
  for (const link of document.querySelectorAll('[data-page]')) {
    if (link.dataset.page === page || (link.dataset.page === 'yatras' && isYatraPage) || (link.dataset.page === 'general' && isGeneralPage)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

byId('yatra-entries').replaceChildren(...guruNames.map(name => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'entry star-list-button';
  button.dataset.starInformation = name;
  button.setAttribute('aria-haspopup', 'dialog');
  button.textContent = name + 'နက္ခတ်';
  return button;
}));
connectStarInformation(document.querySelector('main'));

const machineResultIds = {
  wish: ['wish-live'],
  latta: ['latta-transit-result', 'latta-natal-result'],
  dashayoga: ['dasha-transit-result', 'dasha-natal-result'],
  jamitra: ['jamitra-transit-result', 'jamitra-natal-result'],
  meinmamyat: ['meinmamyat-transit-result', 'meinmamyat-natal-result', 'meinmamyat-pairs-result'],
};
const machineResults = new Map();
for (const [id, resultIds] of Object.entries(machineResultIds)) {
  const output = document.createElement('section');
  output.dataset.machineOutput = '';
  output.hidden = true;
  const back = document.createElement('a');
  back.className = 'back-home';
  back.href = '#' + id;
  back.textContent = '← အချက်အလက် ပြန်ပြင်ရန်';
  const title = document.createElement('h2');
  title.tabIndex = -1;
  title.textContent = byId(id + '-title').textContent + ' ရလဒ်';
  output.append(back, title);
  for (const resultId of resultIds) {
    const result = byId(resultId);
    const route = id === 'wish' ? 'wish-result' : id + resultId.slice(resultId.indexOf('-'));
    machineResults.set(route, result);
    output.append(result);
  }
  if (id === 'wish') {
    const table = byId('wish-table');
    output.append(table.previousElementSibling, table);
  }
  if (id === 'jamitra' || id === 'meinmamyat') output.append(byId(id + '-guide'));
  byId(id).append(output);
}

window.addEventListener('hashchange', showPage);
showPage();
