export type Listener = () => void;

export interface PersistedStore<T> {
  get: () => T;
  set: (next: T) => void;
  update: (updater: (previous: T) => T) => void;
  subscribe: (listener: Listener) => () => void;
  reset: () => void;
}

export const isRecord = function (value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

export const createPersistedStore = function <T>(
  key: string,
  createDefault: () => T,
  parse: (raw: unknown) => T | null
): PersistedStore<T> {
  const listeners = new Set<Listener>();

  const read = function (): T {
    try {
      const text = window.localStorage.getItem(key);
      if (text === null) {
        return createDefault();
      }
      const parsed = parse(JSON.parse(text) as unknown);
      return parsed ?? createDefault();
    } catch {
      return createDefault();
    }
  };

  let current: T = read();

  const write = function (value: T): void {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      return;
    }
  };

  const notify = function (): void {
    listeners.forEach((listener) => listener());
  };

  if (window.localStorage.getItem(key) === null) {
    write(current);
  }

  window.addEventListener("storage", (event) => {
    if (event.key === key) {
      current = read();
      notify();
    }
  });

  const set = function (next: T): void {
    current = next;
    write(next);
    notify();
  };

  return {
    get: () => current,
    set,
    update: (updater) => set(updater(current)),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    reset: () => set(createDefault()),
  };
};
