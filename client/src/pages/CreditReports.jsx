
import { useRef, useState } from "react";
import {
  FileText,
  UploadCloud,
  FileCheck,
  Clock3,
  Trash2,
  Eye,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import GlassCard from "../components/ui/GlassCard";
import Button from "../components/ui/Button";

export default function CreditReports() {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Only PDF files are supported.");
      setSelectedFile(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      setSelectedFile(null);
      return;
    }

    setError("");
    setSelectedFile(file);
  };

  const removeFile = () => {
    setSelectedFile(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-8">
      {/* Page heading */}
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

      {/* Upload section */}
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
            const file = event.dataTransfer.files?.[0];
            if (file && fileInputRef.current) {
              fileInputRef.current.files = event.dataTransfer.files;
              fileInputRef.current.dispatchEvent(
                new Event("change", { bubbles: true })
              );
            }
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

        {error && (
          <p className="mt-4 flex items-center gap-2 text-sm text-red-500">
            <AlertCircle size={16} />
            {error}
          </p>
        )}

        {selectedFile && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border)] p-4">
            <div className="flex min-w-0 items-center gap-3">
              <FileCheck className="shrink-0 text-emerald-500" size={24} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>

            <button
              onClick={removeFile}
              className="text-sm text-red-500 hover:text-red-600"
            >
              Remove
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <ShieldCheck size={16} className="text-emerald-500" />
            Your report should only be accessible to your account.
          </p>

          <Button
            disabled={!selectedFile}
            onClick={() =>
              alert("Upload API integration is the next step.")
            }
          >
            <UploadCloud size={17} />
            Upload Report
          </Button>
        </div>
      </GlassCard>

      {/* Reports history */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Your Reports</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Your previously uploaded credit reports.
            </p>
          </div>
          <span className="rounded-full bg-[var(--surface)] px-3 py-1 text-xs text-[var(--muted)]">
            0 Reports
          </span>
        </div>

        <GlassCard className="flex flex-col items-center justify-center px-5 py-12 text-center">
          <div className="mb-4 rounded-2xl bg-[var(--background)] p-4 text-[var(--muted)]">
            <FileText size={30} />
          </div>
          <h3 className="font-semibold">No reports uploaded yet</h3>
          <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
            Upload your first credit report to start understanding your
            credit health.
          </p>
        </GlassCard>
      </section>

      {/* Information cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard className="flex gap-3 p-5">
          <ShieldCheck className="shrink-0 text-emerald-500" size={22} />
          <div>
            <h3 className="text-sm font-semibold">Secure document handling</h3>
            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
              Credit reports contain sensitive financial information. Keep
              uploads private and accessible only to authorized users.
            </p>
          </div>
        </GlassCard>

        <GlassCard className="flex gap-3 p-5">
          <Clock3 className="shrink-0 text-cyan-500" size={22} />
          <div>
            <h3 className="text-sm font-semibold">Understand your report</h3>
            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
              Analysis will highlight payment history, credit utilization,
              enquiries and other important report factors.
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
