import { NextResponse } from "next/server";
import { createOpsUser, listOpsUsers, requireAdmin } from "@/lib/ops-users";
import type { OpsRole } from "@/lib/ops-types";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: "unauthorized" }, { status: auth.status });
  try {
    const admins = await listOpsUsers();
    return NextResponse.json({ admins });
  } catch (err) {
    const message = err instanceof Error ? err.message : "error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: "unauthorized" }, { status: auth.status });
  const body = await request.json().catch(() => null);
  const username = String(body?.username ?? "");
  const password = String(body?.password ?? "");
  const role: OpsRole = body?.role === "seller" ? "seller" : "admin";
  try {
    const admin = await createOpsUser(username, password, auth.user, role);
    return NextResponse.json({ admin });
  } catch (err) {
    const code = err instanceof Error ? err.message : "error";
    const status =
      code === "exists" ||
      code === "invalid-username" ||
      code === "weak-password" ||
      code === "need-role-column"
        ? 400
        : 500;
    return NextResponse.json({ error: code }, { status });
  }
}
