
import { useEffect, useState } from "react";
import {
  BrainCircuit,
  Lightbulb,
  AlertCircle,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import GlassCard from "../components/ui/GlassCard";
import api from "../services/api";

export default function Insights() {
  const [recommendations, setRecommendations] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingId, setGeneratingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchInsights = async () => {
    try {
      setLoading(true);
      setError("");

      const [recommendationResponse, reportResponse] = await Promise.all([
        api.get("/recommendations"),
        api.get("/reports"),
      ]);

      const recommendationList =
        recommendationResponse.data?.recommendations ??
        recommendationResponse.data?.data?.recommendations ??
        [];

      const reportList =
        reportResponse.data?.reports ??
        reportResponse.data?.data?.reports ??
        reportResponse.data?.data ??
        [];

      setRecommendations(
        Array.isArray(recommendationList) ? recommendationList : []
      );

      setReports(Array.isArray(reportList) ? reportList : []);
    } catch (err) {
      console.error("Insights fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your insights. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const generateRecommendations = async (reportId) => {
    try {
      setGeneratingId(reportId);
      setError("");
      setSuccess("");

      await api.post(`/recommendations/${reportId}/generate`);

      setSuccess("AI recommendations generated successfully.");

      await fetchInsights();
    } catch (err) {
      console.error("Recommendation generation error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to generate recommendations. Analyze the report first."
      );
    } finally {
      setGeneratingId(null);
    }
  };

  const getPriorityStyle = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "border border-red-200 bg-red-50 text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300";
      case "medium":
        return "border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300";
      case "low":
        return "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300";
      default:
        return "border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-400/20 dark:bg-slate-400/10 dark:text-slate-300";
    }
  };

  const getRecommendations = (item) => {
    return Array.isArray(item.recommendations)
      ? item.recommendations
      : [];
  };

  const getReportId = (item) =>
    typeof item.report === "object"
      ? item.report?._id
      : item.report;

  const recommendedReportIds = new Set(
    recommendations.map(getReportId).filter(Boolean).map(String)
  );

  const analyzedReports = reports.filter(
    (report) => report.status === "analyzed"
  );

  return (
    <div className="space-y-8">
      {/* Heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-emerald-600">
            <Sparkles size={16} />
            AI-powered guidance
          </p>

          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Credit Insights
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Personalized suggestions to help improve your credit health.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchInsights}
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

      {/* Messages */}
      {error && (
        <GlassCard className="flex items-center gap-3 border border-red-500/20">
          <AlertCircle className="shrink-0 text-red-500" size={20} />
          <p className="text-sm text-red-500">{error}</p>
        </GlassCard>
      )}

      {success && (
        <GlassCard className="flex items-center gap-3">
          <ShieldCheck className="shrink-0 text-emerald-500" size={20} />
          <p className="text-sm text-emerald-600">{success}</p>
        </GlassCard>
      )}

      {/* Introduction */}
      <GlassCard className="relative overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative flex items-start gap-4">
          <div className="rounded-2xl bg-emerald-500/10 p-3 text-emerald-600">
            <BrainCircuit size={28} />
          </div>

          <div>
            <h2 className="font-semibold">Your personal credit assistant</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
              FinanceAstro uses your analyzed credit report to generate
              practical recommendations. Each suggestion is designed to
              help you understand potential issues and decide what to do next.
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Loading */}
      {loading ? (
        <GlassCard className="flex items-center justify-center gap-3 py-14">
          <Loader2 className="animate-spin text-emerald-500" />
          <p className="text-sm text-[var(--muted)]">
            Loading your insights...
          </p>
        </GlassCard>
      ) : (
        <>
          {/* Generate Recommendations */}
          {analyzedReports.some(
            (report) =>
              !recommendedReportIds.has(
                String(report._id || report.id)
              )
          ) && (
            <GlassCard className="space-y-4 p-5">
              <div>
                <h2 className="font-semibold">
                  Generate recommendations
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Select an analyzed report to generate personalized AI
                  recommendations.
                </p>
              </div>

              {analyzedReports
                .filter(
                  (report) =>
                    !recommendedReportIds.has(
                      String(report._id || report.id)
                    )
                )
                .map((report) => {
                  const reportId = report._id || report.id;

                  return (
                    <div
                      key={reportId}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-4"
                    >
                      <div className="flex items-center gap-3">
                        <Lightbulb
                          className="text-emerald-500"
                          size={20}
                        />
                        <div>
                          <p className="text-sm font-semibold">
                            {report.fileName || "Credit Report"}
                          </p>
                          <p className="text-xs text-[var(--muted)]">
                            Analysis completed
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => generateRecommendations(reportId)}
                        disabled={generatingId === reportId}
                        className="flex items-center gap-2 rounded-lg bg-[#0F1B3D] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#243462] disabled:opacity-50 dark:bg-emerald-400 dark:text-[#0F1B3D]"
                      >
                        {generatingId === reportId ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Sparkles size={16} />
                        )}

                        {generatingId === reportId
                          ? "Generating..."
                          : "Generate AI Insights"}
                      </button>
                    </div>
                  );
                })}
            </GlassCard>
          )}

          {/* Recommendations */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold">
                Your Recommendations
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Suggestions generated from your credit report analysis.
              </p>
            </div>

            {recommendations.length === 0 ? (
              <GlassCard className="flex flex-col items-center px-5 py-12 text-center">
                <div className="mb-4 rounded-2xl bg-emerald-500/10 p-4 text-emerald-600">
                  <Lightbulb size={30} />
                </div>

                <h3 className="font-semibold">
                  No recommendations yet
                </h3>

                <p className="mt-2 max-w-md text-sm text-[var(--muted)]">
                  Analyze a credit report and generate AI recommendations
                  to see personalized suggestions here.
                </p>
              </GlassCard>
            ) : (
              recommendations.map((item) => (
                <GlassCard
                  key={item._id}
                  className="space-y-5 p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">
                        {item.summary || "Your credit improvement plan"}
                      </h3>

                      <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600">
                        AI generated
                      </span>
                    </div>

                    {item.report?.fileName && (
                      <p className="mt-2 text-xs text-[var(--muted)]">
                        Based on: {item.report.fileName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3">
                    {getRecommendations(item).map(
                      (recommendation, index) => (
                        <div
                          key={recommendation._id || index}
                          className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-sm font-semibold">
                              {recommendation.title ||
                                `Recommendation ${index + 1}`}
                            </h4>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getPriorityStyle(
                                recommendation.priority
                              )}`}
                            >
                              {recommendation.priority || "Normal"} priority
                            </span>
                          </div>

                          {recommendation.description && (
                            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                              {recommendation.description}
                            </p>
                          )}

                          {recommendation.action && (
                            <div className="mt-3 rounded-lg bg-emerald-500/5 p-3">
                              <p className="text-xs font-semibold text-emerald-600">
                                Recommended action
                              </p>
                              <p className="mt-1 text-sm">
                                {recommendation.action}
                              </p>
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </GlassCard>
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
}
