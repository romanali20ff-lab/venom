// Stateless, signed admin session cookie — no extra DB table needed.
// Cookie payload: base64url(email + "." + expiryMs) + "." + hex(HMAC-SHA256 signature)
// Verified on every /api/admin/* request using ADMIN_SESSION_SECRET.

export const ADMIN_COOKIE_NAME = "venom_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function toB64Url(bytes) {
  let str = typeof bytes === "string" ? bytes : String.fromCharCode(...bytes);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(b64url) {
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  return atob(b64);
}

function toHex(buffer) {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  return bytes;
}

async function hmacSign(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return toHex(sig);
}

export async function createAdminSessionCookie(env, email) {
  const expiry = Date.now() + SESSION_TTL_MS;
  // JSON-encode the payload so the email (which may contain ".") can't
  // corrupt parsing — a plain "email.expiry" string breaks because emails
  // themselves contain dots (e.g. "user.name@gmail.com").
  const payload = JSON.stringify({ email, expiry });
  const payloadB64 = toB64Url(payload);
  const signature = await hmacSign(env.ADMIN_SESSION_SECRET, payloadB64);
  const token = `${payloadB64}.${signature}`;
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  return `${ADMIN_COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function clearAdminSessionCookie() {
  return `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

function getCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  const match = header.split(";").map((c) => c.trim()).find((c) => c.startsWith(`${name}=`));
  return match ? match.slice(name.length + 1) : null;
}

// Returns the admin email if the request has a valid session cookie, otherwise null.
export async function verifyAdminSession(request, env) {
  if (!env.ADMIN_SESSION_SECRET || !env.ADMIN_EMAIL) return null;
  const token = getCookie(request, ADMIN_COOKIE_NAME);
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, signature] = parts;

  const expectedSig = await hmacSign(env.ADMIN_SESSION_SECRET, payloadB64);
  if (expectedSig !== signature) return null;

  let email, expiry;
  try {
    const decoded = JSON.parse(fromB64Url(payloadB64));
    email = decoded.email;
    expiry = decoded.expiry;
  } catch {
    return null;
  }
  if (!email || !expiry || Date.now() > expiry) return null;
  if (email !== env.ADMIN_EMAIL) return null;

  return email;
}

// Verifies a plaintext password against a PBKDF2 hash+salt stored as env vars
// (ADMIN_PASSWORD_HASH, ADMIN_PASSWORD_SALT — both hex strings).
export async function verifyAdminPassword(env, password) {
  if (!env.ADMIN_PASSWORD_HASH || !env.ADMIN_PASSWORD_SALT) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: fromHex(env.ADMIN_PASSWORD_SALT),
      iterations: 100000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  const derivedHex = toHex(derived);
  // Constant-time-ish comparison
  if (derivedHex.length !== env.ADMIN_PASSWORD_HASH.length) return false;
  let diff = 0;
  for (let i = 0; i < derivedHex.length; i++) {
    diff |= derivedHex.charCodeAt(i) ^ env.ADMIN_PASSWORD_HASH.charCodeAt(i);
  }
  return diff === 0;
}
