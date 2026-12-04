import type { AuthenticatedUser } from "./apiClient";

export function getCitizenReturnPath(search: string): "/citizen/report" | null {
  const query = search.startsWith("?") ? search.slice(1) : search;
  return new URLSearchParams(query).get("returnTo") === "/citizen/report"
    ? "/citizen/report"
    : null;
}

export function getPostAuthPath(
  role: AuthenticatedUser["role"],
  search: string
): string {
  if (role === "Officer") return "/officer";
  return getCitizenReturnPath(search) ?? "/citizen";
}

export function getAuthPageHref(path: string, returnPath: string | null): string {
  return returnPath
    ? `${path}?returnTo=${encodeURIComponent(returnPath)}`
    : path;
}
