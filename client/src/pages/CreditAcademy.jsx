import { useEffect, useState } from "react";
import api from "../services/api";
import {
  BookOpen,
  GraduationCap,
  TrendingUp,
  ShieldCheck,
  CreditCard,
  CalendarCheck,
  Search,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Calculator,
  Brain,
  ArrowRight,
  Lightbulb,
  AlertCircle,
  Target,
  Award,
} from "lucide-react";

const lessons = [
  {
    id: 1,
    category: "Fundamentals",
    title: "What is a credit score?",
    description: "Understand what your credit score represents and why lenders care about it.",
    icon: GraduationCap,
    duration: "4 min",
    content: [
      {
        heading: "Understanding your credit score",
        text: "A credit score is a numerical representation of your credit history. It helps lenders assess how you have managed borrowed money and repayments.",
      },
      {
        heading: "The 300–900 range",
        text: "CIBIL scores generally range from 300 to 900. A higher score generally indicates a stronger credit history. Different credit bureaus may use different scoring models.",
      },
      {
        heading: "Why does it matter?",
        text: "Lenders may use your credit score alongside your income, existing debts, repayment capacity and other details when evaluating a credit application.",
      },
    ],
  },
  {
    id: 2,
    category: "Fundamentals",
    title: "How credit bureaus work",
    description: "Learn about CIBIL, Experian, Equifax and CRIF High Mark.",
    icon: Search,
    duration: "5 min",
    content: [
      {
        heading: "What is a credit bureau?",
        text: "Credit information companies collect and maintain credit information reported by lenders and other eligible institutions.",
      },
      {
        heading: "Credit bureaus in India",
        text: "India has four major credit information companies: TransUnion CIBIL, Experian, Equifax and CRIF High Mark.",
      },
      {
        heading: "How information reaches your report",
        text: "Banks and other lenders submit account and repayment information to credit bureaus. The bureaus use this information to prepare credit reports and calculate scores using their own models.",
      },
    ],
  },
  {
    id: 3,
    category: "Score Factors",
    title: "Payment history",
    description: "Why paying your EMIs and credit card bills on time matters.",
    icon: CalendarCheck,
    duration: "4 min",
    content: [
      {
        heading: "What is payment history?",
        text: "Payment history records how consistently you repay your loans and credit card dues.",
      },
      {
        heading: "What is DPD?",
        text: "DPD means Days Past Due. It indicates how many days a payment is overdue. For example, 30 DPD means the payment was reported as 30 days past its due date.",
      },
      {
        heading: "What should you do?",
        text: "Pay at least the required amount by the due date, maintain an emergency buffer and monitor your statements for missed or incorrectly reported payments.",
      },
    ],
  },
  {
    id: 4,
    category: "Score Factors",
    title: "Credit utilization",
    description: "Understand how much of your available revolving credit you use.",
    icon: CreditCard,
    duration: "4 min",
    content: [
      {
        heading: "What is utilization?",
        text: "Credit utilization measures the amount of revolving credit you are using compared with your available credit limit.",
      },
      {
        heading: "Example",
        text: "If your credit card limit is ₹1,00,000 and your outstanding balance is ₹30,000, your utilization is 30%.",
      },
      {
        heading: "Healthy habits",
        text: "Avoid consistently using a large portion of your credit limit. Lower utilization is generally viewed more favourably, although there is no universal guaranteed score threshold.",
      },
    ],
  },
  {
    id: 5,
    category: "Score Factors",
    title: "Credit age and credit mix",
    description: "Learn why account age and different credit types matter.",
    icon: TrendingUp,
    duration: "4 min",
    content: [
      {
        heading: "Credit age",
        text: "Credit age refers to how long your credit accounts have existed. A longer, well-managed credit history can provide lenders with more information about your repayment behaviour.",
      },
      {
        heading: "Credit mix",
        text: "Credit mix refers to the types of credit you have, such as secured loans and unsecured loans.",
      },
      {
        heading: "Important reminder",
        text: "Do not take unnecessary loans just to increase your credit mix. Borrow only when you genuinely need credit and can afford repayment.",
      },
    ],
  },
  {
    id: 6,
    category: "Score Factors",
    title: "Hard enquiries",
    description: "Understand what happens when you apply for new credit.",
    icon: Search,
    duration: "3 min",
    content: [
      {
        heading: "What is a hard enquiry?",
        text: "When you apply for credit, a lender may access your credit report. This can create a hard enquiry in your credit history.",
      },
      {
        heading: "Why multiple enquiries matter",
        text: "Several credit applications within a short period may indicate increased credit-seeking behaviour to lenders.",
      },
      {
        heading: "What should you do?",
        text: "Compare products carefully and avoid applying for multiple loans or credit cards without a genuine requirement.",
      },
    ],
  },
  {
    id: 7,
    category: "Credit Reports",
    title: "Understanding your credit report",
    description: "Learn about active accounts, overdue balances and written-off accounts.",
    icon: BookOpen,
    duration: "6 min",
    content: [
      {
        heading: "Account information",
        text: "Your credit report can contain lender names, account types, account status, sanctioned amounts, balances and account opening dates.",
      },
      {
        heading: "Overdue and written-off accounts",
        text: "An overdue account has an unpaid amount past its due date. A written-off account indicates that the lender has treated the debt as a loss for accounting purposes. It does not automatically mean the debt has been forgiven.",
      },
      {
        heading: "Dispute incorrect information",
        text: "If you find incorrect account details, repayment records or enquiries, contact the lender and raise a dispute with the relevant credit bureau.",
      },
    ],
  },
  {
    id: 8,
    category: "Improvement",
    title: "How to improve credit health",
    description: "Build practical habits for managing credit responsibly.",
    icon: ShieldCheck,
    duration: "5 min",
    content: [
      {
        heading: "Pay on time",
        text: "Set payment reminders or automatic payments where appropriate. Check that payments are successfully processed.",
      },
      {
        heading: "Manage outstanding balances",
        text: "Avoid using most of your available credit. Plan repayments based on your actual income and expenses.",
      },
      {
        heading: "Monitor your credit report",
        text: "Review your report periodically and dispute incorrect information. Avoid unnecessary credit applications.",
      },
    ],
  },
];

