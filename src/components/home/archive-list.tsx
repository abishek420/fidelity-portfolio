"use client";
import { withBasePath } from "@/lib/base-path";
import { useEffect, useRef, useState } from "react";
import { motionOn } from "@/lib/prefs";

type Item = { number: string; title: string; category: string; image: string; href: string };

// elizapa.com's opening rows: the row crossing the middle of the screen opens into its image.
export function ArchiveList({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!motionOn()) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setOpen(Number((e.target as HTMLElement).dataset.i)); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  return (
    <ol className="arc-list">
      {items.map((a, i) => (
        <li key={a.number} ref={(el) => { refs.current[i] = el; }} data-i={i} data-open={open === i}>
          <a href={withBasePath(a.href)} target="_blank" rel="noreferrer" className="arc-row" onFocus={() => setOpen(i)} onPointerEnter={() => setOpen(i)}>
            <span className="mono muted">A.{a.number}</span>
            <span className="arc-title">{a.title}</span>
            <span className="mono muted">{a.category.toUpperCase()}</span>
            <span aria-hidden="true">↗</span>
          </a>
          <div className="arc-img"><img src={encodeURI(a.image)} alt={`${a.title}, ${a.category} project`} loading="lazy" /></div>
        </li>
      ))}
    </ol>
  );
}
