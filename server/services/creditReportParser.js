
const cleanNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const number = Number(String(value).replace(/,/g, "").trim());

  return Number.isFinite(number) ? number : null;
};

const extractAmount = (text, label) => {
  const regex = new RegExp(
    `${label}[^\\d]*?(?:Rs\\.?\\s*|₹\\s*)?([\\d,]+)`,
    "i"
  );

  const match = text.match(regex);
  return match ? cleanNumber(match[1]) : null;
};

const extractCount = (text, label) => {
  const regex = new RegExp(
    `${label}[^\\d]*([\\d]+)`,
    "i"
  );

  const match = text.match(regex);
  return match ? cleanNumber(match[1]) : null;
};

const sumPaymentCounts = (text, pattern) => {
  let total = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    total += Number(match[1]);
  }

  return total;
};

export const parseCreditReport = (reportText) => {
  if (!reportText || typeof reportText !== "string") {
    throw new Error("Invalid credit report text.");
  }

  const text = reportText
    .replace(/\s+/g, " ")
    .replace(/on[\s-]+time/gi, "on-time");

  // Credit score: e.g. "782 Excellent Range 300-900"
  const scoreMatch =
    text.match(/\b([3-9]\d{2})\s+(?:Poor|Fair|Good|Very Good|Excellent)\b/i) ||
    text.match(/(?:credit score|score)[^0-9]{0,30}([3-9]\d{2})/i);

  // Credit utilization
  const utilizationMatch = text.match(
    /Credit utilization[^0-9]*([0-9]+(?:\.[0-9]+)?)\s*%/i
  );

  // Financial summary
  const totalSanctioned = extractAmount(
    text,
    "Total sanctioned"
  );

  const totalOutstanding = extractAmount(
    text,
    "Total outstanding"
  );

  const totalOverdue = extractAmount(
    text,
    "Total overdue"
  );

  // Do not treat total sanctioned as a credit-card limit.
  const totalCreditLimit = null;

  // Enquiries
  const recentEnquiries =
    extractCount(text, "Hard enquiries") ??
    extractCount(text, "Recent credit enquiries");

  // Payment history: sum account-level numeric counts.
  const onTimePayments = sumPaymentCounts(
    text,
    /\b(\d+)\s+on-time\b/gi
  );

  const latePayments = sumPaymentCounts(
    text,
    /\b(\d+)\s+late\b/gi
  );

  const missedPayments = sumPaymentCounts(
    text,
    /\b(\d+)\s+missed\b/gi
  );

  // Account summary
  const overdueAccounts = extractCount(
    text,
    "Overdue accounts"
  );

  // Account remarks
  const writtenOffAccounts = (
    text.match(/\bwritten[- ]off\b/gi) || []
  ).length;

  const settledAccounts = (
    text.match(/\bsettled\b/gi) || []
  ).length;

  const creditUtilization = utilizationMatch
    ? Number(utilizationMatch[1])
    : null;

  return {
    creditScore: scoreMatch
      ? Number(scoreMatch[1])
      : null,

    creditUtilization,

    totalCreditLimit,
    totalSanctioned,
    totalOutstanding,
    totalOverdue,

    paymentHistory: {
      onTimePayments,
      latePayments,
      missedPayments,
    },

    recentEnquiries,

    overdueAccounts,
    writtenOffAccounts,
    settledAccounts,
  };
};
