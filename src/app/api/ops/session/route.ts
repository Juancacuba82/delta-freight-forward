import { NextResponse } from "next/server";
import { getOpsUser } from "@/lib/ops-auth";
import { getOpsRole } from "@/lib/ops-users";

export async function GET() {
  const user = await getOpsUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  const role = await getOpsRole(user);
  return NextResponse.json({ user, role });
}
