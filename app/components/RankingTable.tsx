"use client";
import { NumberStats, THEORETICAL_PROB } from "../lib/statistics";

interface Props {
  stats: NumberStats[];
}

export default function RankingTable({ stats }: Props) {
  const sorted = [...stats].sort((a, b) => b.posteriorProb - a.posteriorProb);
  const theoreticalPct = (THEORETICAL_PROB * 100).toFixed(1);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-slate-200">
        <thead>
          <tr className="text-xs text-slate-400 border-b border-slate-700">
            <th className="py-2 text-left pl-2">順位</th>
            <th className="py-2 text-center">番号</th>
            <th className="py-2 text-right">回数</th>
            <th className="py-2 text-right">事後確率</th>
            <th className="py-2 text-right">95% CI下限</th>
            <th className="py-2 text-right">95% CI上限</th>
            <th className="py-2 text-center">判定</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((s, i) => (
            <tr
              key={s.number}
              className={`border-b border-slate-800 ${s.isHot ? "bg-yellow-900/30" : ""}`}
            >
              <td className="py-1.5 pl-2 text-slate-500">{i + 1}</td>
              <td className="py-1.5 text-center font-bold text-white">{s.number}</td>
              <td className="py-1.5 text-right">{s.count}</td>
              <td className="py-1.5 text-right">{(s.posteriorProb * 100).toFixed(2)}%</td>
              <td className={`py-1.5 text-right ${s.ciLower > THEORETICAL_PROB ? "text-yellow-400 font-bold" : ""}`}>
                {(s.ciLower * 100).toFixed(2)}%
              </td>
              <td className="py-1.5 text-right">{(s.ciUpper * 100).toFixed(2)}%</td>
              <td className="py-1.5 text-center">
                {s.isHot ? (
                  <span className="text-yellow-400 font-bold">激熱🔥</span>
                ) : s.ciUpper < THEORETICAL_PROB ? (
                  <span className="text-blue-400">冷え</span>
                ) : (
                  <span className="text-slate-500">普通</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-slate-500 mt-1 pl-2">理論値: {theoreticalPct}% / 番号 （95%CI下限 &gt; 理論値 = 激熱）</p>
    </div>
  );
}
