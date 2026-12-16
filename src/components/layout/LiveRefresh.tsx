"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/** When a new notification arrives (payment approved, consultation confirmed…), refresh the page data. */
export function LiveRefresh({ userId }: { userId: string }) {
  const router = useRouter();
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on("postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        () => router.refresh())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [userId, router]);
  return null;
}
