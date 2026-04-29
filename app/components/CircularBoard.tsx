"use client";
import type { NumberStats, AnalysisResult } from "../lib/statistics";

// 表示順: 1〜25の順列（統計ロジックの物理配置とは独立）
const DISPLAY_ORDER = Array.from({ length: 25 }, (_, i) => i + 1);

const W = 520;
const CX = W / 2;
const CY = W / 2;
const RING_R = 195;   // center of pocket ring
const POCKET_R = 21;  // pocket circle radius
const INNER_R = 135;  // center display circle radius

// サーマルカメラ風グラデーション: 青→シアン→緑→黄→赤
function thermalColor(score: number): string {
  const s = Math.max(0, Math.min(1, score));
  const stops: [number, number, number][] = [
    [30,  90,  220],  // 0.00 blue
    [20, 180,  210],  // 0.25 cyan
    [20, 190,   40],  // 0.50 green
    [230, 210,  20],  // 0.75 yellow
    [230,  30,  30],  // 1.00 red
  ];
  const t = s * (stops.length - 1);
  const i = Math.min(Math.floor(t), stops.length - 2);
  const f = t - i;
  const [r1, g1, b1] = stops[i];
  const [r2, g2, b2] = stops[i + 1];
  return `rgb(${Math.round(r1 + f * (r2 - r1))},${Math.round(g1 + f * (g2 - g1))},${Math.round(b1 + f * (b2 - b1))})`;
}

interface Props {
  result: AnalysisResult;
  lcdMap: Record<number, number | null>;
  selectedPocket: number | null;
  onTap: (n: number) => void;
}

