import { useEffect, useRef, useState } from "react";
import {
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  Bell,
  Search,
  LogOut,
  CalendarDays,
  IndianRupee,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
  ArrowRight,
  FileText,
  Sparkles,
  LayoutDashboard,
  TrendingUp,
  Clock,
} from "lucide-react";

import { useNavigate, useLocation } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const pages = [
  { title: "Dashboard", path: "/", icon: LayoutDashboard, keywords: "home overview" },
  { title: "Credit Reports", path: "/reports", icon: FileText, keywords: "pdf upload documents" },
  { title: "Insights", path: "/insights", icon: Sparkles, keywords: "AI recommendations advice" },
  { title: "Reminders", path: "/reminders", icon: CalendarDays, keywords: "payments bills due dates" },
  { title: "Progress", path: "/progress", icon: TrendingUp, keywords: "score history analytics" },
  { title: "Settings", path: "/settings", icon: Clock, keywords: "preferences account" },
];

const headings = {
  "/": ["Dashboard", "Your financial overview"],
  "/reports": ["Credit Reports", "Upload and view your reports"],
  "/insights": ["Insights", "AI advice based on your report"],
  "/academy": ["Academy", "Learn how credit works"],
  "/reminders": ["Reminders", "Your upcoming payments"],
  "/progress": ["Progress", "Track your credit health over time"],
  "/settings": ["Settings", "Manage your account"],
};

