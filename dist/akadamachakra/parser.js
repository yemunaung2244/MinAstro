// မြန်မာစာလုံးနှင့် ဘာသာစကားအလိုက် အ က ဍ မ စက် အက္ခရာ ခွဲခြမ်းစိတ်ဖြာစနစ်
import { LETTER_BY_ID } from './data.js';

const CONSONANT_TO_ID = {
  'က': 'r1_1',
  'ခ': 'r2_1',
  'ဂ': 'r3_1',
  'ဃ': 'r4_1',
  'င': 'r5_1',
  'စ': 'r6_1',
  'ဆ': 'r7_1',
  'ဇ': 'r8_1',
  'ဈ': 'r9_1',
  'ဉ': 'r10_1',
  'ည': 'r10_1',
  'ဋ': 'r11_1',
  'ဌ': 'r12_1',
  'ဍ': 'r1_2',
  'ဎ': 'r2_2',
  'ဏ': 'r3_2',
  'တ': 'r4_2',
  'ထ': 'r5_2',
  'ဒ': 'r6_2',
  'ဓ': 'r7_2',
  'န': 'r8_2',
  'ပ': 'r9_2',
  'ဖ': 'r10_2',
  'ဗ': 'r11_2',
  'ဘ': 'r12_2',
  'မ': 'r1_3',
  'ယ': 'r2_3',
  'ရ': 'r3_3',
  'လ': 'r4_3',
  'ဠ': 'r4_3',
  'ဝ': 'r5_3',
  'သ': 'r8_3',
  'ဿ': 'r8_3',
  'ဟ': 'r9_3',
  'ၐ': 'r6_3',
  'ၑ': 'r7_3',
};

const INDEP_VOWEL_TO_ID = {
  'ဣ': 'r3_0', // အိ
  'ဤ': 'r4_0', // အီ
  'ဥ': 'r5_0', // ဥ
  'ဦ': 'r6_0', // ဥူ
  'ဧ': 'r7_0', // အေ
  'ဩ': 'r9_0', // အို
  'ဪ': 'r10_0', // အောင်ဝ်
};

// English / Latin letter mapping (per book note: a, e, i, o, u = အ, အေ, အိ, အို, ဥ)
const LATIN_TO_ID = {
  a: 'r1_0',  // အ
  e: 'r7_0',  // အေ (ဧ)
  i: 'r3_0',  // အိ
  o: 'r9_0',  // အို (ဩ)
  u: 'r5_0',  // ဥ
  k: 'r1_1',  // က
  c: 'r1_1',  // က
  q: 'r1_1',  // က
  g: 'r3_1',  // ဂ
  j: 'r8_1',  // ဇ
  t: 'r4_2',  // တ
  d: 'r6_2',  // ဒ
  n: 'r8_2',  // န
  p: 'r9_2',  // ပ
  f: 'r10_2', // ဖ
  b: 'r11_2', // ဗ
  m: 'r1_3',  // မ
  y: 'r2_3',  // ယ
  r: 'r3_3',  // ရ
  l: 'r4_3',  // လ
  v: 'r5_3',  // ဝ
  w: 'r5_3',  // ဝ
  s: 'r8_3',  // သ
  z: 'r8_3',  // သ
  h: 'r9_3',  // ဟ
  x: 'r10_3', // (ချ)
};

function isMyanmarConsonant(ch) {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (code >= 0x1000 && code <= 0x1021) || code === 0x103F || code === 0x1050 || code === 0x1051;
}

function isMyanmarIndepVowel(ch) {
  return Boolean(ch && INDEP_VOWEL_TO_ID[ch]);
}

function isMyanmarCombining(ch) {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (code >= 0x102B && code <= 0x103E) || (code >= 0x1056 && code <= 0x1059);
}

/**
 * Determine the Akadamachakra letter ID for a single Myanmar syllable.
 */
