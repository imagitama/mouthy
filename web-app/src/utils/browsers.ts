export enum BrowserFamily {
  Firefox = "Firefox",
  Chromium = "Chromium",
  Other = "Other",
}

export const getBrowserFamily = (): BrowserFamily => {
  // modern Chromium browsers (Chrome, Edge, Brave, Opera, Vivaldi, etc.)
  const brands = (navigator as any).userAgentData?.brands as
    | { brand: string }[]
    | undefined;
  if (brands?.some((b) => b.brand === "Chromium"))
    return BrowserFamily.Chromium;

  const ua = navigator.userAgent;

  if (/Firefox\//i.test(ua)) return BrowserFamily.Firefox;

  // Chromium-based UAs include "Chrome/" (Edge: "Edg/", Opera: "OPR/")
  // Exclude Safari-only UAs, which have "Safari/" but not "Chrome/"
  if (/Chrome\/|Chromium\/|Edg\/|OPR\//i.test(ua))
    return BrowserFamily.Chromium;

  return BrowserFamily.Other;
};
