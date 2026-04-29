"use client";
import { AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { AnalysisResult } from "../lib/statistics";

interface Props {
  result: AnalysisResult;
}

export default function StatsBanner({ result }: Props) {
  const { totalTrials, chiSquare, pValue, isSignificant } = result;
  const pDisplay = pValue < 0.001 ? "< 0.001" : pValue.toFixed(3);
  const insufficient = totalTrials < 50;

  return (
    <div
      className={`rounded-2xl px-4 py-3 flex flex-wrap gap-3 items-center justify-between border ${
        isSignificant
          ? "bg-red-950/80 border-red-600 text-red-100"
          : insufficient
          ? "bg-slate-800/80 border-slate-700 text-slate-300"
          : "bg-emerald-950/60 border-emerald-700 text-emerald-100"
      }`}
    >
      <div className="flex items-center gap-2.5">
        {insufficient ? (
          <Clock className="w-6 h-6 text-slate-400 shrink-0" />
        ) : isSignificant ? (
          <AlertTriangle className="w-6 h-6 text-red-400 shrink-0" />
        ) : (
          <CheckCircle className="w-6 h-6 text-emerald-400 shrink-0" />
        )}
        <div>
          <p className="text-[11px] opacity-60">カイ二乗適合度検定</p>
          <p className={`text-sm font-bold ${isSignificant ? "text-red-300" : insufficient ? "text-slate-400" : "text-emerald-300"}`}>
            {insufficient
              ? `データ収集中 — あと${50 - totalTrials}回で検定有効`
              : isSignificant
              ? "⚠ 物理的な癖あり（有意な偏りを検出）"
              : "✓ 正常 — 有意な偏りなし"}
          </p>
        </div>
      </div>

      <div className="flex gap-4 text-center">
        <div>
          <p className="text-[10px] opacity-50">試行回数</p>
          <p className="text-xl font-bold font-mono">{totalTrials}</p>
        </div>
        <div>
          <p className="text-[10px] opacity-50">χ² 値</p>
          <p className="text-xl font-bold font-mono">{chiSquare.toFixed(1)}</p>
        </div>
        <div>
          <p className="text-[10px] opacity-50">p 値</p>
          <p className={`text-xl font-bold font-mono ${pValue < 0.05 ? "text-red-400" : "text-emerald-400"}`}>
            {totalTrials === 0 ? "—" : pDisplay}
          </p>
        </div>
        <div>
          <p className="text-[10px] opacity-50">閾値</p>
          <p className="text-xl font-bold font-mono">0.05</p>
        </div>
      </div>
    </div>
  );
}