function classifyMyanmarSyllable(syl) {
  if (!syl) return null;

  // Special explicit book tokens
  if (syl.startsWith('ဂရှ')) return 'r6_3';
  if (syl.startsWith('ပရှ')) return 'r7_3';

  const first = syl[0];

  // Independent vowels (ဣ ဤ ဥ ဦ ဧ ဩ ဪ)
  if (INDEP_VOWEL_TO_ID[first]) {
    // Special case: ဥူ
    if (first === 'ဥ' && syl.includes('\u1030')) return 'r6_0';
    return INDEP_VOWEL_TO_ID[first];
  }

  // Vowel 'အ' (U+1021) + vowel signs
  if (first === 'အ') {
    const hasE = syl.includes('\u1031'); // ေ
    const hasAA = syl.includes('\u102C') || syl.includes('\u102B'); // ာ / ါ
    const hasI = syl.includes('\u102D'); // ိ
    const hasII = syl.includes('\u102E'); // ီ
    const hasU = syl.includes('\u102F'); // ု
    const hasUU = syl.includes('\u1030'); // ူ
    const hasAI = syl.includes('\u1032'); // ဲ
    const hasAnusvara = syl.includes('\u1036'); // ံ
    const hasVisarga = syl.includes('\u1038'); // း
    const hasAsat = syl.includes('\u103A'); // ်

    // အောင် / အော် / အော / အောင်ဝ် -> အောင်ဝ် (r10_0)
    if (hasE && hasAA) return 'r10_0';
    // အို / အို့ / အိုး -> အို (r9_0)
    if (hasI && hasU) return 'r9_0';
    // အား -> အား (r12_0)
    if (hasAA && hasVisarga && !hasAsat) return 'r12_0';
    // အံ -> အံ (r11_0)
    if (hasAnusvara) return 'r11_0';
    // အဲ -> အဲ (r8_0)
    if (hasAI) return 'r8_0';
    // အေ -> အေ (r7_0)
    if (hasE) return 'r7_0';
    // အူ -> ဥူ (r6_0)
    if (hasUU) return 'r6_0';
    // အု -> ဥ (r5_0)
    if (hasU && !hasI) return 'r5_0';
    // အီ -> အီ (r4_0)
    if (hasII) return 'r4_0';
    // အိ -> အိ (r3_0)
    if (hasI) return 'r3_0';
    // အာ -> အာ (r2_0)
    if (hasAA && !hasAsat) return 'r2_0';
    // Plain အ (including အက်, အင်, အတ်, etc.)
    return 'r1_0';
  }

  // Consonant + medials special clusters in Akadamachakra:
  // ရှ (ရ + ှ U+103E) -> ဂရှ (r6_3)
  if (first === 'ရ' && syl.includes('\u103E')) return 'r6_3';
  // ချ (ခ + ျ U+103B) -> (ချ) (r10_3)
  if (first === 'ခ' && syl.includes('\u103B')) return 'r10_3';
  // တြ (တ + ြ U+103C) -> (တြ) (r11_3)
  if (first === 'တ' && syl.includes('\u103C')) return 'r11_3';
  // ဂျ (ဂ + ျ U+103B) -> (ဂျ) (r12_3)
  if (first === 'ဂ' && syl.includes('\u103B')) return 'r12_3';

  return CONSONANT_TO_ID[first] || null;
}

/**
 * Segment a Myanmar text run into phonological syllables.
 * Handles kinzi (င်္), stacked consonants (pat-sint ္), medials, vowels, and finals (asat ်).
 * Verified against:
 *   မင်းနိုင် -> ["မင်း", "နိုင်"]
 *   နက္ခတ်မှတ်စု -> ["နက်", "ခတ်", "မှတ်", "စု"] (actual slices: ["နက္", "ခတ်", "မှတ်", "စု"])
 *   တနင်္ဂနွေ -> ["တ", "နင်္", "ဂ", "နွေ"]
 *   နှင်းဆီပန်း -> ["နှင်း", "ဆီ", "ပန်း"]
 */
