import { Petal } from "@/components/brand/Logo";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="flex items-center gap-2 font-display text-3xl font-semibold sm:text-4xl">
          <span className="rise-word"><span>{title}</span></span>
          <Petal color="#d6786e" size={16} className="rotate-[25deg]" style={{ animation: "bloom .9s var(--ease-out-soft) .3s both" }} />
        </h1>
        {subtitle && <p className="mt-1.5 text-[16px] text-muted" style={{ animation: "rise .8s var(--ease-out-soft) .15s both" }}>{subtitle}</p>}
        <span aria-hidden className="mt-3 block h-1 w-16 origin-left rounded-full bg-gradient-to-r from-coral-400 to-plum-400" style={{ animation: "grow-x .9s var(--ease-out-soft) .2s both" }} />
      </div>
      {action}
    </div>
  );
}
