
import GlassCard from "../ui/GlassCard";

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}) {
  return (
    <GlassCard className="group">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#0F1B3D] dark:text-white">
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        </div>

        {Icon && (
          <div className="rounded-xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-cyan-50 p-3 text-emerald-700 transition-transform duration-300 group-hover:scale-110 dark:border-emerald-400/15 dark:from-emerald-400/10 dark:to-cyan-400/10 dark:text-emerald-300">
            <Icon size={21} />
          </div>
        )}
      </div>
    </GlassCard>
  );
}

