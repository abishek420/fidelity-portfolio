"use client";
import { withBasePath } from "@/lib/base-path";
import { useRef, useState } from "react";

type Item = { title: string; line: string; tag: string; image: string; href: string };

// brandon.wtf's earlier-work table: rows, with the project rendering beside the cursor on hover.
export function HoverPreview({ items }: { items: Item[] }) {
  const [on, setOn] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const b = box.current; if (!b) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    b.style.transform = `translate(${e.clientX - r.left + 24}px, ${e.clientY - r.top - 120}px)`;
  };
  return (
    <div className="hp" onPointerMove={move} onPointerLeave={() => setOn(null)}>
      <ul className="hp-rows">
        {items.map((it, i) => (
          <li key={it.title} onPointerEnter={() => setOn(i)}>
            <a href={withBasePath(it.href)} className="hp-row" data-fx="rise">
              <span className="hp-title">{it.title}</span>
              <span className="hp-line">{it.line}</span>
              <span className="mono muted">{it.tag.toUpperCase()}</span>
              <span aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
      <div ref={box} className="hp-float" aria-hidden="true">
        {items.map((it, i) => <img key={it.title} src={it.image} alt="" data-on={on === i} loading="lazy" />)}
      </div>
    </div>
  );
}
