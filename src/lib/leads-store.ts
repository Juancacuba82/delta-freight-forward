import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { LeadPayload, LeadStatus, StoredLead } from "./lead";
import { runtimeEnv } from "./runtime-env";
import { supabaseConfig } from "./supabase-rest";

const FILE = path.join(process.cwd(), "data", "leads.json");

async function readFileStore(): Promise<StoredLead[]> {
  try {
    const raw = await readFile(FILE, "utf8");
    return JSON.parse(raw) as StoredLead[];
  } catch {
    return [];
  }
}

async function writeFileStore(leads: StoredLead[]) {
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify(leads, null, 2), "utf8");
}

export function makeReference(port: string) {
  const code = ["MIA", "TPA", "JAX"].includes(port) ? port : "FL";
  const n = Math.floor(10000 + Math.random() * 90000);
  return `DFF-${code}-${n}`;
}

export async function saveLead(payload: LeadPayload): Promise<StoredLead> {
  const lead: StoredLead = {
    ...payload,
    id: crypto.randomUUID(),
    reference: makeReference(payload.originPort),
    status: "new",
    createdAt: new Date().toISOString(),
  };

  const sb = await supabaseConfig();
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/leads`, {
      method: "POST",
      headers: sb.headers,
      body: JSON.stringify(lead),
    });
    if (!res.ok) {
      throw new Error(`Supabase insert failed (${res.status})`);
    }
    const rows = (await res.json()) as StoredLead[];
    return rows[0] ?? lead;
  }

  const all = await readFileStore();
  all.unshift(lead);
  await writeFileStore(all);
  return lead;
}

export async function listLeads(): Promise<StoredLead[]> {
  const sb = await supabaseConfig();
  if (!sb) {
    const env = await runtimeEnv();
    throw new Error(
      `supabase-not-configured (${env.bindingNames?.join(",") || "none"})`,
    );
  }
  const res = await fetch(
    `${sb.url}/rest/v1/leads?select=*&order=createdAt.desc`,
    { headers: sb.headers, cache: "no-store" },
  );
  if (!res.ok) {
    throw new Error(`Supabase list failed (${res.status}: ${await res.text()})`);
  }
  return (await res.json()) as StoredLead[];
}

export async function getLead(id: string): Promise<StoredLead | null> {
  const sb = await supabaseConfig();
  if (!sb) throw new Error("supabase-not-configured");
  const res = await fetch(
    `${sb.url}/rest/v1/leads?id=eq.${encodeURIComponent(id)}&select=*`,
    { headers: sb.headers, cache: "no-store" },
  );
  if (!res.ok) throw new Error(`Supabase get failed (${res.status})`);
  const rows = (await res.json()) as StoredLead[];
  return rows[0] ?? null;
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  return updateLead(id, { status });
}

export async function updateLead(
  id: string,
  patch: Partial<Pick<StoredLead, "status" | "opsNote" | "nextContactAt" | "opsNoteBy" | "opsNoteAt">>,
) {
  const sb = await supabaseConfig();
  if (!sb) throw new Error("supabase-not-configured");
  const res = await fetch(
    `${sb.url}/rest/v1/leads?id=eq.${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: sb.headers,
      body: JSON.stringify(patch),
    },
  );
  if (!res.ok) {
    const text = await res.text();
    if (text.toLowerCase().includes("opsnote") || text.toLowerCase().includes("nextcontact")) {
      throw new Error("need-followup-columns");
    }
    throw new Error(`Supabase update failed (${res.status})`);
  }
  const rows = (await res.json()) as StoredLead[];
  return rows[0] ?? null;
}

export async function deleteLead(id: string) {
  const sb = await supabaseConfig();
  if (!sb) throw new Error("supabase-not-configured");
  const res = await fetch(
    `${sb.url}/rest/v1/leads?id=eq.${encodeURIComponent(id)}`,
    { method: "DELETE", headers: sb.headers },
  );
  if (!res.ok) throw new Error(`Supabase delete failed (${res.status})`);
}
