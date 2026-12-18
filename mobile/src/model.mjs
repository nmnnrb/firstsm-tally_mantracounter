export const MAX_COUNT = 999_999_999;
export const UNDO_MS = 5000;
export const colors = ['saffron', 'teal', 'violet', 'rose'];

export function initialState() {
  return {
    counters: [
      { id: 'japa', name: 'Morning Japa', total: 0, target: 108, color: 'saffron' },
      { id: 'pushups', name: 'Pushups', total: 0, target: 50, color: 'teal' },
      { id: 'books', name: 'Books Read', total: 0, target: null, color: 'violet' },
    ],
    activeId: 'japa',
    sessions: [],
    pending: {},
    favorites: [],
    settings: { theme: 'system', tapFeedback: true, targetFeedback: true, volumeKeys: false, keepAwake: false, reducedMotion: false },
  };
}

export function localDate(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0')).join('-');
}

export function rounds(total, target) {
  return target ? Math.floor(total / target) : 0;
}

export function progress(total, target) {
  if (!target || !total) return 0;
  return (total % target || target) / target;
}

export function change(state, id, delta, now = Date.now()) {
  const reset = state.pending[id];
  const reserved = reset?.expires > now ? reset.previous : 0;
  return {
    ...state,
    counters: state.counters.map((counter) => counter.id === id
      ? { ...counter, total: Math.max(0, Math.min(MAX_COUNT - reserved, counter.total + delta)) }
      : counter),
  };
}

export function resetCounter(state, id, now = Date.now()) {
  const current = state.counters.find((counter) => counter.id === id);
  if (!current?.total || state.pending[id]?.expires > now) return state;
  return {
    ...state,
    counters: state.counters.map((counter) => counter.id === id ? { ...counter, total: 0 } : counter),
    pending: { ...state.pending, [id]: { previous: current.total, expires: now + UNDO_MS } },
  };
}

export function undoReset(state, id, now = Date.now()) {
  const reset = state.pending[id];
  if (!reset || reset.expires <= now) return state;
  const pending = { ...state.pending };
  delete pending[id];
  return change({ ...state, pending }, id, reset.previous, now);
}

export function finish(state, id, sessionId, now = new Date()) {
  const current = state.counters.find((counter) => counter.id === id);
  if (!current?.total || state.pending[id]?.expires > now.getTime()
      || state.sessions.some((session) => session.id === sessionId)) return state;
  return {
    ...state,
    counters: state.counters.map((counter) => counter.id === id ? { ...counter, total: 0 } : counter),
    sessions: [{
      id: sessionId,
      counterId: id,
      name: current.name,
      total: current.total,
      target: current.target,
      finishedAt: now.toISOString(),
      date: localDate(now),
    }, ...state.sessions],
  };
}

export function sessionsInRange(sessions, filter, counterId, now = new Date()) {
  const cutoff = new Date(now);
  if (filter === '7 days') cutoff.setDate(cutoff.getDate() - 6);
  const start = localDate(cutoff);
  const end = localDate(now);
  return sessions.filter((session) => (filter === 'All time' || (session.date >= start && session.date <= end))
    && (counterId === 'all' || counterId === session.counterId));
}

export function exportCsv(sessions) {
  const quote = (value) => {
    const cell = String(value ?? '');
    const safe = /^[\s]*[=+\-@]|^[\t\r\n]/u.test(cell) ? "'" + cell : cell;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  return '\uFEFF' + [
    ['Counter', 'Local date', 'Finished UTC', 'Repetitions', 'Target', 'Completed rounds'],
    ...sessions.map((s) => [s.name, s.date, s.finishedAt, s.total, s.target, rounds(s.total, s.target)]),
  ].map((row) => row.map(quote).join(',')).join('\r\n') + '\r\n';
}
