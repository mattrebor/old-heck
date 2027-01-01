import { useContext, useLayoutEffect, useRef } from "react";
import type { Standing } from "../../utils/ranking";
import { prefersReducedMotion } from "../../utils/motion";
import { getTopAndBottom } from "../../utils/topAndBottom";
import {
  TV_LEADER_REVEAL_MS,
  getStandingsColumns,
} from "../../utils/tvLayout";
import TvStandingRow from "./TvStandingRow";
import { TvShellContext } from "./tvShellContext";

const SLIDE_MS = 900;
const SLIDE_DELAY_MS = TV_LEADER_REVEAL_MS - SLIDE_MS;

/**
 * Same score, same highlight. Nobody stands out if the top is everyone.
 */
function getHighlights(
  allStandings: Standing[]
): Map<number, "top" | "bottom"> {
  const { top, bottom } = getTopAndBottom(allStandings);
  return new Map([
    ...(top.length < allStandings.length ? top : []).map(
      (s) => [s.playerIndex, "top"] as const
    ),
    ...bottom.map((s) => [s.playerIndex, "bottom"] as const),
  ]);
}

/**
 * One page of standings. Rows first appear in last round's order, then slide
 * to their new places.
 */
export default function TvStandingsList({
  standings,
  allStandings,
  names,
}: {
  standings: Standing[];
  /** Every page together */
  allStandings: Standing[];
  names: string[];
}) {
  const { isCompact } = useContext(TvShellContext);
  const listRef = useRef<HTMLDivElement>(null);
  const highlights = getHighlights(allStandings);
  const columns = isCompact ? 1 : getStandingsColumns(standings.length);
  const previousOrder = [...standings]
    .sort((a, b) => b.previousTotal - a.previousTotal)
    .map((s) => s.playerIndex)
    .join(",");

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || prefersReducedMotion()) return;

    const rows = [...list.children] as HTMLElement[];
    const slots = rows.map((row) => [row.offsetLeft, row.offsetTop]);
    const oldOrder = previousOrder.split(",");

    rows.forEach((row, i) => {
      const [x, y] = slots[oldOrder.indexOf(row.dataset.player ?? "")] ?? slots[i];
      row.style.transform = `translate(${x - slots[i][0]}px, ${y - slots[i][1]}px)`;
    });
    const timer = setTimeout(() => {
      rows.forEach((row) => {
        row.style.transition = `transform ${SLIDE_MS}ms cubic-bezier(0.3, 0.9, 0.3, 1)`;
        row.style.transform = "";
      });
    }, SLIDE_DELAY_MS);

    return () => {
      clearTimeout(timer);
      rows.forEach((row) => {
        row.style.transition = "";
        row.style.transform = "";
      });
    };
  }, [previousOrder]);

  return (
    <div
      ref={listRef}
      className="flex-1 min-w-0 grid grid-flow-col auto-cols-fr gap-x-[1.6vw] gap-y-[1.2vmin] animate-tv-fade motion-reduce:animate-none"
      style={{
        gridTemplateRows: `repeat(${Math.ceil(
          standings.length / columns
        )}, minmax(0, 1fr))`,
      }}
    >
      {standings.map((standing) => (
        <TvStandingRow
          key={standing.playerIndex}
          standing={standing}
          name={names[standing.playerIndex]}
          highlight={highlights.get(standing.playerIndex) ?? null}
        />
      ))}
    </div>
  );
}
