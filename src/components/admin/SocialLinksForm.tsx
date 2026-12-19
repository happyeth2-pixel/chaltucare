"use client";

import { useActionState } from "react";
import { saveSocialLinks } from "@/app/actions/admin";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { useI18n } from "@/components/i18n/I18nProvider";

type Row = { id: string; label: string; path: string; color: string; example: string; url: string };

export function SocialLinksForm({ rows }: { rows: Row[] }) {
  const [state, action] = useActionState(saveSocialLinks, null);
  const { t } = useI18n();
  return (
    <form action={action} className="space-y-4">
      {rows.map((r) => (
        <div key={r.id} className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white" style={{ background: `#${r.color}` }}>
            <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor" aria-hidden><path d={r.path} /></svg>
          </span>
          <div className="min-w-0 flex-1">
            <label htmlFor={`s-${r.id}`} className="label">{r.label}</label>
            <input id={`s-${r.id}`} name={r.id} type="url" inputMode="url" defaultValue={r.url} placeholder={r.example} className="input" />
          </div>
        </div>
      ))}
      <p className="hint">{t.admin.socialHint}</p>
      <SubmitButton className="btn-primary">{t.admin.saveLinks}</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
