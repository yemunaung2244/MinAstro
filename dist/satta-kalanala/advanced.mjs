import { NAKSHATRAS_28, DIRECTIONS } from './satta-data.mjs';
import { calculatePlanetaryPositions, myanmarDateTime, myanmarInstant } from './ephemeris.mjs';

// Each row lists the right, opposite, and left targets from the supplied table.
const targets = [
  [17, 10, 3], [16, 9, 2], [1, 22, 15], [0, 21, 14], [27, 20, 13],
  [26, 19, 12], [25, 18, 11], [24, 17, 10], [23, 16, 9],
  [8, 1, 22], [7, 0, 21], [6, 27, 20], [5, 26, 19], [4, 25, 18],
  [3, 24, 17], [2, 23, 16], [15, 8, 1], [14, 7, 0], [13, 6, 27],
  [12, 5, 26], [11, 4, 25], [10, 3, 24], [9, 2, 23], [22, 15, 8],
  [21, 14, 7], [20, 13, 6], [19, 12, 5], [18, 11, 4]
];

const physicalRight = new Set([0, 1, 9, 10, 11, 12, 13, 14, 15, 23, 24, 25, 26, 27]);
const crossingStars = { 7: 'east', 0: 'south', 16: 'west', 12: 'north' };
const jupiterStars = new Set([7, 0, 16, 12, 27, 22, 4, 23]);
const travel = {
  east: 'အရှေ့၊ အရှေ့တောင်',
  south: 'တောင်၊ အနောက်တောင်',
  west: 'အနောက်၊ အနောက်မြောက်',
  north: 'မြောက်၊ အရှေ့မြောက်'
};

export function advancedRelations(id) {
  const right = physicalRight.has(id) ? 'ရုပ်' : 'စိတ်';
  return targets[id].map((target, index) => ({
    star: NAKSHATRAS_28[target],
    kind: ['လက်ယာ', 'သမသတ်', 'လက်ဝဲ'][index],
    barrier: [right, 'ရုပ်နှင့် စိတ်', right === 'ရုပ်' ? 'စိတ်' : 'ရုပ်'][index]
  }));
}

const first = 126;
const step = 38;
const last = first + step * 6;
const edge = 38;

function point(star) {
  const slot = first + star.line * step;
  return {
    top: [slot, first - edge], bottom: [slot, last + edge],
    left: [first - edge, slot], right: [last + edge, slot]
  }[star.side];
}

export function renderChakraChart(id, relations, tithi = null) {
  const line = ([x1, y1], [x2, y2], css = '') =>
    `<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" class="${css}"/>`;
  const lattice = [];
  for (let row = 0; row < 7; row++) {
    const y = first + row * step;
    lattice.push(line([first - edge, y], [last + edge, y]));
    for (let col = 0; col < 7; col++) {
      const x = first + col * step;
      if (!row) lattice.push(line([x, first - edge], [x, last + edge]));
      if (row < 6 && col < 6) {
        lattice.push(line([x, y], [x + step, y + step]), line([x + step, y], [x, y + step]));
      }
      if (row === 0 || row === 6) {
        const outerY = y + (row === 0 ? -edge : edge);
        if (col > 0) lattice.push(line([x, outerY], [x - step, y]));
        if (col < 6) lattice.push(line([x, outerY], [x + step, y]));
      }
      if (col === 0 || col === 6) {
        const outerX = x + (col === 0 ? -edge : edge);
        if (row > 0) lattice.push(line([outerX, y], [x, y - step]));
        if (row < 6) lattice.push(line([outerX, y], [x, y + step]));
      }
    }
  }
  const origin = id === null ? null : point(NAKSHATRAS_28[id]);
  const highlights = relations.map(({ star }, index) => line(origin, point(star), `advanced-ray ray-${index}`));
  const labels = NAKSHATRAS_28.map(star => {
    const [x, y] = point(star);
    const selected = star.id === id;
    const related = relations.some(relation => relation.star.id === star.id);
    const side = star.side === 'left' || star.side === 'right';
    const lx = side ? x + (star.side === 'left' ? -7 : 7) : x;
    const ly = side ? y + 3 : y + (star.side === 'top' ? -8 : 8);
    const anchor = star.side === 'left' || star.side === 'bottom' ? 'end' : 'start';
    const rotation = side ? '' : `transform="rotate(-90 ${lx} ${ly})"`;
    return `<g class="${selected ? 'selected-star' : related ? 'related-star' : ''}">
      <circle cx="${x}" cy="${y}" r="${selected ? 5 : 3}"/>
      <text x="${lx}" y="${ly}" text-anchor="${anchor}" ${rotation}>${tithi ? tithi.labels[star.id] : star.short}</text>
    </g>`;
  });
  return `<svg class="advanced-chart" viewBox="0 0 480 480" role="img" aria-label="${tithi ? 'တီထိ ၃၀ လုံး စက်ပုံ' : 'ရုပ်နှင့် စိတ်မျဉ်းပါ နက္ခတ်အထွင်းစက်'}">
    <g class="advanced-lattice">${lattice.join('')}</g>
    ${tithi ? '' : line([73, 73], [407, 407], 'barrier mental')}
    ${line([407, 73], [73, 407], 'barrier physical')}
    ${highlights.join('')}${labels.join('')}
    ${tithi ? `<g class="barrier-labels">
      <text x="414" y="65" class="${tithi.selected === 1 ? 'active-tithi' : ''}">၁</text>
      <text x="65" y="424" text-anchor="end" class="${tithi.selected === 16 ? 'active-tithi' : ''}">၁၆</text>
    </g>` : `<g class="barrier-labels">
      <text x="68" y="68" text-anchor="end">စိတ်</text><text x="412" y="68">ရုပ်</text>
      <text x="68" y="421" text-anchor="end">ရုပ်</text><text x="412" y="421">စိတ်</text>
    </g>
    `}
    <g class="advanced-compass">
      <text x="240" y="21" text-anchor="middle">အရှေ့</text><text x="240" y="466" text-anchor="middle">အနောက်</text>
      <text x="15" y="240" transform="rotate(-90 15 240)" text-anchor="middle">မြောက်</text>
      <text x="465" y="240" transform="rotate(90 465 240)" text-anchor="middle">တောင်</text>
    </g>
  </svg>`;
}

