"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Compact grid tracks give masonry exact gaps without thousands of 1px rows. */
export function getCategoryGridPlacement(
  heights: number[],
  columns: number,
  gap: number,
) {
  const bottoms = Array.from({ length: columns }, () => 0);
  const edges = new Set([0]);
  const positions = heights.map((height) => {
    if (height <= 0) return null;
    const top = Math.min(...bottoms);
    const column = bottoms.indexOf(top);
    const bottom = top + height;
    bottoms[column] = bottom + gap;
    edges.add(top);
    edges.add(bottom);
    return { top, bottom, column };
  });
  const lines = [...edges].sort((a, b) => a - b);
  return {
    rows:
      lines
        .slice(1)
        .map((end, index) => `${Number((end - lines[index]).toFixed(4))}px`)
        .join(" ") || "none",
    cells: positions.map((position) =>
      position
        ? {
            row: `${lines.indexOf(position.top) + 1} / ${lines.indexOf(position.bottom) + 1}`,
            column: String(position.column + 1),
          }
        : null,
    ),
  };
}

export function BlockCategoryGrid({ children }: { children: ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = grid.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    let pending = 0;
    let previousRows = "";
    const cards = Array.from(element.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    function pack() {
      pending = 0;
      if (!element) return;
      const style = getComputedStyle(element);
      // The existing container-query classes supply resolved column widths.
      const columns = Math.max(
        1,
        style.gridTemplateColumns.split(" ").filter(Boolean).length,
      );
      const gap = parseFloat(style.columnGap) || 0;
      // Read every natural size before writing placement. items-start and h-auto
      // prevent allocated tracks from feeding back into the measured card height.
      const heights = cards.map((card) =>
        card.hidden ? 0 : card.getBoundingClientRect().height,
      );
      const { rows, cells } = getCategoryGridPlacement(heights, columns, gap);
      cards.forEach((card, index) => {
        const cell = cells[index];
        if (!cell) return;
        if (card.style.gridRow !== cell.row) card.style.gridRow = cell.row;
        if (card.style.gridColumn !== cell.column)
          card.style.gridColumn = cell.column;
      });
      if (previousRows !== rows) {
        element.style.gridTemplateRows = rows;
        previousRows = rows;
      }
      element.dataset.packed = "";
    }
    function schedule() {
      if (!pending) pending = requestAnimationFrame(pack);
    }
    pack();
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    cards.forEach((card) => observer.observe(card));
    return () => {
      cancelAnimationFrame(pending);
      observer.disconnect();
    };
  }, []);
  return (
    <div
      ref={grid}
      data-block-category-grid=""
      className="grid items-start gap-2 data-packed:gap-y-0 @min-[32rem]:grid-cols-2 @min-[58rem]:grid-cols-3"
    >
      {children}
    </div>
  );
}
