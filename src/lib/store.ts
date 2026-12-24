import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { createSeedStore } from "./seed";
import type { Store } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "crm.json");

let queue: Promise<unknown> = Promise.resolve();

async function ensureStore(): Promise<Store> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as Store;
  } catch {
    const seed = createSeedStore();
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(DATA_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

export async function readStore(): Promise<Store> {
  return ensureStore();
}

export async function withStore<T>(fn: (store: Store) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const store = await ensureStore();
    const result = await fn(store);
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function publicUser(store: Store, userId: string) {
  const user = store.users.find((item) => item.id === userId);
  if (!user) return null;
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
  };
}
