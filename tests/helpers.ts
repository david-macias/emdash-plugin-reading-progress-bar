/**
 * Test helpers: an in-memory PluginContext stand-in for the settings slice
 * the plugin:install hook uses. Backed by a Map, plus a log recorder.
 */

export interface FakeCtx {
  settingsStore: Map<string, unknown>;
  logLines: Array<{ level: string; message: string }>;
  settings: {
    get: <T>(key: string) => Promise<T | null>;
    set: (key: string, value: unknown) => Promise<void>;
  };
  log: {
    debug: (message: string) => void;
    info: (message: string) => void;
    warn: (message: string, cause?: unknown) => void;
    error: (message: string) => void;
  };
}

export function makeCtx(options: { settings?: Record<string, unknown> } = {}): FakeCtx {
  const settingsStore = new Map<string, unknown>(Object.entries(options.settings ?? {}));
  const logLines: Array<{ level: string; message: string }> = [];
  const log = {
    debug: (message: string) => logLines.push({ level: "debug", message }),
    info: (message: string) => logLines.push({ level: "info", message }),
    warn: (message: string) => logLines.push({ level: "warn", message }),
    error: (message: string) => logLines.push({ level: "error", message }),
  };
  return {
    settingsStore,
    logLines,
    settings: {
      get: async <T,>(key: string): Promise<T | null> =>
        (settingsStore.has(key) ? (settingsStore.get(key) as T) : null),
      set: async (key: string, value: unknown) => {
        settingsStore.set(key, value);
      },
    },
    log,
  };
}
