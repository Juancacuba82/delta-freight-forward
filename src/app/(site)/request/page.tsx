import { Suspense } from "react";
import { RequestWizard } from "@/components/request-wizard";

export default function RequestPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-5 py-20 text-mist">Loading…</div>
      }
    >
      <RequestWizard />
    </Suspense>
  );
}
