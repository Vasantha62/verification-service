
import crypto from "crypto";

function canonicalize(obj: any): any {
  if (Array.isArray(obj)) return obj.map(canonicalize);
  if (obj && typeof obj === "object") {
    const sorted: any = {};
    Object.keys(obj)
      .sort()
      .forEach((key) => (sorted[key] = canonicalize(obj[key])));
    return sorted;
  }
  return obj;
}

export function credentialHash(obj: any): string {
  const json = JSON.stringify(canonicalize(obj));
  return crypto.createHash("sha256").update(json).digest("hex");
}
