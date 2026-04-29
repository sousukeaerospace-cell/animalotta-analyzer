// アニマロッタ盤面の円状配置（時計回り）
export const BOARD_LAYOUT = [1, 15, 4, 18, 7, 21, 10, 24, 13, 2, 16, 5, 19, 8, 22, 11, 25, 14, 3, 17, 6, 20, 9, 23, 12];
export const NUM_POCKETS = 25;
export const THEORETICAL_PROB = 1 / NUM_POCKETS;

// カイ二乗分布のp値計算（自由度 df = 24 の近似）
// Wilson-Hilferty近似を使用
function chiSquaredPValue(chiSq: number, df: number): number {
  if (chiSq <= 0) return 1.0;
  // 正規近似（Wilson-Hilferty）
  const x = Math.pow(chiSq / df, 1 / 3);
  const mean = 1 - 2 / (9 * df);
  const variance = 2 / (9 * df);
  const z = (x - mean) / Math.sqrt(variance);
  return 1 - normalCDF(z);
}

// 標準正規分布のCDF（Abramowitz and Stegun近似）
function normalCDF(z: number): number {
  if (z < -6) return 0;
  if (z > 6) return 1;
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly =
    t * (0.319381530 +
    t * (-0.356563782 +
    t * (1.781477937 +
    t * (-1.821255978 +
    t * 1.330274429))));
  const pdf = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
  const cdf = 1 - pdf * poly;
  return z >= 0 ? cdf : 1 - cdf;
}

// Wilson スコアによる95%信頼区間
function wilsonCI(count: number, n: number): { lower: number; upper: number } {
  if (n === 0) return { lower: 0, upper: 1 };
  const z = 1.96;
  const p = count / n;
  const denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denom;
  return { lower: Math.max(0, center - margin), upper: Math.min(1, center + margin) };
}

// 隣接番号を盤面配列から取得
function getNeighbors(num: number): [number, number] {
  const idx = BOARD_LAYOUT.indexOf(num);
  const left = BOARD_LAYOUT[(idx - 1 + NUM_POCKETS) % NUM_POCKETS];
  const right = BOARD_LAYOUT[(idx + 1) % NUM_POCKETS];
  return [left, right];
}

export interface NumberStats {
  number: number;
  count: number;
  observedProb: number;
  posteriorProb: number;    // ベイズ事後確率（隣接重み付き）
  ciLower: number;
  ciUpper: number;
  isHot: boolean;           // 95% CI下限 > 理論値
  heatScore: number;        // ヒートマップ用スコア [0,1]
  neighbors: [number, number];
}

export interface AnalysisResult {
  totalTrials: number;
  chiSquare: number;
  pValue: number;
  isSignificant: boolean;   // p < 0.05
  stats: NumberStats[];
}

export function analyze(counts: Record<number, number>): AnalysisResult {
  const totalTrials = Object.values(counts).reduce((s, v) => s + v, 0);

  // カイ二乗値
  let chiSquare = 0;
  if (totalTrials > 0) {
    const expected = totalTrials * THEORETICAL_PROB;
    for (let i = 1; i <= NUM_POCKETS; i++) {
      const observed = counts[i] ?? 0;
      chiSquare += Math.pow(observed - expected, 2) / expected;
    }
  }

  const pValue = chiSquaredPValue(chiSquare, NUM_POCKETS - 1);
  const isSignificant = pValue < 0.05 && totalTrials >= 50;

  // ベイズ更新：ディリクレ事前分布（α=1 均一）→ 事後は count + 1
  // 隣接重み付け：隣に入った分の20%を自番号に加算
  const NEIGHBOR_WEIGHT = 0.20;

  // まず隣接加算量を計算
  const adjacentBonus: Record<number, number> = {};
  for (let i = 1; i <= NUM_POCKETS; i++) adjacentBonus[i] = 0;
  for (let i = 1; i <= NUM_POCKETS; i++) {
    const cnt = counts[i] ?? 0;
    const [l, r] = getNeighbors(i);
    adjacentBonus[l] += cnt * NEIGHBOR_WEIGHT;
    adjacentBonus[r] += cnt * NEIGHBOR_WEIGHT;
  }

  // 事後確率の正規化用合計
  const posteriorRaw: Record<number, number> = {};
  let posteriorSum = 0;
  for (let i = 1; i <= NUM_POCKETS; i++) {
    const raw = (counts[i] ?? 0) + adjacentBonus[i] + 1; // +1: ディリクレ事前
    posteriorRaw[i] = raw;
    posteriorSum += raw;
  }

  const stats: NumberStats[] = [];
  let maxPosterior = 0;
  let minPosterior = Infinity;

  const tempStats: Array<{ number: number; posteriorProb: number; ci: { lower: number; upper: number }; count: number }> = [];
  for (let i = 1; i <= NUM_POCKETS; i++) {
    const count = counts[i] ?? 0;
    const posteriorProb = posteriorRaw[i] / posteriorSum;
    const ci = wilsonCI(count, totalTrials);
    tempStats.push({ number: i, posteriorProb, ci, count });
    if (posteriorProb > maxPosterior) maxPosterior = posteriorProb;
    if (posteriorProb < minPosterior) minPosterior = posteriorProb;
  }

  const range = maxPosterior - minPosterior || 1;

  for (const t of tempStats) {
    const [l, r] = getNeighbors(t.number);
    stats.push({
      number: t.number,
      count: t.count,
      observedProb: totalTrials > 0 ? t.count / totalTrials : THEORETICAL_PROB,
      posteriorProb: t.posteriorProb,
      ciLower: t.ci.lower,
      ciUpper: t.ci.upper,
      isHot: totalTrials >= 30 && t.ci.lower > THEORETICAL_PROB,
      heatScore: (t.posteriorProb - minPosterior) / range,
      neighbors: [l, r],
    });
  }

  return { totalTrials, chiSquare, pValue, isSignificant, stats };
}
