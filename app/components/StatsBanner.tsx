"use client";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { AnalysisResult } from "../lib/statistics";

interface Props {
  result: AnalysisResult;
}

export default function StatsBanner({ result }: Props) {
  const { totalTrials, chiSquare, pValue, isSignificant } = result;
  const pDisplay = pValue < 0.001 ? "< 0.001" : pValue.toFixed(3);

  return (
    <div
      className={`rounded-2xl p-4 flex flex-wrap gap-4 items-center justify-between border-2 ${
        isSignificant
          ? "bg-red-950 border-red-500 text-red-100"
          : "bg-slate-800 border-slate-600 text-slate-100"
      }`}
    >
      <div className="flex items-center gap-3">
        {isSignificant ? (
          <AlertTriangle className="w-8 h-8 text-red-400 shrink-0" />
        ) : (
          <CheckCircle className="w-8 h-8 text-green-400 shrink-0" />
        )}
        <div>
          <p className="text-sm opacity-70">検定結果</p>
          <p className={`text-lg font-bold ${isSignificant ? "text-red-300" : "text-green-300"}`}>
            {totalTrials < 50
              ? "データ不足（50回以上必要）"
              : isSignificant
              ? "⚠ 統計的に有意な偏り（筐体の癖）を検出"
              : "正常（有意な偏りなし）"}
          </p>
        </div>
      </div>

      <div className="flex gap-6 text-center">
        <div>
          <p className="text-xs opacity-60">試行回数</p>
          <p className="text-2xl font-bold">{totalTrials}</p>
        </div>
        <div>
          <p className="text-xs opacity-60">χ²値</p>
          <p className="text-2xl font-bold">{chiSquare.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs opacity-60">p値</p>
          <p className={`text-2xl font-bold ${pValue < 0.05 ? "text-red-400" : "text-green-400"}`}>
            {totalTrials === 0 ? "—" : pDisplay}
          </p>
        </div>
        <div>
          <p className="text-xs opacity-60">有意水準</p>
          <p className="text-2xl font-bold">0.05</p>
        </div>
      </div>
    </div>
  );
}
