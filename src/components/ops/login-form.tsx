"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DeltaMark } from "@/components/mark";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useI18n } from "@/i18n/language-context";

export function OpsLoginForm() {
  const { t } = useI18n();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/ops/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    setBusy(false);
    if (!res.ok) {
      setError(t.ops.invalid);
      return;
    }
    router.replace("/ops");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5">
      <div className="absolute top-5 right-5">
        <LanguageSwitcher />
      </div>
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-3xl border border-paper/10 bg-steel p-8"
      >
        <DeltaMark className="h-10 w-10" />
        <h1 className="mt-4 font-display text-3xl">{t.ops.login}</h1>
        <label className="label mt-8" htmlFor="user">
          {t.ops.user}
        </label>
        <input
          id="user"
          className="field"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <label className="label mt-5" htmlFor="pass">
          {t.ops.password}
        </label>
        <input
          id="pass"
          className="field"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="mt-3 text-sm text-signal">{error}</p>}
        <button type="submit" className="btn btn-primary mt-6 w-full" disabled={busy}>
          {busy ? <span className="spin" /> : null}
          {t.ops.enter}
        </button>
      </form>
    </div>
  );
}
