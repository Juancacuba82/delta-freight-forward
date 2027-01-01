"use client";

import { useI18n } from "@/i18n/language-context";
import type { Lang } from "@/i18n/translations";

export function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.lang.label}
      className="relative flex rounded-full border border-paper/15 bg-abyss/40 p-1"
    >
      <span
        className="absolute top-1 bottom-1 w-[calc(50%-2px)] rounded-full bg-teal shadow-[0_0_0_1px_rgba(196,163,90,0.45)] transition-transform duration-200"
        style={{ transform: lang === "es" ? "translateX(100%)" : "translateX(0)" }}
      />
      {(["en", "es"] as Lang[]).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          className={`relative z-10 min-w-[4.4rem] rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
            lang === code ? "text-paper" : "text-mist hover:text-paper"
          }`}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