const quizQuestions = [
  {
    question: "What is the commonly used CIBIL score range?",
    options: ["100–500", "300–900", "500–1000", "0–100"],
    answer: 1,
    explanation: "CIBIL scores generally range from 300 to 900.",
  },
  {
    question: "Your credit card limit is ₹1,00,000 and outstanding is ₹20,000. What is utilization?",
    options: ["10%", "20%", "40%", "80%"],
    answer: 1,
    explanation: "20,000 ÷ 1,00,000 × 100 = 20%.",
  },
  {
    question: "What does DPD stand for?",
    options: [
      "Daily Payment Details",
      "Debt Payment Duration",
      "Days Past Due",
      "Direct Payment Date",
    ],
    answer: 2,
    explanation: "DPD means Days Past Due and indicates how late a reported payment is.",
  },
  {
    question: "What is a hard enquiry?",
    options: [
      "A loan repayment",
      "A credit report access associated with a credit application",
      "A bank account opening",
      "A credit card bill payment",
    ],
    answer: 1,
    explanation: "A lender may make a hard enquiry when assessing a credit application.",
  },
  {
    question: "What should you do if your report contains an incorrect late payment?",
    options: [
      "Ignore it",
      "Apply for another loan",
      "Raise a dispute with the lender and bureau",
      "Close every account",
    ],
    answer: 2,
    explanation: "Incorrect credit information should be disputed with the lender and relevant bureau.",
  },
];

const categories = [
  "All",
  "Fundamentals",
  "Score Factors",
  "Credit Reports",
  "Improvement",
];

