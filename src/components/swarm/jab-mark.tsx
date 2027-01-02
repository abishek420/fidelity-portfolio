// The Jab logo for the header: body and foot in the theme's text colour, the bar in the accent.
// Keeps the class sw-logo: the loader finds the logo by it and flies into it.
export function JabMark({ className = "sw-logo" }: { className?: string }) {
  return (
    <svg className={className} viewBox="6 20 193 160" aria-hidden="true">
      <path style={{ fill: "var(--fg)" }} d="M82.4 20Q80 20 78.99 22.18L7.01 177.82Q6 180 8.4 180L45.6 180Q48 180 49.01 177.82L95.31 77.7L100.41 94.7Q101.1 97 103.5 97L142.7 97Q145.1 97 144.41 94.7L122.69 22.3Q122 20 119.6 20ZM116.19 147.3Q115.5 145 117.9 145L157.1 145Q159.5 145 160.19 147.3L169.31 177.7Q170 180 167.6 180L128.4 180Q126 180 125.31 177.7Z" />
      <path style={{ fill: "var(--accent)" }} d="M91.77 109.18Q92.78 107 95.18 107L196.6 107Q199 107 197.99 109.18L187.06 132.82Q186.05 135 183.65 135L82.23 135Q79.83 135 80.84 132.82Z" />
    </svg>
  );
}
