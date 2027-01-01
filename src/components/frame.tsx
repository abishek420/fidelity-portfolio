// A project image in Fidelity's frame: a wireframe copy underneath and the final image on top,
// so any verb can render or de-render it by clipping the top layer. The image file is never changed.
type Props = { src: string; alt: string; label?: string; ratio?: string; fit?: "cover" | "contain"; pos?: string; fx?: boolean; className?: string };

export function Frame({ src, alt, label, ratio = "16 / 10", fit = "cover", pos = "top center", fx = true, className = "" }: Props) {
  const style = { objectFit: fit, objectPosition: pos } as const;
  return (
    <figure className={`frame ${className}`} data-fx={fx ? "render" : undefined} style={{ aspectRatio: ratio }}>
      <img className="frame-wire" src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" style={style} />
      <img className="frame-final" src={src} alt={alt} loading="lazy" decoding="async" style={style} />
      <i className="frame-dots" aria-hidden="true" />
      <span className="frame-br" aria-hidden="true"><i /><i /><i /><i /></span>
      {label ? <figcaption className="mono frame-label">{label}</figcaption> : null}
    </figure>
  );
}
