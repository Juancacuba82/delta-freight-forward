import { NextResponse } from "next/server";
import { getOpsUser } from "@/lib/ops-auth";
import { deleteOpsUser } from "@/lib/ops-users";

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
