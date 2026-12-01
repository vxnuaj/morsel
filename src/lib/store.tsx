import { useSQLiteContext } from 'expo-sqlite';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import type { AllergenKey } from './allergens';
import * as Db from './db';

type State = {
  loaded: boolean;
  child: Db.Child | null;
  entries: Db.Entry[];
  plan: Db.Plan;
  emergencyNumber: string;
};

type Store = State & {
  saveChild: (c: Db.Child) => Promise<void>;
  addEntry: (e: Db.NewEntry) => Promise<void>;
  deleteEntry: (id: number) => Promise<void>;
  setPlan: (k: AllergenKey, perWeek: number) => Promise<void>;
  setEmergencyNumber: (n: string) => Promise<void>;
  loadExample: () => Promise<void>;
  wipe: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [state, setState] = useState<State>({ loaded: false, child: null, entries: [], plan: {}, emergencyNumber: '911' });

  const refresh = useCallback(async () => {
    const s = await Db.loadAll(db);
    setState({ loaded: true, ...s });
  }, [db]);

  useEffect(() => {
    let live = true;
    Db.loadAll(db).then((s) => {
      if (live) setState({ loaded: true, ...s });
    });
    return () => {
      live = false;
    };
  }, [db]);

  const store = useMemo<Store>(() => {
    const run =
      <A extends unknown[]>(fn: (...a: A) => Promise<unknown>) =>
      async (...a: A) => {
        await fn(...a);
        await refresh();
      };
    return {
      ...state,
      saveChild: run((c: Db.Child) => Db.saveChild(db, c)),
      addEntry: run((e: Db.NewEntry) => Db.addEntry(db, e)),
      deleteEntry: run((id: number) => Db.deleteEntry(db, id)),
      setPlan: run((k: AllergenKey, n: number) => Db.setPlan(db, k, n)),
      setEmergencyNumber: run((n: string) => Db.setSetting(db, 'emergencyNumber', n)),
      loadExample: run(() => Db.loadExample(db)),
      wipe: run(() => Db.wipe(db)),
    };
  }, [state, db, refresh]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
