import assert from 'node:assert/strict';
import { test } from 'node:test';
import { change, exportCsv, finish, initialState, MAX_COUNT, progress, resetCounter, rounds, sessionsInRange, undoReset } from './model.mjs';

test('counter totals are independent and repeated increments have exact totals', () => {
  let state = initialState();
  for (let i = 0; i < 1000; i++) state = change(state, 'japa', 1);
  state = change(state, 'books', -1);
  state = change(state, 'pushups', 1);
  assert.deepEqual(state.counters.map((counter) => counter.total), [1000, 1, 0]);
});

test('a complete round fills the ring until the next increment', () => {
  assert.deepEqual([107, 108, 109, 216].map((total) => rounds(total, 108)), [0, 1, 1, 2]);
  assert.deepEqual([107, 108, 109, 216].map((total) => progress(total, 108)), [107 / 108, 1, 1 / 108, 1]);
  assert.equal(progress(10, null), 0);
});

test('undo restores the original counter plus new taps only once', () => {
  let state = resetCounter(change(initialState(), 'japa', 108), 'japa', 200);
  state = change({ ...state, activeId: 'books' }, 'japa', 2, 300);
  assert.equal(finish(state, 'japa', 'blocked', new Date(400)), state);
  const restored = undoReset(state, 'japa', 500);
  assert.equal(restored.counters[0].total, 110);
  assert.equal(restored.activeId, 'books');
  assert.equal(undoReset(restored, 'japa', 700), restored);
  assert.equal(undoReset(state, 'japa', 5200), state);
});

test('the count cap leaves room for undo', () => {
  const full = change(initialState(), 'japa', MAX_COUNT + 1);
  const reset = resetCounter(full, 'japa', 100);
  const attempted = change(reset, 'japa', 1, 200);
  assert.equal(full.counters[0].total, MAX_COUNT);
  assert.equal(attempted.counters[0].total, 0);
  assert.equal(undoReset(attempted, 'japa', 300).counters[0].total, MAX_COUNT);
});

test('finishing stores an immutable snapshot and deduplicates the operation', () => {
  const time = new Date(2026, 11, 15, 23, 59);
  const finished = finish(change(initialState(), 'japa', 108), 'japa', 'one', time);
  const next = change(finished, 'japa', 1);
  assert.equal(finished.counters[0].total, 0);
  assert.equal(finished.sessions[0].date, '2026-12-15');
  assert.equal(finished.sessions[0].target, 108);
  assert.equal(finish(next, 'japa', 'one'), next);
  assert.equal(sessionsInRange(finished.sessions, 'Today', 'all', new Date(2026, 11, 16)).length, 0);
  assert.equal(sessionsInRange(finished.sessions, 'Today', 'all', new Date(2026, 11, 14)).length, 0);
  assert.equal(sessionsInRange(finished.sessions, '7 days', 'japa', new Date(2026, 11, 16)).length, 1);
});

test('CSV escapes names, preserves Unicode and neutralizes spreadsheet formulas', () => {
  const csv = exportCsv([{ name: '=SUM("जय", 2)', date: '2026-01-01', total: 108, target: 108 }]);
  assert.match(csv, /"'=SUM\(""जय"", 2\)"/u);
  assert.match(csv, /"108","108","1"\r\n$/);
});
