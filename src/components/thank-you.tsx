"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { company } from "@/lib/company";
import { useI18n } from "@/i18n/language-context";

export function ThankYou() {
  const { t } = useI18n();
  const params = useSearchParams();
  const ref = params.get("ref") || "DFF-FL-00000";
  const wa = `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(`Ref ${ref}`)}`;

  return (
    <div className="mx-auto max-w-2xl px-5 py-20 text-center">
      <p className="label text-gold">{t.thanks.kicker}</p>
      <h1 className="mt-4 font-display text-4xl md:text-5xl">{t.thanks.title}</h1>
      <p className="mt-4 text-mist">{t.thanks.body}</p>
      <div className="mx-auto mt-10 inline-block rounded-3xl border border-gold/40 bg-steel px-8 py-6">
        <p className="label">{t.thanks.ref}</p>
        <p className="mt-2 font-mono text-2xl text-gold">{ref}</p>
      </div>
      <div className="mt-10 grid gap-3 md:grid-cols-3">
        <a href={wa} target="_blank" rel="noreferrer" className="btn btn-ghost">
          <MessageCircle size={16} />
          {t.thanks.whatsapp}
        </a>
        <a href={`tel:${company.phoneTel}`} className="btn btn-ghost">
          <Phone size={16} />
          {t.thanks.call}
        </a>
        <a href={`mailto:${company.email}?subject=${encodeURIComponent(ref)}`} className="btn btn-ghost">
          <Mail size={16} />
          {t.thanks.email}
        </a>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link href="/request" className="btn btn-primary">
          {t.thanks.another}
        </Link>
        <Link href="/" className="btn btn-ghost">
          {t.thanks.home}
        </Link>
      </div>
    </div>
  );
}