export default function CreditAcademy() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [expandedLesson, setExpandedLesson] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [savingLessonId, setSavingLessonId] = useState(null);
  const [progressError, setProgressError] = useState("");
  const [creditLimit, setCreditLimit] = useState("100000");
  const [outstanding, setOutstanding] = useState("30000");
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [quizFinished, setQuizFinished] = useState(false);

  // Load this user's saved learning progress from MongoDB.
  useEffect(() => {
    const fetchLearningProgress = async () => {
      try {
        setLoadingProgress(true);
        setProgressError("");

        const response = await api.get("/learning-progress");
        const savedIds = response.data?.completedLessonIds;

        setCompletedLessons(Array.isArray(savedIds) ? savedIds : []);
      } catch (error) {
        console.error("Unable to fetch learning progress:", error);
        setProgressError(
          error.response?.data?.message ||
            "Unable to load your saved learning progress. Please refresh."
        );
      } finally {
        setLoadingProgress(false);
      }
    };

    fetchLearningProgress();
  }, []);

  const filteredLessons =
    activeCategory === "All"
      ? lessons
      : lessons.filter((lesson) => lesson.category === activeCategory);

  const limit = Number(creditLimit);
  const balance = Number(outstanding);

  const utilization =
    limit > 0 && balance >= 0
      ? (balance / limit) * 100
      : null;

  const validUtilization =
    utilization !== null &&
    Number.isFinite(utilization) &&
    balance <= limit;

  const progress = Math.round(
    (completedLessons.length / lessons.length) * 100
  );

  const markCompleted = async (lessonId) => {
    if (completedLessons.includes(lessonId) || savingLessonId !== null) {
      return;
    }

    const updatedLessons = [...completedLessons, lessonId];

    try {
      setSavingLessonId(lessonId);
      setProgressError("");

      const response = await api.put("/learning-progress", {
        completedLessonIds: updatedLessons,
      });

      const savedIds = response.data?.completedLessonIds;
      setCompletedLessons(
        Array.isArray(savedIds) ? savedIds : updatedLessons
      );
    } catch (error) {
      console.error("Unable to save learning progress:", error);
      setProgressError(
        error.response?.data?.message ||
          "Unable to save progress. Please try again."
      );
    } finally {
      setSavingLessonId(null);
    }
  };

  const selectAnswer = (answerIndex) => {
    setAnswers((previous) => ({
      ...previous,
      [currentQuestion]: answerIndex,
    }));
  };

  const score = quizQuestions.reduce(
    (total, question, index) =>
      total + (answers[index] === question.answer ? 1 : 0),
    0
  );

  const resetQuiz = () => {
    setQuizStarted(false);
    setQuizFinished(false);
    setCurrentQuestion(0);
    setAnswers({});
  };

  return (
    <div className="min-h-screen space-y-8 pb-10">

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F1B3D] via-[#172B55] to-[#087F78] p-7 text-white shadow-xl sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-200">
            <GraduationCap size={15} />
            FINANCEASTRO LEARNING HUB
          </div>

          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
            Understand your credit.
            <span className="block text-emerald-300">
              Take control of your financial health.
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
            Learn how credit scores work, understand your credit report
            and discover practical ways to manage credit responsibly.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              onClick={() =>
                document.getElementById("academy-lessons")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-[#0F1B3D] transition hover:bg-emerald-300 active:scale-95"
            >
              Start learning
              <ArrowRight size={17} />
            </button>

            <button
              onClick={() =>
                document.getElementById("academy-quiz")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
              className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold transition hover:bg-white/20"
            >
              Test your knowledge
            </button>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Available lessons
              </p>
              <h3 className="mt-2 text-3xl font-bold text-[#0F1B3D] dark:text-white">
                {lessons.length}
              </h3>
            </div>
            <BookOpen className="text-emerald-500" size={27} />
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Completed lessons
              </p>
              <h3 className="mt-2 text-3xl font-bold text-[#0F1B3D] dark:text-white">
                {completedLessons.length}
              </h3>
            </div>
            <CheckCircle2 className="text-emerald-500" size={27} />
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Learning progress
              </p>
              <h3 className="mt-2 text-3xl font-bold text-[#0F1B3D] dark:text-white">
                {progress}%
              </h3>
            </div>
            <Award className="text-cyan-500" size={27} />
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </section>

      {/* Learning progress status */}
      {progressError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300"
        >
          {progressError}
        </div>
      )}

      {/* Lessons */}
      <section id="academy-lessons" className="space-y-5">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="text-emerald-500" size={22} />
            <h2 className="text-xl font-bold text-[#0F1B3D] dark:text-white">
              Explore learning modules
            </h2>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Learn at your own pace. Select a topic to explore.
          </p>
        </div>

        {/* Category filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                activeCategory === category
                  ? "bg-[#0F1B3D] text-white dark:bg-emerald-400 dark:text-[#0F1B3D]"
                  : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Lesson cards */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          {filteredLessons.map((lesson) => {
            const Icon = lesson.icon;
            const isExpanded = expandedLesson === lesson.id;
            const isCompleted = completedLessons.includes(lesson.id);

            return (
              <article
                key={lesson.id}
                className="glass-card overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() =>
                    setExpandedLesson(
                      isExpanded ? null : lesson.id
                    )
                  }
                  className="flex w-full items-start gap-4 p-5 text-left"
                >
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400">
                    <Icon size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {lesson.category}
                      </span>

                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                          <CheckCircle2 size={13} />
                          Completed
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-bold text-[#0F1B3D] dark:text-white">
                      {lesson.title}
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                      {lesson.description}
                    </p>

                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                      <BookOpen size={13} />
                      {lesson.duration}
                    </div>
                  </div>

                  <div className="text-slate-400">
                    {isExpanded ? (
                      <ChevronUp size={20} />
                    ) : (
                      <ChevronDown size={20} />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="space-y-5 border-t border-slate-200/70 px-5 py-5 dark:border-slate-700">
                    {lesson.content.map((section, index) => (
                      <div key={index}>
                        <h4 className="text-sm font-bold text-[#0F1B3D] dark:text-white">
                          {section.heading}
                        </h4>
                        <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                          {section.text}
                        </p>
                      </div>
                    ))}

                    <button
                      onClick={() => markCompleted(lesson.id)}
                      disabled={
                        isCompleted ||
                        loadingProgress ||
                        savingLessonId !== null
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-emerald-500/50"
                    >
                      <CheckCircle2 size={17} />
                      {loadingProgress
                        ? "Loading progress..."
                        : savingLessonId === lesson.id
                          ? "Saving..."
                          : isCompleted
                            ? "Lesson completed"
                            : "Mark as completed"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Utilization Calculator */}
      <section className="glass-card overflow-hidden" id="academy-calculator">
        <div className="flex items-center gap-3 border-b border-slate-200/70 p-5 dark:border-slate-700">
          <div className="rounded-xl bg-cyan-50 p-3 text-cyan-600 dark:bg-cyan-400/10 dark:text-cyan-400">
            <Calculator size={22} />
          </div>
          <div>
            <h2 className="font-bold text-[#0F1B3D] dark:text-white">
              Credit utilization calculator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Understand how utilization is calculated.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-7 p-5 md:grid-cols-2 md:p-7">
          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Total credit limit (₹)
              </label>
              <input
                type="number"
                min="1"
                value={creditLimit}
                onChange={(e) => setCreditLimit(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                placeholder="Enter credit limit"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Current outstanding (₹)
              </label>
              <input
                type="number"
                min="0"
                value={outstanding}
                onChange={(e) => setOutstanding(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                placeholder="Enter outstanding balance"
              />
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Formula
              </p>
              <p className="mt-2 text-sm font-semibold text-[#0F1B3D] dark:text-white">
                (Outstanding ÷ Credit Limit) × 100
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F1B3D] to-[#243462] p-7 text-center text-white">
            <p className="text-sm text-slate-300">
              Your credit utilization
            </p>

            <h3 className="mt-3 text-5xl font-bold">
              {validUtilization
                ? `${utilization.toFixed(1)}%`
                : "--"}
            </h3>

            <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  validUtilization && utilization > 70
                    ? "bg-red-400"
                    : validUtilization && utilization > 30
                      ? "bg-amber-400"
                      : "bg-emerald-400"
                }`}
                style={{
                  width: `${validUtilization ? Math.min(utilization, 100) : 0}%`,
                }}
              />
            </div>

            {!validUtilization ? (
              <p className="mt-4 flex items-center gap-2 text-sm text-amber-300">
                <AlertCircle size={16} />
                Enter valid amounts. Outstanding cannot exceed the limit.
              </p>
            ) : (
              <p className="mt-4 text-sm text-slate-300">
                {utilization > 70
                  ? "High utilization. Consider reducing your outstanding balance."
                  : utilization > 30
                    ? "Your utilization is elevated. Consider reducing your balance."
                    : "Your utilization is relatively low. Keep managing credit responsibly."}
              </p>
            )}

            <p className="mt-5 text-xs text-slate-400">
              Educational estimate, not an official bureau score calculation.
            </p>
          </div>
        </div>
      </section>

      {/* Knowledge Quiz */}
      <section id="academy-quiz" className="glass-card overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-200/70 p-5 dark:border-slate-700">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600 dark:bg-purple-400/10 dark:text-purple-400">
            <Brain size={22} />
          </div>

          <div>
            <h2 className="font-bold text-[#0F1B3D] dark:text-white">
              Test your credit knowledge
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Five questions to check what you have learned.
            </p>
          </div>
        </div>

        <div className="p-5 md:p-7">
          {!quizStarted ? (
            <div className="py-5 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 dark:bg-purple-400/10 dark:text-purple-400">
                <Target size={30} />
              </div>

              <h3 className="mt-5 text-xl font-bold text-[#0F1B3D] dark:text-white">
                Ready to test yourself?
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                Answer five beginner-friendly questions about credit scores,
                utilization and credit reports.
              </p>

              <button
                onClick={() => setQuizStarted(true)}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0F1B3D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#243462] active:scale-95 dark:bg-emerald-400 dark:text-[#0F1B3D]"
              >
                Start quiz
                <ArrowRight size={17} />
              </button>
            </div>
          ) : quizFinished ? (
            <div className="py-5 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400">
                <Award size={32} />
              </div>

              <h3 className="mt-5 text-2xl font-bold text-[#0F1B3D] dark:text-white">
                Quiz completed!
              </h3>

              <p className="mt-3 text-4xl font-bold text-emerald-500">
                {score}/{quizQuestions.length}
              </p>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {score === 5
                  ? "Excellent! You got every answer right."
                  : score >= 3
                    ? "Good effort! Review the explanations to improve."
                    : "Keep learning! Revisit the lessons and try again."}
              </p>

              <div className="mx-auto mt-7 max-w-lg space-y-3 text-left">
                {quizQuestions.map((question, index) => (
                  <div
                    key={index}
                    className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"
                  >
                    <div className="flex items-start gap-2">
                      {answers[index] === question.answer ? (
                        <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-500" size={17} />
                      ) : (
                        <AlertCircle className="mt-0.5 shrink-0 text-red-500" size={17} />
                      )}

                      <div>
                        <p className="text-sm font-semibold text-[#0F1B3D] dark:text-white">
                          {question.question}
                        </p>
                        <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                          {question.explanation}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={resetQuiz}
                className="mt-7 rounded-xl bg-[#0F1B3D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#243462] dark:bg-emerald-400 dark:text-[#0F1B3D]"
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl">
              <div className="mb-6 flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>
                  Question {currentQuestion + 1} of {quizQuestions.length}
                </span>
                <span>
                  {Math.round(
                    ((currentQuestion + 1) / quizQuestions.length) * 100
                  )}%
                </span>
              </div>

              <div className="mb-7 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all"
                  style={{
                    width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%`,
                  }}
                />
              </div>

              <h3 className="text-lg font-bold leading-7 text-[#0F1B3D] dark:text-white">
                {quizQuestions[currentQuestion].question}
              </h3>

              <div className="mt-6 space-y-3">
                {quizQuestions[currentQuestion].options.map(
                  (option, index) => {
                    const selected = answers[currentQuestion] === index;

                    return (
                      <button
                        key={index}
                        onClick={() => selectAnswer(index)}
                        className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm font-medium transition ${
                          selected
                            ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300"
                            : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        }`}
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold dark:bg-slate-800">
                          {String.fromCharCode(65 + index)}
                        </span>
                        {option}
                      </button>
                    );
                  }
                )}
              </div>

              <div className="mt-7 flex justify-end">
                <button
                  disabled={answers[currentQuestion] === undefined}
                  onClick={() => {
                    if (currentQuestion === quizQuestions.length - 1) {
                      setQuizFinished(true);
                    } else {
                      setCurrentQuestion((previous) => previous + 1);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F1B3D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#243462] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-400 dark:text-[#0F1B3D]"
                >
                  {currentQuestion === quizQuestions.length - 1
                    ? "Finish quiz"
                    : "Next question"}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-400/20 dark:bg-amber-400/5">
        <Lightbulb className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" size={20} />

        <div>
          <h3 className="text-sm font-bold text-amber-900 dark:text-amber-300">
            A note about credit scores
          </h3>
          <p className="mt-1 text-xs leading-6 text-amber-800 dark:text-amber-200/80">
            These lessons provide general educational information. Credit
            bureau scoring methods are proprietary and may differ. Completing
            lessons or following a particular tip does not guarantee a specific
            credit score or loan approval.
          </p>
        </div>
      </div>
    </div>
  );
}
