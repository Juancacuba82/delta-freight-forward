import { NextResponse } from "next/server";
import { saveLead } from "@/lib/leads-store";
import type { LeadPayload } from "@/lib/lead";
import { isReadyDateValid } from "@/lib/ready-date";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const required = [
    "originPort",
    "destinationCountry",
    "cargoStatus",
    "equipment",
    "companyName",
    "contactName",
    "email",
    "phone",
    "readyDate",
  ];
  for (const key of required) {
    if (!String((body as Record<string, unknown>)[key] ?? "").trim()) {
      return NextResponse.json({ error: `Missing ${key}` }, { status: 400 });
    }
  }

  if (!isReadyDateValid(String((body as { readyDate?: string }).readyDate))) {
    return NextResponse.json(
      { error: "Ready date must be at least 14 days from today" },
      { status: 400 },
    );
  }

  const lead = await saveLead(body as LeadPayload);
  return NextResponse.json({ ok: true, reference: lead.reference, id: lead.id });
}
