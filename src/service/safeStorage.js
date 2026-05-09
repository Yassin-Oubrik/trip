/**
 * Safe localStorage wrapper — handles quota exceeded, private browsing,
 * corrupted data, and SSR environments without crashing.
 */

const isStorageAvailable = () => {
  try {
    const testKey = "__amudux_storage_test__";
    localStorage.setItem(testKey, "1");
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
};

const storageAvailable = isStorageAvailable();

/**
 * Safely read and parse JSON from localStorage.
 * Returns `fallback` on any failure (missing, corrupt, quota, private mode).
 */
export const safeGet = (key, fallback = null) => {
  if (!storageAvailable) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
};

/**
 * Safely write a JSON value to localStorage.
 * Returns true on success, false on failure.
 */
export const safeSet = (key, value) => {
  if (!storageAvailable) return false;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    // Quota exceeded — try to clear old caches and retry once
    if (error?.name === "QuotaExceededError" || error?.code === 22) {
      try {
        localStorage.removeItem("amudux_weather_cache_v1");
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
};

/**
 * Safely remove a key from localStorage.
 */
export const safeRemove = (key) => {
  if (!storageAvailable) return;
  try {
    localStorage.removeItem(key);
  } catch {
    // Silently fail
  }
};
