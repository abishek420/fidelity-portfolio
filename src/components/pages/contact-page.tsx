"use client";
import { withBasePath, BASE_PATH } from "@/lib/base-path";
// Contact: a huge "Let's talk", your A drawn by the dot field, a glass form that sends through Netlify Forms,
// and every direct route (email, LinkedIn, Behance, resume) with live local time.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { PageTitle } from "./page-title";
import { site } from "@/content/site";
import { A_PATH } from "@/components/swarm/a-mark";
import { ambientShape } from "./ambient";

const TOPICS = ["Full-time role", "Freelance project", "Just saying hi"] as const;

export function ContactPage() {
  const mark = useRef<SVGSVGElement>(null);
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => ambientShape(mark.current, "a"), 1300);
    const sc = () => { if (window.scrollY > 240) { ambientShape(null, "grid"); window.removeEventListener("scroll", sc); } };
    window.addEventListener("scroll", sc, { passive: true });
    return () => { clearTimeout(id); window.removeEventListener("scroll", sc); ambientShape(null, "grid"); };
  }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form);
    if (data.get("bot-field")) return;
    if (BASE_PATH) {
      const subject = String(data.get("topic") || "Portfolio enquiry");
      const body = `Name: ${data.get("name")}\nEmail: ${data.get("email")}\nCompany: ${data.get("company") || "Not provided"}\n\n${data.get("message")}`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/__forms.html", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(data as unknown as Record<string, string>).toString() });
      setState(res.ok ? "sent" : "error");
    } catch { setState("error"); }
  };

  return (
    <div className="pg ct2">
      <section className="ct2-hero">
        <PageTitle kicker="CONTACT · OPEN TO WORK">Let’s talk.</PageTitle>
        <svg ref={mark} className="ct2-mark" viewBox="-6 -6 112 112" aria-hidden="true"><path d={A_PATH} fillRule="evenodd" /></svg>
      </section>

      <section className="ct2-grid">
        <div className="ct2-form-wrap" data-state={state}>
          {state === "sent" ? (
            <div className="ct2-sent" role="status">
              <svg viewBox="-6 -6 112 112" aria-hidden="true"><path d={A_PATH} fillRule="evenodd" /></svg>
              <h2>Message sent.</h2>
              <p>Thanks. I’ll reply within a day.</p>
              <button type="button" className="btn lg" onClick={() => setState("idle")}>Send another</button>
            </div>
          ) : (
            <form name="contact" method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={submit} className="ct2-form">
              <input type="hidden" name="form-name" value="contact" />
              <p hidden><label>Don’t fill this in: <input name="bot-field" /></label></p>
              <fieldset className="ct2-topics">
                <legend className="mono">What’s it about?</legend>
                {TOPICS.map((t) => (
                  <label key={t} className="lg" data-on={topic === t}>
                    <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} />{t}
                  </label>
                ))}
              </fieldset>
              <label className="ct2-field"><span className="mono">Name</span><input name="name" required autoComplete="name" /></label>
              <label className="ct2-field"><span className="mono">Email</span><input name="email" type="email" required autoComplete="email" /></label>
              <label className="ct2-field"><span className="mono">Company (optional)</span><input name="company" autoComplete="organization" /></label>
              <label className="ct2-field ct2-msg"><span className="mono">Message</span><textarea name="message" rows={4} required /></label>
              <button type="submit" className="btn lg lg-accent ct2-send" disabled={state === "sending"}>{state === "sending" ? "Sending…" : BASE_PATH ? "Open email draft →" : "Send message →"}</button>
              {state === "error" ? <p className="ct2-err" role="alert">That didn’t go through. Email me directly at {site.email}.</p> : null}
            </form>
          )}
        </div>

        <aside className="ct2-direct">
          <p className="mono">DIRECT</p>
          <button type="button" className="ct2-email" onClick={() => { navigator.clipboard?.writeText(site.email); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }}>
            <span>{site.email}</span><span className="mono">{copied ? "COPIED ✓" : "COPY"}</span>
          </button>
          <ul className="ct2-links">
            <li><a href={`mailto:${site.email}`}>Email <span>↗</span></a></li>
            <li><a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn <span>↗</span></a></li>
            <li><a href={site.behance} target="_blank" rel="noreferrer">Behance <span>↗</span></a></li>
            <li><a href={withBasePath("/resume.pdf")} target="_blank" rel="noreferrer">Resume <span>↓</span></a></li>
          </ul>
          <ul className="kw"><li className="mono">Senior Product Designer</li><li className="mono">Chennai · India</li><li className="mono">Remote-friendly</li></ul>
        </aside>
      </section>
    </div>
  );
}
