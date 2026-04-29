"use client";

import { useEffect, useState, useCallback } from "react";
import { RotateCcw, Download, Undo2, Info, ChevronDown, ChevronUp } from "lucide-react";
import { analyze, AnalysisResult, NumberStats } from "./lib/statistics";
import {
  loadCounts, saveCounts, loadHistory, saveHistory,
  loadLcdMap, saveLcdMap, clearAll, exportCSV,
} from "./lib/storage";
import StatsBanner from "./components/StatsBanner";
import CircularBoard from "./components/CircularBoard";
import PocketDetailPanel from "./components/PocketDetailPanel";
import RankingTable from "./components/RankingTable";

const INIT_COUNTS = (): Record<number, number> => {
  const c: Record<number, number> = {};
  for (let i = 1; i <= 25; i++) c[i] = 0;
  return c;
};

export default function Home() {
  const [counts, setCounts]               = useState<Record<number, number>>(INIT_COUNTS());
  const [history, setHistory]             = useState<number[]>([]);
  const [lcdMap, setLcdMap]               = useState<Record<number, number | null>>({});
  const [result, setResult]               = useState<AnalysisResult | null>(null);
  const [selectedPocket, setSelectedPocket] = useState<number | null>(null);
  const [showRanking, setShowRanking]     = useState(false);
  const [showInfo, setShowInfo]           = useState(false);
  const [mounted, setMounted]             = useState(false);

  // ── マウント時にlocalStorageから復元 ──
  useEffect(() => {
    setCounts(loadCounts());
    setHistory(loadHistory());
    setLcdMap(loadLcdMap());
    setMounted(true);
  }, []);

  // ── counts変化時に統計再計算 & 保存 ──
  useEffect(() => {
    if (!mounted) return;
    setResult(analyze(counts));
    saveCounts(counts);
  }, [counts, mounted]);

  useEffect(() => {
    if (!mounted) return;
    saveHistory(history);
  }, [history, mounted]);

  useEffect(() => {
    if (!mounted) return;
    saveLcdMap(lcdMap);
  }, [lcdMap, mounted]);

  // ── ポケットタップ ──
  const handleTap = useCallback((n: number) => {
    setCounts((prev) => ({ ...prev, [n]: (prev[n] ?? 0) + 1 }));
    setHistory((prev) => [n, ...prev]);
    setSelectedPocket(n);
  }, []);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const last = history[0];
    setCounts((prev) => ({ ...prev, [last]: Math.max(0, (prev[last] ?? 0) - 1) }));
    setHistory((prev) => prev.slice(1));
    setSelectedPocket(null);
  }, [history]);

  const handleReset = useCallback(() => {
    if (!confirm("全データ（入力履歴・液晶メモ）をリセットしますか？")) return;
    clearAll();
    setCounts(INIT_COUNTS());
    setHistory([]);
    setLcdMap({});
    setSelectedPocket(null);
  }, []);

  const handleExport = useCallback(() => {
    exportCSV(counts, history, lcdMap);
  }, [counts, history, lcdMap]);

  const handleLcdChange = useCallback((pocket: number, lcd: number | null) => {
    setLcdMap((prev) => ({ ...prev, [pocket]: lcd }));
  }, []);

  if (!mounted || !result) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white text-sm">
        読み込み中...
      </div>
    );
  }

  const statsMap: Record<number, NumberStats> = {};
  for (const s of result.stats) statsMap[s.number] = s;

  const selectedStats = selectedPocket != null ? statsMap[selectedPocket] ?? null : null;
  const hotNumbers = result.stats
    .filter((s) => s.isHot)
    .sort((a, b) => b.posteriorProb - a.posteriorProb);

  return (
    <main className="min-h-screen bg-slate-900 text-white pb-12">

      {/* ── ヘッダー ── */}
      <div className="sticky top-0 z-20 bg-slate-900/96 backdrop-blur border-b border-slate-800 px-4 py-2.5">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold tracking-tight leading-none">🎯 アニマロッタ 統計分析</h1>
            <p className="text-[10px] text-slate-500 mt-0.5">物理的偏りをリアルタイム検出</p>
          </div>
          <div className="flex gap-1.5">
            <button onClick={() => setShowInfo(!showInfo)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors" title="使い方">
              <Info className="w-4 h-4" />
            </button>
            <button onClick={handleExport}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors" title="CSV出力">
              <Download className="w-4 h-4" />
            </button>
            <button onClick={handleUndo} disabled={history.length === 0}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 transition-colors" title="取り消し">
              <Undo2 className="w-4 h-4" />
            </button>
            <button onClick={handleReset}
              className="p-2 rounded-lg bg-red-900/70 hover:bg-red-800 transition-colors" title="リセット">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-3 pt-3 space-y-3">

        {/* ── 使い方 ── */}
        {showInfo && (
          <div className="bg-slate-800 rounded-2xl p-4 text-xs text-slate-300 space-y-1.5 border border-slate-700">
            <p><strong className="text-white">基本操作:</strong> 球が入ったポケットを盤面でタップするだけ。物理的な場所でそのまま記録できます。</p>
            <p><strong className="text-white">液晶番号メモ:</strong> ポケットをタップすると詳細パネルが開きます。「液晶番号」欄に現在の表示数字を入力すると、ベット番号を自動推奨します。</p>
            <p><strong className="text-white">p値:</strong> 0.05未満 = 台の物理的な癖あり（50回以上でアクティブ）。</p>
            <p><strong className="text-white">色分け:</strong> 青=冷え / 緑=平均 / 黄=やや熱 / 赤=激熱。隣接エリアの重みも20%加算済み。</p>
            <p><strong className="text-white">紫バッジ:</strong> 液晶番号をメモした場所に表示されます。</p>
          </div>
        )}

        {/* ── 統計バナー ── */}
        <StatsBanner result={result} />

        {/* ── 激熱エリア ── */}
        {hotNumbers.length > 0 && (
          <div className="bg-yellow-900/30 border border-yellow-700/60 rounded-2xl p-3">
            <p className="text-xs text-yellow-500 font-bold mb-2">🔥 激熱エリア（95% CI下限 &gt; 4%）</p>
            <div className="flex flex-wrap gap-2">
              {hotNumbers.map((s) => {
                const lcd = lcdMap[s.number];
                return (
                  <button
                    key={s.number}
                    onClick={() => setSelectedPocket(s.number)}
                    className="bg-yellow-500/10 border border-yellow-600/60 hover:border-yellow-400 rounded-xl px-3 py-1.5 text-left transition-colors"
                  >
                    <span className="font-bold text-yellow-300 font-mono">{s.number}番</span>
                    {lcd != null && (
                      <span className="ml-1.5 bg-purple-700 text-purple-200 rounded px-1.5 py-0.5 text-xs font-mono">液晶{lcd}</span>
                    )}
                    <span className="text-xs text-yellow-500 ml-1">
                      ({(s.posteriorProb * 100).toFixed(1)}%)
                    </span>
                    <span className="text-xs text-yellow-600 block">隣:{s.neighbors[0]}・{s.neighbors[1]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── 円形盤面 ── */}
        <div className="bg-slate-800/50 rounded-3xl p-3 border border-slate-700/60">
          <div className="flex items-center justify-between mb-1 px-1">
            <p className="text-xs text-slate-400">物理盤面（タップで記録）</p>
            <div className="flex items-center gap-2 text-[10px] text-slate-600">
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded-full" style={{ background: "rgb(30,90,220)" }} />冷
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded-full" style={{ background: "rgb(20,190,40)" }} />普通
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded-full" style={{ background: "rgb(230,30,30)" }} />激熱
              </span>
            </div>
          </div>
          <CircularBoard
            result={result}
            lcdMap={lcdMap}
            selectedPocket={selectedPocket}
            onTap={handleTap}
          />
        </div>

        {/* ── ポケット詳細パネル ── */}
        {selectedStats && (
          <PocketDetailPanel
            pocket={selectedStats}
            lcdNum={lcdMap[selectedStats.number] ?? null}
            onLcdChange={handleLcdChange}
            onClose={() => setSelectedPocket(null)}
          />
        )}

        {/* ── 詳細ランキング ── */}
        <div className="bg-slate-800/60 rounded-2xl border border-slate-700 overflow-hidden">
          <button
            onClick={() => setShowRanking(!showRanking)}
            className="w-full px-4 py-3 flex items-center justify-between text-sm font-semibold text-slate-300 hover:bg-slate-700/40 transition-colors"
          >
            <span>詳細ランキング（全ポケット）</span>
            {showRanking ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
          </button>
          {showRanking && (
            <div className="px-2 pb-3">
              <RankingTable
                stats={result.stats}
                lcdMap={lcdMap}
                onSelect={(n) => { setSelectedPocket(n); setShowRanking(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              />
            </div>
          )}
        </div>

        {/* ── 入力履歴 ── */}
        {history.length > 0 && (
          <div className="bg-slate-800/50 rounded-2xl p-3 border border-slate-700/60">
            <p className="text-xs text-slate-400 mb-2">直近の入力履歴</p>
            <div className="flex flex-wrap gap-1">
              {history.slice(0, 40).map((n, i) => (
                <span
                  key={i}
                  className="px-1.5 py-0.5 bg-slate-700 rounded text-xs font-mono"
                  style={{ opacity: Math.max(0.25, 1 - i * 0.025) }}
                >
                  {n}
                </span>
              ))}
              {history.length > 40 && (
                <span className="text-xs text-slate-600 self-center ml-1">…+{history.length - 40}</span>
              )}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
