"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { company } from "@/lib/company";
import { useI18n } from "@/i18n/language-context";
import { DeltaMark } from "./mark";
import { LanguageSwitcher } from "./language-switcher";

export function Header() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-paper/10 bg-abyss/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
        <Link href="/" className="flex items-center gap-2.5 text-paper">
          <DeltaMark className="h-8 w-8 text-paper" />
          <span className="leading-tight">
            <span className="block font-display text-xl tracking-[0.14em]">
              {company.shortName}
            </span>
            <span className="block text-[10px] uppercase tracking-[0.22em] text-mist">
              Freight Forward LLC
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-mist md:flex">
          <a href="/#how" className="transition hover:text-paper">
            {t.nav.how}
          </a>
          <a href="/#ports" className="transition hover:text-paper">
            {t.nav.ports}
          </a>
          <a href="/#contact" className="transition hover:text-paper">
            {t.nav.contact}
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Link href="/request" className="btn btn-primary !hidden py-2.5 text-sm md:!inline-flex">
            {t.nav.request}
          </Link>
          <button
            type="button"
            className="rounded-full border border-paper/15 p-2 md:hidden"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="space-y-4 border-t border-paper/10 px-5 py-4 md:hidden">
          <a href="/#how" className="block text-mist" onClick={() => setOpen(false)}>
            {t.nav.how}
          </a>
          <a href="/#ports" className="block text-mist" onClick={() => setOpen(false)}>
            {t.nav.ports}
          </a>
          <a href="/#contact" className="block text-mist" onClick={() => setOpen(false)}>
            {t.nav.contact}
          </a>
          <Link
            href="/request"
            className="btn btn-primary w-full"
            onClick={() => setOpen(false)}
          >
            {t.nav.request}
          </Link>
        </div>
      )}
    </header>
  );
}
