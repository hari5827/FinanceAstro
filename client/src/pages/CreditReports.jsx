
import { useEffect, useRef, useState } from "react";
import {
  FileText,
  UploadCloud,
  FileCheck,
  Clock3,
  Trash2,
  ShieldCheck,
  AlertCircle,
  Loader2,
  RefreshCw,
  Activity,
  CircleAlert,
} from "lucide-react";

import GlassCard from "../components/ui/GlassCard";
import api from "../services/api";

export default function CreditReports() {
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [reports, setReports] = useState([]);
  const [analysisResults, setAnalysisResults] = useState({});
  const [expandedAnalyses, setExpandedAnalyses] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzingId, setAnalyzingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Validate selected PDF
  const validateFile = (file) => {
    if (!file) return false;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Only PDF files are supported.");
      setSelectedFile(null);
      return false;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      setSelectedFile(null);
      return false;
    }

    setError("");
    setSuccess("");
    setSelectedFile(file);

    return true;
  };

  const handleFileChange = (event) => {
    validateFile(event.target.files?.[0]);
  };

  const removeFile = () => {
    setSelectedFile(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Toggle analysis visibility
  const toggleAnalysis = (reportId) => {
    setExpandedAnalyses((previous) => ({
      ...previous,
      [reportId]: !previous[reportId],
    }));
  };

  // Fetch saved analyses for all reports
  const fetchSavedAnalyses = async (reportList) => {
    const results = {};

    await Promise.all(
      reportList.map(async (report) => {
        const reportId = report._id || report.id;

        if (!reportId) return;

        try {
          const response = await api.get(`/analysis/${reportId}`);

          if (response.data?.analyzed && response.data?.analysis) {
            results[reportId] = {
              ...response.data.analysis,
              riskLevel: response.data.riskLevel,
            };
          }
        } catch (err) {
          console.error(
            `Unable to fetch analysis for report ${reportId}:`,
            err.response?.data || err
          );
        }
      })
    );

    setAnalysisResults(results);
  };

  // Fetch reports and saved analyses
  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reports");

      const reportList =
        response.data?.reports ??
        response.data?.data?.reports ??
        response.data?.data ??
        [];

      const validReports = Array.isArray(reportList) ? reportList : [];

      setReports(validReports);

      await fetchSavedAnalyses(validReports);
    } catch (err) {
      console.error("Fetch reports error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to fetch credit reports. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Upload report
  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const formData = new FormData();
      formData.append("report", selectedFile);

      await api.post("/reports/upload", formData);

      setSuccess("Credit report uploaded successfully.");
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchReports();
    } catch (err) {
      console.error("Upload error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
          "Failed to upload report. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  // Analyze report
  const handleAnalyze = async (reportId) => {
    try {
      setAnalyzingId(reportId);
      setError("");
      setSuccess("");

      const response = await api.post(`/analysis/${reportId}`);

      const { analysis, riskLevel } = response.data;

      setAnalysisResults((previous) => ({
        ...previous,
        [reportId]: {
          ...analysis,
          riskLevel,
        },
      }));

      // Automatically open newly generated analysis
      setExpandedAnalyses((previous) => ({
        ...previous,
        [reportId]: true,
      }));

      setSuccess("Credit report analyzed successfully.");

      await fetchReports();
    } catch (err) {
      console.error("Analysis error:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
          "Unable to analyze this credit report."
      );
    } finally {
      setAnalyzingId(null);
    }
  };

  // Delete report
  const handleDelete = async (reportId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this credit report? Its associated analysis and recommendations will also be deleted."
    );

    if (!confirmed) return;

    try {
      setDeletingId(reportId);
      setError("");
      setSuccess("");

      await api.delete(`/reports/${reportId}`);

      setReports((previous) =>
        previous.filter(
          (report) => (report._id || report.id) !== reportId
        )
      );

      setAnalysisResults((previous) => {
        const updated = { ...previous };
        delete updated[reportId];
        return updated;
      });

      setExpandedAnalyses((previous) => {
        const updated = { ...previous };
        delete updated[reportId];
        return updated;
      });

      setSuccess("Credit report deleted successfully.");
    } catch (err) {
      console.error("Delete report error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to delete report. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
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

  const formatSize = (bytes) => {
    if (!bytes) return "Size unavailable";

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatCurrency = (value) => {
    if (value == null) return "N/A";

    return `₹${Number(value).toLocaleString("en-IN")}`;
  };

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div>
        <p className="text-sm font-medium text-emerald-600">
          Credit management
        </p>

        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
          Credit Reports
        </h1>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Upload and manage your credit reports to understand your credit
          health.
        </p>
      </div>

      {/* Upload Section */}
      <GlassCard className="p-5 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600">
            <UploadCloud size={24} />
          </div>

          <div>
            <h2 className="font-semibold">Upload Credit Report</h2>
            <p className="text-sm text-[var(--muted)]">
              Upload your credit report in PDF format.
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={handleFileChange}
        />

        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            validateFile(event.dataTransfer.files?.[0]);
          }}
          className="cursor-pointer rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--background)] px-5 py-10 text-center transition hover:border-emerald-500"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
            <UploadCloud size={28} />
          </div>

          <p className="font-semibold">
            Drop your credit report here or{" "}
            <span className="text-emerald-600">browse files</span>
          </p>

          <p className="mt-2 text-xs text-[var(--muted)]">
            PDF only · Maximum file size 10 MB
          </p>
        </div>

        {/* Selected File */}
        {selectedFile && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border)] p-4">
            <div className="flex min-w-0 items-center gap-3">
              <FileCheck
                className="shrink-0 text-emerald-500"
                size={24}
              />

              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {selectedFile.name}
                </p>

                <p className="text-xs text-[var(--muted)]">
                  {formatSize(selectedFile.size)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={removeFile}
              className="text-sm text-red-500 hover:text-red-600"
            >
              Remove
            </button>
          </div>
        )}

        {/* Messages */}
        {error && (
          <p className="mt-4 flex items-center gap-2 text-sm text-red-500">
            <AlertCircle size={16} />
            {error}
          </p>
        )}

        {success && (
          <p className="mt-4 text-sm text-emerald-600">
            {success}
          </p>
        )}

        {/* Upload Action */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <ShieldCheck size={16} className="text-emerald-500" />
            Your report is accessible only to your account.
          </p>

          <button
            type="button"
            disabled={!selectedFile || uploading}
            onClick={handleUpload}
            className="flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-[#0F1B3D] transition hover:bg-emerald-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <UploadCloud size={17} />
                Upload Report
              </>
            )}
          </button>
        </div>
      </GlassCard>

      {/* Reports History */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Your Reports</h2>

            <p className="mt-1 text-sm text-[var(--muted)]">
              Your previously uploaded credit reports.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-[var(--surface)] px-3 py-1 text-xs text-[var(--muted)]">
              {reports.length} Reports
            </span>

            <button
              type="button"
              onClick={fetchReports}
              disabled={loading}
              title="Refresh reports"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {loading ? (
          <GlassCard className="flex items-center justify-center gap-3 py-12">
            <Loader2 className="animate-spin text-emerald-500" />
            <p className="text-sm text-[var(--muted)]">
              Loading your reports...
            </p>
          </GlassCard>
        ) : reports.length === 0 ? (
          <GlassCard className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="mb-4 rounded-2xl bg-[var(--background)] p-4 text-[var(--muted)]">
              <FileText size={30} />
            </div>

            <h3 className="font-semibold">
              No reports uploaded yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
              Upload your first credit report to start understanding your
              credit health.
            </p>
          </GlassCard>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => {
              const reportId = report._id || report.id;
              const result = analysisResults[reportId];
              const isExpanded = !!expandedAnalyses[reportId];

              return (
                <div key={reportId} className="space-y-3">
                  {/* Report Card */}
                  <GlassCard className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="shrink-0 rounded-xl bg-emerald-500/10 p-3 text-emerald-600">
                        <FileText size={23} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold">
                          {report.fileName ||
                            report.filename ||
                            "Credit Report"}
                        </h3>

                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {formatSize(report.fileSize)} · Uploaded{" "}
                          {formatDate(report.createdAt)}
                        </p>

                        <span className="mt-2 inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium capitalize text-emerald-600">
                          {report.status || "Uploaded"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => handleAnalyze(reportId)}
                        disabled={analyzingId === reportId}
                        className="flex items-center gap-2 rounded-lg bg-[#0F1B3D] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#243462] active:scale-95 disabled:opacity-50 dark:bg-emerald-400 dark:text-[#0F1B3D]"
                      >
                        {analyzingId === reportId ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Activity size={16} />
                        )}

                        {analyzingId === reportId
                          ? "Analyzing..."
                          : result
                            ? "Re-analyze"
                            : "Analyze Report"}
                      </button>

                      {/* Show / Hide Analysis */}
                      {result && (
                        <button
                          type="button"
                          onClick={() => toggleAnalysis(reportId)}
                          className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium transition hover:bg-[var(--surface)]"
                        >
                          {isExpanded ? "Hide Analysis" : "Show Analysis"}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(reportId)}
                        disabled={deletingId === reportId}
                        title="Delete report"
                        className="flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
                      >
                        {deletingId === reportId ? (
                          <Loader2 size={17} className="animate-spin" />
                        ) : (
                          <Trash2 size={17} />
                        )}

                        Delete
                      </button>
                    </div>
                  </GlassCard>

                  {/* Analysis Results */}
                  {result && isExpanded && (
                    <GlassCard className="space-y-5 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-semibold">
                            Credit Analysis
                          </h3>

                          <p className="text-xs text-[var(--muted)]">
                            Results extracted from your credit report
                          </p>
                        </div>

                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold capitalize text-emerald-600">
                          {result.riskLevel || "Not available"} risk
                        </span>
                      </div>

                      {/* Main Metrics */}
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                          {
                            label: "Credit Score",
                            value: result.creditScore ?? "N/A",
                          },
                          {
                            label: "Credit Utilization",
                            value:
                              result.creditUtilization != null
                                ? `${result.creditUtilization}%`
                                : "N/A",
                          },
                          {
                            label: "Credit Limit",
                            value: formatCurrency(result.totalCreditLimit),
                          },
                          {
                            label: "Total Outstanding",
                            value: formatCurrency(result.totalOutstanding),
                          },
                        ].map((item) => (
                          <div
                            key={item.label}
                            className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4"
                          >
                            <p className="text-xs text-[var(--muted)]">
                              {item.label}
                            </p>

                            <p className="mt-2 text-xl font-bold">
                              {item.value}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Payment History and Enquiries */}
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-[var(--border)] p-4">
                          <h4 className="mb-3 text-sm font-semibold">
                            Payment History
                          </h4>

                          <p className="text-sm text-emerald-600">
                            On-time payments:{" "}
                            {result.paymentHistory?.onTimePayments ?? 0}
                          </p>

                          <p className="mt-2 text-sm text-red-500">
                            Late payments:{" "}
                            {result.paymentHistory?.latePayments ?? 0}
                          </p>
                        </div>

                        <div className="rounded-xl border border-[var(--border)] p-4">
                          <h4 className="mb-3 text-sm font-semibold">
                            Recent Enquiries
                          </h4>

                          <p className="text-2xl font-bold">
                            {result.recentEnquiries ?? "N/A"}
                          </p>
                        </div>
                      </div>

                      {/* Risk Factors */}
                      <div>
                        <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                          <CircleAlert size={17} />
                          Risk Factors
                        </h4>

                        {result.riskFactors?.length > 0 ? (
                          <div className="space-y-2">
                            {result.riskFactors.map((factor, index) => (
                              <div
                                key={index}
                                className="rounded-xl border border-[var(--border)] p-3"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-sm font-semibold">
                                    {factor.title}
                                  </p>

                                  <span className="text-xs font-semibold capitalize text-amber-600">
                                    {factor.severity}
                                  </span>
                                </div>

                                <p className="mt-1 text-sm text-[var(--muted)]">
                                  {factor.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-[var(--muted)]">
                            No risk factors were detected by the current
                            analysis rules.
                          </p>
                        )}
                      </div>

                      <p className="text-xs text-[var(--muted)]">
                        Analysis is based on information extracted from the
                        uploaded report and FinanceAstro's current risk rules.
                        It is not an official credit bureau score calculation.
                      </p>
                    </GlassCard>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Information Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard className="flex gap-3 p-5">
          <ShieldCheck
            className="shrink-0 text-emerald-500"
            size={22}
          />

          <div>
            <h3 className="text-sm font-semibold">
              Secure document handling
            </h3>

            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
              Credit reports contain sensitive financial information.
              Keep uploads private and accessible only to authorized users.
            </p>
          </div>
        </GlassCard>

        <GlassCard className="flex gap-3 p-5">
          <Clock3 className="shrink-0 text-cyan-500" size={22} />

          <div>
            <h3 className="text-sm font-semibold">
              Understand your report
            </h3>

            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
              Analysis highlights payment history, credit utilization,
              enquiries and other important report factors.
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
