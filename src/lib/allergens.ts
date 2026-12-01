export type AllergenKey =
  | 'milk'
  | 'egg'
  | 'peanut'
  | 'tree'
  | 'soy'
  | 'wheat'
  | 'fish'
  | 'shell'
  | 'sesame';

export type Allergen = {
  key: AllergenKey;
  name: string;
  /** Words that indicate this allergen in a spoken or typed entry. */
  words: string[];
  /** Common baby-safe first forms, shown as hints only. */
  firstForms: string[];
};

export const ALLERGENS: Allergen[] = [
  {
    key: 'milk',
    name: 'Milk',
    words: ['milk', 'yogurt', 'yoghurt', 'cheese', 'kefir', 'dairy', 'ricotta', 'cream', 'butter', 'paneer', 'cottage cheese'],
    firstForms: ['plain full-fat yogurt', 'ricotta', 'baked cheese'],
  },
  {
    key: 'egg',
    name: 'Egg',
    words: ['egg', 'eggs', 'omelet', 'omelette', 'scrambled', 'frittata'],
    firstForms: ['well-cooked scrambled egg', 'hard-boiled egg mashed', 'egg muffin'],
  },
  {
    key: 'peanut',
    name: 'Peanut',
    words: ['peanut', 'peanuts', 'peanut butter', 'peanut powder', 'bamba'],
    firstForms: ['smooth peanut butter thinned in purée', 'peanut powder in oatmeal', 'peanut puffs softened'],
  },
  {
    key: 'tree',
    name: 'Tree nuts',
    words: ['almond', 'almonds', 'cashew', 'cashews', 'walnut', 'walnuts', 'pecan', 'hazelnut', 'pistachio', 'macadamia', 'tree nut', 'tree nuts'],
    firstForms: ['smooth almond butter thinned', 'ground cashew in porridge', 'walnut flour in baking'],
  },
  {
    key: 'soy',
    name: 'Soy',
    words: ['soy', 'soya', 'tofu', 'edamame', 'tempeh', 'miso'],
    firstForms: ['soft tofu', 'soy yogurt', 'mashed edamame'],
  },
  {
    key: 'wheat',
    name: 'Wheat',
    words: ['wheat', 'bread', 'toast', 'pasta', 'couscous', 'cracker', 'crackers', 'noodles', 'pancake', 'pancakes', 'weetabix'],
    firstForms: ['toast fingers', 'soft pasta', 'wheat cereal'],
  },
  {
    key: 'fish',
    name: 'Fish',
    words: ['fish', 'salmon', 'cod', 'tuna', 'sardine', 'sardines', 'trout', 'haddock', 'tilapia'],
    firstForms: ['flaked baked salmon', 'cod cake', 'mashed sardine'],
  },
  {
    key: 'shell',
    name: 'Shellfish',
    words: ['shrimp', 'prawn', 'prawns', 'crab', 'lobster', 'shellfish', 'scallop', 'scallops'],
    firstForms: ['finely chopped cooked shrimp', 'crab cake'],
  },
  {
    key: 'sesame',
    name: 'Sesame',
    words: ['sesame', 'tahini', 'hummus', 'houmous'],
    firstForms: ['tahini thinned in purée', 'hummus'],
  },
];

export const byKey = (k: string) => ALLERGENS.find((a) => a.key === k);
export const nameOf = (k: string) => byKey(k)?.name ?? k;
