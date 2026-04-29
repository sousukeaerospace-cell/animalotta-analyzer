const STORAGE_KEY = "animalotta_counts";
const HISTORY_KEY = "animalotta_history";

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

export function clearAll(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(HISTORY_KEY);
}

function initCounts(): Record<number, number> {
  const c: Record<number, number> = {};
  for (let i = 1; i <= 25; i++) c[i] = 0;
  return c;
}

export function exportCSV(counts: Record<number, number>, history: number[]): void {
  const total = Object.values(counts).reduce((s, v) => s + v, 0);
  const rows = ["番号,出現回数,出現率(%)"];
  for (let i = 1; i <= 25; i++) {
    const cnt = counts[i] ?? 0;
    const rate = total > 0 ? ((cnt / total) * 100).toFixed(2) : "0.00";
    rows.push(`${i},${cnt},${rate}`);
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
