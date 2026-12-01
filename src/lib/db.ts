import type { SQLiteDatabase } from 'expo-sqlite';

import type { AllergenKey } from './allergens';
import { daysAgo } from './dates';
import type { Reaction } from './parse';

export type Child = { name: string; dob: string };

export type Entry = {
  id: number;
  date: string;
  text: string;
  allergens: AllergenKey[];
  amount: string;
  reaction: Reaction;
  createdAt: string;
};

export type NewEntry = Omit<Entry, 'id' | 'createdAt'>;

/** Times per week the allergist asked to keep each allergen in the diet. Missing = no plan. */
export type Plan = Partial<Record<AllergenKey, number>>;

const VERSION = 1;

export async function migrate(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((row?.user_version ?? 0) >= VERSION) return;
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS child (id INTEGER PRIMARY KEY CHECK (id = 1), name TEXT NOT NULL, dob TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS entry (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      text TEXT NOT NULL,
      allergens TEXT NOT NULL,
      amount TEXT NOT NULL DEFAULT '',
      reaction TEXT NOT NULL DEFAULT 'none',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS entry_date ON entry(date);
    CREATE TABLE IF NOT EXISTS plan (allergen TEXT PRIMARY KEY, per_week INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS setting (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    PRAGMA user_version = ${VERSION};
  `);
}

type EntryRow = {
  id: number;
  date: string;
  text: string;
  allergens: string;
  amount: string;
  reaction: Reaction;
  created_at: string;
};

export async function loadAll(db: SQLiteDatabase) {
  const child = await db.getFirstAsync<Child>('SELECT name, dob FROM child WHERE id = 1');
  const rows = await db.getAllAsync<EntryRow>('SELECT * FROM entry ORDER BY date DESC, id DESC');
  const planRows = await db.getAllAsync<{ allergen: AllergenKey; per_week: number }>('SELECT * FROM plan');
  const settingRows = await db.getAllAsync<{ key: string; value: string }>('SELECT * FROM setting');
  const plan: Plan = {};
  for (const p of planRows) plan[p.allergen] = p.per_week;
  const settings = Object.fromEntries(settingRows.map((s) => [s.key, s.value]));
  return {
    child: child ?? null,
    entries: rows.map(
      (r): Entry => ({
        id: r.id,
        date: r.date,
        text: r.text,
        allergens: (r.allergens ? r.allergens.split(',') : []) as AllergenKey[],
        amount: r.amount,
        reaction: r.reaction,
        createdAt: r.created_at,
      }),
    ),
    plan,
    emergencyNumber: settings.emergencyNumber ?? '911',
  };
}

export const saveChild = (db: SQLiteDatabase, c: Child) =>
  db.runAsync('INSERT OR REPLACE INTO child (id, name, dob) VALUES (1, ?, ?)', c.name, c.dob);

export const addEntry = (db: SQLiteDatabase, e: NewEntry) =>
  db.runAsync(
    'INSERT INTO entry (date, text, allergens, amount, reaction, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    e.date,
    e.text,
    e.allergens.join(','),
    e.amount,
    e.reaction,
    new Date().toISOString(),
  );

export const deleteEntry = (db: SQLiteDatabase, id: number) => db.runAsync('DELETE FROM entry WHERE id = ?', id);

export const setPlan = (db: SQLiteDatabase, k: AllergenKey, perWeek: number) =>
  perWeek > 0
    ? db.runAsync('INSERT OR REPLACE INTO plan (allergen, per_week) VALUES (?, ?)', k, perWeek)
    : db.runAsync('DELETE FROM plan WHERE allergen = ?', k);

export const setSetting = (db: SQLiteDatabase, key: string, value: string) =>
  db.runAsync('INSERT OR REPLACE INTO setting (key, value) VALUES (?, ?)', key, value);

export const wipe = (db: SQLiteDatabase) =>
  db.execAsync('DELETE FROM entry; DELETE FROM plan; DELETE FROM child; DELETE FROM setting;');

/** Two weeks of plausible entries so a new user can see the app working. Marked in the text. */
export async function loadExample(db: SQLiteDatabase) {
  const seed: [number, AllergenKey[], string, Reaction][] = [
    [13, ['peanut'], '¼ tsp peanut powder in oatmeal', 'none'],
    [11, ['peanut'], '½ tsp peanut butter thinned in banana', 'none'],
    [10, ['milk'], '2 tbsp plain yogurt', 'none'],
    [9, ['egg'], '1 tbsp well-cooked scrambled egg', 'none'],
    [8, ['peanut'], '½ tsp peanut butter in oatmeal', 'none'],
    [7, ['milk'], 'yogurt with pear', 'none'],
    [6, ['egg', 'wheat'], 'egg on toast, a few red spots around the mouth', 'mild'],
    [5, ['peanut'], '1 tsp peanut butter', 'none'],
    [4, ['milk'], 'yogurt', 'none'],
    [3, ['wheat'], 'toast fingers', 'none'],
    [2, ['peanut'], '1 tsp peanut butter', 'none'],
    [2, ['sesame'], '1 tsp tahini in sweet potato', 'none'],
    [1, ['milk'], 'ricotta on toast', 'none'],
    [0, ['fish'], 'flaked salmon', 'none'],
  ];
  await db.withTransactionAsync(async () => {
    for (const [d, allergens, text, reaction] of seed) {
      await addEntry(db, { date: daysAgo(d), allergens, text: `${text} (example)`, amount: '', reaction });
    }
    await setPlan(db, 'peanut', 3);
    await setPlan(db, 'egg', 2);
  });
}
