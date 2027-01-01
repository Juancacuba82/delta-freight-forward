import { NextResponse } from "next/server";
import { getOpsUser } from "@/lib/ops-auth";
import { createOpsUser, listOpsUsers } from "@/lib/ops-users";

export async function GET() {
  const user = await getOpsUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const admins = await listOpsUsers();
    return NextResponse.json({ admins });
  } catch (err) {
    const message = err instanceof Error ? err.message : "error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getOpsUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const username = String(body?.username ?? "");
  const password = String(body?.password ?? "");
  try {
    const admin = await createOpsUser(username, password, user);
    return NextResponse.json({ admin });
  } catch (err) {
    const code = err instanceof Error ? err.message : "error";
    const status =
      code === "exists" || code === "invalid-username" || code === "weak-password"
        ? 400
        : 500;
    return NextResponse.json({ error: code }, { status });
  }
}
