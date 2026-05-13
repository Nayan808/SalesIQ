/**
 * User store with graceful fallback for read-only filesystems (Vercel).
 *
 * Local dev  → reads & writes data/users.json
 * Vercel     → reads data/users.json (deployed with the project),
 *              new registrations persist in module-level memory for the
 *              lifetime of the serverless container.
 */

import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  password: string; // bcrypt hash
  createdAt: string;
}

const STORE_PATH = path.join(process.cwd(), "data", "users.json");

// Module-level cache — persists across requests in the same container
let cache: StoredUser[] | null = null;

function read(): StoredUser[] {
  if (cache !== null) return cache;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf-8").trim();
      cache = raw ? (JSON.parse(raw) as StoredUser[]) : [];
      return cache;
    }
  } catch {}
  cache = [];
  return cache;
}

function persist(users: StoredUser[]): void {
  cache = users; // always update memory
  try {
    const dir = path.dirname(STORE_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(users, null, 2));
  } catch {
    // Filesystem is read-only (Vercel production) — memory-only is fine
  }
}

export const usersStore = {
  findByEmail(email: string): StoredUser | null {
    return read().find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  },

  findById(id: string): StoredUser | null {
    return read().find((u) => u.id === id) ?? null;
  },

  exists(email: string): boolean {
    return !!this.findByEmail(email);
  },

  create(data: { name: string; email: string; password: string }): StoredUser {
    const users = read();
    const user: StoredUser = {
      id: randomUUID(),
      name: data.name,
      email: data.email.toLowerCase(),
      password: data.password,
      createdAt: new Date().toISOString(),
    };
    persist([...users, user]);
    return user;
  },
};
