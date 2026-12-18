"use client";

import { Children, useEffect, useRef, useState } from "react";

// Material-style carousel: the current item is large, its neighbours are
// squeezed into slivers, and the widths animate as you move between them.
// Click a sliver, swipe, or use the arrow keys.
// `maxWidth` (any CSS length) narrows and centres it: <Carousel maxWidth="24rem">
const MAX_HEIGHT = 416;
const GAP = 8;
const SWIPE_DISTANCE = 40;

export default function Carousel({ children, maxWidth }) {
  const items = Children.toArray(children).filter(
    (child) => typeof child !== "string" || child.trim()
  );
  const [index, setIndex] = useState(0);
  const [aspect, setAspect] = useState(4 / 3);
  const [fullWidth, setFullWidth] = useState(632);
  const root = useRef(null);
  const dragStart = useRef(null);
  const swiped = useRef(false);

  useEffect(() => {
    const element = root.current;
    const observer = new ResizeObserver(([entry]) => setFullWidth(entry.contentRect.width));
    observer.observe(element);

    // The first image sets the shape of the frame for the whole set.
    const first = element.querySelector("img");
    const readShape = () => {
      if (first?.naturalWidth) setAspect(first.naturalWidth / first.naturalHeight);
    };
    readShape();
    first?.addEventListener("load", readShape);

    return () => {
      observer.disconnect();
      first?.removeEventListener("load", readShape);
    };
  }, []);

  const go = (next) => setIndex(Math.max(0, Math.min(items.length - 1, next)));

  // Always show up to two slivers, so the carousel keeps one width: one on each
  // side in the middle, two on the same side at either end.
  const slivers = Math.min(2, items.length - 1);
  const firstVisible = Math.max(0, Math.min(index - 1, items.length - 1 - slivers));
  const sliverWidth = fullWidth < 360 ? 20 : 32;
  const room = fullWidth - slivers * sliverWidth - (slivers + 1) * GAP;
  const height = Math.min(MAX_HEIGHT, room / aspect);
  const width = height * aspect;

  return (
    <div
      className="carousel"
      style={maxWidth ? { maxWidth, marginInline: "auto" } : undefined}
      ref={root}
      role="region"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(index - 1);
        if (event.key === "ArrowRight") go(index + 1);
      }}
    >
      <div
        className="carousel-track"
        style={{ height }}
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          dragStart.current = event.clientX;
          swiped.current = false;
        }}
        onPointerUp={(event) => {
          const distance = event.clientX - dragStart.current;
          if (Math.abs(distance) < SWIPE_DISTANCE) return;
          swiped.current = true;
          go(index + (distance < 0 ? 1 : -1));
        }}
      >
        {items.map((child, i) => {
          const visible = i >= firstVisible && i <= firstVisible + slivers;
          const active = i === index;
          return (
            <div
              key={i}
              className={`carousel-item${active ? " is-active" : ""}${visible ? "" : " is-hidden"}`}
              style={{ width: !visible ? 0 : active ? width : sliverWidth }}
              aria-hidden={!active}
              // A swipe also ends in a click; don't move twice.
              onClick={() => !swiped.current && go(i)}
            >
              <div className="carousel-frame" style={{ width }}>
                {child}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
