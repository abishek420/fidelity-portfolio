import { withBasePath } from "@/lib/base-path";
import { howIWork, moreWork, recognition, creative, portrait } from "@/content/home";
import { archive, archiveHref } from "@/content/archive";
import { site } from "@/content/site";
import { Frame } from "@/components/frame";
import { HoverPreview } from "@/components/home/hover-preview";
import { ArchiveList } from "@/components/home/archive-list";
import { CreativeStrip } from "@/components/home/creative-strip";
import { WordFill } from "@/components/home/word-fill";
import { CopyEmail } from "@/components/home/copy-email";

export function TalkStrip({ label }: { label: string }) {
  return (
    <div className="talk" data-fx="rise">
      <p className="mono muted">{label}</p>
      <a className="btn btn-solid" href={`mailto:${site.email}`}>Let’s talk →</a>
    </div>
  );
}

export function HowIWork() {
  return (
    <section className="how" data-grid="bend" aria-labelledby="how-title">
      <p className="mono label">05 · HOW I WORK</p>
      <h2 id="how-title" className="h2" data-fx="lines">Four verbs, every project.</h2>
      <div className="how-line" data-fx="draw" aria-hidden="true" />
      <ol className="how-steps" data-fx="assemble">
        {howIWork.map((s, i) => (
          <li key={s.verb}>
            <span className="mono accent-ink">0{i + 1}</span>
            <h3>{s.verb}</h3>
            <p>{s.line}</p>
            <p className="mono muted">{s.eg}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function MoreWork() {
  return (
    <section className="more" data-grid="quiet" aria-labelledby="more-title">
      <p className="mono label">06 · MORE WORK</p>
      <h2 id="more-title" className="sr-only">More work</h2>
      <HoverPreview items={moreWork.map((m) => ({ title: m.title, line: m.line, tag: m.tag, image: m.image, href: m.href }))} />
    </section>
  );
}

export function Recognition() {
  return (
    <section className="rec" data-grid="quiet" aria-labelledby="rec-title">
      <div className="rec-copy">
        <p className="mono label">07 · RECOGNITION</p>
        <p className="rec-badge mono" data-fx="rise">FINALIST · 2026</p>
        <h2 id="rec-title" className="h3" data-fx="lines">{recognition.title}</h2>
        <p data-fx="rise">{recognition.line}</p>
        <p className="muted" data-fx="rise">My part: {recognition.role}</p>
        <a className="link" href={withBasePath(recognition.href)} target="_blank" rel="noreferrer">See the finalists ↗</a>
      </div>
      <div className="rec-phones" data-fx="assemble">
        {recognition.images.map((src, i) => (
          <Frame key={src} src={src} alt={`Citi SMRT gamification screen ${i + 1}`} ratio="9 / 19" fx={false} />
        ))}
      </div>
    </section>
  );
}

export function Creative() {
  return (
    <section className="cre" data-grid="quiet" aria-labelledby="cre-title">
      <p className="mono label">08 · CREATIVE WORK</p>
      <h2 id="cre-title" className="h2" data-fx="lines">Campaigns, EDMs and out of home.</h2>
      <CreativeStrip items={creative} />
    </section>
  );
}

export function Archive() {
  return (
    <section id="archive" className="arc" data-grid="quiet" aria-labelledby="arc-title">
      <p className="mono label">09 · ARCHIVE</p>
      <h2 id="arc-title" className="h2" data-fx="lines">Earlier work.</h2>
      <ArchiveList items={archive.map((a) => ({ ...a }))} />
      <a className="link" href={withBasePath(archiveHref)} target="_blank" rel="noreferrer">Everything on Behance ↗</a>
    </section>
  );
}

export function AboutTeaser() {
  return (
    <section id="about" className="about" data-grid="bend" aria-labelledby="about-title">
      <div className="about-photo">
        <Frame src={portrait} alt="Abishek, photographed from behind" ratio="1171 / 1343" label="ABOUT / ABISHEK" />
      </div>
      <div className="about-copy">
        <p className="mono label">10 · ABOUT</p>
        <h2 id="about-title" className="h2">I work between <span className="serif">systems</span> and stories.</h2>
        <WordFill text="I design complex enterprise products and workflows, turning business rules into interfaces people can use. 4.5+ years across product, UX and digital, from Citi's banking journeys to a plugin I shipped myself." />
        <dl className="about-meta">
          <div><dt className="mono">FOCUS</dt><dd>Enterprise UX · SaaS / B2B · Digital banking</dd></div>
          <div><dt className="mono">ALSO</dt><dd>Responsive design · AI-assisted design · Design systems</dd></div>
        </dl>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section id="contact" className="close" data-grid="drain" data-drain aria-labelledby="close-title">
      <p className="mono label">11 · CONTACT</p>
      <h2 id="close-title" className="close-title" data-fx="lines">Let’s build the next system.</h2>
      <div className="close-actions" data-fx="rise">
        <CopyEmail email={site.email} />
        <a className="btn" href={withBasePath("/resume.pdf")}>Resume ↓</a>
        <a className="btn" href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <a className="btn" href={site.behance} target="_blank" rel="noreferrer">Behance ↗</a>
      </div>
      <p className="mono close-end"><span>© 2026 ABISHEK · SENIOR PRODUCT DESIGNER</span><span className="cursor" aria-hidden="true">▍</span></p>
    </section>
  );
}
