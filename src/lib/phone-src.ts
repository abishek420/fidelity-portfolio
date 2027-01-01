// Phones get the 1080px copy of a big image (name.m.webp) when one exists; everything else keeps its original.
import { PHONE_IMAGES } from "@/content/phone-images";

export const isPhone = () => typeof window !== "undefined" && Math.min(window.innerWidth, screen.width) < 760;
export function phoneSrc(src: string) {
  if (!src || !isPhone()) return src;
  let path = src; try { path = decodeURI(new URL(src, location.href).pathname); } catch {}
  return PHONE_IMAGES.has(path) ? src.replace(/\.webp(\?.*)?$/i, ".m.webp$1") : src;
}
