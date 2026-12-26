import ipaddr from "ipaddr.js";

/** Azure's internal platform address sits in a public range. */
const CLOUD_INTERNAL = new Set(["168.63.129.16"]);

/** Only ordinary internet addresses. Anything reserved, private, tunnelled or mapped is refused. */
export function isPublicAddress(address: string): boolean {
  if (!ipaddr.isValid(address)) return false;
  return ipaddr.parse(address).range() === "unicast" && !CLOUD_INTERNAL.has(address);
}

const LOCAL_NAME = /(?:^|\.)(?:localhost|local|internal|intranet|lan|home|corp|test|invalid)$/;

export function parsePublicUrl(input: string): URL | null {
  const trimmed = input.trim();
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
  if (!URL.canParse(withScheme)) return null;
  const url = new URL(withScheme);
  const host = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.port || url.username || url.password) return null;
  if (ipaddr.isValid(host)) return isPublicAddress(host) ? url : null;
  if (!host.includes(".") || LOCAL_NAME.test(host)) return null;
  return url;
}
