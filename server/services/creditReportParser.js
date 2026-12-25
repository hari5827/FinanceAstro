
const cleanNumber = (value) => {
  if (value == null || value === "") return null;

  const number = Number(String(value).replace(/,/g, "").trim());

  return Number.isFinite(number) ? number : null;
};

// Accept only non-negative monetary values.
const validateAmount = (value) =>
  value !== null && value >= 0 ? value : null;

// Accept only non-negative integer counts.
const validateCount = (value) =>
  value !== null &&
  Number.isInteger(value) &&
  value >= 0
    ? value
    : null;

const extractAmount = (text, label) => {
  const regex = new RegExp(
    `${label}[^\\d-]*?(?:Rs\\.?\\s*|₹\\s*|INR\\s*)?(-?[\\d,]+(?:\\.\\d+)?)`,
    "i"
  );

  const match = text.match(regex);

  return match
    ? validateAmount(cleanNumber(match[1]))
    : null;
};

const extractCount = (text, patterns) => {
  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match) {
      return validateCount(cleanNumber(match[1]));
    }
  }

  return null;
};

const sumPaymentCounts = (text, pattern) => {
  let total = 0;
  let match;
  let found = false;

  pattern.lastIndex = 0;

  while ((match = pattern.exec(text)) !== null) {
    const count = validateCount(cleanNumber(match[1]));

    if (count !== null) {
      total += count;
      found = true;
    }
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

    if (match) {
      return validateCount(cleanNumber(match[1]));
    }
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
    ...text.matchAll(/(?:Rs\.?|₹|INR)\s*(-?[\d,]+(?:\.\d+)?)/gi),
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

    const afterDate = record
      .split(/\b\d{4}[-/]\d{2}[-/]\d{2}\b/)
      .pop();

    const amounts = extractMoneyValues(afterDate);

    if (amounts.length < 2) continue;

    const limit = validateAmount(amounts[0]);
    const outstanding = validateAmount(amounts[1]);

    if (limit === null || outstanding === null) continue;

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

  // 1. Credit score extraction and validation.
  const scoreMatch =
    flattenedText.match(
      /\b(-?\d{1,4})\s+(?:Poor|Fair|Good|Very Good|Excellent)\b/i
    ) ||
    flattenedText.match(
      /(?:credit score|score)[^0-9-]{0,30}(-?\d{1,4})/i
    );

  const extractedScore = scoreMatch
    ? Number(scoreMatch[1])
    : null;

  const creditScore =
    extractedScore !== null &&
    Number.isInteger(extractedScore) &&
    extractedScore >= 300 &&
    extractedScore <= 900
      ? extractedScore
      : null;

  // 2. Credit utilization extraction and validation.
  const utilizationMatch = flattenedText.match(
    /(?:credit\s+)?utili[sz]ation(?:\s+of\s+(?:the\s+)?credit\s+limit)?[^0-9-]*(-?\d+(?:\.\d+)?)\s*%/i
  );

  const extractedUtilization = utilizationMatch
    ? Number(utilizationMatch[1])
    : null;

  const creditUtilization =
    extractedUtilization !== null &&
    extractedUtilization >= 0 &&
    extractedUtilization <= 100
      ? extractedUtilization
      : null;

  // 3. Monetary values.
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

  // 4. Recent credit enquiries.
  const recentEnquiries = extractCount(flattenedText, [
    /\bHard enquiries\b(?:\s*\([^)]*\))?\s*[:\-]?\s*(\d+)/i,
    /\bRecent credit enquiries\b[^0-9]*?(\d+)/i,
    /\bEnquiries\s*\([^)]*\)\s*[:\-]?\s*(\d+)/i,
    /\bEnquiries\b[^0-9]*?(\d+)/i,
  ]);

  // 5. Payment history.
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

  // 6. Account counts.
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

  // 7. Revolving credit calculation.
  const revolvingCredit = calculateRevolvingCredit(text);

  return {
    creditScore,
    creditUtilization,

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
