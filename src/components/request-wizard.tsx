"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { company, containerTypes, DESTINATIONS } from "@/lib/company";
import { emptyLead, type LeadPayload } from "@/lib/lead";
import { isReadyDateValid, minReadyDate } from "@/lib/ready-date";
import { useI18n } from "@/i18n/language-context";

const DRAFT_KEY = "dff-draft";

function emailOk(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

export function RequestWizard() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [destQuery, setDestQuery] = useState("");
  const [earliest, setEarliest] = useState("");
  const [data, setData] = useState<LeadPayload>(() => emptyLead());

  useEffect(() => {
    const draft = sessionStorage.getItem(DRAFT_KEY);
    const next = draft ? { ...emptyLead(), ...JSON.parse(draft) } : emptyLead();
    const port = params.get("port");
    if (port === "MIA" || port === "TPA" || port === "JAX") {
      next.originPort = port;
    }
    next.lang = lang;
    if (next.readyDate && !isReadyDateValid(next.readyDate)) {
      next.readyDate = "";
    }
    setData(next);
    if (next.destinationCountry) setDestQuery(next.destinationCountry);
  }, [params, lang]);

  useEffect(() => {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 1600);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  useEffect(() => {
    setEarliest(minReadyDate());
  }, []);

  const matches = useMemo(() => {
    const q = destQuery.trim().toLowerCase();
    return DESTINATIONS.filter((c) => c.toLowerCase().includes(q)).slice(0, 8);
  }, [destQuery]);

  function patch(partial: Partial<LeadPayload>) {
    setData((d) => ({ ...d, ...partial }));
  }

  function validate(current: number) {
    const e: Record<string, string> = {};
    if (current === 0) {
      if (!data.originPort) e.originPort = t.form.errors.port;
      if (!data.destinationCountry) e.destinationCountry = t.form.errors.destination;
      if (!data.cargoStatus) e.cargoStatus = t.form.errors.cargo;
    }
    if (current === 1) {
      if (!data.equipment) e.equipment = t.form.errors.equipment;
      if (!data.quantity || Number(data.quantity) < 1) e.quantity = t.form.errors.quantity;
    }
    if (current === 2) {
      if (!isReadyDateValid(data.readyDate)) e.readyDate = t.form.errors.readyDate;
    }
    if (current === 3) {
      if (!data.companyName.trim()) e.companyName = t.form.errors.company;
      if (!data.contactName.trim()) e.contactName = t.form.errors.name;
      if (!emailOk(data.email)) e.email = t.form.errors.email;
      if (!data.phone.trim()) e.phone = t.form.errors.phone;
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function goNext() {
    if (!validate(step)) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 280));
    setBusy(false);
    if (step < 3) setStep((s) => s + 1);
  }

  async function submit() {
    if (!validate(3)) return;
    setBusy(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, lang }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "fail");
      setToast(t.form.toastSent);
      sessionStorage.removeItem(DRAFT_KEY);
      await new Promise((r) => setTimeout(r, 400));
      router.push(`/request/thank-you?ref=${encodeURIComponent(json.reference)}`);
    } catch {
      setErrors({ submit: t.form.errors.email });
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-gold/40 bg-steel px-4 py-2 text-sm shadow-xl">
          {toast}
        </div>
      )}

      <p className="label text-gold">{t.form.stepOf.replace("{n}", String(step + 1))}</p>
      <h1 className="mt-2 font-display text-4xl">{t.form.title}</h1>
      <p className="mt-2 text-mist">{t.form.subtitle}</p>

      <ol className="mt-8 grid grid-cols-4 gap-2">
        {t.form.steps.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => i < step && setStep(i)}
              className={`w-full rounded-full py-2 text-xs tracking-wide ${
                i <= step
                  ? "bg-teal text-paper shadow-[0_0_0_1px_rgba(196,163,90,0.4)]"
                  : "bg-steel text-mist"
              }`}
            >
              {label}
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-steel">
        <div
          className="h-full bg-gold transition-all duration-300"
          style={{ width: `${((step + 1) / 4) * 100}%` }}
        />
      </div>

      <div className="mt-10 space-y-8">
        {step === 0 && (
          <section className="rise space-y-6">
            <div>
              <p className="label">{t.form.origin}</p>
              <p className="mb-3 text-sm text-mist">{t.form.originHint}</p>
              <div className="grid gap-3 md:grid-cols-3">
                {company.ports.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-active={data.originPort === p.id}
                    className="card-select"
                    onClick={() => {
                      patch({ originPort: p.id });
                      setToast(t.form.toastPort);
                    }}
                  >
                    <span className="font-mono text-xs text-gold">{p.code}</span>
                    <span className="mt-2 block text-lg font-semibold">{p.city}</span>
                    {data.originPort === p.id && (
                      <Check className="mt-3 text-gold" size={16} />
                    )}
                  </button>
                ))}
              </div>
              {errors.originPort && (
                <p className="mt-2 text-sm text-signal">{errors.originPort}</p>
              )}
            </div>

            <div>
              <label className="label" htmlFor="dest">
                {t.form.destination}
              </label>
              <input
                id="dest"
                className="field"
                value={destQuery}
                placeholder={t.form.destinationHint}
                autoComplete="off"
                onChange={(e) => {
                  const v = e.target.value;
                  setDestQuery(v);
                  const exact = DESTINATIONS.find(
                    (c) => c.toLowerCase() === v.trim().toLowerCase(),
                  );
                  patch({ destinationCountry: exact ?? "" });
                }}
              />
              {destQuery && !data.destinationCountry && (
                <ul className="relative z-30 mt-2 mb-28 overflow-hidden rounded-xl border border-paper/10 bg-steel shadow-2xl">
                  {matches.map((c) => (
                    <li key={c}>
                      <button
                        type="button"
                        className="w-full px-4 py-2.5 text-left hover:bg-teal/30"
                        onClick={() => {
                          patch({ destinationCountry: c });
                          setDestQuery(c);
                        }}
                      >
                        {c}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {data.destinationCountry && (
                <p className="mt-2 text-sm text-gold">{data.destinationCountry}</p>
              )}
              {errors.destinationCountry && (
                <p className="mt-2 text-sm text-signal">{errors.destinationCountry}</p>
              )}
            </div>

            <div>
              <label className="label" htmlFor="dport">
                {t.form.destinationPort}
              </label>
              <input
                id="dport"
                className="field"
                value={data.destinationPort}
                placeholder={t.form.destinationPortPh}
                onChange={(e) => patch({ destinationPort: e.target.value })}
              />
            </div>

            <div>
              <p className="label">{t.form.cargoType}</p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {(["empty", "loaded"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    data-active={data.cargoStatus === status}
                    className="card-select"
                    onClick={() => {
                      patch({ cargoStatus: status });
                      setToast(t.form.toastCargo);
                    }}
                  >
                    <span className="text-lg font-semibold">
                      {status === "empty" ? t.form.empty : t.form.loaded}
                    </span>
                  </button>
                ))}
              </div>
              {errors.cargoStatus && (
                <p className="mt-2 text-sm text-signal">{errors.cargoStatus}</p>
              )}
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="rise space-y-6">
            <div>
              <p className="label">{t.form.equipment}</p>
              <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">
                {containerTypes.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    data-active={data.equipment === c.id}
                    className="card-select text-center"
                    onClick={() => patch({ equipment: c.id })}
                  >
                    <span className="block font-semibold">{c.label}</span>
                  </button>
                ))}
              </div>
              {errors.equipment && (
                <p className="mt-2 text-sm text-signal">{errors.equipment}</p>
              )}
            </div>
            <div>
              <label className="label" htmlFor="qty">
                {t.form.quantity}
              </label>
              <input
                id="qty"
                className="field"
                type="number"
                min={1}
                value={data.quantity}
                onChange={(e) => patch({ quantity: e.target.value })}
              />
              {errors.quantity && (
                <p className="mt-2 text-sm text-signal">{errors.quantity}</p>
              )}
            </div>
            {data.cargoStatus === "loaded" && (
              <>
                <div>
                  <label className="label" htmlFor="comm">
                    {t.form.commodity}
                  </label>
                  <input
                    id="comm"
                    className="field"
                    value={data.commodity}
                    placeholder={t.form.commodityPh}
                    onChange={(e) => patch({ commodity: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="kg">
                    {t.form.weight}
                  </label>
                  <input
                    id="kg"
                    className="field"
                    inputMode="numeric"
                    value={data.weightKg}
                    onChange={(e) => patch({ weightKg: e.target.value })}
                  />
                </div>
                <div>
                  <p className="label">{t.form.hazardous}</p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      data-active={data.hazardous === "no"}
                      className="card-select"
                      onClick={() => patch({ hazardous: "no" })}
                    >
                      {t.form.hazardousNo}
                    </button>
                    <button
                      type="button"
                      data-active={data.hazardous === "yes"}
                      className="card-select"
                      onClick={() => patch({ hazardous: "yes" })}
                    >
                      {t.form.hazardousYes}
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {step === 2 && (
          <section className="rise space-y-6">
            <div>
              <label className="label" htmlFor="ready">
                {t.form.readyDate}
              </label>
              <p className="mb-3 text-sm text-mist">{t.form.readyDateHint}</p>
              <input
                id="ready"
                className="field"
                type="date"
                min={earliest || undefined}
                value={data.readyDate}
                onChange={(e) => patch({ readyDate: e.target.value })}
              />
              {errors.readyDate && (
                <p className="mt-2 text-sm text-signal">{errors.readyDate}</p>
              )}
            </div>
            <div>
              <p className="label">{t.form.inland}</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  data-active={data.inlandPickup === "no"}
                  className="card-select"
                  onClick={() => patch({ inlandPickup: "no", pickupCity: "" })}
                >
                  {t.form.inlandNo}
                </button>
                <button
                  type="button"
                  data-active={data.inlandPickup === "yes"}
                  className="card-select"
                  onClick={() => patch({ inlandPickup: "yes" })}
                >
                  {t.form.inlandYes}
                </button>
              </div>
            </div>
            {data.inlandPickup === "yes" && (
              <div>
                <label className="label" htmlFor="city">
                  {t.form.pickupCity}
                </label>
                <input
                  id="city"
                  className="field"
                  value={data.pickupCity}
                  onChange={(e) => patch({ pickupCity: e.target.value })}
                />
              </div>
            )}
            <div>
              <label className="label" htmlFor="notes">
                {t.form.notes}
              </label>
              <textarea
                id="notes"
                className="field min-h-32 resize-y"
                value={data.notes}
                placeholder={t.form.notesPh}
                onChange={(e) => patch({ notes: e.target.value })}
              />
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="rise space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="co">
                  {t.form.company}
                </label>
                <input
                  id="co"
                  className="field"
                  value={data.companyName}
                  onChange={(e) => patch({ companyName: e.target.value })}
                />
                {errors.companyName && (
                  <p className="mt-2 text-sm text-signal">{errors.companyName}</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="nm">
                  {t.form.name}
                </label>
                <input
                  id="nm"
                  className="field"
                  value={data.contactName}
                  onChange={(e) => patch({ contactName: e.target.value })}
                />
                {errors.contactName && (
                  <p className="mt-2 text-sm text-signal">{errors.contactName}</p>
                )}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label" htmlFor="em">
                  {t.form.email}
                </label>
                <input
                  id="em"
                  className="field"
                  type="email"
                  value={data.email}
                  onChange={(e) => patch({ email: e.target.value })}
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-signal">{errors.email}</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="ph">
                  {t.form.phone}
                </label>
                <input
                  id="ph"
                  className="field"
                  value={data.phone}
                  onChange={(e) => patch({ phone: e.target.value })}
                />
                {errors.phone && (
                  <p className="mt-2 text-sm text-signal">{errors.phone}</p>
                )}
              </div>
            </div>
            <div>
              <p className="label">{t.form.preferred}</p>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                {(
                  [
                    ["whatsapp", t.form.prefWa],
                    ["phone", t.form.prefPhone],
                    ["email", t.form.prefEmail],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    data-active={data.preferred === id}
                    className="card-select"
                    onClick={() => patch({ preferred: id })}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>

      <div className="sticky bottom-0 z-20 mt-10 flex gap-3 border-t border-paper/10 bg-abyss/95 py-4 backdrop-blur">
        {step > 0 && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setStep((s) => s - 1)}
          >
            <ChevronLeft size={16} />
            {t.form.back}
          </button>
        )}
        {step < 3 ? (
          <button
            type="button"
            className="btn btn-primary ml-auto min-w-40"
            disabled={busy}
            onClick={goNext}
          >
            {busy ? <span className="spin" /> : null}
            {t.form.next}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary ml-auto min-w-44"
            disabled={busy}
            onClick={submit}
          >
            {busy ? <span className="spin" /> : null}
            {busy ? t.form.submitting : t.form.submit}
          </button>
        )}
      </div>
    </div>
  );
}
