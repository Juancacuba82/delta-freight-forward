"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DeltaMark } from "@/components/mark";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useI18n } from "@/i18n/language-context";
import type { OpsRole } from "@/lib/ops-types";

export function OpsShell({
  user,
  role = "seller",
  children,
}: {
  user: string;
  role?: OpsRole;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const router = useRouter();

  async function logout() {
    await fetch("/api/ops/logout", { method: "POST" });
    router.replace("/ops/login");
  }

  return (
    <div className="min-h-screen bg-abyss">
      <header className="sticky top-0 z-40 border-b border-paper/10 bg-abyss/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <Link href="/ops" className="flex items-center gap-2">
            <DeltaMark className="h-7 w-7" />
            <span>
              <span className="block font-display tracking-[0.12em]">DELTA</span>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-mist">
                {t.ops.title} · {user}
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/ops" className="hidden text-sm text-mist hover:text-paper sm:inline">
              {t.ops.inbox}
            </Link>
            {role === "admin" ? (
              <Link href="/ops/admins" className="text-sm text-mist hover:text-paper">
                {t.ops.users}
              </Link>
            ) : null}
            <LanguageSwitcher />
            <button type="button" className="btn btn-ghost py-2 text-sm" onClick={logout}>
              {t.ops.logout}
            </button>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
