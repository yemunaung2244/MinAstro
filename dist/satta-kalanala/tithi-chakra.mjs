import { NAKSHATRAS_28, DIRECTIONS, PLANET_MAP, myanmarDigits } from './satta-data.mjs';
import { calculatePlanetaryPositions, myanmarDateTime, myanmarInstant, tithiNumber } from './ephemeris.mjs';
import { advancedRelations, renderChakraChart } from './advanced.mjs';

// Table in the supplied chapter, indexed by the 28-star IDs.
const tithiByStar = [
  10, 9, 8, 7, 6, 5, 4, 3, 2, 30, 29, 28, 27, 26,
  25, 24, 23, 22, 21, 20, 19, 18, 17, 15, 14, 13, 12, 11
];
const starsByTithi = new Map(tithiByStar.map((number, id) => [number, NAKSHATRAS_28[id]]));
const rulers = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu'];
const classes = [
  ['နန္ဒာ', 'တေဇော'], ['ဘဒြာ', 'ပထဝီ'], ['ဇေယျာ', 'အာကာသ'],
  ['ရိတ္တာ', 'အာပေါ'], ['ပုဏ္ဏာ', 'ဝါယော']
];
const stable = new Set([3, 7, 10, 14, 17, 21, 24, 0]);
const labels = tithiByStar.map(myanmarDigits);
const lunarDay = tithi => (tithi - 1) % 15 + 1;

function tithiLabel(number) {
  if (number === 15) return 'လပြည့်တီထိ';
  if (number === 30) return 'လကွယ်တီထိ';
  return (number < 15 ? 'လဆန်း ' : 'လပြည့်ကျော် ') + myanmarDigits(lunarDay(number)) + ' တီထိ';
}

export function tithiChakra(number) {
  const star = starsByTithi.get(number);
  const day = lunarDay(number);
  const ruler = PLANET_MAP[number === 15 ? 'saturn' : number === 30 ? 'rahu' : rulers[(day - 1) % 8]];
  return {
    star, ruler, group: classes[(day - 1) % 5],
    cornerPartner: star ? null : number === 1 ? 16 : 1,
    relations: star ? advancedRelations(star.id).map(relation => ({
      ...relation, number: tithiByStar[relation.star.id]
    })) : []
  };
}

export function renderTithiReading(selected, compareStar) {
  const result = tithiChakra(selected);
  const contact = result.relations.find(relation => relation.star.id === compareStar?.id);
  return `
    <article class="entry">
      <h3>${tithiLabel(selected)} · ${result.ruler.name} စိုးမိုး</h3>
      <p>${result.group[0]}တီထိ · ${result.group[1]}ဓာတ်${result.star ? ' · ' + result.star.name + ' · ' + DIRECTIONS[result.star.dir].name : ' · ပရိယဒဏ္ဍထောင့်တီထိ'}</p>
      ${renderChakraChart(result.star?.id ?? null, result.relations, { labels, selected })}
      ${result.cornerPartner ? `<p class="reading-box">ကျမ်းအရ ထောင့်ဖြတ်မျဉ်းတစ်ကြောင်းပေါ်ရှိ ${tithiLabel(result.cornerPartner)} နှင့် တွဲသည်။ ဤထောင့်တီထိတွင် နက္ခတ်တွဲဖက်နှင့် အရပ် သတ်မှတ်မထားပါ။</p>` : `
        <div class="table-scroll"><table class="data-table">
          <thead><tr><th scope="col">အထွင်း</th><th scope="col">တီထိ</th><th scope="col">တွဲဖက်နက္ခတ်</th><th scope="col">ပရိယဒဏ္ဍ</th></tr></thead>
          <tbody>${result.relations.map(row => `<tr><th scope="row">${row.kind}</th><td>${tithiLabel(row.number)}</td><td>${row.star.name}</td><td>${row.barrier}</td></tr>`).join('')}</tbody>
        </table></div>`}
      ${compareStar ? `<p class="reading-box">${compareStar.name} · ${result.star?.id === compareStar.id ? 'တီထိနှင့် နက္ခတ် တိုက်ဆိုင်' : contact ? contact.kind + ' အထွင်း · ' + contact.barrier : 'တိုက်ရိုက် အထွင်းမတွေ့'}</p>` : ''}
    </article>`;
}

export function initTithiChakra() {
  const form = document.getElementById('tithi-form');
  const { method, instant, number, compare } = form.elements;
  const output = document.getElementById('tithi-output');
  const error = document.getElementById('tithi-error');
  for (let tithi = 1; tithi <= 30; tithi++) {
    number.add(new Option(tithiLabel(tithi), tithi));
  }
  for (const star of NAKSHATRAS_28) compare.add(new Option(star.name, star.id));
  instant.value = myanmarDateTime(new Date());

  function fields() {
    const manual = method.value === 'manual';
    number.closest('label').hidden = number.disabled = !manual;
    instant.closest('label').hidden = instant.disabled = manual;
  }

  function render() {
    error.textContent = '';
    try {
      const positions = method.value === 'auto' ? calculatePlanetaryPositions(myanmarInstant(instant.value)).positions : null;
      const selected = positions ? tithiNumber(positions) : Number(number.value);
      const compareStar = compare.value === '' ? positions?.moon.star28 : NAKSHATRAS_28[Number(compare.value)];
      output.innerHTML = renderTithiReading(selected, compareStar);
    } catch {
      output.replaceChildren();
      error.textContent = 'ရက်စွဲနှင့် အချိန်ကို ပြန်စစ်ပါ။';
    }
  }
  method.addEventListener('change', fields);
  form.addEventListener('submit', event => {
    event.preventDefault();
    render();
  });
  fields();
  render();

  document.getElementById('tithi-mapping').innerHTML = NAKSHATRAS_28.map(star => {
    const number = tithiByStar[star.id];
    return `<tr><th scope="row">${star.name}</th><td>${tithiLabel(number)}</td><td>${DIRECTIONS[star.dir].name}</td><td>${stable.has(star.id) ? 'တည်ငြိမ်ရင့်ကျက်' : ''}</td></tr>`;
  }).join('');
}
