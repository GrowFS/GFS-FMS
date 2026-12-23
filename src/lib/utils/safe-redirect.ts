/** Relative in-app paths only (open redirect safe). */
export function sanitizeRedirectPath(value: string | null | undefined): string {
  if (!value || typeof value !== "string") {
    return "/overview";
  }
  const path = value.trim();
  if (!path.startsWith("/") || path.startsWith("//")) {
    return "/overview";
  }
  return path;
}