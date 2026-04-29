"use client";
import { NumberStats, THEORETICAL_PROB } from "../lib/statistics";

interface Props {
  stats: NumberStats[];
  lcdMap: Record<number, number | null>;
  onSelect: (n: number) => void;
}

export default function RankingTable({ stats, lcdMap, onSelect }: Props) {
  const sorted = [...stats].sort((a, b) => b.posteriorProb - a.posteriorProb);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-slate-200">
        <thead>
          <tr className="text-xs text-slate-400 border-b border-slate-700">
            <th className="py-2 text-left pl-2">順位</th>
            <th className="py-2 text-center">ポケット</th>
            <th className="py-2 text-center">液晶</th>
            <th className="py-2 text-right">回数</th>
            <th className="py-2 text-right">事後確率</th>
            <th className="py-2 text-right">CI下限</th>
            <th className="py-2 text-center">判定</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((s, i) => (
            <tr
              key={s.number}
              className={`border-b border-slate-800 cursor-pointer hover:bg-slate-700/40 transition-colors ${
                s.isHot ? "bg-yellow-900/20" : ""
              }`}
              onClick={() => onSelect(s.number)}
            >
              <td className="py-1.5 pl-2 text-slate-500 text-xs">{i + 1}</td>
              <td className="py-1.5 text-center font-bold font-mono text-white">{s.number}</td>
              <td className="py-1.5 text-center">
                {lcdMap[s.number] != null ? (
                  <span className="bg-purple-800 text-purple-200 rounded px-1.5 py-0.5 text-xs font-mono">
                    {lcdMap[s.number]}
                  </span>
                ) : (
                  <span className="text-slate-600 text-xs">—</span>
                )}
              </td>
              <td className="py-1.5 text-right font-mono">{s.count}</td>
              <td className="py-1.5 text-right font-mono">{(s.posteriorProb * 100).toFixed(2)}%</td>
              <td className={`py-1.5 text-right font-mono ${s.ciLower > THEORETICAL_PROB ? "text-yellow-400 font-bold" : ""}`}>
                {(s.ciLower * 100).toFixed(1)}%
              </td>
              <td className="py-1.5 text-center">
                {s.isHot ? (
                  <span className="text-yellow-400 font-bold text-xs">激熱🔥</span>
                ) : s.ciUpper < THEORETICAL_PROB ? (
                  <span className="text-blue-400 text-xs">冷</span>
                ) : (
                  <span className="text-slate-600 text-xs">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-slate-600 mt-1 pl-2">理論値 4.0% / 隣接20%重み付きベイズ事後確率 / クリックで詳細</p>
    </div>
  );
}
