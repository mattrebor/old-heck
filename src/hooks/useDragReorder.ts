import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";

const SCROLL_EDGE_PX = 90;
const SCROLL_STEP_PX = 7;

type DragSession = {
  from: number;
  startY: number;
  pointerY: number;
  startScroll: number;
  rowHeight: number;
  scroller: Element;
  frame: number;
};

export type DragState = { from: number; to: number; offset: number };

/**
 * Reorder a list of equally tall `li` rows by dragging a handle in each row.
 * Works with touch and mouse, and scrolls when dragging near the screen edge.
 * Scrolls the page, or the closest parent with `data-scroll-container`.
 */
export function useDragReorder({
  count,
  onStart,
  onMove,
}: {
  count: number;
  onStart: () => void;
  onMove: (from: number, to: number) => void;
}) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const sessionRef = useRef<DragSession | null>(null);

  function getDragState(session: DragSession): DragState {
    const { from, rowHeight } = session;
    const moved =
      session.pointerY - session.startY +
      session.scroller.scrollTop - session.startScroll;
    const offset = Math.max(
      -from * rowHeight,
      Math.min((count - 1 - from) * rowHeight, moved)
    );
    return { from, to: from + Math.round(offset / rowHeight), offset };
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>, index: number) {
    const row = event.currentTarget.closest("li");
    if (!row || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const scroller =
      row.closest("[data-scroll-container]") ??
      document.scrollingElement ??
      document.documentElement;
    const session: DragSession = {
      from: index,
      startY: event.clientY,
      pointerY: event.clientY,
      startScroll: scroller.scrollTop,
      rowHeight: row.offsetHeight,
      scroller,
      frame: 0,
    };

    function step() {
      if (session.pointerY < SCROLL_EDGE_PX) {
        scroller.scrollTop -= SCROLL_STEP_PX;
      } else if (session.pointerY > window.innerHeight - SCROLL_EDGE_PX) {
        scroller.scrollTop += SCROLL_STEP_PX;
      }
      setDrag(getDragState(session));
      session.frame = requestAnimationFrame(step);
    }

    onStart();
    sessionRef.current = session;
    step();
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (sessionRef.current) sessionRef.current.pointerY = event.clientY;
  }

  function endDrag(isDropped: boolean) {
    const session = sessionRef.current;
    if (!session) return;
    cancelAnimationFrame(session.frame);
    sessionRef.current = null;
    setDrag(null);
    const { from, to } = getDragState(session);
    if (isDropped && from !== to) onMove(from, to);
  }

  useEffect(
    () => () => {
      if (sessionRef.current) cancelAnimationFrame(sessionRef.current.frame);
    },
    []
  );

  function getHandleProps(index: number) {
    return {
      onPointerDown: (event: PointerEvent<HTMLElement>) =>
        handlePointerDown(event, index),
      onPointerMove: handlePointerMove,
      onPointerUp: () => endDrag(true),
      onPointerCancel: () => endDrag(false),
    };
  }

  /** How far a row is from its place, to show where the dragged one will land */
  function getRowOffset(index: number, rowHeight: number): number {
    if (!drag) return 0;
    if (index === drag.from) return drag.offset;
    if (index > drag.from && index <= drag.to) return -rowHeight;
    if (index < drag.from && index >= drag.to) return rowHeight;
    return 0;
  }

  return { drag, getHandleProps, getRowOffset };
}
