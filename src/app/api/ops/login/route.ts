import { NextResponse } from "next/server";
import { makeSession, setOpsCookie, verifyCredentials } from "@/lib/ops-auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const username = String(body?.username ?? "").trim();
  const password = String(body?.password ?? "");
  if (!verifyCredentials(username, password)) {
    return NextResponse.json({ error: "invalid" }, { status: 401 });
  }
  await setOpsCookie(makeSession(username));
  return NextResponse.json({ ok: true, username });
}
