import { Suspense } from "react";
import { ThankYou } from "@/components/thank-you";

export default function ThankYouPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-5 py-20 text-mist">Loading…</div>
      }
    >
      <ThankYou />
    </Suspense>
  );
}
