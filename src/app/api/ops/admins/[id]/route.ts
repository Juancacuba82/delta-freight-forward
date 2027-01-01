import { NextResponse } from "next/server";
import { getOpsUser, makeSession, setOpsCookie } from "@/lib/ops-auth";
import { deleteOpsUser, updateOpsUser } from "@/lib/ops-users";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getOpsUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => null);
  try {
    const { admin, previousUsername } = await updateOpsUser(id, user, {
      username: body?.username !== undefined ? String(body.username) : undefined,
      password: body?.password !== undefined ? String(body.password) : undefined,
    });
    if (previousUsername === user && admin.username !== user) {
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
  const user = await getOpsUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await deleteOpsUser(id, user);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const code = err instanceof Error ? err.message : "error";
    return NextResponse.json({ error: code }, { status: 400 });
  }
}
