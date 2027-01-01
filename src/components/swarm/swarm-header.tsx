"use client";
import { withBasePath, normalizeRoute } from "@/lib/base-path";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { A_PATH } from "@/components/swarm/a-mark";
import { MenuDots } from "@/components/swarm/menu-dots";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getPref, setPref } from "@/lib/prefs";
import { scramble } from "@/lib/scramble";
import { setSound, soundOn, tick } from "@/lib/sfx";

// The IA menu drops down from the header: a preview card on the left that follows the hovered page,
// big page names with dotted leaders on the right that decode on hover, and a "Let's talk" pill.
const LINKS: { l: string; href: string; img: string; note: string }[] = [
  { l: "Home", href: "/", img: withBasePath("/hero/shots/ua.webp"), note: "Selected work, in motion" },
  { l: "Work", href: "/work", img: withBasePath("/home/mo.webp"), note: "Enterprise · fintech · product" },
  { l: "Creative", href: "/creative", img: withBasePath("/home/campaign-1.webp"), note: "Citi · ViewQwest · UDB" },
  { l: "About", href: "/about", img: withBasePath("/hero/abishek-back-pose.webp"), note: "4.5+ years · Chennai" },
  { l: "Contact", href: "/contact", img: withBasePath("/home/vq-fnl.webp"), note: "Open to senior roles" },
];

export function SwarmHeader() {
  const path = normalizeRoute(usePathname());
  const [theme, setTheme] = useState("blueprint");
  const [rec, setRec] = useState("off");
  const [snd, setSnd] = useState(false);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [hot, setHot] = useState(1);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { setTheme(getPref("theme") || "blueprint"); setRec(getPref("recruiter") || "off"); setSnd(soundOn()); }, []);
  // switch in place (no reload, so the page stays exactly where you are); colours fade across
  const flip = () => {
    const v = theme === "paper" ? "blueprint" : "paper", html = document.documentElement;
    html.classList.add("theme-fade"); setPref("theme", v); setTheme(v);
    window.setTimeout(() => html.classList.remove("theme-fade"), 450);
  };
  const recruiter = () => { const v = rec === "on" ? "off" : "on"; setPref("recruiter", v); setRec(v); };
  const sound = () => { const v = !snd; setSound(v); setSnd(v); };

  const close = () => {
    if (!open || closing) return;
    if (document.documentElement.dataset.motion === "off") { setOpen(false); return; }
    setClosing(true);
    setTimeout(() => { setOpen(false); setClosing(false); }, 420);
  };
  const toggle = () => (open ? close() : (setOpen(true), tick(1.2)));

  useEffect(() => { setOpen(false); setClosing(false); }, [path]);
  useEffect(() => {
    const i = LINKS.findIndex((x) => x.href === path); setHot(i < 0 ? 1 : i);
  }, [path, open]);
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    panel.current?.querySelectorAll<HTMLElement>(".mn-word").forEach((w, k) => setTimeout(() => scramble(w, undefined, 520, k === 0), 120 + k * 70));
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("keydown", esc); document.documentElement.style.overflow = ""; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const state = open ? (closing ? "closing" : "open") : "closed";
  return (
    <header className="sw-head" data-open={open && !closing} data-menu={state}>
      <Link href="/" className="mono sw-brand"><svg className="sw-logo" viewBox="-6 -6 112 112" aria-hidden="true"><path d={A_PATH} fillRule="evenodd" /></svg>ABISHEK <span className="muted">©26 · {site.role.toUpperCase()}</span></Link>
      <nav aria-label="Main" className="mono sw-desk">
        <button type="button" className="mn-toggle lg" aria-expanded={open && !closing} aria-controls="sw-menu" onClick={toggle}>
          <span>{open && !closing ? "CLOSE" : "MENU"}</span><b aria-hidden="true" />
        </button>
        <button type="button" onClick={sound} aria-pressed={snd} title="Interface sound">{snd ? "SOUND ON" : "SOUND OFF"}</button>
        <button type="button" onClick={flip}>{theme === "paper" ? "CHARCOAL ◐" : "PAPER ◑"}</button>
        <button type="button" onClick={recruiter} aria-pressed={rec === "on"}>RECRUITER MODE</button>
        <a className="sw-resume lg lg-accent" href={withBasePath("/resume.pdf")} target="_blank" rel="noreferrer">RESUME ↓</a>
      </nav>
      <button type="button" className="sw-burger lg" aria-expanded={open && !closing} aria-controls="sw-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={toggle}>
        <i /><i />
      </button>
      {open && (
        <>
          <div className="mn-scrim" onClick={close} aria-hidden="true" />
          <div id="sw-menu" ref={panel} className="mn-panel" role="dialog" aria-modal="true" aria-label="Menu" data-state={state}>
            <figure className="mn-card" aria-hidden="true">
              <MenuDots hot={hot} />
              <figcaption className="mono"><span className="mn-pill">{LINKS[hot].l.toUpperCase()}</span>{LINKS[hot].note}</figcaption>
            </figure>
            <ol className="mn-list">
              {LINKS.map((x, k) => (
                <li key={x.href} style={{ "--k": k } as React.CSSProperties} data-on={k === hot} data-here={x.href === path}>
                  <Link href={x.href} onClick={close}
                    onMouseEnter={(e) => { setHot(k); scramble(e.currentTarget.querySelector(".mn-word") as HTMLElement); }}
                    onFocus={() => setHot(k)}>
                    <span className="mn-word">{x.l}</span><i className="mn-dots" aria-hidden="true" /><span className="mono mn-n">0{k + 1}</span>
                  </Link>
                </li>
              ))}
            </ol>
            <div className="mn-foot">
              <i aria-hidden="true" /><Link href="/contact" className="mn-talk mono" onClick={close}>LET&apos;S TALK →</Link><i aria-hidden="true" />
            </div>
            <div className="mn-mobile mono">
              <button type="button" className="lg" onClick={sound} aria-pressed={snd}>Sound {snd ? "on" : "off"}</button>
              <button type="button" className="lg" onClick={flip}>{theme === "paper" ? "Charcoal ◐" : "Paper ◑"}</button>
              <button type="button" className="lg" onClick={() => { recruiter(); close(); }} aria-pressed={rec === "on"}>Recruiter mode {rec === "on" ? "on" : "off"}</button>
              <a className="btn lg lg-accent" href={withBasePath("/resume.pdf")} target="_blank" rel="noreferrer">Resume ↓</a>
              <a className="btn lg" href={`mailto:${site.email}`}>Email</a>
              <a className="btn lg" href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
