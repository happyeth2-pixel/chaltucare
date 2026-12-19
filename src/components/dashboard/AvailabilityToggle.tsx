"use client";

import { useTransition } from "react";
import { setAvailable } from "@/app/actions/doctor";
import { useI18n } from "@/components/i18n/I18nProvider";

export function AvailabilityToggle({ available }: { available: boolean }) {
  const [pending, start] = useTransition();
  const { t } = useI18n();
  return (
    <button type="button" disabled={pending} onClick={() => start(() => setAvailable(!available))}
      className={`btn btn-lg ${available ? "bg-sage-600 text-white hover:bg-sage-700" : "bg-white text-ink hover:bg-plum-50"}`} aria-pressed={available}>
      <span className={`relative h-3 w-3 rounded-full ${available ? "bg-white" : "bg-muted"}`}>
        {available && <span className="absolute inset-0 rounded-full bg-white" style={{ animation: "pulse-ring 1.6s ease-out infinite" }} />}
      </span>
      {available ? t.doctorDash.taking : t.doctorDash.notTaking}
    </button>
  );
}
