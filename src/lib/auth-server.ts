import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db";

export const SESSION_COOKIE = "gastos_session";
const SESSION_DAYS = 60;

type UserRow = {
  id: string;
  email: string;
  password_hash: string;
};

type SessionRow = {
  id: string;
  user_id: string;
  expires_at: string | Date;
};

export type SessionUser = {
  id: string;
  email: string;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  try {
    const next = scryptSync(password, salt, 64);
    return timingSafeEqual(Buffer.from(hash, "hex"), next);
  } catch {
    return false;
  }
}

function newId(): string {
  return randomBytes(16).toString("hex");
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function sessionExpiry(): Date {
  return new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
}

export async function createUser(email: string, password: string): Promise<SessionUser> {
  const normalized = normalizeEmail(email);
  const id = newId();
  await sql(
    "insert into users (id, email, password_hash) values ($1, $2, $3)",
    [id, normalized, hashPassword(password)],
  );
  return { id, email: normalized };
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const rows = await sql<UserRow>("select id, email, password_hash from users where email = $1 limit 1", [
    normalizeEmail(email),
  ]);
  return rows[0] ?? null;
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const id = hashToken(token);
  await sql("insert into sessions (id, user_id, expires_at) values ($1, $2, $3)", [
    id,
    userId,
    sessionExpiry().toISOString(),
  ]);
  return token;
}

export async function destroySession(token: string | undefined): Promise<void> {
  if (!token) return;
  await sql("delete from sessions where id = $1", [hashToken(token)]);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const rows = await sql<SessionRow & { email: string }>(
    `select s.id, s.user_id, s.expires_at, u.email
     from sessions s
     join users u on u.id = s.user_id
     where s.id = $1
     limit 1`,
    [hashToken(token)],
  );
  const row = rows[0];
  if (!row) return null;

  const expires = new Date(row.expires_at);
  if (Number.isNaN(expires.getTime()) || expires.getTime() <= Date.now()) {
    await sql("delete from sessions where id = $1", [row.id]);
    return null;
  }

  return { id: row.user_id, email: row.email };
}

export async function setSessionCookie(token: string): Promise<void> {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
