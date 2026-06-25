// Shared-password auth, edge-runtime compatible (uses Web Crypto, not Node's
// `crypto` module, so it works in both middleware and route handlers).

const encoder = new TextEncoder();

async function hmacHex(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export const AUTH_COOKIE = "tm_session";

/** The token we expect to find in the session cookie when logged in. */
export async function getExpectedToken(): Promise<string> {
  const password = process.env.SITE_PASSWORD || "";
  const secret = process.env.SESSION_SECRET || "change-me-session-secret";
  if (!password) return ""; // never matches a real cookie value
  return hmacHex(password, secret);
}

export async function passwordMatches(candidate: string): Promise<boolean> {
  const password = process.env.SITE_PASSWORD || "";
  return password.length > 0 && candidate === password;
}
