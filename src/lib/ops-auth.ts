import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "dff_ops";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  return process.env.OPS_SECRET || "delta-freight-dev-secret-change-me";
}

function users(): Record<string, string> {
  const raw = process.env.OPS_USERS || "admin:delta2027";
  const map: Record<string, string> = {};
  for (const pair of raw.split(",")) {
    const [user, ...rest] = pair.trim().split(":");
    const pass = rest.join(":");
    if (user && pass) map[user.trim()] = pass;
  }
  return map;
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export function verifyCredentials(username: string, password: string) {
  const expected = users()[username];
  if (!expected) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(password);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function makeSession(username: string) {
  const exp = Date.now() + MAX_AGE * 1000;
  const payload = `${username}.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export function readSession(token: string | undefined) {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [username, exp, sig] = parts;
  const payload = `${username}.${exp}`;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (Number(exp) < Date.now()) return null;
  if (!users()[username]) return null;
  return username;
}

export async function getOpsUser() {
  const jar = await cookies();
  return readSession(jar.get(COOKIE)?.value);
}

export async function setOpsCookie(token: string) {
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearOpsCookie() {
  const jar = await cookies();
  jar.delete(COOKIE);
}
