"use client";

import Link from "next/link";
import {
  ArrowRight,
  Box,
  Container,
  Mail,
  MessageCircle,
  Phone,
} from "lucide-react";
import { company } from "@/lib/company";
import { useI18n } from "@/i18n/language-context";

export function HomePage() {
  const { t } = useI18n();
  const wa = `https://wa.me/${company.whatsapp}`;

  const ports = [
    { ...company.ports[0], copy: t.ports.mia, tone: "from-teal/40" },
    { ...company.ports[1], copy: t.ports.tpa, tone: "from-gold/25" },
    { ...company.ports[2], copy: t.ports.jax, tone: "from-steel-2" },
  ];

  const how = [
    { n: "01", title: t.steps.oneTitle, body: t.steps.oneBody },
    { n: "02", title: t.steps.twoTitle, body: t.steps.twoBody },
    { n: "03", title: t.steps.threeTitle, body: t.steps.threeBody },
  ];

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(31,111,122,0.35),transparent_40%),radial-gradient(circle_at_90%_10%,rgba(196,163,90,0.18),transparent_32%),linear-gradient(180deg,#0b1f33, #0b1f33)]" />
        <div className="pointer-events-none absolute -right-24 top-10 h-[28rem] w-[28rem] rounded-full border border-gold/20" />
        <div className="pointer-events-none absolute -right-8 top-32 h-[18rem] w-[18rem] rotate-12 border border-paper/10" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-[1.2fr_0.8fr] md:py-28">
          <div className="rise">
            <p className="label text-gold">{t.hero.kicker}</p>
            <h1 className="mt-4 font-display text-4xl leading-[1.12] text-paper md:text-6xl">
              {t.hero.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-mist md:text-lg">
              {t.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/request" className="btn btn-primary">
                {t.hero.cta}
                <ArrowRight size={16} />
              </Link>
              <a href="#how" className="btn btn-ghost">
                {t.hero.secondary}
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {t.hero.chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-paper/15 px-3 py-1 text-xs tracking-[0.14em] text-mist uppercase"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
          <div className="rise relative hidden md:block" style={{ animationDelay: "120ms" }}>
            <div className="rounded-3xl border border-paper/10 bg-steel/70 p-6 shadow-2xl">
              <p className="label">Florida origin</p>
              <ul className="mt-4 space-y-3">
                {company.ports.map((p, i) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between rounded-2xl border border-paper/10 bg-abyss/40 px-4 py-3"
                  >
                    <span>
                      <span className="block text-sm text-mist">0{i + 1}</span>
                      <span className="font-medium">{p.city}</span>
                    </span>
                    <span className="font-mono text-gold">{p.code}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs tracking-[0.2em] text-mist uppercase">
                Destination · any country
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="ports" className="mx-auto max-w-6xl px-5 py-20">
        <p className="label text-gold">{t.nav.ports}</p>
        <h2 className="mt-3 font-display text-3xl md:text-5xl">{t.ports.title}</h2>
        <p className="mt-3 max-w-2xl text-mist">{t.ports.subtitle}</p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {ports.map((p) => (
            <Link
              key={p.id}
              href={`/request?port=${p.id}`}
              className={`group relative overflow-hidden rounded-3xl border border-paper/10 bg-gradient-to-br ${p.tone} to-steel p-6 transition hover:-translate-y-1 hover:border-gold/50`}
            >
              <p className="font-mono text-sm text-gold">{p.code}</p>
              <h3 className="mt-6 font-display text-3xl">{p.city}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mist">{p.copy}</p>
              <span className="mt-8 inline-flex items-center gap-2 text-sm text-paper">
                {t.nav.request}
                <ArrowRight
                  size={14}
                  className="transition group-hover:translate-x-1"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-8">
        <h2 className="font-display text-3xl md:text-5xl">{t.modes.title}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-paper/10 bg-steel p-8">
            <Box className="text-gold" />
            <h3 className="mt-4 font-display text-2xl">{t.modes.emptyTitle}</h3>
            <p className="mt-3 text-mist">{t.modes.emptyBody}</p>
          </div>
          <div className="rounded-3xl border border-paper/10 bg-steel p-8">
            <Container className="text-gold" />
            <h3 className="mt-4 font-display text-2xl">{t.modes.loadedTitle}</h3>
            <p className="mt-3 text-mist">{t.modes.loadedBody}</p>
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-5 py-20">
        <p className="label text-gold">{t.steps.title}</p>
        <h2 className="mt-3 max-w-2xl font-display text-3xl md:text-5xl">
          {t.steps.subtitle}
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {how.map((s) => (
            <article
              key={s.n}
              className="rounded-3xl border border-paper/10 bg-abyss p-6"
            >
              <p className="font-mono text-gold">{s.n}</p>
              <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mist">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-8">
        <div className="rounded-3xl border border-gold/25 bg-steel px-6 py-10 md:px-12">
          <h2 className="font-display text-3xl">{t.trust.title}</h2>
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {t.trust.items.map((item) => (
              <li key={item} className="flex items-center gap-3 text-mist">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-6xl px-5 py-20">
        <p className="label text-gold">{t.nav.contact}</p>
        <h2 className="mt-3 font-display text-3xl md:text-5xl">{t.contact.title}</h2>
        <p className="mt-3 max-w-2xl text-mist">{t.contact.subtitle}</p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            className="group rounded-3xl border border-paper/10 bg-steel p-6 transition hover:-translate-y-1 hover:border-gold/50"
          >
            <MessageCircle className="text-gold" />
            <h3 className="mt-4 text-xl font-semibold">{t.contact.whatsapp}</h3>
            <p className="mt-2 text-sm text-mist">{t.contact.whatsappHint}</p>
            <p className="mt-6 font-mono text-sm">{company.phoneDisplay}</p>
            <span className="mt-4 inline-flex items-center gap-2 text-gold">
              {t.contact.open}
              <ArrowRight size={14} className="transition group-hover:translate-x-1" />
            </span>
          </a>
          <a
            href={`tel:${company.phoneTel}`}
            className="group rounded-3xl border border-paper/10 bg-steel p-6 transition hover:-translate-y-1 hover:border-gold/50"
          >
            <Phone className="text-gold" />
            <h3 className="mt-4 text-xl font-semibold">{t.contact.phone}</h3>
            <p className="mt-2 text-sm text-mist">{t.contact.phoneHint}</p>
            <p className="mt-6 font-mono text-sm">{company.phoneDisplay}</p>
            <span className="mt-4 inline-flex items-center gap-2 text-gold">
              {t.contact.call}
              <ArrowRight size={14} className="transition group-hover:translate-x-1" />
            </span>
          </a>
          <a
            href={`mailto:${company.email}`}
            className="group rounded-3xl border border-paper/10 bg-steel p-6 transition hover:-translate-y-1 hover:border-gold/50"
          >
            <Mail className="text-gold" />
            <h3 className="mt-4 text-xl font-semibold">{t.contact.email}</h3>
            <p className="mt-2 text-sm text-mist">{t.contact.emailHint}</p>
            <p className="mt-6 font-mono text-sm">{company.email}</p>
            <span className="mt-4 inline-flex items-center gap-2 text-gold">
              {t.contact.write}
              <ArrowRight size={14} className="transition group-hover:translate-x-1" />
            </span>
          </a>
        </div>
        <p className="mt-6 text-sm text-mist">{company.hoursEt}</p>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-paper px-6 py-12 text-abyss md:flex-row md:items-center md:px-12">
          <div>
            <h2 className="font-display text-3xl md:text-4xl">{t.cta.title}</h2>
            <p className="mt-3 max-w-xl text-steel-2/90">{t.cta.body}</p>
          </div>
          <Link
            href="/request"
            className="btn btn-primary bg-abyss text-paper hover:bg-steel"
          >
            {t.cta.button}
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
