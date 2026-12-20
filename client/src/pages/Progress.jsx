
import { useEffect, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Wallet,
  CreditCard,
  RefreshCw,
  Loader2,
  AlertCircle,
  BarChart3,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import GlassCard from "../components/ui/GlassCard";
import api from "../services/api";

export default function Progress() {
  const [progress, setProgress] = useState({
    history: [],
    latestScore: null,
    previousScore: null,
    scoreChange: null,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch progress history
  const fetchProgress = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/progress");

      setProgress({
        history: response.data?.progress?.history || [],
        latestScore: response.data?.progress?.latestScore ?? null,
        previousScore: response.data?.progress?.previousScore ?? null,
        scoreChange: response.data?.progress?.scoreChange ?? null,
      });
    } catch (err) {
      console.error("Progress fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your credit progress."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const history = progress.history;

  const latestEntry = history.length
    ? history[history.length - 1]
    : null;

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Format currency
  const formatCurrency = (value) => {
    if (value == null) return "N/A";

    return `₹${Number(value).toLocaleString("en-IN")}`;
  };

  // Prepare chart data
  const chartData = history.map((item) => ({
    date: formatDate(item.recordedAt),
    creditScore: item.creditScore,
    utilization: item.utilization,
    outstanding: item.totalOutstanding,
  }));

  const scoreChange = progress.scoreChange;

  return (
    <div className="space-y-8">
      {/* Heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-emerald-600">
            <Activity size={16} />
            Credit performance
          </p>

          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Credit Progress
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Track changes in your credit score and financial health over time.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchProgress}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2 text-sm transition hover:bg-[var(--surface)] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <GlassCard className="flex items-center gap-3 border border-red-500/20">
          <AlertCircle size={20} className="shrink-0 text-red-500" />
          <p className="text-sm text-red-500">{error}</p>
        </GlassCard>
      )}

      {loading ? (
        <GlassCard className="flex items-center justify-center gap-3 py-16">
          <Loader2 className="animate-spin text-emerald-500" />
          <p className="text-sm text-[var(--muted)]">
            Loading your progress...
          </p>
        </GlassCard>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--muted)]">
                  Latest Credit Score
                </p>
                <Activity size={20} className="text-emerald-500" />
              </div>

              <p className="mt-3 text-3xl font-bold">
                {progress.latestScore ?? "N/A"}
              </p>

              <p className="mt-2 text-xs text-[var(--muted)]">
                Latest recorded score
              </p>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--muted)]">
                  Score Change
                </p>

                {scoreChange == null ? (
                  <Activity size={20} className="text-slate-400" />
                ) : scoreChange >= 0 ? (
                  <TrendingUp size={20} className="text-emerald-500" />
                ) : (
                  <TrendingDown size={20} className="text-red-500" />
                )}
              </div>

              <p
                className={`mt-3 text-3xl font-bold ${
                  scoreChange == null
                    ? ""
                    : scoreChange >= 0
                      ? "text-emerald-500"
                      : "text-red-500"
                }`}
              >
                {scoreChange == null
                  ? "N/A"
                  : `${scoreChange > 0 ? "+" : ""}${scoreChange}`}
              </p>

              <p className="mt-2 text-xs text-[var(--muted)]">
                Compared with previous record
              </p>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--muted)]">
                  Credit Utilization
                </p>
                <CreditCard size={20} className="text-cyan-500" />
              </div>

              <p className="mt-3 text-3xl font-bold">
                {latestEntry?.utilization != null
                  ? `${latestEntry.utilization}%`
                  : "N/A"}
              </p>

              <p className="mt-2 text-xs text-[var(--muted)]">
                Latest recorded utilization
              </p>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--muted)]">
                  Outstanding Balance
                </p>
                <Wallet size={20} className="text-amber-500" />
              </div>

              <p className="mt-3 text-2xl font-bold">
                {formatCurrency(latestEntry?.totalOutstanding)}
              </p>

              <p className="mt-2 text-xs text-[var(--muted)]">
                Latest recorded outstanding
              </p>
            </GlassCard>
          </div>

          {/* Empty State */}
          {history.length === 0 ? (
            <GlassCard className="flex flex-col items-center px-5 py-14 text-center">
              <div className="mb-4 rounded-2xl bg-emerald-500/10 p-4 text-emerald-600">
                <BarChart3 size={32} />
              </div>

              <h2 className="font-semibold">
                No progress history yet
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
                Your credit progress will appear here after you upload and
                analyze a credit report. Analyze another report later to
                compare your recorded metrics.
              </p>
            </GlassCard>
          ) : (
            <>
              {/* Credit Score Chart */}
              <GlassCard className="space-y-5 p-5 sm:p-6">
                <div>
                  <h2 className="font-semibold">
                    Credit Score History
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Your recorded credit score over time.
                  </p>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{
                        top: 10,
                        right: 15,
                        left: 0,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--border)"
                      />

                      <XAxis
                        dataKey="date"
                        tick={{ fill: "var(--muted)", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        domain={["auto", "auto"]}
                        tick={{ fill: "var(--muted)", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "var(--surface)",
                          border: "1px solid var(--border)",
                          borderRadius: "12px",
                          color: "var(--foreground)",
                        }}
                      />

                      <Line
                        type="monotone"
                        dataKey="creditScore"
                        name="Credit Score"
                        stroke="#34D399"
                        strokeWidth={3}
                        dot={{ r: 5 }}
                        activeDot={{ r: 7 }}
                        connectNulls={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>

              {/* Utilization Chart */}
              <GlassCard className="space-y-5 p-5 sm:p-6">
                <div>
                  <h2 className="font-semibold">
                    Credit Utilization Trend
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Track how much of your available credit you are using.
                  </p>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{
                        top: 10,
                        right: 15,
                        left: 0,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--border)"
                      />

                      <XAxis
                        dataKey="date"
                        tick={{ fill: "var(--muted)", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        tick={{ fill: "var(--muted)", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        unit="%"
                      />

                      <Tooltip
                        formatter={(value) => [`${value}%`, "Utilization"]}
                        contentStyle={{
                          background: "var(--surface)",
                          border: "1px solid var(--border)",
                          borderRadius: "12px",
                          color: "var(--foreground)",
                        }}
                      />

                      <Line
                        type="monotone"
                        dataKey="utilization"
                        name="Utilization"
                        stroke="#22D3EE"
                        strokeWidth={3}
                        dot={{ r: 5 }}
                        activeDot={{ r: 7 }}
                        connectNulls={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>

              {/* History Table */}
              <GlassCard className="space-y-5 p-5 sm:p-6">
                <div>
                  <h2 className="font-semibold">
                    Progress Records
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    A history of your saved credit analysis snapshots.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                        <th className="px-3 py-3 font-medium">Date</th>
                        <th className="px-3 py-3 font-medium">Score</th>
                        <th className="px-3 py-3 font-medium">Utilization</th>
                        <th className="px-3 py-3 font-medium">Credit Limit</th>
                        <th className="px-3 py-3 font-medium">Outstanding</th>
                      </tr>
                    </thead>

                    <tbody>
                      {[...history].reverse().map((item, index) => (
                        <tr
                          key={item._id || `${item.recordedAt}-${index}`}
                          className="border-b border-[var(--border)] last:border-0"
                        >
                          <td className="px-3 py-4">
                            {formatDate(item.recordedAt)}
                          </td>

                          <td className="px-3 py-4 font-semibold">
                            {item.creditScore ?? "N/A"}
                          </td>

                          <td className="px-3 py-4">
                            {item.utilization != null
                              ? `${item.utilization}%`
                              : "N/A"}
                          </td>

                          <td className="px-3 py-4">
                            {formatCurrency(item.totalCreditLimit)}
                          </td>

                          <td className="px-3 py-4">
                            {formatCurrency(item.totalOutstanding)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            </>
          )}
        </>
      )}
    </div>
  );
}
