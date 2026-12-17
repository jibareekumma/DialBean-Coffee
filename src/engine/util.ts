export const clamp = function (value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
};

export const formatRatio = function (doseGrams: number, yieldGrams: number): string {
  if (doseGrams <= 0) {
    return "1:1";
  }
  const text = (yieldGrams / doseGrams).toFixed(1).replace(/\.0$/, "");
  return `1:${text}`;
};

export const formatDuration = function (totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  if (safe >= 3600) {
    const hours = Math.floor(safe / 3600);
    const minutes = Math.round((safe % 3600) / 60);
    return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
  }
  if (safe >= 100) {
    const minutes = Math.floor(safe / 60);
    const seconds = safe % 60;
    return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  }
  return `${safe}s`;
};

export const formatClock = function (totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

export const hashString = function (value: string): number {
  let hash = 5381;
  for (let index = 0; index < value.length; index += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(index)) | 0;
  }
  return Math.abs(hash);
};

export const unique = function (values: readonly string[]): string[] {
  return Array.from(new Set(values));
};

export const joinList = function (values: readonly string[]): string {
  if (values.length === 0) {
    return "";
  }
  if (values.length === 1) {
    return values[0] ?? "";
  }
  const head = values.slice(0, -1).join(", ");
  const tail = values[values.length - 1] ?? "";
  return `${head} and ${tail}`;
};

export const makeId = function (prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${random}`;
};
