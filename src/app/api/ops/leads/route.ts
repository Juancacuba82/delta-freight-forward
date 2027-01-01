import { NextResponse } from "next/server";
import { getOpsUser } from "@/lib/ops-auth";
import { listLeads } from "@/lib/leads-store";

export async function GET() {
  const user = await getOpsUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const leads = await listLeads();
    return NextResponse.json({ leads });
  } catch (err) {
    const message = err instanceof Error ? err.message : "error";
    return NextResponse.json({ error: message, leads: [] }, { status: 500 });
  }
}
