
import {
  Wallet,
  CreditCard,
  TrendingUp,
  AlertCircle,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import GlassCard from "../components/ui/GlassCard";

const history = [
  { month: "Jul", score: 682 },
  { month: "Aug", score: 691 },
  { month: "Sep", score: 700 },
  { month: "Oct", score: 710 },
  { month: "Nov", score: 728 },
  { month: "Dec", score: 742 },
];

const activities = [
  {
    title: "Credit report uploaded",
    date: "18 December 2026",
    status: "Completed",
    icon: CheckCircle2,
  },
  {
    title: "Credit utilization reviewed",
    date: "17 December 2026",
    status: "Reviewed",
    icon: CreditCard,
  },
  {
    title: "Payment reminder created",
    date: "15 December 2026",
    status: "Scheduled",
    icon: CalendarDays,
  },
];

function ScoreGauge({ score = 742 }) {
  const progress = ((score - 300) / 600) * 100;

  return (
    <GlassCard className="relative overflow-hidden">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Your credit score
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Sample demonstration data
          </p>
        </div>

        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
          Good
        </span>
      </div>

      <div className="flex justify-center py-7">
        <div
          className="relative flex h-52 w-52 items-center justify-center rounded-full transition-all duration-1000"
          style={{
            background: `conic-gradient(#34D399 ${progress}%, #E2E8F0 ${progress}% 100%)`,
          }}
        >
          <div className="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-white dark:bg-[#111D35]">
            <span className="text-5xl font-bold tracking-tight">
              {score}
            </span>
            <span className="mt-1 text-sm text-slate-400">
              Out of 900
            </span>
            <span className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-600">
              <TrendingUp size={14} />
              +14 this month
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-between border-t border-slate-100 pt-4 text-xs text-slate-400 dark:border-slate-700">
        <span>300 · Minimum</span>
        <span>900 · Maximum</span>
      </div>
    </GlassCard>
  );
}

function UtilizationCard() {
  const utilization = 28;

  return (
    <GlassCard>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Credit utilization
          </p>
          <h3 className="mt-2 text-3xl font-bold">
            {utilization}%
          </h3>
        </div>

        <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300">
          <CreditCard size={22} />
        </div>
      </div>

      <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
          style={{ width: `${utilization}%` }}
        />
      </div>

      <div className="mt-3 flex justify-between text-xs text-slate-400">
        <span>Used: ₹28,000</span>
        <span>Limit: ₹1,00,000</span>
      </div>

      <p className="mt-4 text-xs text-emerald-600 dark:text-emerald-400">
        Utilization is below the illustrative 30% guidance threshold.
      </p>
    </GlassCard>
  );
}

function ScoreHistory() {
  return (
    <GlassCard>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Credit score history</h3>
          <p className="mt-1 text-xs text-slate-400">
            Sample six-month trend
          </p>
        </div>

        <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
          +60 points
        </span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history}>
            <defs>
              <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34D399" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#34D399" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border)"
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 12 }}
            />

            <YAxis
              domain={[650, 760]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 12 }}
            />

            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid var(--border)",
                background: "var(--surface)",
                color: "var(--foreground)",
              }}
            />

            <Area
              type="monotone"
              dataKey="score"
              stroke="#0B8F80"
              strokeWidth={3}
              fill="url(#scoreGradient)"
              animationDuration={1200}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}

function Insights() {
  return (
    <GlassCard>
      <div className="flex items-center gap-2">
        <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
          <Sparkles size={19} />
        </div>

        <div>
          <h3 className="font-semibold">Your financial insights</h3>
          <p className="text-xs text-slate-400">
            Example recommendations
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-4 dark:border-amber-400/20 dark:bg-amber-400/5">
          <div className="flex gap-3">
            <AlertCircle className="shrink-0 text-amber-600" size={20} />
            <div>
              <p className="text-sm font-semibold">Keep utilization under control</p>
              <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                Your current utilization is 28%. Monitor your outstanding balance as new purchases are made.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-emerald-400/20 dark:bg-emerald-400/5">
          <div className="flex gap-3">
            <CheckCircle2 className="shrink-0 text-emerald-600" size={20} />
            <div>
              <p className="text-sm font-semibold">Maintain timely payments</p>
              <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                Continue paying your EMIs and credit card bills by their due dates.
              </p>
            </div>
          </div>
        </div>
      </div>

      <button className="mt-5 flex items-center gap-2 text-sm font-semibold text-[#0B8F80] hover:gap-3 transition-all">
        View all insights <ArrowRight size={16} />
      </button>
    </GlassCard>
  );
}

function RecentActivity() {
  return (
    <GlassCard>
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-semibold">Recent activity</h3>
        <button className="text-xs font-semibold text-[#0B8F80]">
          View all
        </button>
      </div>

      <div className="space-y-5">
        {activities.map((activity, index) => {
          const Icon = activity.icon;

          return (
            <div key={index} className="flex items-center gap-3">
              <div className="rounded-xl bg-slate-100 p-3 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Icon size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {activity.title}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {activity.date}
                </p>
              </div>

              <span className="text-xs text-emerald-600 dark:text-emerald-400">
                {activity.status}
              </span>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Welcome */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Welcome back,
          </p>

          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Your financial overview
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Understand your credit health and plan your next move.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-xl bg-[#0F1B3D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#243462]">
          <Wallet size={17} />
          Upload report
          <ArrowUpRight size={15} />
        </button>
      </div>

      {/* Sample data notice */}
      <div className="rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-xs text-cyan-900 dark:border-cyan-400/20 dark:bg-cyan-400/5 dark:text-cyan-200">
        Demonstration dashboard — all financial figures and activity shown here are sample data.
      </div>

      {/* Main overview */}
      <div className="grid gap-5 lg:grid-cols-3">
        <ScoreGauge />

        <div className="space-y-5">
          <UtilizationCard />

          <GlassCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Available credit
                </p>
                <h3 className="mt-2 text-2xl font-bold">
                  ₹72,000
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Out of ₹1,00,000 limit
                </p>
              </div>

              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300">
                <Wallet size={22} />
              </div>
            </div>
          </GlassCard>
        </div>

        <GlassCard>
          <div className="flex items-center gap-2">
            <TrendingUp className="text-emerald-500" size={20} />
            <h3 className="font-semibold">Credit health snapshot</h3>
          </div>

          <div className="mt-6 space-y-5">
            {[
              { label: "Payment history", value: "Excellent", width: "95%" },
              { label: "Credit utilization", value: "Good", width: "72%" },
              { label: "Credit mix", value: "Good", width: "75%" },
              { label: "Credit enquiries", value: "Moderate", width: "55%" },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    {item.label}
                  </span>
                  <span className="font-semibold">{item.value}</span>
                </div>

                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                    style={{ width: item.width }}
                  />
                </div>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs leading-5 text-slate-400">
            Illustrative indicators, not an official bureau assessment.
          </p>
        </GlassCard>
      </div>

      {/* Analytics */}
      <div className="grid gap-5 lg:grid-cols-2">
        <ScoreHistory />
        <Insights />
      </div>

      {/* Activity */}
      <RecentActivity />

    </div>
  );
}
