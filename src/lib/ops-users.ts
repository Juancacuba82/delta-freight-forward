import { hashPassword, verifyPassword } from "./password";
import { supabaseEnabled, supabaseHeaders, supabaseUrl } from "./supabase-rest";
import type { OpsUser } from "./ops-types";

export type { OpsUser };

type OpsUserRow = OpsUser & { passwordHash: string };

function envUsers(): Record<string, string> {
  const raw = process.env.OPS_USERS || "admin:delta2027";
  const map: Record<string, string> = {};
  for (const pair of raw.split(",")) {
    const [user, ...rest] = pair.trim().split(":");
    const pass = rest.join(":");
    if (user && pass) map[user.trim()] = pass;
  }
  return map;
}

export async function listOpsUsers(): Promise<OpsUser[]> {
  if (!supabaseEnabled()) return [];
  const res = await fetch(
    supabaseUrl("ops_users?select=id,username,createdAt,createdBy&order=createdAt.asc"),
    { headers: supabaseHeaders(), cache: "no-store" },
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `list failed (${res.status})`);
  }
  return (await res.json()) as OpsUser[];
}

async function getByUsername(username: string): Promise<OpsUserRow | null> {
  if (!supabaseEnabled()) return null;
  const res = await fetch(
    supabaseUrl(
      `ops_users?username=eq.${encodeURIComponent(username)}&select=*`,
    ),
    { headers: supabaseHeaders(), cache: "no-store" },
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as OpsUserRow[];
  return rows[0] ?? null;
}

export async function createOpsUser(
  username: string,
  password: string,
  createdBy: string,
): Promise<OpsUser> {
  const clean = username.trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,32}$/.test(clean)) {
    throw new Error("invalid-username");
  }
  if (password.length < 8) throw new Error("weak-password");
  if (!supabaseEnabled()) throw new Error("no-db");

  const existing = await getByUsername(clean);
  if (existing) throw new Error("exists");

  const row = {
    id: crypto.randomUUID(),
    username: clean,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
    createdBy,
  };
  const res = await fetch(supabaseUrl("ops_users"), {
    method: "POST",
    headers: supabaseHeaders(),
    body: JSON.stringify(row),
  });
  if (!res.ok) {
    const text = await res.text();
    if (text.includes("ops_users") && res.status === 404) throw new Error("no-table");
    throw new Error(text || "create-failed");
  }
  const saved = (await res.json()) as OpsUserRow[];
  const user = saved[0] ?? row;
  return {
    id: user.id,
    username: user.username,
    createdAt: user.createdAt,
    createdBy: user.createdBy,
  };
}

export async function deleteOpsUser(id: string, actor: string) {
  const all = await listOpsUsers();
  if (all.length <= 1) throw new Error("last-admin");
  const target = all.find((u) => u.id === id);
  if (!target) throw new Error("not-found");
  if (target.username === actor) throw new Error("self");
  const res = await fetch(
    supabaseUrl(`ops_users?id=eq.${encodeURIComponent(id)}`),
    { method: "DELETE", headers: supabaseHeaders() },
  );
  if (!res.ok) throw new Error("delete-failed");
}

export async function verifyOpsLogin(username: string, password: string) {
  const clean = username.trim().toLowerCase();
  const row = await getByUsername(clean);
  if (row) {
    return verifyPassword(password, row.passwordHash) ? clean : null;
  }

  const fallback = envUsers()[clean] ?? envUsers()[username.trim()];
  if (!fallback || fallback !== password) return null;

  if (supabaseEnabled()) {
    try {
      await createOpsUser(clean, password, "bootstrap");
    } catch {
      // Table may not exist yet; login still succeeds from env.
    }
  }
  return clean;
}