function segmentMyanmarRun(text) {
  const chars = Array.from(text);
  const syllables = [];
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    if (!isMyanmarConsonant(ch) && !isMyanmarIndepVowel(ch)) {
      i++;
      continue;
    }

    let syl = ch;
    i++;

    // Consume combining marks belonging to onset (medials, vowel signs, anusvara, tone marks, etc.)
    // Stop before a new consonant unless that consonant is a final (followed by asat ် or virama ္)
    while (i < chars.length) {
      const c = chars[i];

      // Combining mark directly on current syllable (except virama ္ which stacks next consonant)
      if (isMyanmarCombining(c) && c !== '\u1039') {
        syl += c;
        i++;
        continue;
      }

      // Check for kinzi: င + ် + ္ (c === 'င' && chars[i+1] === '\u103A' && chars[i+2] === '\u1039')
      // Kinzi is the final 'င' of the CURRENT syllable; the consonant after ္ starts the NEXT syllable!
      if (c === 'င' && chars[i + 1] === '\u103A' && chars[i + 2] === '\u1039') {
        syl += c + chars[i + 1] + chars[i + 2];
        i += 3;
        break;
      }

      // Check for final consonant with asat: C + ် (optionally followed by tone marks ့ း)
      // Make sure it's NOT a kinzi (already handled above) and NOT followed by ္
      if (isMyanmarConsonant(c) && chars[i + 1] === '\u103A' && chars[i + 2] !== '\u1039') {
        syl += c + chars[i + 1];
        i += 2;
        while (i < chars.length && (chars[i] === '\u1037' || chars[i] === '\u1038')) {
          syl += chars[i];
          i++;
        }
        break;
      }

      // Check for pat-sint (stacked consonant): C + ္ + NextC
      // In Burmese (e.g. နက္ခတ်, ဗြိစ္ဆာ, ကုမ္ဘ), the first C with ္ acts as coda of current syllable,
      // and NextC starts the NEXT syllable!
      if (isMyanmarConsonant(c) && chars[i + 1] === '\u1039') {
        syl += c + chars[i + 1];
        i += 2;
        break;
      }

      // Otherwise, next char starts a new syllable (or is punctuation/whitespace)
      break;
    }

    syllables.push(syl);
  }

  return syllables;
}

/**
 * Parse any input string (Myanmar or English/Latin) into an array of Akadamachakra tokens.
 * Each token has: { raw, letterId, letter, value, rashiIndex, rashiName, rashiShort, element, colorText, colorSwatch }
 */
export function parseNameToTokens(input) {
  const clean = String(input || '').trim();
  if (!clean) return [];

  const tokens = [];
  // Split into contiguous runs of Myanmar characters vs Latin letters
  const runRegex = /[\u1000-\u109F]+|[A-Za-z]+/g;
  let match;

  while ((match = runRegex.exec(clean)) !== null) {
    const run = match[0];
    if (/^[\u1000-\u109F]+$/.test(run)) {
      const syls = segmentMyanmarRun(run);
      for (const syl of syls) {
        const letterId = classifyMyanmarSyllable(syl);
        if (letterId && LETTER_BY_ID[letterId]) {
          tokens.push({
            raw: syl,
            letterId,
            ...LETTER_BY_ID[letterId],
          });
        }
      }
    } else {
      // Latin / English run — each letter mapped individually (e.g., XAU -> X, A, U)
      for (const ch of run) {
        const lower = ch.toLowerCase();
        const letterId = LATIN_TO_ID[lower];
        if (letterId && LETTER_BY_ID[letterId]) {
          tokens.push({
            raw: ch,
            letterId,
            ...LETTER_BY_ID[letterId],
          });
        }
      }
    }
  }

  return tokens;
}

/**
 * Rebuild a token list applying any manual letterId overrides by index.
 */
export function applyOverrides(tokens, overrides = {}) {
  return tokens.map((tok, idx) => {
    const overrideId = overrides[idx];
    if (overrideId && LETTER_BY_ID[overrideId]) {
      return {
        raw: tok.raw,
        letterId: overrideId,
        ...LETTER_BY_ID[overrideId],
        overridden: overrideId !== tok.letterId,
      };
    }
    return tok;
  });
}
