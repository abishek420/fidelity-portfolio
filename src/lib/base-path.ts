// The GitHub Pages project is mounted under a repository subdirectory. Development stays at /.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function withBasePath(path: string): string {
  if (!BASE_PATH || !path.startsWith("/") || path.startsWith("//")) return path;
  if (path === BASE_PATH || path.startsWith(BASE_PATH + "/") || path.startsWith(BASE_PATH + "?") || path.startsWith(BASE_PATH + "#")) return path;
  return BASE_PATH + path;
}

export function normalizeRoute(path: string): string {
  const relative = BASE_PATH && (path === BASE_PATH || path.startsWith(BASE_PATH + "/"))
    ? path.slice(BASE_PATH.length)
    : path;
  return relative.replace(/\/+$/, "") || "/";
}
