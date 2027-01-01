// An <img> that phones fetch as its 1080px copy (via <picture>) when one exists. The <picture> takes no box of its
// own (display: contents), so layout and styling stay exactly as with a plain <img>.
import { PHONE_IMAGES } from "@/content/phone-images";
import type { ImgHTMLAttributes } from "react";

export function Pic(props: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const { src } = props;
  if (!PHONE_IMAGES.has(src)) return <img {...props} alt={props.alt ?? ""} />;
  return (
    <picture style={{ display: "contents" }}>
      <source media="(max-width: 759px)" srcSet={encodeURI(src.replace(/\.webp$/i, ".m.webp"))} />
      <img {...props} alt={props.alt ?? ""} />
    </picture>
  );
}
