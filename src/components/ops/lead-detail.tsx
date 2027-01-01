"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Mail, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { OpsShell } from "./ops-shell";
import { useI18n } from "@/i18n/language-context";
import type { LeadStatus, StoredLead } from "@/lib/lead";

const STATUSES: LeadStatus[] = ["new", "contacted", "quoted", "closed"];

export function OpsLeadDetail() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [user, setUser] = useState("");
  const [role, setRole] = useState<"admin" | "seller">("seller");
  const [lead, setLead] = useState<StoredLead | null>(null);
  const [opsNote, setOpsNote] = useState("");
  const [nextContactAt, setNextContactAt] = useState("");
  const [noteBusy, setNoteBusy] = useState(false);
  const [noteMsg, setNoteMsg] = useState("");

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
      const res = await fetch(`/api/ops/leads/${params.id}`);
      if (!res.ok) {
        router.replace("/ops");
        return;
      }
      const data = await res.json();
      setLead(data.lead);
      setOpsNote(data.lead.opsNote ?? "");
      setNextContactAt(data.lead.nextContactAt ?? "");
    })();
  }, [params.id, router]);

  async function setStatus(status: LeadStatus) {
    if (!lead) return;
    const res = await fetch(`/api/ops/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (res.ok) setLead(data.lead);
  }

  async function saveFollowup(e: React.FormEvent) {
    e.preventDefault();
    if (!lead) return;
    setNoteBusy(true);
    setNoteMsg("");
    const res = await fetch(`/api/ops/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ opsNote, nextContactAt }),
    });
    const data = await res.json();
    setNoteBusy(false);
    if (!res.ok) {
      setNoteMsg(
        data.error === "need-followup-columns" ? t.ops.needFollowupColumns : String(data.error ?? "error"),
      );
      return;
    }
    setLead(data.lead);
    setOpsNote(data.lead.opsNote ?? "");
    setNextContactAt(data.lead.nextContactAt ?? "");
    setNoteMsg(t.ops.noteSaved);
  }

  if (!user || !lead) {
    return (
      <div className="flex min-h-screen items-center justify-center text-mist">
        <span className="spin" />
      </div>
    );
  }

  const wa = `https://wa.me/${lead.phone.replace(/\D/g, "")}`;
  const rows: [string, string][] = [
    ["Ref", lead.reference],
    ["Company", lead.companyName],
    ["Contact", lead.contactName],
    ["Email", lead.email],
    ["Phone", lead.phone],
    ["Preferred", lead.preferred],
    ["Origin", lead.originPort],
    ["Destination", `${lead.destinationCountry} ${lead.destinationPort}`.trim()],
    ["Status cargo", lead.cargoStatus],
    ["Equipment", `${lead.equipment} × ${lead.quantity}`],
    ["Commodity", lead.commodity || "—"],
    ["Weight", lead.weightKg || "—"],
    ["Hazardous", lead.hazardous],
    ["Ready", lead.readyDate || "—"],
    ["Inland", lead.inlandPickup === "yes" ? lead.pickupCity || "yes" : "port / CY"],
    ["Notes", lead.notes || "—"],
    ["Lang", lead.lang],
    [
      "Received",
      new Date(lead.createdAt).toLocaleString(lang === "es" ? "es-US" : "en-US"),
    ],
  ];

  return (
    <OpsShell user={user} role={role}>
      <div className="mx-auto max-w-3xl px-5 py-10">
        <Link href="/ops" className="inline-flex items-center gap-2 text-sm text-mist hover:text-paper">
          <ArrowLeft size={16} />
          {t.ops.inbox}
        </Link>
        <h1 className="mt-4 font-display text-4xl">{lead.companyName}</h1>
        <p className="mt-1 font-mono text-gold">{lead.reference}</p>

        <p className="label mt-8">{t.ops.status}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              data-active={lead.status === status}
              className="card-select py-3 text-center text-sm"
              onClick={() => setStatus(status)}
            >
              {t.ops[status]}
            </button>
          ))}
        </div>

        <form
          onSubmit={saveFollowup}
          className="mt-8 space-y-4 rounded-3xl border border-paper/10 bg-steel p-6"
        >
          <div>
            <label className="label" htmlFor="opsNote">
              {t.ops.teamNote}
            </label>
            <textarea
              id="opsNote"
              className="field min-h-28"
              value={opsNote}
              placeholder={t.ops.teamNoteHint}
              onChange={(e) => setOpsNote(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="nextContactAt">
              {t.ops.nextContact}
            </label>
            <input
              id="nextContactAt"
              className="field"
              type="date"
              value={nextContactAt}
              onChange={(e) => setNextContactAt(e.target.value)}
            />
          </div>
          {lead.opsNoteBy ? (
            <p className="text-xs text-mist">
              {t.ops.lastUpdatedBy}: {lead.opsNoteBy}
              {lead.opsNoteAt
                ? ` · ${new Date(lead.opsNoteAt).toLocaleString(lang === "es" ? "es-US" : "en-US")}`
                : ""}
            </p>
          ) : null}
          {noteMsg ? (
            <p className={`text-sm ${noteMsg === t.ops.noteSaved ? "text-gold" : "text-signal"}`}>
              {noteMsg}
            </p>
          ) : null}
          <button type="submit" className="btn btn-primary" disabled={noteBusy}>
            {noteBusy ? <span className="spin" /> : null}
            {t.ops.saveNote}
          </button>
        </form>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <a href={wa} target="_blank" rel="noreferrer" className="btn btn-primary">
            <MessageCircle size={16} />
            WhatsApp
          </a>
          <a href={`tel:${lead.phone}`} className="btn btn-ghost">
            <Phone size={16} />
            {lead.phone}
          </a>
          <a href={`mailto:${lead.email}?subject=${encodeURIComponent(lead.reference)}`} className="btn btn-ghost">
            <Mail size={16} />
            {lead.email}
          </a>
        </div>

        <button
          type="button"
          className="btn btn-ghost mt-8"
          onClick={async () => {
            if (!window.confirm(t.ops.confirmDeleteRequest)) return;
            const res = await fetch(`/api/ops/leads/${lead.id}`, { method: "DELETE" });
            if (res.ok) router.replace("/ops");
          }}
        >
          {t.ops.deleteRequest}
        </button>

        <dl className="mt-10 divide-y divide-paper/10 rounded-3xl border border-paper/10 bg-steel">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 px-5 py-3 text-sm">
              <dt className="text-mist">{k}</dt>
              <dd className="whitespace-pre-wrap">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </OpsShell>
  );
}
