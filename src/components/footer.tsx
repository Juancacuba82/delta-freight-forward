"use client";

import Link from "next/link";
import { company } from "@/lib/company";
import { useI18n } from "@/i18n/language-context";
import { DeltaMark } from "./mark";

export function Footer() {
  const { t } = useI18n();
  const year = 2027;

  return (
    <footer className="border-t border-paper/10 bg-abyss">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 text-paper">
            <DeltaMark className="h-7 w-7" />
            <span className="font-display text-lg tracking-[0.14em]">
              {company.shortName}
            </span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-mist">{t.footer.disclaimer}</p>
        </div>
        <div className="text-sm text-mist">
          <p className="label text-gold">Desk</p>
          <p className="mt-2">{company.region}</p>
          <p>{company.hoursEt}</p>
          <p className="mt-2">{company.phoneDisplay}</p>
          <p>{company.email}</p>
        </div>
        <div className="text-sm">
          <p className="label text-gold">Ports</p>
          <ul className="mt-2 space-y-1 text-mist">
            {company.ports.map((p) => (
              <li key={p.id}>
                {p.city} · {p.code}
              </li>
            ))}
          </ul>
          <Link href="/request" className="mt-4 inline-block text-gold hover:underline">
            {t.footer.request} →
          </Link>
        </div>
      </div>
      <div className="border-t border-paper/10 px-5 py-5 text-center text-xs text-mist">
        © {year} {company.legalName}. {t.footer.rights}
      </div>
    </footer>
  );
}
