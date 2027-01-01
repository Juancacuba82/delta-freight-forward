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
      setError(data.error === "no-table" || String(data.error).includes("ops_users")
        ? t.ops.needTable
        : String(data.error ?? "error"));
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
      const map: Record<string, string> = {
        exists: t.ops.exists,
        "weak-password": t.ops.weak,
        "invalid-username": t.ops.badUser,
      };
      setError(map[data.error] || data.error);
      return;
    }
    setUsername("");
    setPassword("");
    await load();
  }

  async function remove(id: string) {
    setBusy(true);
    const res = await fetch(`/api/ops/admins/${id}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error);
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
          {admins.map((admin) => (
            <li
              key={admin.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-paper/10 bg-steel px-5 py-4"
            >
              <div>
                <p className="font-semibold">{admin.username}</p>
                <p className="text-xs text-mist">
                  {t.ops.createdBy} {admin.createdBy} ·{" "}
                  {new Date(admin.createdAt).toLocaleString(
                    lang === "es" ? "es-US" : "en-US",
                  )}
                </p>
              </div>
              {admin.username !== user && admins.length > 1 && (
                <button
                  type="button"
                  className="btn btn-ghost py-2 text-sm"
                  disabled={busy}
                  onClick={() => remove(admin.id)}
                >
                  {t.ops.remove}
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </OpsShell>
  );
}