export function renderAdvancedReading(selected, positions, comparison = '', motion = '') {
  const relations = advancedRelations(selected.id);
  const paired = comparison === '' ? null : relations.find(item => item.star.id === Number(comparison));
  const crossing = crossingStars[selected.id];
  const weights = motion === 'retrograde' ? ['အားကြီး', 'အလယ်အလတ်', 'အားနည်း'] : ['အားနည်း', 'အလယ်အလတ်', 'အားကြီး'];
  return `
    <article class="entry">
      <h3>${selected.name} · ${DIRECTIONS[selected.dir].name}</h3>
      ${renderChakraChart(selected.id, relations)}
      <div class="table-scroll"><table class="data-table">
        <thead><tr><th scope="col">အထွင်း</th><th scope="col">နက္ခတ်</th><th scope="col">ပရိယဒဏ္ဍ</th>${motion ? '<th scope="col">ဂြိုဟ်အထွင်းအား</th>' : ''}</tr></thead>
        <tbody>${relations.map(({ star, kind, barrier }, index) => `<tr><th scope="row">${kind}</th><td>${star.name}</td><td>${barrier}</td>${motion ? `<td>${weights[index]}</td>` : ''}</tr>`).join('')}</tbody>
      </table></div>
      ${comparison === '' ? '' : `<p class="reading-box">${paired ? `${paired.star.name} · ${paired.kind} အထွင်း · ${paired.barrier} ပရိယဒဏ္ဍ` : 'ရွေးထားသော နက္ခတ်နှစ်လုံးတွင် ဤစက်အရ တိုက်ရိုက်အထွင်း မတွေ့ပါ။'}</p>`}
    </article>
    <article class="entry">
      <h3>ပရိယဒဏ္ဍအရ ခရီးအရပ်</h3>
      <p>ဤနက္ခတ်ကို အခြေခံလျှင် ကျမ်းပါ အရပ်တွဲမှာ <strong>${travel[selected.dir]}</strong> ဖြစ်ပါတယ်။</p>
      ${crossing ? `<p>စန်းဤနက္ခတ်စီးချိန်တွင် ${DIRECTIONS[crossing].name}သို့ ပရိယဒဏ္ဍကျော်သွားနိုင်သည်ဟု ကျမ်းတွင် ဖော်ပြထားပါတယ်။</p>` : ''}
      ${positions ? `<p>ကြာသပတေး · ${positions.jupiter.star28.name} · ${jupiterStars.has(positions.jupiter.idx28) ? 'ကျမ်းပါ ပရိယဒဏ္ဍနှစ်ခု ကင်းလွတ်နက္ခတ် ၈ လုံးတွင် ပါဝင်' : 'ကျမ်းပါ ကင်းလွတ်နက္ခတ် ၈ လုံး စာရင်းပြင်ပ'}</p>` : ''}
    </article>`;
}

export function initAdvanced() {
  const form = document.getElementById('advanced-form');
  const { basis, star, instant, comparison, motion } = form.elements;
  const output = document.getElementById('advanced-output');
  const error = document.getElementById('advanced-error');
  for (const item of NAKSHATRAS_28) {
    star.add(new Option(item.name, item.id));
    comparison.add(new Option(item.name, item.id));
  }
  star.value = '4';
  instant.value = myanmarDateTime(new Date());

  function updateFields() {
    const manual = basis.value === 'manual';
    star.closest('label').hidden = star.disabled = !manual;
    instant.closest('label').hidden = instant.disabled = manual;
  }

  function render() {
    error.textContent = '';
    try {
      const positions = basis.value === 'manual' ? null : calculatePlanetaryPositions(myanmarInstant(instant.value)).positions;
      const selected = positions ? positions[basis.value].star28 : NAKSHATRAS_28[Number(star.value)];
      output.innerHTML = renderAdvancedReading(selected, positions, comparison.value, motion.value);
    } catch {
      output.replaceChildren();
      error.textContent = 'ရက်စွဲနှင့် အချိန်ကို ပြန်စစ်ပါ။';
    }
  }

  basis.addEventListener('change', updateFields);
  form.addEventListener('submit', event => {
    event.preventDefault();
    render();
  });
  updateFields();
  render();
}
