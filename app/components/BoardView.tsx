"use client";
import { BOARD_LAYOUT } from "../lib/statistics";
import { NumberStats } from "../lib/statistics";
import HeatButton from "./HeatButton";

interface Props {
  statsMap: Record<number, NumberStats>;
  onTap: (n: number) => void;
}

// Render the 25 pockets in a circular arc arrangement (5 rows)
const ROWS = [
  [0, 1, 2, 3, 4],       // top row indices into BOARD_LAYOUT
  [24, null, null, null, 5],
  [23, null, null, null, 6],
  [22, null, null, null, 7],
  [21, 20, 19, 18, 17],
  [null, null, 16, 15, null],   // inner ring partial
].slice(0, 5); // fallback: just use a flat grid

export default function BoardView({ statsMap, onTap }: Props) {
  // Simple 5×5 grid sorted by board layout position
  const rows5: number[][] = [];
  for (let r = 0; r < 5; r++) {
    rows5.push(BOARD_LAYOUT.slice(r * 5, r * 5 + 5));
  }

  return (
    <div className="flex flex-col gap-2">
      {rows5.map((row, ri) => (
        <div key={ri} className="flex gap-2 justify-center">
          {row.map((num) => (
            <HeatButton key={num} stats={statsMap[num]} onTap={onTap} />
          ))}
        </div>
      ))}
    </div>
  );
}
