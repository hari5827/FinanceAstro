
import { useEffect, useState } from "react";
import {
  Bell,
  Plus,
  CalendarDays,
  IndianRupee,
  CheckCircle2,
  Circle,
  Trash2,
  Loader2,
  RefreshCw,
  AlertCircle,
  Clock,
} from "lucide-react";

import GlassCard from "../components/ui/GlassCard";
import api from "../services/api";

export default function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    amount: "",
    dueDate: "",
  });

  // Fetch reminders
  const fetchReminders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reminders");

      const reminderList =
        response.data?.reminders ??
        response.data?.data?.reminders ??
        response.data?.data ??
        [];

      setReminders(
        Array.isArray(reminderList) ? reminderList : []
      );
    } catch (err) {
      console.error("Fetch reminders error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load reminders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  // Handle form input
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create reminder
  const handleCreate = async (event) => {
    event.preventDefault();

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        dueDate: formData.dueDate,
      };

      if (formData.amount !== "") {
        payload.amount = Number(formData.amount);
      }

      await api.post("/reminders", payload);

      setFormData({
        title: "",
        description: "",
        amount: "",
        dueDate: "",
      });

      setShowForm(false);
      setSuccess("Reminder created successfully.");

      await fetchReminders();
    } catch (err) {
      console.error("Create reminder error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to create reminder. Please try again."
      );
    } finally {
      setCreating(false);
    }
  };

  // Mark reminder as completed
  const handleComplete = async (reminderId) => {
    try {
      setUpdatingId(reminderId);
      setError("");
      setSuccess("");

      await api.patch(`/reminders/${reminderId}/complete`);

      setSuccess("Reminder marked as completed.");

      await fetchReminders();
    } catch (err) {
      console.error("Complete reminder error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update reminder."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete reminder
  const handleDelete = async (reminderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this reminder?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(reminderId);
      setError("");
      setSuccess("");

      await api.delete(`/reminders/${reminderId}`);

      setReminders((previous) =>
        previous.filter(
          (reminder) => reminder._id !== reminderId
        )
      );

      setSuccess("Reminder deleted successfully.");
    } catch (err) {
      console.error("Delete reminder error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete reminder."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Format date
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

  // Format currency
  const formatCurrency = (amount) => {
    if (amount == null) return null;

    return `₹${Number(amount).toLocaleString("en-IN")}`;
  };

  const isOverdue = (reminder) => {
    return (
      reminder.status !== "completed" &&
      new Date(reminder.dueDate).getTime() <
        new Date().setHours(0, 0, 0, 0)
    );
  };

  const pendingReminders = reminders.filter(
    (reminder) => reminder.status !== "completed"
  );

  const completedReminders = reminders.filter(
    (reminder) => reminder.status === "completed"
  );

  const sortedReminders = [...reminders].sort((a, b) => {
    if (a.status === "completed" && b.status !== "completed") {
      return 1;
    }

    if (a.status !== "completed" && b.status === "completed") {
      return -1;
    }

    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  return (
    <div className="space-y-8">
      {/* Heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-emerald-600">
            <Bell size={16} />
            Payment management
          </p>

          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            Payment Reminders
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Keep track of upcoming payments and never miss a due date.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((previous) => !previous);
            setError("");
            setSuccess("");
          }}
          className="flex items-center gap-2 rounded-xl bg-[#0F1B3D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#243462] active:scale-95 dark:bg-emerald-400 dark:text-[#0F1B3D]"
        >
          <Plus size={18} />
          Add Reminder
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
          <CheckCircle2
            className="shrink-0 text-emerald-500"
            size={20}
          />
          <p className="text-sm text-emerald-600">{success}</p>
        </GlassCard>
      )}

      {/* Create Reminder Form */}
      {showForm && (
        <GlassCard className="space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="font-semibold">Create a Reminder</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Add the payment details below.
            </p>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Reminder Title *
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Credit card bill payment"
                required
                minLength={2}
                maxLength={100}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Add payment details..."
                rows={3}
                maxLength={500}
                className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Amount (₹)
                </label>

                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="e.g. 5000"
                  min="0"
                  step="0.01"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Due Date *
                </label>

                <input
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  min={new Date().toLocaleDateString("en-CA")}
                  required
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-[var(--border)] px-5 py-2.5 text-sm font-medium transition hover:bg-[var(--surface)]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={creating}
                className="flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#0F1B3D] transition hover:bg-emerald-300 disabled:opacity-50"
              >
                {creating ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    Create Reminder
                  </>
                )}
              </button>
            </div>
          </form>
        </GlassCard>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">
              Total Reminders
            </p>
            <Bell size={20} className="text-cyan-500" />
          </div>
          <p className="mt-3 text-3xl font-bold">
            {reminders.length}
          </p>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">
              Pending
            </p>
            <Clock size={20} className="text-amber-500" />
          </div>
          <p className="mt-3 text-3xl font-bold">
            {pendingReminders.length}
          </p>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">
              Completed
            </p>
            <CheckCircle2 size={20} className="text-emerald-500" />
          </div>
          <p className="mt-3 text-3xl font-bold">
            {completedReminders.length}
          </p>
        </GlassCard>
      </div>

      {/* Reminders List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">
              Your Reminders
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Manage your scheduled payments.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchReminders}
            disabled={loading}
            title="Refresh reminders"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </div>

        {loading ? (
          <GlassCard className="flex items-center justify-center gap-3 py-12">
            <Loader2 className="animate-spin text-emerald-500" />
            <p className="text-sm text-[var(--muted)]">
              Loading reminders...
            </p>
          </GlassCard>
        ) : reminders.length === 0 ? (
          <GlassCard className="flex flex-col items-center px-5 py-12 text-center">
            <div className="mb-4 rounded-2xl bg-emerald-500/10 p-4 text-emerald-600">
              <CalendarDays size={30} />
            </div>

            <h3 className="font-semibold">
              No reminders yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
              Create your first payment reminder to keep track of upcoming
              dues.
            </p>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {sortedReminders.map((reminder) => {
              const reminderId = reminder._id;
              const completed = reminder.status === "completed";
              const overdue = isOverdue(reminder);

              return (
                <GlassCard
                  key={reminderId}
                  className={`flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center ${
                    completed ? "opacity-70" : ""
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`mt-1 rounded-xl p-2 ${
                        completed
                          ? "bg-emerald-500/10 text-emerald-600"
                          : overdue
                            ? "bg-red-500/10 text-red-500"
                            : "bg-amber-500/10 text-amber-600"
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 size={22} />
                      ) : (
                        <Bell size={22} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3
                        className={`font-semibold ${
                          completed ? "line-through" : ""
                        }`}
                      >
                        {reminder.title}
                      </h3>

                      {reminder.description && (
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {reminder.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
                        <span className="flex items-center gap-1">
                          <CalendarDays size={14} />
                          {formatDate(reminder.dueDate)}
                        </span>

                        {reminder.amount != null && (
                          <span className="flex items-center gap-1">
                            <IndianRupee size={14} />
                            {formatCurrency(reminder.amount)}
                          </span>
                        )}
                      </div>

                      <span
                        className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          completed
                            ? "bg-emerald-500/10 text-emerald-600"
                            : overdue
                              ? "bg-red-500/10 text-red-500"
                              : "bg-amber-500/10 text-amber-600"
                        }`}
                      >
                        {completed
                          ? "Completed"
                          : overdue
                            ? "Overdue"
                            : "Pending"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:justify-end">
                    {!completed && (
                      <button
                        type="button"
                        onClick={() => handleComplete(reminderId)}
                        disabled={updatingId === reminderId}
                        className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-500/20 disabled:opacity-50"
                      >
                        {updatingId === reminderId ? (
                          <Loader2
                            size={15}
                            className="animate-spin"
                          />
                        ) : (
                          <CheckCircle2 size={15} />
                        )}
                        Complete
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(reminderId)}
                      disabled={deletingId === reminderId}
                      title="Delete reminder"
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {deletingId === reminderId ? (
                        <Loader2
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
