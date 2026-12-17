"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient, subscribeAsUser } from "@/lib/supabase/client";
import { formatTime } from "@/lib/format";
import type { Message } from "@/lib/types";
import { FileText, Paperclip, SendHorizontal } from "lucide-react";

const MAX_FILE = 10 * 1024 * 1024;

export function ChatPanel({
  appointmentId, userId, initialMessages, names, canSend,
}: {
  appointmentId: string;
  userId: string;
  initialMessages: Message[];
  names: Record<string, string>;
  canSend: boolean;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [urls, setUrls] = useState<Record<string, string>>({});
  const scroller = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // Live updates: new messages for this appointment (RLS makes sure only participants receive them).
  useEffect(() => {
    return subscribeAsUser(supabase, (sb) => sb
      .channel(`messages:${appointmentId}`)
      .on("postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `appointment_id=eq.${appointmentId}` },
        (payload) => {
          const m = payload.new as Message;
          if (!m?.id) return; // e.g. an auth error event with no data
          setMessages((prev) => (prev.some((p) => p.id === m.id) ? prev : [...prev, m]));
        }));
  }, [supabase, appointmentId]);

  // Keep the newest message in view — scroll only the message box, never the whole page.
  useEffect(() => { const el = scroller.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }, [messages.length]);

  // Private attachments: fetch short-lived signed URLs.
  useEffect(() => {
    const missing = messages.map((m) => m.attachment_path).filter((p): p is string => !!p && !urls[p]);
    if (!missing.length) return;
    supabase.storage.from("attachments").createSignedUrls(missing, 3600).then(({ data }) => {
      if (!data) return;
      setUrls((u) => ({ ...u, ...Object.fromEntries(data.flatMap((d) => (d.path && d.signedUrl ? [[d.path, d.signedUrl]] : []))) }));
    });
  }, [messages, urls, supabase]);

  async function send(body: string, attachmentPath: string | null = null) {
    const { data, error } = await supabase.from("messages")
      .insert({ appointment_id: appointmentId, sender_id: userId, body, attachment_path: attachmentPath })
      .select().single<Message>();
    if (error) { setError("Message not sent. Please try again."); return false; }
    setMessages((prev) => (prev.some((p) => p.id === data.id) ? prev : [...prev, data]));
    return true;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true); setError("");
    if (await send(body)) setText("");
    setSending(false);
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE) { setError("File is too large (max 10 MB)."); return; }
    if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(file.type)) { setError("Send a photo (JPG, PNG) or a PDF."); return; }
    setSending(true); setError("");
    const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
    const path = `${appointmentId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("attachments").upload(path, file, { contentType: file.type });
    if (error) setError("Upload failed. Please try again.");
    else await send("", path);
    setSending(false);
  }

  return (
    <div className="flex h-[62vh] min-h-[420px] flex-col overflow-hidden rounded-3xl border border-line bg-paper">
      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4" aria-live="polite">
        {messages.length === 0 && (
          <p className="py-10 text-center text-muted">{canSend ? "Say hello. Your messages are private." : "No messages."}</p>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === userId;
          const url = m.attachment_path ? urls[m.attachment_path] : undefined;
          const isPdf = m.attachment_path?.endsWith(".pdf");
          return (
            <div key={m.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
              <div className={`max-w-[85%] rounded-3xl px-4 py-2.5 text-[16px] ${mine ? "rounded-tr-md bg-plum-700 text-white" : "rounded-tl-md bg-coral-50"}`}>
                {m.attachment_path && (
                  url ? (isPdf
                    ? <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline"><FileText size={16} /> Open PDF</a>
                    // eslint-disable-next-line @next/next/no-img-element
                    : <a href={url} target="_blank" rel="noreferrer"><img src={url} alt="Shared photo" className="max-h-64 rounded-lg" /></a>)
                    : <span className="opacity-70">Loading attachment…</span>
                )}
                {m.body && <p className="whitespace-pre-wrap break-words">{m.body}</p>}
              </div>
              <span className="mt-0.5 px-1 text-xs text-muted">{mine ? "You" : names[m.sender_id] ?? ""} · {formatTime(m.created_at)}</span>
            </div>
          );
        })}
      </div>
      {canSend ? (
        <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-line p-3">
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={onFile} className="hidden" />
          <button type="button" onClick={() => fileInput.current?.click()} disabled={sending}
            className="btn-secondary h-12 w-12 shrink-0 px-0!" aria-label="Attach a photo or PDF"><Paperclip size={20} /></button>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1} maxLength={4000}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSubmit(e); } }}
            placeholder="Type a message…" aria-label="Message" className="input max-h-32 min-h-11 resize-none" />
          <button disabled={sending || !text.trim()} className="btn-primary h-12 w-12 shrink-0 px-0!" aria-label="Send"><SendHorizontal size={20} /></button>
        </form>
      ) : (
        <p className="border-t border-line bg-canvas p-3 text-center text-sm text-muted">This conversation is closed.</p>
      )}
      {error && <p role="alert" className="border-t border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">{error}</p>}
    </div>
  );
}
