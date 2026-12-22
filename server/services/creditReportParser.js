
const cleanNumber = (value) => {
  if (value == null || value === "") return null;

  const number = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(number) ? number : null;
};

const extractAmount = (text, label) => {
  const regex = new RegExp(
    `${label}[^\\d]*?(?:Rs\\.?\\s*|₹\\s*|INR\\s*)?([\\d,]+)`,
    "i"
  );

  const match = text.match(regex);
  return match ? cleanNumber(match[1]) : null;
};

const extractCount = (text, patterns) => {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return cleanNumber(match[1]);
  }

  return null;
};

const sumPaymentCounts = (text, pattern) => {
  let total = 0;
  let match;
  let found = false;

  while ((match = pattern.exec(text)) !== null) {
    total += Number(match[1]);
    found = true;
  }

  return found ? total : null;
};

const extractAccountCount = (text, accountType) => {
  const patterns = [
    new RegExp(
      `(?:number of\\s+)?${accountType}\\s+accounts?\\s*[:\\-]?\\s*(\\d+)`,
      "i"
    ),
    new RegExp(
      `${accountType}\\s*[:\\-]\\s*(\\d+)`,
      "i"
    ),
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return cleanNumber(match[1]);
  }

  const negativePattern = new RegExp(
    `\\bno\\s+(?:reported\\s+)?${accountType}\\s+accounts?\\b`,
    "i"
  );

  return negativePattern.test(text) ? 0 : null;
};

// Identify account types that have a revolving credit limit.
const isRevolvingAccount = (text) =>
  /\b(credit\s*card|charge\s*card|overdraft|cash\s*credit|revolving\s+credit|line\s+of\s+credit)\b/i.test(text);

const extractMoneyValues = (text) => {
  const matches = [
    ...text.matchAll(/(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d+)?)/gi),
  ];

  return matches.map((match) => cleanNumber(match[1]));
};

const extractAccountRecords = (text) => {
  const sectionMatch = text.match(
    /(?:credit\s+accounts?|account\s+details|account\s+information|tradelines?)([\s\S]*?)(?=payment\s+history|credit\s+enquiries|enquiries|remarks|end\s+of\s+report|$)/i
  );

  if (!sectionMatch) return [];

  const lines = sectionMatch[1]
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const dateIndexes = [];

  lines.forEach((line, index) => {
    if (/\b\d{4}[-/]\d{2}[-/]\d{2}\b/.test(line)) {
      dateIndexes.push(index);
    }
  });

  const records = [];

  // Date-based rows support common tabular credit report layouts.
  if (dateIndexes.length > 0) {
    dateIndexes.forEach((dateIndex, index) => {
      const previousDateIndex =
        index === 0 ? Math.max(0, dateIndex - 3) : dateIndexes[index - 1] + 1;

      const nextDateIndex =
        dateIndexes[index + 1] ?? lines.length;

      const rowText = lines
        .slice(previousDateIndex, nextDateIndex)
        .join(" ");

      records.push(rowText);
    });
  } else {
    // Fallback for account tables without an opening date column.
    for (const line of lines) {
      if (
        isRevolvingAccount(line) &&
        extractMoneyValues(line).length >= 2
      ) {
        records.push(line);
      }
    }
  }

  return records;
};

const calculateRevolvingCredit = (reportText) => {
  const records = extractAccountRecords(reportText);

  let totalCreditLimit = 0;
  let totalCreditCardOutstanding = 0;
  let eligibleAccounts = 0;

  for (const record of records) {
    if (!isRevolvingAccount(record)) continue;

    // Exclude closed accounts.
    if (/\bclosed\b/i.test(record)) continue;

    // Only accept clearly active/open accounts.
    if (!/\b(active|open)\b/i.test(record)) continue;

    const amounts = extractMoneyValues(record);

    if (amounts.length < 2) continue;

    // Account table monetary columns:
    // Limit / Loan, Outstanding, Overdue.
    const limit = amounts[amounts.length - 2];
    const outstanding = amounts[amounts.length - 1];

    if (limit == null || outstanding == null) continue;

    totalCreditLimit += limit;
    totalCreditCardOutstanding += outstanding;
    eligibleAccounts++;
  }

  if (eligibleAccounts === 0) {
    return {
      totalCreditLimit: null,
      totalCreditCardOutstanding: null,
      eligibleAccounts: 0,
    };
  }

  return {
    totalCreditLimit,
    totalCreditCardOutstanding,
    eligibleAccounts,
  };
};

export const parseCreditReport = (reportText) => {
  if (!reportText || typeof reportText !== "string") {
    throw new Error("Invalid credit report text.");
  }

  // Preserve line breaks because account tables depend on row structure.
  const text = reportText
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/on[\s-]+time/gi, "on-time");

  const flattenedText = text.replace(/\s+/g, " ");

  const scoreMatch =
    flattenedText.match(
      /\b([3-9]\d{2})\s+(?:Poor|Fair|Good|Very Good|Excellent)\b/i
    ) ||
    flattenedText.match(
      /(?:credit score|score)[^0-9]{0,30}([3-9]\d{2})/i
    );

  const utilizationMatch = flattenedText.match(
    /(?:credit\s+)?utili[sz]ation(?:\s+of\s+(?:the\s+)?credit\s+limit)?[^0-9]*([0-9]+(?:\.[0-9]+)?)\s*%/i
  );

  const totalSanctioned = extractAmount(
    flattenedText,
    "Total sanctioned"
  );

  const totalOutstanding = extractAmount(
    flattenedText,
    "Total outstanding"
  );

  const totalOverdue = extractAmount(
    flattenedText,
    "Total overdue"
  );

  const recentEnquiries = extractCount(flattenedText, [
    /\bHard enquiries\b[^0-9]*?(\d+)/i,
    /\bRecent credit enquiries\b[^0-9]*?(\d+)/i,
    /\bEnquiries\s*\([^)]*\)\s*[:\-]?\s*(\d+)/i,
    /\bEnquiries\b[^0-9]*?(\d+)/i,
  ]);

  const onTimePayments = sumPaymentCounts(
    flattenedText,
    /\b(\d+)\s+on-time\b/gi
  );

  const latePayments = sumPaymentCounts(
    flattenedText,
    /\b(\d+)\s+late\b/gi
  );

  const missedPayments = sumPaymentCounts(
    flattenedText,
    /\b(\d+)\s+missed\b/gi
  );

  const overdueAccounts = extractCount(flattenedText, [
    /\bOverdue accounts\b[^0-9]*?(\d+)/i,
  ]);

  const writtenOffAccounts = extractAccountCount(
    flattenedText,
    "written[- ]off"
  );

  const settledAccounts = extractAccountCount(
    flattenedText,
    "settled"
  );

  const revolvingCredit = calculateRevolvingCredit(text);

  return {
    creditScore: scoreMatch ? Number(scoreMatch[1]) : null,

    creditUtilization: utilizationMatch
      ? Number(utilizationMatch[1])
      : null,

    totalSanctioned,
    totalOutstanding,
    totalOverdue,

    totalCreditLimit: revolvingCredit.totalCreditLimit,
    totalCreditCardOutstanding:
      revolvingCredit.totalCreditCardOutstanding,

    eligibleCreditAccounts: revolvingCredit.eligibleAccounts,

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
