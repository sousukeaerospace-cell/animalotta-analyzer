"use client";
import { useState, useEffect } from "react";
import { X, Target } from "lucide-react";
import type { NumberStats } from "../lib/statistics";
import { THEORETICAL_PROB } from "../lib/statistics";

interface Props {
  pocket: NumberStats | null;
  lcdNum: number | null;
  onLcdChange: (pocket: number, lcd: number | null) => void;
  onClose: () => void;
}

export default function PocketDetailPanel({ pocket, lcdNum, onLcdChange, onClose }: Props) {
  const [inputVal, setInputVal] = useState("");

  useEffect(() => {
    setInputVal(lcdNum != null ? String(lcdNum) : "");
  }, [pocket?.number, lcdNum]);

  if (!pocket) return null;

  function handleSubmit() {
    if (!pocket) return;
    const n = parseInt(inputVal, 10);
    if (n >= 1 && n <= 25) onLcdChange(pocket.number, n);
    else if (inputVal.trim() === "") onLcdChange(pocket.number, null);
  }

  const ciOk = pocket.ciLower > THEORETICAL_PROB;

  return (
    <div className="bg-slate-800 border border-slate-600 rounded-2xl p-4 relative animate-in fade-in slide-in-from-bottom-2 duration-200">
      <button
        onClick={onClose}
        className="absolute top-3 right-3 text-slate-500 hover:text-white transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex gap-4 items-start">
        {/* ポケット番号バッジ */}
        <div className="flex flex-col items-center bg-slate-700 rounded-xl px-4 py-3 min-w-[72px] shrink-0">
          <span className="text-3xl font-bold font-mono text-white leading-none">{pocket.number}</span>
          <span className="text-xs text-slate-400 mt-1">ポケット</span>
          {pocket.isHot && <span className="text-xs text-yellow-400 font-bold mt-1.5">激熱🔥</span>}
        </div>

        <div className="flex-1 space-y-3 text-sm min-w-0">
          {/* 統計数値 */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-slate-700/60 rounded-lg p-2 text-center">
              <p className="text-xs text-slate-400">入賞回数</p>
              <p className="font-bold text-white text-lg leading-none mt-0.5">{pocket.count}</p>
            </div>
            <div className="bg-slate-700/60 rounded-lg p-2 text-center">
              <p className="text-xs text-slate-400">事後確率</p>
              <p className="font-bold text-white text-lg leading-none mt-0.5">{(pocket.posteriorProb * 100).toFixed(1)}%</p>
            </div>
            <div className={`rounded-lg p-2 text-center ${ciOk ? "bg-yellow-900/40 border border-yellow-700" : "bg-slate-700/60"}`}>
              <p className="text-xs text-slate-400">95% CI下限</p>
              <p className={`font-bold text-lg leading-none mt-0.5 ${ciOk ? "text-yellow-400" : "text-white"}`}>
                {(pocket.ciLower * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          {/* 物理隣接 */}
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>物理隣接:</span>
            <span className="bg-slate-700 text-white rounded px-2 py-0.5 font-mono">← {pocket.neighbors[0]}番</span>
            <span className="bg-slate-700 text-white rounded px-2 py-0.5 font-mono">{pocket.neighbors[1]}番 →</span>
          </div>

          {/* 液晶番号メモ */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 shrink-0">液晶番号:</span>
            <input
              type="number"
              min={1}
              max={25}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onBlur={handleSubmit}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="1〜25"
              className="w-20 bg-slate-700 border border-slate-600 rounded-lg px-2.5 py-1 text-white text-sm font-mono focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
            />
            <span className="text-xs text-slate-500">← 今この場所の液晶</span>
          </div>

          {/* ベット推奨 */}
          {lcdNum != null && pocket.isHot && (
            <div className="flex items-start gap-2 bg-gradient-to-r from-yellow-900/60 to-amber-900/40 border border-yellow-600 rounded-xl px-3 py-2.5">
              <Target className="w-4 h-4 text-yellow-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-yellow-300 font-bold text-sm">液晶 {lcdNum}番 にベット！</p>
                <p className="text-yellow-500 text-xs mt-0.5">
                  隣エリアも要チェック: {pocket.neighbors[0]}番・{pocket.neighbors[1]}番ポケット
                </p>
              </div>
            </div>
          )}

          {lcdNum != null && !pocket.isHot && (
            <p className="text-slate-500 text-xs">
              液晶 {lcdNum} をメモ済み。まだデータ不足または偏りなし（CI下限 ≤ 4%）
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
