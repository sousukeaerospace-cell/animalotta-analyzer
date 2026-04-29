const STORAGE_KEY = "animalotta_counts";
const HISTORY_KEY = "animalotta_history";
const LCD_MAP_KEY = "animalotta_lcdmap";

export function loadCounts(): Record<number, number> {
  if (typeof window === "undefined") return initCounts();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : initCounts();
  } catch {
    return initCounts();
  }
}

export function saveCounts(counts: Record<number, number>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
}

export function loadHistory(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: number[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function loadLcdMap(): Record<number, number | null> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LCD_MAP_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveLcdMap(map: Record<number, number | null>): void {
  localStorage.setItem(LCD_MAP_KEY, JSON.stringify(map));
}

export function clearAll(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(HISTORY_KEY);
  localStorage.removeItem(LCD_MAP_KEY);
}

function initCounts(): Record<number, number> {
  const c: Record<number, number> = {};
  for (let i = 1; i <= 25; i++) c[i] = 0;
  return c;
}

export function exportCSV(
  counts: Record<number, number>,
  history: number[],
  lcdMap: Record<number, number | null>
): void {
  const total = Object.values(counts).reduce((s, v) => s + v, 0);
  const rows = ["物理ポケット番号,出現回数,出現率(%),液晶番号メモ"];
  for (let i = 1; i <= 25; i++) {
    const cnt = counts[i] ?? 0;
    const rate = total > 0 ? ((cnt / total) * 100).toFixed(2) : "0.00";
    const lcd = lcdMap[i] != null ? String(lcdMap[i]) : "";
    rows.push(`${i},${cnt},${rate},${lcd}`);
  }
  rows.push("");
  rows.push("入力履歴（新→古）");
  rows.push(history.slice().reverse().join(","));

  const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `animalotta_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
