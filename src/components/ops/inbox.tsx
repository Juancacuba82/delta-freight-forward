"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { OpsShell } from "./ops-shell";
import { useI18n } from "@/i18n/language-context";
import type { StoredLead } from "@/lib/lead";

export function OpsInbox() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const [user, setUser] = useState("");
  const [role, setRole] = useState<"admin" | "seller">("seller");
  const [leads, setLeads] = useState<StoredLead[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    (async () => {
      const session = await fetch("/api/ops/session");
      if (!session.ok) {
        router.replace("/ops/login");
        return;
      }
      const s = await session.json();
      setUser(s.user);
      setRole(s.role === "admin" ? "admin" : "seller");
      const res = await fetch("/api/ops/leads");
      if (res.status === 401) {
        router.replace("/ops/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "error");
        setLeads([]);
        return;
      }
      setError("");
      setLeads(data.leads);
    })();
  }, [router]);

  async function remove(id: string) {
    if (!window.confirm(t.ops.confirmDeleteRequest)) return;
    setBusyId(id);
    const res = await fetch(`/api/ops/leads/${id}`, { method: "DELETE" });
    setBusyId("");
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "error");
      return;
    }
    setLeads((current) => (current ?? []).filter((lead) => lead.id !== id));
  }

  const statusLabel = {
    new: t.ops.new,
    contacted: t.ops.contacted,
    quoted: t.ops.quoted,
    closed: t.ops.closed,
  };

  if (!user || !leads) {
    return (
      <div className="flex min-h-screen items-center justify-center text-mist">
        <span className="spin" />
      </div>
    );
  }

  return (
    <OpsShell user={user} role={role}>
      <div className="mx-auto max-w-6xl px-5 py-10">
        <p className="label text-gold">{t.ops.inbox}</p>
        <h1 className="mt-2 font-display text-4xl">{t.ops.title}</h1>
        {error && <p className="mt-4 text-sm text-signal">{error}</p>}
        {leads.length === 0 ? (
          <p className="mt-8 text-mist">{t.ops.empty}</p>
        ) : (
          <ul className="mt-8 space-y-3">
            {leads.map((lead) => (
              <li
                key={lead.id}
                className="relative rounded-2xl border border-paper/10 bg-steel transition hover:border-gold/40"
              >
                <Link href={`/ops/${lead.id}`} className="block p-5 pr-28">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm text-gold">{lead.reference}</p>
                      <p className="mt-1 text-lg font-semibold">
                        {lead.companyName} · {lead.contactName}
                      </p>
                      <p className="mt-1 text-sm text-mist">
                        {lead.originPort} → {lead.destinationCountry}
                        {lead.destinationPort ? ` (${lead.destinationPort})` : ""} ·{" "}
                        {lead.cargoStatus} · {lead.equipment} × {lead.quantity}
                      </p>
                    </div>
                    <span className="rounded-full border border-gold/30 px-3 py-1 text-xs uppercase tracking-wide text-gold">
                      {statusLabel[lead.status]}
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-mist">
                    {new Date(lead.createdAt).toLocaleString(
                      lang === "es" ? "es-US" : "en-US",
                    )}
                    {lead.nextContactAt
                      ? ` · ${t.ops.nextContact}: ${lead.nextContactAt}`
                      : ""}
                  </p>
                  {lead.opsNote ? (
                    <p className="mt-2 line-clamp-2 text-sm text-paper/80">{lead.opsNote}</p>
                  ) : null}
                  <div className="mt-3 flex gap-3 text-mist">
                    <MessageCircle size={16} />
                    <Phone size={16} />
                    <Mail size={16} />
                  </div>
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost absolute bottom-4 right-4 py-2 text-sm"
                  disabled={busyId === lead.id}
                  onClick={() => remove(lead.id)}
                >
                  {t.ops.deleteRequest}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </OpsShell>
  );
}
