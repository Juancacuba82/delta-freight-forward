import { Suspense } from "react";
import { OpsLeadDetail } from "@/components/ops/lead-detail";

export default function OpsLeadPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-mist">
          <span className="spin" />
        </div>
      }
    >
      <OpsLeadDetail />
    </Suspense>
  );
}
