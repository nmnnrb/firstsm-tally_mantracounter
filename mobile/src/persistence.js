import { useCallback, useRef, useState } from 'react';
import { initialState } from './model.mjs';
import { readState, writeState } from './storage';

export function usePersistence() {
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const current = useRef(null);
  const writing = useRef(false);
  const dirty = useRef(false);
  const blocked = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const saved = await readState();
      if (saved && (!Array.isArray(saved.counters) || !saved.counters.length || !Array.isArray(saved.sessions))) {
        throw new Error('Invalid saved practice');
      }
      const defaults = initialState();
      current.current = saved ? { ...defaults, ...saved, settings: { ...defaults.settings, ...saved.settings } } : defaults;
      setState(current.current);
    } catch {
      setError('read');
    } finally {
      setLoading(false);
    }
  }, []);

  const flush = useCallback(async () => {
    if (writing.current) return;
    writing.current = true;
    try {
      while (dirty.current) {
        dirty.current = false;
        await writeState(current.current);
      }
      blocked.current = false;
      setError(null);
    } catch {
      dirty.current = true;
      blocked.current = true;
      setError('write');
    } finally {
      writing.current = false;
    }
  }, []);

  const update = useCallback((apply) => {
    if (!current.current || blocked.current) return null;
    const next = apply(current.current);
    if (next === current.current) return null;
    current.current = next;
    setState(next);
    dirty.current = true;
    void flush();
    return next;
  }, [flush]);

  return { state, update, error, loading, load, retry: flush, current };
}