export default function CircularBoard({ result, lcdMap, selectedPocket, onTap }: Props) {
  const statsMap: Record<number, NumberStats> = {};
  for (const s of result.stats) statsMap[s.number] = s;

  const { totalTrials, pValue, isSignificant, chiSquare } = result;
  const pDisplay = pValue < 0.001 ? "< 0.001" : pValue.toFixed(3);

  return (
    <div className="w-full flex justify-center">
      <svg
        viewBox={`0 0 ${W} ${W}`}
        width="100%"
        style={{ maxWidth: W, touchAction: "manipulation" }}
        className="select-none"
      >
        {/* ── リング背景 ── */}
        {/* 外周装飾リング */}
        <circle cx={CX} cy={CY} r={RING_R + POCKET_R + 10} fill="none" stroke="#1e293b" strokeWidth={2} />
        {/* 軌道リング */}
        <circle cx={CX} cy={CY} r={RING_R} fill="none" stroke="#0f172a" strokeWidth={POCKET_R * 2 + 6} />
        {/* ポケット間の区切り線 */}
        {DISPLAY_ORDER.map((_, i) => {
          const angle = (i / 25) * 2 * Math.PI - Math.PI / 2 - Math.PI / 25;
          const r1 = RING_R - POCKET_R - 2;
          const r2 = RING_R + POCKET_R + 2;
          return (
            <line
              key={`div-${i}`}
              x1={CX + r1 * Math.cos(angle)} y1={CY + r1 * Math.sin(angle)}
              x2={CX + r2 * Math.cos(angle)} y2={CY + r2 * Math.sin(angle)}
              stroke="#0f172a" strokeWidth={1.5}
            />
          );
        })}

        {/* ── 中央表示エリア ── */}
        <circle cx={CX} cy={CY} r={INNER_R} fill="#0f172a" stroke="#1e293b" strokeWidth={2} />
        {/* 中央の十字装飾 */}
        <circle cx={CX} cy={CY} r={INNER_R - 15} fill="none" stroke="#1e293b" strokeWidth={1} strokeDasharray="4 6" />

        {/* 試行回数 */}
        <text x={CX} y={CY - 42} textAnchor="middle" fill="#64748b" fontSize={11} fontFamily="sans-serif">試行回数</text>
        <text x={CX} y={CY - 14} textAnchor="middle" fill="white" fontSize={36} fontWeight="bold" fontFamily="monospace">{totalTrials}</text>

        {/* p値 */}
        <text x={CX} y={CY + 12} textAnchor="middle" fill="#64748b" fontSize={10} fontFamily="sans-serif">p値 (χ²={chiSquare.toFixed(1)})</text>
        <text
          x={CX} y={CY + 38}
          textAnchor="middle"
          fill={totalTrials === 0 ? "#475569" : pValue < 0.05 ? "#f87171" : "#86efac"}
          fontSize={26} fontWeight="bold" fontFamily="monospace"
        >
          {totalTrials === 0 ? "—" : pDisplay}
        </text>

        {/* 判定テキスト */}
        <text
          x={CX} y={CY + 58}
          textAnchor="middle"
          fill={isSignificant ? "#f87171" : totalTrials < 50 ? "#64748b" : "#86efac"}
          fontSize={10} fontFamily="sans-serif"
        >
          {totalTrials < 50 ? `あと${50 - totalTrials}回で判定` : isSignificant ? "⚠ 物理的な癖あり" : "✓ 正常"}
        </text>

        {/* ↻ ラベル */}
        <text x={CX} y={CY + 75} textAnchor="middle" fill="#334155" fontSize={9} fontFamily="sans-serif">↻ 時計回り</text>

        {/* ── ポケット ── */}
        {DISPLAY_ORDER.map((num, i) => {
          const angle = (i / 25) * 2 * Math.PI - Math.PI / 2;
          const px = CX + RING_R * Math.cos(angle);
          const py = CY + RING_R * Math.sin(angle);
          const stats = statsMap[num];
          const color = thermalColor(stats?.heatScore ?? 0);
          const isSelected = selectedPocket === num;
          const isHot = stats?.isHot ?? false;
          const lcdNum = lcdMap[num] ?? null;

          return (
            <g key={num} onClick={() => onTap(num)} style={{ cursor: "pointer" }}>
              {/* ホット番号グロー */}
              {isHot && (
                <circle cx={px} cy={py} r={POCKET_R + 8}
                  fill={color} opacity={0.25} />
              )}
              {/* 選択リング */}
              {isSelected && (
                <circle cx={px} cy={py} r={POCKET_R + 5}
                  fill="none" stroke="white" strokeWidth={2.5} opacity={0.9} />
              )}
              {/* ポケット本体 */}
              <circle
                cx={px} cy={py} r={POCKET_R}
                fill={color}
                stroke={isHot ? "#fbbf24" : "#0f172a"}
                strokeWidth={isHot ? 2.5 : 1}
              />
              {/* ポケット番号 */}
              <text
                x={px} y={py - 4}
                textAnchor="middle" dominantBaseline="auto"
                fill="white" fontSize={12} fontWeight="bold"
                fontFamily="monospace" pointerEvents="none"
              >{num}</text>
              {/* 入賞回数 */}
              <text
                x={px} y={py + 6}
                textAnchor="middle" fill="rgba(255,255,255,0.8)"
                fontSize={7} fontFamily="sans-serif" pointerEvents="none"
              >{stats?.count ?? 0}回</text>
              {/* 事後確率 */}
              <text
                x={px} y={py + 14}
                textAnchor="middle" fill="rgba(255,255,255,0.65)"
                fontSize={6.5} fontFamily="sans-serif" pointerEvents="none"
              >{((stats?.posteriorProb ?? 0.04) * 100).toFixed(1)}%</text>

              {/* 液晶番号バッジ */}
              {lcdNum != null && (
                <g>
                  <circle
                    cx={px + POCKET_R - 1} cy={py - POCKET_R + 1}
                    r={8.5} fill="#7c3aed" stroke="#e9d5ff" strokeWidth={1}
                  />
                  <text
                    x={px + POCKET_R - 1} y={py - POCKET_R + 4.5}
                    textAnchor="middle"
                    fill="white" fontSize={7} fontWeight="bold"
                    fontFamily="monospace" pointerEvents="none"
                  >{lcdNum}</text>
                </g>
              )}

              {/* 激熱バッジ */}
              {isHot && !isSelected && (
                <text
                  x={px} y={py - POCKET_R - 5}
                  textAnchor="middle" fill="#fbbf24"
                  fontSize={8} fontFamily="sans-serif" pointerEvents="none"
                >🔥</text>
              )}

              {/* タッチ領域拡大 */}
              <circle cx={px} cy={py} r={POCKET_R + 7} fill="transparent" />
            </g>
          );
        })}

        {/* 12時方向マーカー */}
        <polygon
          points={`${CX - 6},${CY - RING_R - POCKET_R - 14} ${CX + 6},${CY - RING_R - POCKET_R - 14} ${CX},${CY - RING_R - POCKET_R - 6}`}
          fill="#475569"
        />
      </svg>
    </div>
  );
}
