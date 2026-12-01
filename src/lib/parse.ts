import { ALLERGENS, AllergenKey } from './allergens';

export type Reaction = 'none' | 'mild' | 'severe';

export type Parsed = {
  allergens: AllergenKey[];
  amount: string;
  reaction: Reaction;
  /** The words that triggered the reaction guess, so the parent can see why. */
  reactionCue: string;
};

const NUT_BUTTER = /\b(peanut|almond|cashew|sunflower|seed|nut|hazelnut|walnut|pecan)\s+butter\b/;
const DAIRY_WORD = /\b(milk|yogurt|yoghurt|cheese|kefir|dairy|cream|ricotta|paneer)\b/;

// Serious symptoms that can signal anaphylaxis. Matching any of these shows the emergency banner.
const SEVERE = /\b(swell\w*|swollen|breath\w*|wheez\w*|throat|floppy|limp|pale|blue lips|faint\w*|unresponsive|(?:vomit\w*|threw up|throwing up|sick) (?:again|twice|repeatedly|several times|multiple times|\d+ times|three times))\b/;
const MILD = /\b(rash\w*|hive\w*|red\w*|spots?|itch\w*|blotch\w*|eczema|flare\w*|vomit\w*|sick|threw up|diarrh\w*|fuss\w*|sneez\w*)\b/;
const NONE = /\b(no reaction|no issues|no problems?|all fine|fine|loved|happy|nothing)\b/;

const AMOUNT =
  /\b(\d+(?:\.\d+)?|½|¼|¾|half an?|half|a quarter|quarter|a|an|one|two|three|four|a few|some|a little)\s*(?:of an?\s*)?(teaspoons?|tsp|tablespoons?|tbsp|grams?|g|oz|ounces?|bites?|spoonfuls?|pieces?|slices?|cups?)\b/;

/** Turn a free-text or dictated sentence into a structured entry. Never throws. */
export function parseEntry(input: string): Parsed {
  const text = ' ' + input.toLowerCase().replace(/[^\p{L}\p{N}½¼¾\s.'-]/gu, ' ') + ' ';
  let rest = text;
  const found: AllergenKey[] = [];

  // Longest keywords first so "peanut butter" is consumed before "butter".
  const pairs = ALLERGENS.flatMap((a) => a.words.map((w) => ({ key: a.key, w }))).sort(
    (x, y) => y.w.length - x.w.length,
  );
  for (const { key, w } of pairs) {
    const re = new RegExp(`\\b${w}\\b`);
    if (re.test(rest)) {
      if (!found.includes(key)) found.push(key);
      rest = rest.replace(new RegExp(`\\b${w}\\b`, 'g'), ' ');
    }
  }
  // "almond butter" alone is not dairy.
  if (NUT_BUTTER.test(text) && !DAIRY_WORD.test(text)) {
    const i = found.indexOf('milk');
    if (i >= 0) found.splice(i, 1);
  }

  const am = text.match(AMOUNT);
  // Bare "a"/"an" with a unit is only useful when the unit is a measure, not "a bite of" vs "an egg".
  const amount = am ? am[0].trim() : '';

  let reaction: Reaction = 'none';
  let reactionCue = '';
  const severe = text.match(SEVERE);
  const mild = text.match(MILD);
  if (severe) {
    reaction = 'severe';
    reactionCue = severe[0];
  } else if (mild && !/\bno (rash|hives|redness|spots|reaction)\b/.test(text)) {
    reaction = 'mild';
    reactionCue = mild[0];
  } else if (NONE.test(text)) {
    reactionCue = '';
  }

  return { allergens: found, amount, reaction, reactionCue };
}
