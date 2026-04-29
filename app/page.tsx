"use client";

import { useEffect, useState, useCallback } from "react";
import { RotateCcw, Download, Undo2, Info } from "lucide-react";
import { analyze, AnalysisResult, NumberStats } from "./lib/statistics";
import { loadCounts, saveCounts, loadHistory, saveHistory, clearAll, exportCSV } from "./lib/storage";
import StatsBanner from "./components/StatsBanner";
import BoardView from "./components/BoardView";
import RankingTable from "./components/RankingTable";

const INIT_COUNTS = (): Record<number, number> => {
  const c: Record<number, number> = {};
  for (let i = 1; i <= 25; i++) c[i] = 0;
  return c;
};

export default function Home() {
  const [counts, setCounts] = useState<Record<number, number>>(INIT_COUNTS());
  const [history, setHistory] = useState<number[]>([]);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [showRanking, setShowRanking] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [flash, setFlash] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const c = loadCounts();
    const h = loadHistory();
    setCounts(c);
    setHistory(h);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    setResult(analyze(counts));
    saveCounts(counts);
  }, [counts, mounted]);

  useEffect(() => {
    if (!mounted) return;
    saveHistory(history);
  }, [history, mounted]);

  const handleTap = useCallback((n: number) => {
    setCounts((prev) => ({ ...prev, [n]: (prev[n] ?? 0) + 1 }));
    setHistory((prev) => [n, ...prev]);
    setFlash(n);
    setTimeout(() => setFlash(null), 400);
  }, []);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const last = history[0];
    setCounts((prev) => ({ ...prev, [last]: Math.max(0, (prev[last] ?? 0) - 1) }));
    setHistory((prev) => prev.slice(1));
  }, [history]);

  const handleReset = useCallback(() => {
    if (!confirm("全データをリセットしますか？")) return;
    clearAll();
    setCounts(INIT_COUNTS());
    setHistory([]);
  }, []);

  const handleExport = useCallback(() => {
    exportCSV(counts, history);
  }, [counts, history]);

  if (!mounted || !result) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        読み込み中...
      </div>
    );
  }

  const statsMap: Record<number, NumberStats> = {};
  for (const s of result.stats) statsMap[s.number] = s;

  const hotNumbers = result.stats.filter((s) => s.isHot).sort((a, b) => b.posteriorProb - a.posteriorProb);

  return (
    <main className="min-h-screen bg-slate-900 text-white pb-10">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight">🎯 アニマロッタ 統計分析</h1>
            <p className="text-xs text-slate-400">物理的偏りを科学的に検出</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
              title="使い方"
            >
              <Info className="w-4 h-4" />
            </button>
            <button
              onClick={handleExport}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
              title="CSVエクスポート"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={handleUndo}
              disabled={history.length === 0}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 transition-colors"
              title="Undo"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleReset}
              className="p-2 rounded-lg bg-red-900 hover:bg-red-800 transition-colors"
              title="リセット"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-4 space-y-4">

        {/* Info panel */}
        {showInfo && (
          <div className="bg-slate-800 rounded-2xl p-4 text-sm text-slate-300 space-y-2 border border-slate-700">
            <p><strong className="text-white">使い方:</strong> 出た番号のボタンをタップするだけ。50回以上でカイ二乗検定が有効になります。</p>
            <p><strong className="text-white">p値:</strong> 0.05未満で「台の癖あり」と判定。数値が小さいほど偏りが強い。</p>
            <p><strong className="text-white">事後確率:</strong> 隣接番号への物理的飛び込みを20%重み付けしたベイズ推定値。</p>
            <p><strong className="text-white">激熱:</strong> 95%信頼区間の下限が理論値(4%)を上回る番号。高確率で狙い目エリア。</p>
          </div>
        )}

        {/* Statistics banner */}
        <StatsBanner result={result} />

        {/* Hot numbers summary */}
        {hotNumbers.length > 0 && (
          <div className="bg-yellow-900/40 border border-yellow-600 rounded-2xl p-3">
            <p className="text-xs text-yellow-400 font-bold mb-2">🔥 激熱エリア（CI下限 &gt; 4%）</p>
            <div className="flex flex-wrap gap-2">
              {hotNumbers.map((s) => (
                <div key={s.number} className="bg-yellow-500/20 border border-yellow-500 rounded-lg px-3 py-1 text-center">
                  <span className="font-bold text-yellow-300">{s.number}番</span>
                  <span className="text-xs text-yellow-400 ml-1">
                    ({(s.posteriorProb * 100).toFixed(1)}%) 隣:{s.neighbors.join("・")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Board heatmap */}
        <div className="bg-slate-800/60 rounded-2xl p-4 border border-slate-700">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-slate-300">盤面ヒートマップ（タップで入力）</p>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <span className="inline-block w-4 h-3 rounded" style={{ background: "rgb(30,80,255)" }} />冷
              <span className="inline-block w-4 h-3 rounded ml-1" style={{ background: "rgb(255,60,15)" }} />熱
            </div>
          </div>
          <BoardView statsMap={statsMap} onTap={handleTap} />
        </div>

        {/* Flash feedback */}
        {flash !== null && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white text-black font-bold text-xl px-6 py-3 rounded-2xl shadow-2xl z-50 pointer-events-none">
            {flash}番 入力！
          </div>
        )}

        {/* Quick input buttons (compact row) */}
        <div className="bg-slate-800/60 rounded-2xl p-4 border border-slate-700">
          <p className="text-sm font-semibold text-slate-300 mb-3">クイック入力（1〜25）</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {Array.from({ length: 25 }, (_, i) => i + 1).map((n) => {
              const s = statsMap[n];
              return (
                <button
                  key={n}
                  onClick={() => handleTap(n)}
                  className="w-10 h-10 rounded-lg font-bold text-sm active:scale-90 transition-all border border-slate-600 bg-slate-700 hover:bg-slate-600"
                  style={s?.isHot ? { borderColor: "#fbbf24", color: "#fbbf24" } : {}}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </div>

        {/* Ranking table toggle */}
        <div className="bg-slate-800/60 rounded-2xl border border-slate-700 overflow-hidden">
          <button
            onClick={() => setShowRanking(!showRanking)}
            className="w-full px-4 py-3 text-left text-sm font-semibold text-slate-300 hover:bg-slate-700/50 transition-colors flex justify-between items-center"
          >
            <span>詳細ランキング</span>
            <span className="text-slate-500">{showRanking ? "▲ 閉じる" : "▼ 開く"}</span>
          </button>
          {showRanking && (
            <div className="px-2 pb-4">
              <RankingTable stats={result.stats} />
            </div>
          )}
        </div>

        {/* Recent history */}
        {history.length > 0 && (
          <div className="bg-slate-800/60 rounded-2xl p-4 border border-slate-700">
            <p className="text-sm font-semibold text-slate-300 mb-2">直近の入力履歴</p>
            <div className="flex flex-wrap gap-1">
              {history.slice(0, 30).map((n, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 bg-slate-700 rounded text-xs"
                  style={{ opacity: 1 - i * 0.03 }}
                >
                  {n}
                </span>
              ))}
              {history.length > 30 && (
                <span className="text-xs text-slate-500 self-center">…他{history.length - 30}件</span>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
