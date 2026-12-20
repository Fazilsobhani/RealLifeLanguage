import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { loadJSON, saveJSON } from '../services/storage';
import { type Action, type AppState, dayKey, initialState, migrateState, reducer } from './model';

const STORAGE_KEY = 'reallifelanguage:state';

type ContextValue = { state: AppState; dispatch: React.Dispatch<Action>; ready: boolean };

const AppStateContext = createContext<ContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [ready, setReady] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    loadJSON(STORAGE_KEY).then(stored => {
      dispatch({ type: 'hydrate', state: migrateState(stored) });
      hydrated.current = true;
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (hydrated.current) saveJSON(STORAGE_KEY, state);
  }, [state]);

  const value = useMemo(() => ({ state, dispatch, ready }), [state, ready]);
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}

/** Adds XP to today's total. */
export function useEarnXp() {
  const { dispatch } = useAppState();
  return useCallback((amount: number) => dispatch({ type: 'earnXp', amount, day: dayKey() }), [dispatch]);
}
