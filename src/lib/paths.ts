const passthrough = /^(https?:|mailto:|tel:|#)/;

export function withBase(path: string) {
  if (passthrough.test(path)) return path;
  const base = import.meta.env.BASE_URL || "/";
  const [, rawPathname = "", suffix = ""] = path.match(/^([^?#]*)([?#].*)?$/) ?? [];
  const pathname = rawPathname || "/";
  let normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const hasFileExtension = /\/[^/?#]+\.[^/?#]+$/.test(normalizedPath);
  if (normalizedPath !== "/" && !normalizedPath.endsWith("/") && !hasFileExtension) {
    normalizedPath = `${normalizedPath}/`;
  }
  normalizedPath = `${normalizedPath}${suffix}`;
  if (base === "/") return normalizedPath;
  return `${base.replace(/\/$/, "")}${normalizedPath}`;
}
