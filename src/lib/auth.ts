import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "./constants";
import { readStore, withStore } from "./store";
import type { User } from "./types";

export { hashPassword, verifyPassword } from "./password";

export async function createSession(userId: string) {
  const token = randomBytes(24).toString("hex");
  const expires = Date.now() + 7 * 24 * 60 * 60 * 1000;
  await withStore((store) => {
    store.sessions[token] = { userId, expires };
  });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return token;
}

export async function clearSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await withStore((store) => {
      delete store.sessions[token];
    });
  }
  jar.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const store = await readStore();
  const session = store.sessions[token];
  if (!session || session.expires < Date.now()) return null;
  return store.users.find((user) => user.id === session.userId) ?? null;
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) {
    const error = new Error("Не авторизован");
    (error as Error & { status: number }).status = 401;
    throw error;
  }
  return user;
}
