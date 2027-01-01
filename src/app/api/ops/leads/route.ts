import { NextResponse } from "next/server";
import { getOpsUser } from "@/lib/ops-auth";
import { listLeads } from "@/lib/leads-store";

export async function GET() {
  const user = await getOpsUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const leads = await listLeads();
  return NextResponse.json({ leads });
}
