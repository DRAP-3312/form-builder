type HeaderReader = { get(name: string): string | null };

export function extractClientIp(requestHeaders: HeaderReader) {
  const realIp = requestHeaders.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }
  const forwardedChain = requestHeaders.get("x-forwarded-for")?.split(",") ?? [];
  const nearestProxyEntry = forwardedChain[forwardedChain.length - 1]?.trim();
  return nearestProxyEntry || null;
}
