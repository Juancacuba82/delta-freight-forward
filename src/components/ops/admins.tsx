"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { OpsShell } from "./ops-shell";
import { useI18n } from "@/i18n/language-context";
import type { OpsUser } from "@/lib/ops-types";

export function OpsAdmins() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const [user, setUser] = useState("");
  const [admins, setAdmins] = useState<OpsUser[] | null>(null);
  const [error, setError] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editUser, setEditUser] = useState("");
  const [editPass, setEditPass] = useState("");

  function mapError(code: string) {
    const map: Record<string, string> = {
      exists: t.ops.exists,
      "weak-password": t.ops.weak,
      "invalid-username": t.ops.badUser,
      "last-admin": t.ops.lastAdmin,
      self: t.ops.cannotRemoveSelf,
    };
    return map[code] || code;
  }

  async function load() {
    const session = await fetch("/api/ops/session");
    if (!session.ok) {
      router.replace("/ops/login");
      return;
    }
    const s = await session.json();
    setUser(s.user);
    const res = await fetch("/api/ops/admins");
    const data = await res.json();
    if (!res.ok) {
      setError(
        data.error === "no-table" || String(data.error).includes("ops_users")
          ? t.ops.needTable
          : String(data.error ?? "error"),
      );
      setAdmins([]);
      return;
    }
    setError("");
    setAdmins(data.admins);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/ops/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(mapError(data.error));
      return;
    }
    setUsername("");
    setPassword("");
    await load();
  }

  function startEdit(admin: OpsUser) {
    setEditingId(admin.id);
    setEditUser(admin.username);
    setEditPass("");
    setError("");
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingId) return;
    setBusy(true);
    setError("");
    const res = await fetch(`/api/ops/admins/${editingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: editUser,
        password: editPass,
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(mapError(data.error));
      return;
    }
    setEditingId(null);
    setEditPass("");
    await load();
  }

  async function remove(id: string) {
    if (!window.confirm(t.ops.confirmRemove)) return;
    setBusy(true);
    setError("");
    const res = await fetch(`/api/ops/admins/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(mapError(data.error));
      return;
    }
    await load();
  }

  if (!user || !admins) {
    return (
      <div className="flex min-h-screen items-center justify-center text-mist">
        <span className="spin" />
      </div>
    );
  }

  return (
    <OpsShell user={user}>
      <div className="mx-auto max-w-3xl px-5 py-10">
        <p className="label text-gold">{t.ops.admins}</p>
        <h1 className="mt-2 font-display text-4xl">{t.ops.addAdmin}</h1>

        <form onSubmit={create} className="mt-8 space-y-4 rounded-3xl border border-paper/10 bg-steel p-6">
          <div>
            <label className="label" htmlFor="nu">
              {t.ops.user}
            </label>
            <input
              id="nu"
              className="field"
              value={username}
              autoComplete="off"
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="np">
              {t.ops.password}
            </label>
            <input
              id="np"
              className="field"
              type="password"
              value={password}
              autoComplete="new-password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="text-sm text-signal">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? <span className="spin" /> : null}
            {t.ops.createAdmin}
          </button>
        </form>

        <ul className="mt-8 space-y-3">
          {admins.map((admin) => {
            const isSelf = admin.username === user;
            const canDelete = !isSelf && admins.length > 1;
            const editing = editingId === admin.id;
            return (
              <li
                key={admin.id}
                className="rounded-2xl border border-paper/10 bg-steel px-5 py-4"
              >
                {editing ? (
                  <form onSubmit={saveEdit} className="space-y-3">
                    <div>
                      <label className="label" htmlFor={`eu-${admin.id}`}>
                        {t.ops.user}
                      </label>
                      <input
                        id={`eu-${admin.id}`}
                        className="field"
                        value={editUser}
                        autoComplete="off"
                        onChange={(e) => setEditUser(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor={`ep-${admin.id}`}>
                        {t.ops.newPassword}
                      </label>
                      <input
                        id={`ep-${admin.id}`}
                        className="field"
                        type="password"
                        value={editPass}
                        placeholder={t.ops.passwordHint}
                        autoComplete="new-password"
                        onChange={(e) => setEditPass(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="submit" className="btn btn-primary py-2 text-sm" disabled={busy}>
                        {t.ops.save}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost py-2 text-sm"
                        disabled={busy}
                        onClick={() => setEditingId(null)}
                      >
                        {t.ops.cancel}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{admin.username}</p>
                      <p className="text-xs text-mist">
                        {t.ops.createdBy} {admin.createdBy} ·{" "}
                        {new Date(admin.createdAt).toLocaleString(
                          lang === "es" ? "es-US" : "en-US",
                        )}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn btn-ghost py-2 text-sm"
                        disabled={busy}
                        onClick={() => startEdit(admin)}
                      >
                        {t.ops.edit}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost py-2 text-sm"
                        disabled={busy || !canDelete}
                        title={
                          isSelf
                            ? t.ops.cannotRemoveSelf
                            : admins.length <= 1
                              ? t.ops.lastAdmin
                              : undefined
                        }
                        onClick={() => canDelete && remove(admin.id)}
                      >
                        {t.ops.remove}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </OpsShell>
  );
}
