import crypto from "crypto";

const COOKIE_NAME = "finance_user";
const ITERATIONS = 100000;
const KEY_LENGTH = 64;
const DIGEST = "sha512";

export function json(data, status = 200) {
  return Response.json(data, { status });
}

export function badRequest(message) {
  return json({ error: message }, 400);
}

export function unauthorized() {
  return json({ error: "Please log in first." }, 401);
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, DIGEST)
    .toString("hex");

  return `pbkdf2:${ITERATIONS}:${salt}:${hash}`;
}

export function verifyPassword(password, storedPassword) {
  const parts = storedPassword.split(":");

  if (parts.length !== 4 || parts[0] !== "pbkdf2") {
    return false;
  }

  const iterations = Number(parts[1]);
  const salt = parts[2];
  const hash = parts[3];
  const verifyHash = crypto
    .pbkdf2Sync(password, salt, iterations, KEY_LENGTH, DIGEST)
    .toString("hex");

  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(verifyHash, "hex"));
}

export function getUserId(request) {
  const rawCookie = request.headers.get("cookie") || "";
  const userCookie = rawCookie
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${COOKIE_NAME}=`));

  if (!userCookie) {
    return null;
  }

  const value = Number(decodeURIComponent(userCookie.split("=")[1]));
  return Number.isInteger(value) && value > 0 ? value : null;
}

export function authCookie(userId) {
  return `${COOKIE_NAME}=${encodeURIComponent(userId)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`;
}

export function clearAuthCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function requireFields(body, fields) {
  const missing = fields.filter((field) => body[field] === undefined || body[field] === "");
  return missing.length ? `${missing.join(", ")} required.` : null;
}
