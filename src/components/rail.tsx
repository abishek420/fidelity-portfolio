"use client";
import { withBasePath } from "@/lib/base-path";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { getPref, setPref } from "@/lib/prefs";

const clients = [
  { name: "Citi", logo: withBasePath("/hero/clients/Citi.webp") },
  { name: "QIIB", logo: null },
  { name: "ViewQwest", logo: withBasePath("/hero/clients/Viewquest.webp") },
  { name: "Xerago", logo: withBasePath("/hero/clients/Xerago.webp") },
  { name: "Lyca", logo: withBasePath("/hero/clients/Lyca.webp") },
];

const nav = [
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#archive", label: "Archive" },
  { href: "/#contact", label: "Contact" },
];

export function Rail() {
  const [theme, setTheme] = useState("paper");
  const [motion, setMotion] = useState("on");
  const [recruiter, setRecruiter] = useState("off");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setTheme(getPref("theme") || "paper");
    setMotion(getPref("motion") || "on");
    setRecruiter(getPref("recruiter") || "off");
  }, []);

  const flip = (key: "theme" | "motion" | "recruiter", value: string, set: (v: string) => void) => { setPref(key, value); set(value); };

  return (
    <aside className="rail" data-open={open}>
      <div className="rail-top">
        <a href={withBasePath("/")} className="mono rail-mark">ABISHEK <span className="muted">©26</span></a>
        <button type="button" className="mono rail-menu" aria-expanded={open} aria-controls="rail-body" onClick={() => setOpen(!open)}>{open ? "CLOSE" : "MENU"}</button>
      </div>
      <div className="rail-body" id="rail-body">
        <div>
          <p className="rail-role">{site.role}</p>
          <p className="rail-line">Complex products for banking and enterprise SaaS. I show the system behind them.</p>
        </div>
        <div>
          <p className="mono label">WORKED WITH</p>
          <ul className="rail-clients">
            {clients.map((c) => (
              <li key={c.name}>{c.logo ? <img src={c.logo} alt={c.name} /> : <span>{c.name}</span>}</li>
            ))}
          </ul>
        </div>
        <nav aria-label="Main" className="rail-nav">
          {nav.map((n, i) => (
            <a key={n.href} href={withBasePath(n.href)} className="mono" onClick={() => setOpen(false)}><span className="muted">0{i + 1}</span> {n.label.toUpperCase()}</a>
          ))}
        </nav>
        <div className="rail-actions">
          <a className="btn btn-solid" href={withBasePath("/resume.pdf")}>Resume ↓</a>
          <a className="btn" href={`mailto:${site.email}`}>Let’s talk</a>
        </div>
        <div className="rail-prefs">
          <button type="button" className="mono switch" role="switch" aria-checked={recruiter === "on"} onClick={() => flip("recruiter", recruiter === "on" ? "off" : "on", setRecruiter)}>
            RECRUITER MODE <i aria-hidden="true" />
          </button>
          <div className="mono seg" role="group" aria-label="Theme">
            <button type="button" aria-pressed={theme === "paper"} onClick={() => flip("theme", "paper", setTheme)}>PAPER</button>
            <button type="button" aria-pressed={theme === "blueprint"} onClick={() => flip("theme", "blueprint", setTheme)}>CHARCOAL</button>
          </div>
          <button type="button" className="mono switch" role="switch" aria-checked={motion === "on"} onClick={() => flip("motion", motion === "on" ? "off" : "on", setMotion)}>
            MOTION <i aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
