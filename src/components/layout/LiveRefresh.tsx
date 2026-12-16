"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient, subscribeAsUser } from "@/lib/supabase/client";

/** When a new notification arrives (payment approved, consultation confirmed…), refresh the page data. */
export function LiveRefresh({ userId }: { userId: string }) {
  const router = useRouter();
  useEffect(() => {
    return subscribeAsUser(createClient(), (sb) => sb
      .channel(`notifications:${userId}`)
      .on("postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        () => router.refresh()));
  }, [userId, router]);
  return null;
}
