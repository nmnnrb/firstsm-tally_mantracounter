const key = 'japa-daily-state-v1';

export async function readState() {
  const saved = localStorage.getItem(key);
  return saved === null ? null : JSON.parse(saved);
}

export async function writeState(state) {
  localStorage.setItem(key, JSON.stringify(state));
}
