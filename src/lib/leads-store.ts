import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { LeadPayload, LeadStatus, StoredLead } from "./lead";

const FILE = path.join(process.cwd(), "data", "leads.json");

function supabaseEnabled() {
  return Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

function headers() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
}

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

  if (supabaseEnabled()) {
    const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/leads`, {
      method: "POST",
      headers: headers(),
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
  if (supabaseEnabled()) {
    const res = await fetch(
      `${process.env.SUPABASE_URL}/rest/v1/leads?select=*&order=createdAt.desc`,
      { headers: headers(), cache: "no-store" },
    );
    if (!res.ok) throw new Error(`Supabase list failed (${res.status})`);
    return (await res.json()) as StoredLead[];
  }
  return readFileStore();
}

export async function getLead(id: string): Promise<StoredLead | null> {
  if (supabaseEnabled()) {
    const res = await fetch(
      `${process.env.SUPABASE_URL}/rest/v1/leads?id=eq.${encodeURIComponent(id)}&select=*`,
      { headers: headers(), cache: "no-store" },
    );
    if (!res.ok) throw new Error(`Supabase get failed (${res.status})`);
    const rows = (await res.json()) as StoredLead[];
    return rows[0] ?? null;
  }
  return (await readFileStore()).find((l) => l.id === id) ?? null;
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  if (supabaseEnabled()) {
    const res = await fetch(
      `${process.env.SUPABASE_URL}/rest/v1/leads?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({ status }),
      },
    );
    if (!res.ok) throw new Error(`Supabase update failed (${res.status})`);
    const rows = (await res.json()) as StoredLead[];
    return rows[0] ?? null;
  }
  const all = await readFileStore();
  const next = all.map((l) => (l.id === id ? { ...l, status } : l));
  await writeFileStore(next);
  return next.find((l) => l.id === id) ?? null;
}
