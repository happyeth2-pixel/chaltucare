import { createBrowserClient } from "@supabase/ssr";
import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";

/** Supabase client for Client Components (acts as the signed-in user; RLS applies). */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

/**
 * Subscribe to a Realtime channel *as the signed-in user*.
 *
 * The session lives in cookies and loads asynchronously. If a channel joins before
 * that, Realtime treats it as anonymous and RLS blocks every event ("401 Unauthorized").
 * So: load the session, hand its token to Realtime, then subscribe.
 * Returns an unsubscribe function for useEffect cleanup.
 */
export function subscribeAsUser(
  supabase: SupabaseClient,
  build: (supabase: SupabaseClient) => RealtimeChannel,
): () => void {
  let channel: RealtimeChannel | null = null;
  let cancelled = false;
  (async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) await supabase.realtime.setAuth(session.access_token);
    if (!cancelled) channel = build(supabase).subscribe();
  })();
  return () => {
    cancelled = true;
    if (channel) void supabase.removeChannel(channel);
  };
}
