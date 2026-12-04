import type { InterfaceLanguage } from "@/services/interfaceLanguage";

function getLocale(language: InterfaceLanguage): string {
  return language === "kn" ? "kn-IN" : "en-IN";
}

export function formatDateTime(
  isoString: string,
  language: InterfaceLanguage = "en"
): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat(getLocale(language), {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatShortDate(
  isoString: string,
  language: InterfaceLanguage = "en"
): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat(getLocale(language), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatSlaTarget(hours: number): string {
  if (hours < 24) {
    return `${hours}h (demo target)`;
  }
  const days = Math.round((hours / 24) * 10) / 10;
  return `${hours}h (~${days}d demo target)`;
}
