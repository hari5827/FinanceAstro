
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useMotionValue, animate } from "framer-motion";
import {
  Wallet,
  CreditCard,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileText,
  RefreshCw,
  Loader2,
  Activity,
  ShieldCheck,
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
import api from "../services/api";

// -----------------------------
// Helpers
// -----------------------------

const formatCurrency = (value) => {
  if (value == null || Number.isNaN(Number(value))) return "N/A";

  return `₹${Number(value).toLocaleString("en-IN")}`;
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getRiskLevel = (riskFactors = []) => {
  if (riskFactors.some((factor) => factor.severity === "high")) {
    return "High";
  }

  if (riskFactors.some((factor) => factor.severity === "medium")) {
    return "Medium";
  }

  return "Low";
};

const getResponseList = (response, key) => {
  const data = response?.data;

  const list =
    data?.[key] ??
    data?.data?.[key] ??
    data?.data ??
    [];

  return Array.isArray(list) ? list : [];
};

// -----------------------------
// Score Gauge
// -----------------------------


function ScoreGauge({ score, scoreChange, riskLevel, riskFactors = [] }) {
  const [showRiskDetails, setShowRiskDetails] = useState(false);

  const validScore = Number.isFinite(Number(score))
    ? Number(score)
    : null;

  const progress =
    validScore == null
      ? 0
      : Math.max(0, Math.min(100, ((validScore - 300) / 600) * 100));

  const animatedProgress = useMotionValue(100);
  const [currentProgress, setCurrentProgress] = useState(100);

  useEffect(() => {
    const unsubscribe = animatedProgress.on("change", (value) => {
      setCurrentProgress(value);
    });

    const controls = animate(animatedProgress, progress, {
      duration: 2.2,
      ease: [0.22, 1, 0.36, 1],
      delay: 0.4,
    });

    return () => {
      controls.stop();
      unsubscribe();
    };
  }, [progress, animatedProgress]);

  const angle = (currentProgress / 100) * 360;

  const riskStyles = {
    Low: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300",
    Medium: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300",
    High: "border-red-200 bg-red-50 text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300",
  };

  const severityStyles = {
    low: "text-emerald-600 dark:text-emerald-400",
    medium: "text-amber-600 dark:text-amber-400",
    high: "text-red-600 dark:text-red-400",
  };

  return (
    <GlassCard className="relative overflow-visible">
      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-300/15 blur-3xl pointer-events-none" />

      <div className="relative flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Your credit score
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Latest analyzed report
          </p>
        </div>

        {riskLevel && (
          <button
            type="button"
            onClick={() => setShowRiskDetails((prev) => !prev)}
            aria-expanded={showRiskDetails}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition hover:scale-105 ${
              riskStyles[riskLevel]
            }`}
          >
            {riskLevel} risk
          </button>
        )}
      </div>

      {showRiskDetails && (
        <div className="relative z-20 mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">
              Why this risk level?
            </h4>

            <button
              type="button"
              onClick={() => setShowRiskDetails(false)}
              className="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              Close
            </button>
          </div>

          {riskFactors.length === 0 ? (
            <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
              No significant risk factors were detected in your analyzed report.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {riskFactors.map((factor, index) => (
                <div key={factor._id || index}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold">
                      {factor.title}
                    </p>

                    <span
                      className={`text-xs font-semibold capitalize ${
                        severityStyles[factor.severity] || ""
                      }`}
                    >
                      {factor.severity}
                    </span>
                  </div>

                  <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    {factor.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          <p className="mt-4 border-t border-[var(--border)] pt-3 text-[11px] leading-5 text-slate-400">
            This risk assessment uses FinanceAstro's internal rules. It is
            not an official credit bureau rating.
          </p>
        </div>
      )}

      <div className="flex justify-center py-8">
        <div className="score-gauge-ring relative flex h-52 w-52 items-center justify-center rounded-full sm:h-56 sm:w-56">
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: `conic-gradient(from 220deg, #34D399 0deg, #22D3EE ${
                angle * 0.45
              }deg, #34D399 ${angle}deg, #DCE7F0 ${angle}deg 360deg)`,
            }}
          />

          <div className="score-gauge-center absolute inset-[11px] z-10 flex flex-col items-center justify-center rounded-full border border-white/10 text-center">
            <span className="text-5xl font-bold tracking-tight text-white sm:text-6xl">
              {validScore ?? "—"}
            </span>

            <span className="mt-1 text-sm font-medium text-slate-300">
              Out of 900
            </span>

            {scoreChange != null && (
              <span
                className={`mt-3 flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                  scoreChange >= 0
                    ? "bg-emerald-400/10 text-emerald-300"
                    : "bg-red-400/10 text-red-300"
                }`}
              >
                {scoreChange >= 0 ? (
                  <TrendingUp size={14} />
                ) : (
                  <TrendingDown size={14} />
                )}

                {scoreChange > 0 ? "+" : ""}
                {scoreChange} points
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-between border-t border-slate-200/70 pt-4 text-xs text-slate-400 dark:border-slate-700/70">
        <span>300 · Minimum</span>
        <span>900 · Maximum</span>
      </div>
    </GlassCard>
  );
}


// -----------------------------
// Utilization Card
// -----------------------------

function UtilizationCard({ analysis }) {
  const utilization = analysis?.creditUtilization;
  const limit = analysis?.totalCreditLimit;
  const outstanding = analysis?.totalCreditCardOutstanding;

  const validUtilization =
    utilization != null && Number.isFinite(Number(utilization))
      ? Math.max(0, Math.min(100, Number(utilization)))
      : null;

  return (
    <GlassCard>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Credit utilization
          </p>

          <h3 className="mt-2 text-3xl font-bold">
            {validUtilization != null
              ? `${utilization}%`
              : "N/A"}
          </h3>
        </div>

        <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300">
          <CreditCard size={22} />
        </div>
      </div>

      <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-700"
          style={{
            width: `${validUtilization ?? 0}%`,
          }}
        />
      </div>

      <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-400">
        <span>Outstanding: {formatCurrency(outstanding)}</span>
        <span>Limit: {formatCurrency(limit)}</span>
      </div>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        {validUtilization == null
          ? "Upload and analyze a report to view utilization."
          : validUtilization <= 30
            ? "Utilization is within the illustrative 30% guidance threshold."
            : "Consider reducing outstanding credit usage."}
      </p>
    </GlassCard>
  );
}

// -----------------------------
// Score History
// -----------------------------

function ScoreHistory({ history }) {
  const chartData = history.map((item) => ({
    month: formatDate(item.recordedAt),
    score: item.creditScore,
  }));

  const validScores = chartData
    .map((item) => item.score)
    .filter((score) => score != null);

  const firstScore = validScores[0];
  const lastScore = validScores[validScores.length - 1];

  const totalChange =
    firstScore != null && lastScore != null
      ? lastScore - firstScore
      : null;

  return (
    <GlassCard>
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">Credit score history</h3>

          <p className="mt-1 text-xs text-slate-400">
            Based on saved analysis records
          </p>
        </div>

        {totalChange != null && (
          <span
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              totalChange >= 0
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"
                : "bg-red-50 text-red-600 dark:bg-red-400/10 dark:text-red-300"
            }`}
          >
            {totalChange > 0 ? "+" : ""}
            {totalChange} points
          </span>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center text-center">
          <Activity size={30} className="text-slate-400" />

          <p className="mt-3 text-sm font-medium">
            No score history available
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Analyze another report to build your progress history.
          </p>
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient
                  id="scoreGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#34D399"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="#34D399"
                    stopOpacity={0}
                  />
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
                tick={{ fill: "#94A3B8", fontSize: 11 }}
              />

              <YAxis
                domain={["auto", "auto"]}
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
                name="Credit Score"
                stroke="#0B8F80"
                strokeWidth={3}
                fill="url(#scoreGradient)"
                animationDuration={1200}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </GlassCard>
  );
}

// -----------------------------
// Insights
// -----------------------------

function getInsightPriorityStyles(priority) {
  switch (priority?.toLowerCase()) {
    case "high":
      return {
        card: "border-red-200 bg-red-50/70 dark:border-red-400/20 dark:bg-red-400/5",
        icon: "text-red-600 dark:text-red-400",
        badge: "border border-red-200 bg-red-100 text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300",
      };
    case "medium":
      return {
        card: "border-amber-200 bg-amber-50/70 dark:border-amber-400/20 dark:bg-amber-400/5",
        icon: "text-amber-600 dark:text-amber-400",
        badge: "border border-amber-200 bg-amber-100 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300",
      };
    case "low":
      return {
        card: "border-emerald-200 bg-emerald-50/70 dark:border-emerald-400/20 dark:bg-emerald-400/5",
        icon: "text-emerald-600 dark:text-emerald-400",
        badge: "border border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300",
      };
    default:
      return {
        card: "border-[var(--border)] bg-[var(--background)]",
        icon: "text-slate-500 dark:text-slate-400",
        badge: "border border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-400/20 dark:bg-slate-400/10 dark:text-slate-300",
      };
  }
}

function Insights({ recommendations, navigate }) {
  const allRecommendations = recommendations.flatMap((item) =>
    Array.isArray(item.recommendations)
      ? item.recommendations
      : []
  );

  const visibleRecommendations = allRecommendations.slice(0, 2);

  return (
    <GlassCard>
      <div className="flex items-center gap-2">
        <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
          <Sparkles size={19} />
        </div>

        <div>
          <h3 className="font-semibold">Your financial insights</h3>
          <p className="text-xs text-slate-400">
            From your saved AI recommendations
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {visibleRecommendations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-5 text-center">
            <Sparkles
              size={25}
              className="mx-auto text-emerald-500"
            />

            <p className="mt-3 text-sm font-medium">
              No AI recommendations yet
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Analyze a report and generate recommendations to see them here.
            </p>
          </div>
        ) : (
          visibleRecommendations.map((item, index) => {
            const priorityStyles = getInsightPriorityStyles(item.priority);

            return (
              <div
                key={item._id || index}
                className={`rounded-xl border p-4 ${priorityStyles.card}`}
              >
                <div className="flex gap-3">
                  <CheckCircle2
                    className={`shrink-0 ${priorityStyles.icon}`}
                    size={20}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold">
                        {item.title || `Recommendation ${index + 1}`}
                      </p>

                      {item.priority && (
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${priorityStyles.badge}`}
                        >
                          {item.priority} priority
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                      {item.description || item.action || "View your recommendation for more details."}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <button
        type="button"
        onClick={() => navigate("/insights")}
        className="mt-5 flex items-center gap-2 text-sm font-semibold text-[#0B8F80] transition-all hover:gap-3"
      >
        View all insights <ArrowRight size={16} />
      </button>
    </GlassCard>
  );
}

// -----------------------------
// Recent Activity
// -----------------------------

function RecentActivity({ activities, navigate }) {
  return (
    <GlassCard>
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-semibold">Recent activity</h3>

        <button
          type="button"
          onClick={() => navigate("/reports")}
          className="text-xs font-semibold text-[#0B8F80]"
        >
          View reports
        </button>
      </div>

      {activities.length === 0 ? (
        <div className="py-8 text-center">
          <Clock size={27} className="mx-auto text-slate-400" />

          <p className="mt-3 text-sm font-medium">
            No recent activity
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Your report and reminder activity will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {activities.map((activity, index) => {
            const Icon = activity.icon;

            return (
              <div key={activity.id || index} className="flex items-center gap-3">
                <div className="rounded-xl bg-slate-100 p-3 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Icon size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {activity.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(activity.date)}
                  </p>
                </div>

                <span className="text-xs text-emerald-600 dark:text-emerald-400">
                  {activity.status}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
}

// -----------------------------
// Main Dashboard
// -----------------------------

export default function Dashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState({
    history: [],
    reports: [],
    reminders: [],
    recommendations: [],
    latestAnalysis: null,
    latestScore: null,
    scoreChange: null,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [
        progressResponse,
        reportsResponse,
        remindersResponse,
        recommendationsResponse,
      ] = await Promise.all([
        api.get("/progress"),
        api.get("/reports"),
        api.get("/reminders"),
        api.get("/recommendations"),
      ]);

      const progressData = progressResponse.data?.progress || {};

      const history = Array.isArray(progressData.history)
        ? [...progressData.history].sort(
            (a, b) =>
              new Date(a.recordedAt) - new Date(b.recordedAt)
          )
        : [];

      const reports = getResponseList(reportsResponse, "reports");
      const reminders = getResponseList(remindersResponse, "reminders");
      const recommendations = getResponseList(
        recommendationsResponse,
        "recommendations"
      );

      // Latest report with saved analysis
      const analyzedReports = reports.filter(
        (report) => report.status === "analyzed"
      );

      const latestReport = analyzedReports[0];

      let latestAnalysis = null;

      if (latestReport) {
        const reportId = latestReport._id || latestReport.id;

        try {
          const analysisResponse = await api.get(
            `/analysis/${reportId}`
          );

          if (analysisResponse.data?.analyzed) {
            latestAnalysis = {
              ...analysisResponse.data.analysis,
              riskLevel: analysisResponse.data.riskLevel,
            };
          }
        } catch (analysisError) {
          console.error(
            "Latest analysis fetch error:",
            analysisError.response?.data || analysisError
          );
        }
      }

      setDashboardData({
        history,
        reports,
        reminders,
        recommendations,
        latestAnalysis,
        latestScore:
          progressData.latestScore ??
          latestAnalysis?.creditScore ??
          history.at(-1)?.creditScore ??
          null,
        scoreChange: progressData.scoreChange ?? null,
      });
    } catch (err) {
      console.error("Dashboard fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const {
    history,
    reports,
    reminders,
    recommendations,
    latestAnalysis,
    latestScore,
    scoreChange,
  } = dashboardData;

  const riskLevel = latestAnalysis
    ? latestAnalysis.riskLevel ||
      getRiskLevel(latestAnalysis.riskFactors || [])
    : null;

  const creditLimit = latestAnalysis?.totalCreditLimit;

const cardOutstanding =
  latestAnalysis?.totalCreditCardOutstanding;

const availableCredit =
  creditLimit != null && cardOutstanding != null
    ? Math.max(
        0,
        Number(creditLimit) - Number(cardOutstanding)
      )
    : null;

  const recentActivities = [
    ...reports.map((report) => ({
      id: `report-${report._id}`,
      title: report.fileName || "Credit report uploaded",
      date: report.createdAt,
      status:
        report.status === "analyzed" ? "Analyzed" : "Uploaded",
      icon: FileText,
    })),

    ...reminders.map((reminder) => ({
      id: `reminder-${reminder._id}`,
      title: reminder.title || "Payment reminder",
      date: reminder.createdAt,
      status:
        reminder.status === "completed" ? "Completed" : "Scheduled",
      icon: CalendarDays,
    })),

    ...recommendations.map((item) => ({
      id: `recommendation-${item._id}`,
      title: "AI recommendations generated",
      date: item.createdAt,
      status: "Generated",
      icon: Sparkles,
    })),
  ]
    .filter((item) => item.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const pendingReminders = reminders.filter(
    (reminder) => reminder.status !== "completed"
  );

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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchDashboardData(true)}
            disabled={loading || refreshing}
            title="Refresh dashboard"
            className="rounded-xl border border-[var(--border)] p-3 transition hover:bg-[var(--surface)] disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
          </button>

          <button
            type="button"
            onClick={() => navigate("/reports")}
            className="flex items-center gap-2 rounded-xl bg-[#0F1B3D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#243462]"
          >
            <Wallet size={17} />
            Upload report
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <GlassCard className="flex items-center gap-3 border border-red-500/20">
          <AlertCircle size={20} className="shrink-0 text-red-500" />
          <p className="text-sm text-red-500">{error}</p>

          <button
            type="button"
            onClick={() => fetchDashboardData(true)}
            className="ml-auto text-sm font-semibold text-red-500"
          >
            Retry
          </button>
        </GlassCard>
      )}

      {/* Loading */}
      {loading ? (
        <GlassCard className="flex items-center justify-center gap-3 py-20">
          <Loader2 className="animate-spin text-emerald-500" />
          <p className="text-sm text-[var(--muted)]">
            Loading your financial overview...
          </p>
        </GlassCard>
      ) : (
        <>
          {/* No report notice */}
          {reports.length === 0 && (
            <div className="rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-xs text-cyan-900 dark:border-cyan-400/20 dark:bg-cyan-400/5 dark:text-cyan-200">
              Upload and analyze your first credit report to populate your
              dashboard with actual financial data.
            </div>
          )}

          {/* Main overview */}
          <div className="grid gap-5 lg:grid-cols-3">
           <ScoreGauge
  score={latestScore}
  scoreChange={scoreChange}
  riskLevel={riskLevel}
  riskFactors={latestAnalysis?.riskFactors || []}
/>

            <div className="space-y-5">
              <UtilizationCard analysis={latestAnalysis} />

              <GlassCard>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Available credit
                    </p>

                    <h3 className="mt-2 text-2xl font-bold">
                      {formatCurrency(availableCredit)}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      Based on latest analyzed report
                    </p>
                  </div>

                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300">
                    <Wallet size={22} />
                  </div>
                </div>
              </GlassCard>
            </div>

            {/* Credit health snapshot */}
            <GlassCard>
              <div className="flex items-center gap-2">
                <TrendingUp className="text-emerald-500" size={20} />
                <h3 className="font-semibold">Credit health snapshot</h3>
              </div>

              {!latestAnalysis ? (
                <div className="py-10 text-center">
                  <ShieldCheck
                    size={30}
                    className="mx-auto text-slate-400"
                  />

                  <p className="mt-3 text-sm font-medium">
                    No analyzed report
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Analyze a credit report to see your credit health metrics.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  {[
                    {
                      label: "On-time payments",
                      value:
                        latestAnalysis.paymentHistory?.onTimePayments ?? 0,
                    },
                    {
                      label: "Late payments",
                      value:
                        latestAnalysis.paymentHistory?.latePayments ?? 0,
                    },
                    {
                      label: "Recent enquiries",
                      value: latestAnalysis.recentEnquiries ?? "N/A",
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between gap-3 text-xs">
                        <span className="text-slate-500 dark:text-slate-400">
                          {item.label}
                        </span>

                        <span className="font-semibold">
                          {item.value}
                        </span>
                      </div>
                    </div>
                  ))}

                  <div className="border-t border-[var(--border)] pt-4">
                    <p className="text-xs text-slate-400">
                      Detected risk factors
                    </p>

                    <p className="mt-2 text-2xl font-bold">
                      {latestAnalysis.riskFactors?.length ?? 0}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Based on FinanceAstro's current risk rules.
                    </p>
                  </div>
                </div>
              )}
            </GlassCard>
          </div>

          {/* Analytics */}
          <div className="grid gap-5 lg:grid-cols-2">
            <ScoreHistory history={history} />

            <Insights
              recommendations={recommendations}
              navigate={navigate}
            />
          </div>

          {/* Quick overview */}
          <div className="grid gap-4 sm:grid-cols-2">
            <GlassCard className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Uploaded reports
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {reports.length}
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/reports")}
                  className="mt-2 flex items-center gap-1 text-xs font-semibold text-[#0B8F80]"
                >
                  Manage reports <ArrowRight size={14} />
                </button>
              </div>

              <FileText size={25} className="text-emerald-500" />
            </GlassCard>

            <GlassCard className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Pending payment reminders
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {pendingReminders.length}
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/reminders")}
                  className="mt-2 flex items-center gap-1 text-xs font-semibold text-[#0B8F80]"
                >
                  View reminders <ArrowRight size={14} />
                </button>
              </div>

              <CalendarDays size={25} className="text-cyan-500" />
            </GlassCard>
          </div>

          {/* Recent Activity */}
          <RecentActivity
            activities={recentActivities}
            navigate={navigate}
          />
        </>
      )}
    </div>
  );
}