export default function Navbar({ onMenuClick, onCollapse, collapsed }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [pageTitle, pageSubtitle] = headings[pathname] || headings["/"];
  const { user, logout } = useAuth();

  // Notification states
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [reminders, setReminders] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [completingId, setCompletingId] = useState(null);

  // Search states
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchData, setSearchData] = useState({
    reports: [],
    recommendations: [],
    reminders: [],
  });
  const [searchLoading, setSearchLoading] = useState(false);

  const searchInputRef = useRef(null);

  // -----------------------------
  // Logout
  // -----------------------------

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // -----------------------------
  // Notifications
  // -----------------------------

  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);
      setNotificationError("");

      const response = await api.get("/reminders");
      const data = response.data?.reminders || [];

      setReminders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Notification fetch error:", error);
      setNotificationError(
        error.response?.data?.message || "Unable to load reminders."
      );
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleNotificationClick = () => {
    const nextState = !notificationsOpen;

    setNotificationsOpen(nextState);
    setSearchOpen(false);

    if (nextState) {
      fetchNotifications();
    }
  };

  // Mark reminder completed
  const handleCompleteReminder = async (reminderId) => {
    try {
      setCompletingId(reminderId);
      setNotificationError("");

      await api.patch(`/reminders/${reminderId}/complete`);

      // Refresh notifications
      await fetchNotifications();

      // Update global search data
      setSearchData((prev) => ({
        ...prev,
        reminders: prev.reminders.map((item) =>
          item._id === reminderId
            ? { ...item, status: "completed" }
            : item
        ),
      }));
    } catch (error) {
      console.error("Unable to complete reminder:", error);

      setNotificationError(
        error.response?.data?.message ||
          "Unable to complete reminder."
      );
    } finally {
      setCompletingId(null);
    }
  };

  // -----------------------------
  // Global Search
  // -----------------------------

  const fetchSearchData = async () => {
    try {
      setSearchLoading(true);

      const results = await Promise.allSettled([
        api.get("/reports"),
        api.get("/recommendations"),
        api.get("/reminders"),
      ]);

      const getList = (result, key) => {
        if (result.status !== "fulfilled") return [];

        const data = result.value.data;

        const list =
          data?.[key] ??
          data?.data?.[key] ??
          data?.data ??
          [];

        return Array.isArray(list) ? list : [];
      };

      setSearchData({
        reports: getList(results[0], "reports"),
        recommendations: getList(results[1], "recommendations"),
        reminders: getList(results[2], "reminders"),
      });
    } catch (error) {
      console.error("Global search error:", error);
    } finally {
      setSearchLoading(false);
    }
  };

  const openSearch = () => {
    setSearchOpen(true);
    setNotificationsOpen(false);
    setSearchQuery("");
    fetchSearchData();
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event) => {
      const isShortcut =
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k";

      if (isShortcut) {
        event.preventDefault();
        openSearch();
      }

      if (event.key === "Escape") {
        closeSearch();
        setNotificationsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Focus search input
  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  // -----------------------------
  // Search Filtering
  // -----------------------------

  const query = searchQuery.trim().toLowerCase();

  const filteredPages = pages.filter((item) =>
    `${item.title} ${item.keywords}`
      .toLowerCase()
      .includes(query)
  );

  const filteredReports = searchData.reports.filter((item) =>
    `${item.fileName || ""} ${item.status || ""}`
      .toLowerCase()
      .includes(query)
  );

  const filteredRecommendations = searchData.recommendations.filter(
    (item) =>
      `${item.summary || ""} ${
        Array.isArray(item.recommendations)
          ? item.recommendations
              .map((recommendation) =>
                `${recommendation.title || ""} ${
                  recommendation.description || ""
                } ${recommendation.action || ""}`
              )
              .join(" ")
          : ""
      }`
        .toLowerCase()
        .includes(query)
  );

  const filteredReminders = searchData.reminders.filter((item) =>
    `${item.title || ""} ${item.description || ""} ${
      item.status || ""
    }`
      .toLowerCase()
      .includes(query)
  );

  const totalResults =
    filteredPages.length +
    filteredReports.length +
    filteredRecommendations.length +
    filteredReminders.length;

  const goToResult = (path) => {
    closeSearch();
    navigate(path);
  };

  // -----------------------------
  // Date Helpers
  // -----------------------------

  const today = new Date();
  today.setHours(0, 0, 0, 0);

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

  const getReminderDateStatus = (date) => {
    const dueDate = new Date(date);

    if (Number.isNaN(dueDate.getTime())) {
      return "upcoming";
    }

    dueDate.setHours(0, 0, 0, 0);

    if (dueDate < today) return "overdue";
    if (dueDate.getTime() === today.getTime()) return "today";

    return "upcoming";
  };

  // Pending reminders
  const pendingReminders = reminders
    .filter((item) => item.status !== "completed")
    .sort(
      (a, b) => new Date(a.dueDate) - new Date(b.dueDate)
    );

  const overdueReminders = pendingReminders.filter(
    (item) => getReminderDateStatus(item.dueDate) === "overdue"
  );

  const todayReminders = pendingReminders.filter(
    (item) => getReminderDateStatus(item.dueDate) === "today"
  );

  const visibleReminders = [
    ...overdueReminders,
    ...todayReminders,
    ...pendingReminders.filter(
      (item) => getReminderDateStatus(item.dueDate) === "upcoming"
    ),
  ].slice(0, 5);

  const userInitial =
    user?.name?.charAt(0)?.toUpperCase() || "U";

  // -----------------------------
  // UI
  // -----------------------------

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-xl dark:border-slate-800 dark:bg-[#0B1224]/85 sm:px-8">

      {/* Left Section */}
      <div className="flex items-center gap-4">

        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 transition hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <button
          type="button"
          onClick={onCollapse}
          className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F1B3D] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white lg:block"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </button>

        <div>
          <h2 className="font-semibold text-[#0F1B3D] dark:text-white">
            {pageTitle}
          </h2>

          <p className="hidden text-xs text-slate-400 sm:block">
            {pageSubtitle}
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 sm:gap-3">

        {/* Global Search */}
        <div className="relative">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search FinanceAstro"
            title="Search (Ctrl + K)"
            className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Search size={19} />
          </button>

          {searchOpen && (
            <>
              <button
                type="button"
                aria-label="Close search"
                onClick={closeSearch}
                className="fixed inset-0 z-40 cursor-default bg-black/20"
              />

              <div className="absolute right-0 top-14 z-50 w-[min(420px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#111C33]">

                {/* Search Input */}
                <div className="flex items-center gap-3 border-b border-slate-100 px-4 dark:border-slate-700">
                  <Search
                    size={19}
                    className="shrink-0 text-slate-400"
                  />

                  <input
                    ref={searchInputRef}
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(event.target.value)
                    }
                    placeholder="Search reports, reminders, insights..."
                    className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  />

                  <button
                    type="button"
                    onClick={closeSearch}
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Close search"
                  >
                    <X size={17} />
                  </button>
                </div>

                {/* Search Results */}
                <div className="max-h-[420px] overflow-y-auto p-3">

                  {!query ? (
                    <>
                      <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Quick navigation
                      </p>

                      {pages.map((item) => {
                        const Icon = item.icon;

                        return (
                          <button
                            key={item.path}
                            type="button"
                            onClick={() => goToResult(item.path)}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Icon
                              size={18}
                              className="text-emerald-500"
                            />

                            <span className="flex-1 text-sm font-medium">
                              {item.title}
                            </span>

                            <ArrowRight
                              size={15}
                              className="text-slate-400"
                            />
                          </button>
                        );
                      })}

                      <p className="px-3 pb-2 pt-3 text-xs text-slate-400">
                        Start typing to search your FinanceAstro data.
                      </p>
                    </>
                  ) : searchLoading ? (
                    <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400">
                      <Loader2 size={18} className="animate-spin" />
                      Searching...
                    </div>
                  ) : (
                    <>
                      <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {totalResults} results found
                      </p>

                      {/* Pages */}
                      {filteredPages.length > 0 && (
                        <div className="mb-3">
                          <p className="px-2 py-2 text-xs font-semibold text-slate-400">
                            Pages
                          </p>

                          {filteredPages.map((item) => {
                            const Icon = item.icon;

                            return (
                              <button
                                key={item.path}
                                type="button"
                                onClick={() => goToResult(item.path)}
                                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Icon
                                  size={17}
                                  className="text-emerald-500"
                                />

                                <span className="text-sm font-medium">
                                  {item.title}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Reports */}
                      {filteredReports.length > 0 && (
                        <div className="mb-3">
                          <p className="px-2 py-2 text-xs font-semibold text-slate-400">
                            Credit reports
                          </p>

                          {filteredReports.map((item) => (
                            <button
                              key={item._id}
                              type="button"
                              onClick={() => goToResult("/reports")}
                              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <FileText
                                size={18}
                                className="text-cyan-500"
                              />

                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium">
                                  {item.fileName || "Credit report"}
                                </span>

                                <span className="text-xs capitalize text-slate-400">
                                  {item.status || "Uploaded"}
                                </span>
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Recommendations */}
                      {filteredRecommendations.length > 0 && (
                        <div className="mb-3">
                          <p className="px-2 py-2 text-xs font-semibold text-slate-400">
                            AI recommendations
                          </p>

                          {filteredRecommendations.map((item) => (
                            <button
                              key={item._id}
                              type="button"
                              onClick={() => goToResult("/insights")}
                              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Sparkles
                                size={18}
                                className="text-emerald-500"
                              />

                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium">
                                  {item.summary || "AI recommendation"}
                                </span>

                                <span className="text-xs text-slate-400">
                                  View insights
                                </span>
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Reminders */}
                      {filteredReminders.length > 0 && (
                        <div className="mb-3">
                          <p className="px-2 py-2 text-xs font-semibold text-slate-400">
                            Payment reminders
                          </p>

                          {filteredReminders.map((item) => (
                            <button
                              key={item._id}
                              type="button"
                              onClick={() => goToResult("/reminders")}
                              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <CalendarDays
                                size={18}
                                className="text-cyan-500"
                              />

                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium">
                                  {item.title}
                                </span>

                                <span className="text-xs text-slate-400">
                                  Due {formatDate(item.dueDate)}
                                </span>
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {totalResults === 0 && (
                        <div className="py-10 text-center">
                          <Search
                            size={28}
                            className="mx-auto text-slate-400"
                          />

                          <p className="mt-3 text-sm font-semibold">
                            No results found
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Try another keyword.
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="flex justify-between border-t border-slate-100 px-4 py-3 text-[11px] text-slate-400 dark:border-slate-700">
                  <span>Search FinanceAstro</span>
                  <span>ESC to close</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={handleNotificationClick}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Bell size={19} />

            {pendingReminders.length > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-[#0B1224]" />
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-14 z-50 w-[min(340px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#111C33]">

              {/* Notification Header */}
              <div className="flex items-center justify-between border-b border-slate-100 p-4 dark:border-slate-700">
                <div>
                  <h3 className="font-semibold">
                    Notifications
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    {pendingReminders.length} pending reminders
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  aria-label="Close notifications"
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X size={17} />
                </button>
              </div>

              {/* Notification List */}
              <div className="max-h-96 overflow-y-auto">

                {loadingNotifications ? (
                  <div className="flex items-center justify-center gap-2 p-8 text-sm text-slate-400">
                    <Loader2 size={18} className="animate-spin" />
                    Loading reminders...
                  </div>
                ) : notificationError ? (
                  <div className="p-6 text-center">
                    <AlertCircle
                      size={25}
                      className="mx-auto text-red-500"
                    />

                    <p className="mt-2 text-sm text-red-500">
                      {notificationError}
                    </p>

                    <button
                      type="button"
                      onClick={fetchNotifications}
                      className="mt-3 text-xs font-semibold text-[#0B8F80]"
                    >
                      Try again
                    </button>
                  </div>
                ) : visibleReminders.length === 0 ? (
                  <div className="p-8 text-center">
                    <CheckCircle2
                      size={30}
                      className="mx-auto text-emerald-500"
                    />

                    <p className="mt-3 text-sm font-semibold">
                      You're all caught up!
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      No pending payment reminders.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-700">
                    {visibleReminders.map((item) => {
                      const dateStatus = getReminderDateStatus(item.dueDate);

                      const overdue = dateStatus === "overdue";
                      const dueToday = dateStatus === "today";
                      const isCompleting = completingId === item._id;

                      return (
                        <div
                          key={item._id}
                          className="flex gap-3 p-4 transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <div
                            className={`mt-1 h-fit rounded-xl p-2 ${
                              overdue
                                ? "bg-red-50 text-red-500 dark:bg-red-400/10"
                                : dueToday
                                  ? "bg-amber-50 text-amber-600 dark:bg-amber-400/10"
                                  : "bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10"
                            }`}
                          >
                            {overdue || dueToday ? (
                              <AlertCircle size={18} />
                            ) : (
                              <CalendarDays size={18} />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                              {item.title}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              Due: {formatDate(item.dueDate)}
                            </p>

                            {item.amount != null && (
                              <p className="mt-1 flex items-center gap-1 text-xs font-medium">
                                <IndianRupee size={12} />

                                {Number(item.amount).toLocaleString("en-IN")}
                              </p>
                            )}

                            <span
                              className={`mt-2 inline-block text-xs font-semibold ${
                                overdue
                                  ? "text-red-500"
                                  : dueToday
                                    ? "text-amber-600 dark:text-amber-400"
                                    : "text-emerald-600 dark:text-emerald-400"
                              }`}
                            >
                              {overdue
                                ? "Overdue"
                                : dueToday
                                  ? "Due today"
                                  : "Upcoming"}
                            </span>

                            {/* Complete Action */}
                            <button
                              type="button"
                              disabled={isCompleting}
                              onClick={() =>
                                handleCompleteReminder(item._id)
                              }
                              className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-400/10 dark:text-emerald-300 dark:hover:bg-emerald-400/20"
                            >
                              {isCompleting ? (
                                <>
                                  <Loader2
                                    size={13}
                                    className="animate-spin"
                                  />
                                  Updating...
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 size={13} />
                                  Mark as completed
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Notification Footer */}
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen(false);
                  navigate("/reminders");
                }}
                className="flex w-full items-center justify-center gap-2 border-t border-slate-100 p-4 text-sm font-semibold text-[#0B8F80] hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                View all reminders
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>

        <ThemeToggle />

        {/* User Avatar */}
        <div
          title={user?.name || "User"}
          className="hidden h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0F1B3D] to-emerald-500 text-sm font-semibold text-white sm:flex"
        >
          {userInitial}
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
          className="flex items-center gap-2 rounded-xl border border-red-200/70 px-3 py-2 text-sm font-medium text-red-500 transition-all duration-200 hover:border-red-300 hover:bg-red-50 hover:text-red-600 active:scale-95 dark:border-red-500/20 dark:hover:bg-red-500/10"
        >
          <LogOut size={17} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}