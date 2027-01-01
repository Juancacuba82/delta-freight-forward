import { NextResponse } from "next/server";
import { getOpsUser } from "@/lib/ops-auth";
import { deleteLead, getLead, updateLead } from "@/lib/leads-store";
import type { LeadStatus } from "@/lib/lead";

const STATUSES: LeadStatus[] = ["new", "contacted", "quoted", "closed"];

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getOpsUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ lead });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getOpsUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const patch: {
    status?: LeadStatus;
    opsNote?: string;
    nextContactAt?: string;
    opsNoteBy?: string;
    opsNoteAt?: string;
  } = {};

  if (body?.status !== undefined) {
    const status = body.status as LeadStatus;
    if (!STATUSES.includes(status)) {
      return NextResponse.json({ error: "invalid status" }, { status: 400 });
    }
    patch.status = status;
  }
  if (body?.opsNote !== undefined) {
    patch.opsNote = String(body.opsNote).slice(0, 4000);
    patch.opsNoteBy = user;
    patch.opsNoteAt = new Date().toISOString();
  }
  if (body?.nextContactAt !== undefined) {
    const date = String(body.nextContactAt).trim();
    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "invalid-date" }, { status: 400 });
    }
    patch.nextContactAt = date;
  }
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "empty" }, { status: 400 });
  }

  try {
    const lead = await updateLead(id, patch);
    if (!lead) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json({ lead });
  } catch (err) {
    const code = err instanceof Error ? err.message : "error";
    return NextResponse.json({ error: code }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getOpsUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await deleteLead(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
