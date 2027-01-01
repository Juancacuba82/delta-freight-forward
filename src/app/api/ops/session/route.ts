import { NextResponse } from "next/server";
import { getOpsUser } from "@/lib/ops-auth";

export async function GET() {
  const user = await getOpsUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user });
}
