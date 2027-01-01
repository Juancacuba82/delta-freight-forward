"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { LanguageProvider } from "@/i18n/language-context";
import { Footer } from "./footer";
import { Header } from "./header";

function Chrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const ops = pathname.startsWith("/ops");

  return (
    <>
      {!ops && <Header />}
      <main className="flex-1">{children}</main>
      {!ops && <Footer />}
    </>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <div className="grain" />
      <Suspense fallback={<main className="flex-1">{children}</main>}>
        <Chrome>{children}</Chrome>
      </Suspense>
    </LanguageProvider>
  );
}
