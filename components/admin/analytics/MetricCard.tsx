import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  changePct?: number;
  icon: LucideIcon;
  badge?: string;
}

export default function MetricCard({
  title,
  value,
  subtitle,
  changePct,
  icon: Icon,
  badge,
}: MetricCardProps) {
  const isPositive = typeof changePct === "number" && changePct >= 0;

  return (
    <div className="rounded-2xl border border-isy-line bg-white p-5 shadow-2xs transition-all hover:border-isy-line/80 hover:shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-isy-text-secondary">
          {title}
        </span>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-isy-mist text-isy-emerald border border-isy-line/60">
          <Icon className="h-4.5 w-4.5" />
        </div>
      </div>

      <div className="mt-2.5 flex items-baseline gap-2">
        <span className="text-2xl font-black tracking-tight text-isy-ink sm:text-3xl">
          {value}
        </span>
        {badge && (
          <span className="rounded-md bg-isy-mist px-2 py-0.5 text-[10px] font-bold text-isy-emerald border border-isy-line">
            {badge}
          </span>
        )}
      </div>

      {(subtitle || typeof changePct === "number") && (
        <div className="mt-2 flex items-center gap-2 text-xs text-isy-text-secondary">
          {typeof changePct === "number" && (
            <span
              className={`inline-flex items-center gap-0.5 font-bold ${
                isPositive ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {isPositive ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {Math.abs(changePct)}%
            </span>
          )}
          {subtitle && <span>{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
