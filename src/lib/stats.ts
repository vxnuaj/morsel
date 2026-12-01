import { ALLERGENS, AllergenKey } from './allergens';
import { daysAgo, daysBetween, localISO } from './dates';
import type { Entry, Plan } from './db';

export type Day = '' | 'on' | 'mild' | 'severe';
export type Status = 'not' | 'intro' | 'regular' | 'flag';

export type AllergenStats = {
  key: AllergenKey;
  entries: Entry[]; // oldest first
  days: Day[]; // last 14 days, oldest first
  recent: number;
  first: string | null;
  last: string | null;
  gap: number | null; // days since last exposure
  reactions: Entry[];
  status: Status;
  perWeek: number | undefined;
  /** True when a plan exists and the gap is longer than the plan allows. */
  due: boolean;
};

export const STATUS_LABEL: Record<Status, string> = {
  not: 'Not yet',
  intro: 'Introduced',
  regular: 'Regular',
  flag: 'Reaction noted',
};

export function allergenStats(entries: Entry[], plan: Plan, key: AllergenKey): AllergenStats {
  const es = entries.filter((e) => e.allergens.includes(key)).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const days: Day[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = daysAgo(i);
    const hit = es.filter((e) => e.date === d);
    days.push(
      !hit.length ? '' : hit.some((e) => e.reaction === 'severe') ? 'severe' : hit.some((e) => e.reaction === 'mild') ? 'mild' : 'on',
    );
  }
  const recent = days.filter(Boolean).length;
  const first = es[0]?.date ?? null;
  const last = es[es.length - 1]?.date ?? null;
  const gap = last ? daysBetween(last, localISO()) : null;
  const reactions = es.filter((e) => e.reaction !== 'none');
  const perWeek = plan[key];
  let status: Status = 'not';
  if (reactions.length) status = 'flag';
  else if (perWeek ? recent >= perWeek * 2 : recent >= 4) status = 'regular';
  else if (es.length) status = 'intro';
  const due = !!perWeek && gap !== null && gap >= Math.ceil(7 / perWeek) && !reactions.some((r) => r.reaction === 'severe');
  return { key, entries: es, days, recent, first, last, gap, reactions, status, perWeek, due };
}

export const allStats = (entries: Entry[], plan: Plan) => ALLERGENS.map((a) => allergenStats(entries, plan, a.key));
