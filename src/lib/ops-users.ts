import { hashPassword, verifyPassword } from "./password";
import { runtimeEnv } from "./runtime-env";
import { supabaseConfig } from "./supabase-rest";
import type { OpsUser } from "./ops-types";

export type { OpsUser };

type OpsUserRow = OpsUser & { passwordHash: string };

async function envUsers(): Promise<Record<string, string>> {
  const env = await runtimeEnv();
  const raw = env.OPS_USERS || "admin:delta2027";
  const map: Record<string, string> = {};
  for (const pair of raw.split(",")) {
    const [user, ...rest] = pair.trim().split(":");
    const pass = rest.join(":");
    if (user && pass) map[user.trim().toLowerCase()] = pass;
  }
  return map;
}

export async function listOpsUsers(): Promise<OpsUser[]> {
  const sb = await supabaseConfig();
  if (!sb) throw new Error("no-db");
  const res = await fetch(
    `${sb.url}/rest/v1/ops_users?select=id,username,createdAt,createdBy&order=createdAt.asc`,
    { headers: sb.headers, cache: "no-store" },
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `list failed (${res.status})`);
  }
  return (await res.json()) as OpsUser[];
}

async function getByUsername(username: string): Promise<OpsUserRow | null> {
  const sb = await supabaseConfig();
  if (!sb) return null;
  const res = await fetch(
    `${sb.url}/rest/v1/ops_users?username=eq.${encodeURIComponent(username)}&select=*`,
    { headers: sb.headers, cache: "no-store" },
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
  const sb = await supabaseConfig();
  if (!sb) throw new Error("no-db");

  const existing = await getByUsername(clean);
  if (existing) throw new Error("exists");

  const row = {
    id: crypto.randomUUID(),
    username: clean,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
    createdBy,
  };
  const res = await fetch(`${sb.url}/rest/v1/ops_users`, {
    method: "POST",
    headers: sb.headers,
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

export async function updateOpsUser(
  id: string,
  _actor: string,
  patch: { username?: string; password?: string },
): Promise<{ admin: OpsUser; previousUsername: string }> {
  const sb = await supabaseConfig();
  if (!sb) throw new Error("no-db");
  const all = await listOpsUsers();
  const target = all.find((u) => u.id === id);
  if (!target) throw new Error("not-found");

  const body: Record<string, string> = {};
  if (patch.username !== undefined) {
    const clean = patch.username.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,32}$/.test(clean)) throw new Error("invalid-username");
    if (clean !== target.username) {
      const taken = await getByUsername(clean);
      if (taken) throw new Error("exists");
    }
    body.username = clean;
  }
  if (patch.password !== undefined && patch.password.length > 0) {
    if (patch.password.length < 8) throw new Error("weak-password");
    body.passwordHash = hashPassword(patch.password);
  }
  if (Object.keys(body).length === 0) {
    return { admin: target, previousUsername: target.username };
  }

  const res = await fetch(
    `${sb.url}/rest/v1/ops_users?id=eq.${encodeURIComponent(id)}`,
    { method: "PATCH", headers: sb.headers, body: JSON.stringify(body) },
  );
  if (!res.ok) throw new Error("update-failed");
  const rows = (await res.json()) as OpsUser[];
  const saved = rows[0];
  return {
    previousUsername: target.username,
    admin: {
      id: saved?.id ?? target.id,
      username: saved?.username ?? body.username ?? target.username,
      createdAt: saved?.createdAt ?? target.createdAt,
      createdBy: saved?.createdBy ?? target.createdBy,
    },
  };
}

export async function deleteOpsUser(id: string, actor: string) {
  const sb = await supabaseConfig();
  if (!sb) throw new Error("no-db");
  const all = await listOpsUsers();
  if (all.length <= 1) throw new Error("last-admin");
  const target = all.find((u) => u.id === id);
  if (!target) throw new Error("not-found");
  if (target.username === actor) throw new Error("self");
  const res = await fetch(
    `${sb.url}/rest/v1/ops_users?id=eq.${encodeURIComponent(id)}`,
    { method: "DELETE", headers: sb.headers },
  );
  if (!res.ok) throw new Error("delete-failed");
}

export async function verifyOpsLogin(username: string, password: string) {
  const clean = username.trim().toLowerCase();
  const row = await getByUsername(clean);
  if (row) {
    return verifyPassword(password, row.passwordHash) ? clean : null;
  }

  const fallback = (await envUsers())[clean];
  if (!fallback || fallback !== password) return null;

  try {
    await createOpsUser(clean, password, "bootstrap");
  } catch {
    // Table may not exist yet; login still succeeds from env.
  }
  return clean;
}
