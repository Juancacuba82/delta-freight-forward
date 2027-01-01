import { NextResponse } from "next/server";
import { makeSession, setOpsCookie } from "@/lib/ops-auth";
import { verifyOpsLogin } from "@/lib/ops-users";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const username = String(body?.username ?? "").trim();
  const password = String(body?.password ?? "");
  const user = await verifyOpsLogin(username, password);
  if (!user) {
    return NextResponse.json({ error: "invalid" }, { status: 401 });
  }
  await setOpsCookie(makeSession(user));
  return NextResponse.json({ ok: true, username: user });
}
