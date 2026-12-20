export function isTrackingSuppressed(headers: {
  get(name: string): string | null;
}): boolean {
  const dnt = headers.get("dnt")?.trim();
  const gpc = headers.get("sec-gpc")?.trim();
  return dnt === "1" || gpc === "1";
}

export function shouldForwardIngestEvent(requestHeaders: {
  get(name: string): string | null;
}): boolean {
  return !isTrackingSuppressed(requestHeaders);
}
