"use client";

import { useTransition } from "react";
import { setAvailable } from "@/app/actions/doctor";

export function AvailabilityToggle({ available }: { available: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(() => setAvailable(!available))}
      className={available ? "btn bg-green-600 text-white hover:bg-green-700" : "btn-secondary"} aria-pressed={available}>
      {available ? "● Taking bookings" : "○ Not taking bookings"}
    </button>
  );
}
