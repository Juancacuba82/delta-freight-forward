import { NextResponse } from "next/server";
import { makeSession, setOpsCookie } from "@/lib/ops-auth";
import { deleteOpsUser, requireAdmin, updateOpsUser } from "@/lib/ops-users";
import type { OpsRole } from "@/lib/ops-types";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: "unauthorized" }, { status: auth.status });
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const role: OpsRole | undefined =
    body?.role === undefined ? undefined : body.role === "seller" ? "seller" : "admin";
  try {
    const { admin, previousUsername } = await updateOpsUser(id, auth.user, {
      username: body?.username !== undefined ? String(body.username) : undefined,
      password: body?.password !== undefined ? String(body.password) : undefined,
      role,
    });
    if (previousUsername === auth.user && admin.username !== auth.user) {
      await setOpsCookie(makeSession(admin.username));
    }
    return NextResponse.json({ admin });
  } catch (err) {
    const code = err instanceof Error ? err.message : "error";
    return NextResponse.json({ error: code }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: "unauthorized" }, { status: auth.status });
  const { id } = await params;
  try {
    await deleteOpsUser(id, auth.user);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const code = err instanceof Error ? err.message : "error";
    return NextResponse.json({ error: code }, { status: 400 });
  }
}
