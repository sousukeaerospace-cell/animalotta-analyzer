"use client";
import { NumberStats } from "../lib/statistics";

interface Props {
  stats: NumberStats;
  onTap: (n: number) => void;
}

// heatScore [0,1] → CSS color (blue→yellow→red)
function heatColor(score: number, isHot: boolean): string {
  // cold: blue, warm: yellow, hot: red
  const r = Math.round(30 + score * 225);
  const g = Math.round(80 - score * 30);
  const b = Math.round(255 - score * 240);
  return `rgb(${r},${g},${b})`;
}

export default function HeatButton({ stats, onTap }: Props) {
  const { number, count, posteriorProb, heatScore, isHot, ciLower, ciUpper } = stats;
  const bg = heatColor(heatScore, isHot);
  const textColor = heatScore > 0.5 ? "#fff" : "#1e1b4b";
  const pct = (posteriorProb * 100).toFixed(1);

  return (
    <button
      onClick={() => onTap(number)}
      title={`95%CI: [${(ciLower * 100).toFixed(1)}%, ${(ciUpper * 100).toFixed(1)}%]`}
      className="relative flex flex-col items-center justify-center rounded-xl border-2 transition-all active:scale-95 select-none"
      style={{
        backgroundColor: bg,
        borderColor: isHot ? "#fbbf24" : "rgba(255,255,255,0.15)",
        boxShadow: isHot ? "0 0 12px 3px rgba(251,191,36,0.6)" : undefined,
        color: textColor,
        minWidth: 52,
        minHeight: 64,
      }}
    >
      {isHot && (
        <span className="absolute -top-1.5 -right-1.5 text-[9px] bg-yellow-400 text-black font-bold rounded-full px-1">激熱</span>
      )}
      <span className="text-lg font-bold leading-none">{number}</span>
      <span className="text-[10px] opacity-80 leading-none mt-0.5">{count}回</span>
      <span className="text-[10px] font-semibold leading-none">{pct}%</span>
    </button>
  );
}
