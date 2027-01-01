import { hashPassword, verifyPassword } from "./password";
import { getOpsUser } from "./ops-auth";
import { runtimeEnv } from "./runtime-env";
import { supabaseConfig } from "./supabase-rest";
import type { OpsRole, OpsUser } from "./ops-types";

export type { OpsRole, OpsUser };

type OpsUserRow = OpsUser & { passwordHash: string; role?: string };

function asRole(value: unknown): OpsRole {
  return value === "seller" ? "seller" : "admin";
}

export function normalizeUsername(username: string) {
  return username.trim().replace(/\s+/g, " ").toLowerCase();
}

function validUsername(username: string) {
  return username.length >= 2 && username.length <= 64 && /^[\p{L}\p{N} .'_-]+$/u.test(username);
}

function publicUser(row: Pick<OpsUserRow, "id" | "username" | "createdAt" | "createdBy" | "role">): OpsUser {
  return {
    id: row.id,
    username: row.username,
    role: asRole(row.role),
    createdAt: row.createdAt,
    createdBy: row.createdBy,
  };
}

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
    `${sb.url}/rest/v1/ops_users?select=id,username,role,createdAt,createdBy&order=createdAt.asc`,
    { headers: sb.headers, cache: "no-store" },
  );
  if (!res.ok) {
    const fallback = await fetch(
      `${sb.url}/rest/v1/ops_users?select=id,username,createdAt,createdBy&order=createdAt.asc`,
      { headers: sb.headers, cache: "no-store" },
    );
    if (!fallback.ok) {
      const text = await fallback.text();
      throw new Error(text || `list failed (${fallback.status})`);
    }
    const rows = (await fallback.json()) as OpsUserRow[];
    return rows.map(publicUser);
  }
  const rows = (await res.json()) as OpsUserRow[];
  return rows.map(publicUser);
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

export async function getOpsRole(username: string): Promise<OpsRole> {
  const row = await getByUsername(username);
  return asRole(row?.role);
}

export async function requireAdmin() {
  const user = await getOpsUser();
  if (!user) return { ok: false as const, status: 401 as const, user: null, role: null };
  const role = await getOpsRole(user);
  if (role !== "admin") {
    return { ok: false as const, status: 403 as const, user, role };
  }
  return { ok: true as const, status: 200 as const, user, role };
}

export async function createOpsUser(
  username: string,
  password: string,
  createdBy: string,
  role: OpsRole = "admin",
): Promise<OpsUser> {
  const clean = normalizeUsername(username);
  if (!validUsername(clean)) {
    throw new Error("invalid-username");
  }
  if (password.length < 8) throw new Error("weak-password");
  const safeRole: OpsRole = role === "seller" ? "seller" : "admin";
  const sb = await supabaseConfig();
  if (!sb) throw new Error("no-db");

  const existing = await getByUsername(clean);
  if (existing) throw new Error("exists");

  const row = {
    id: crypto.randomUUID(),
    username: clean,
    passwordHash: hashPassword(password),
    role: safeRole,
    createdAt: new Date().toISOString(),
    createdBy,
  };
  let res = await fetch(`${sb.url}/rest/v1/ops_users`, {
    method: "POST",
    headers: sb.headers,
    body: JSON.stringify(row),
  });
  if (!res.ok) {
    const { role: _role, ...withoutRole } = row;
    res = await fetch(`${sb.url}/rest/v1/ops_users`, {
      method: "POST",
      headers: sb.headers,
      body: JSON.stringify(withoutRole),
    });
    if (!res.ok) {
      const text = await res.text();
      if (text.includes("ops_users") && res.status === 404) throw new Error("no-table");
      if (text.toLowerCase().includes("role")) throw new Error("need-role-column");
      throw new Error(text || "create-failed");
    }
    if (safeRole === "seller") throw new Error("need-role-column");
  }
  const saved = (await res.json()) as OpsUserRow[];
  const user = saved[0] ?? row;
  return publicUser(user);
}

export async function updateOpsUser(
  id: string,
  actor: string,
  patch: { username?: string; password?: string; role?: OpsRole },
): Promise<{ admin: OpsUser; previousUsername: string }> {
  const sb = await supabaseConfig();
  if (!sb) throw new Error("no-db");
  const all = await listOpsUsers();
  const target = all.find((u) => u.id === id);
  if (!target) throw new Error("not-found");

  const adminCount = all.filter((u) => u.role === "admin").length;
  const body: Record<string, string> = {};
  if (patch.username !== undefined) {
    const clean = normalizeUsername(patch.username);
    if (!validUsername(clean)) throw new Error("invalid-username");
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
  if (patch.role !== undefined) {
    const nextRole: OpsRole = patch.role === "seller" ? "seller" : "admin";
    if (target.role === "admin" && nextRole !== "admin" && adminCount <= 1) {
      throw new Error("last-admin");
    }
    body.role = nextRole;
  }
  if (Object.keys(body).length === 0) {
    return { admin: target, previousUsername: target.username };
  }

  const res = await fetch(
    `${sb.url}/rest/v1/ops_users?id=eq.${encodeURIComponent(id)}`,
    { method: "PATCH", headers: sb.headers, body: JSON.stringify(body) },
  );
  if (!res.ok) {
    const text = await res.text();
    if (text.toLowerCase().includes("role")) throw new Error("need-role-column");
    throw new Error("update-failed");
  }
  const rows = (await res.json()) as OpsUserRow[];
  const saved = rows[0];
  return {
    previousUsername: target.username,
    admin: saved ? publicUser(saved) : { ...target, ...body, role: asRole(body.role ?? target.role) },
  };
}

export async function deleteOpsUser(id: string, actor: string) {
  const sb = await supabaseConfig();
  if (!sb) throw new Error("no-db");
  const all = await listOpsUsers();
  const target = all.find((u) => u.id === id);
  if (!target) throw new Error("not-found");
  if (target.username === actor) throw new Error("self");
  const adminCount = all.filter((u) => u.role === "admin").length;
  if (target.role === "admin" && adminCount <= 1) throw new Error("last-admin");
  const res = await fetch(
    `${sb.url}/rest/v1/ops_users?id=eq.${encodeURIComponent(id)}`,
    { method: "DELETE", headers: sb.headers },
  );
  if (!res.ok) throw new Error("delete-failed");
}

export async function verifyOpsLogin(username: string, password: string) {
  const clean = normalizeUsername(username);
  const row = await getByUsername(clean);
  if (row) {
    return verifyPassword(password, row.passwordHash) ? clean : null;
  }

  const fallback = (await envUsers())[clean];
  if (!fallback || fallback !== password) return null;

  try {
    await createOpsUser(clean, password, "bootstrap", "admin");
  } catch {
    // Table may not exist yet; login still succeeds from env.
  }
  return clean;
}
