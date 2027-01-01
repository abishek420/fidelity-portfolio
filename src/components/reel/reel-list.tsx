import { withBasePath } from "@/lib/base-path";
import { reelProjects } from "@/content/reel";
import { site } from "@/content/site";
import { RecruiterOff } from "@/components/reel/recruiter-off";

// The same reel as a plain, fast list: used for Recruiter mode, no-WebGL browsers and screen readers.
export function ReelList() {
  return (
    <main id="main" tabIndex={-1} className="rlist">
      <header className="rlist-head">
        <p className="mono">ABISHEK · {site.role.toUpperCase()}</p>
        <h1>{site.name}, {site.role}</h1>
        <p>Complex products for banking and enterprise SaaS. 4.5+ years. MARKies 2026 finalist.</p>
        <p className="rlist-actions"><a className="btn btn-solid" href={withBasePath("/resume.pdf")}>Resume ↓</a> <a className="btn" href={`mailto:${site.email}`}>{site.email}</a> <RecruiterOff /></p>
      </header>
      <ol className="rlist-items">
        {reelProjects.map((p) => (
          <li key={p.n}>
            <a href={withBasePath(p.href)}>
              <img src={p.image} alt={`${p.title}: ${p.kind}`} loading="lazy" />
              <span className="mono muted">{p.n} · {p.tier.toUpperCase()} · {p.kind.toUpperCase()}</span>
              <h2>{p.title}</h2>
              <p>{p.line}</p>
            </a>
          </li>
        ))}
      </ol>
    </main>
  );
}
