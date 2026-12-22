
export const analyzeCreditRisk = (data) => {
  const riskFactors = [];
  let riskPoints = 0;
  let criticalRisk = false;

  const addRisk = (title, severity, description, points) => {
    riskFactors.push({
      title,
      severity,
      description,
    });

    riskPoints += points;

    if (severity === "high") {
      criticalRisk = true;
    }
  };

  const toNumber = (value) => {
    if (value === null || value === undefined || value === "") {
      return null;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  };

  const utilization = toNumber(data.creditUtilization);
  const latePayments = toNumber(data.paymentHistory?.latePayments);
  const missedPayments = toNumber(data.paymentHistory?.missedPayments);
  const enquiries = toNumber(data.recentEnquiries);
  const overdueAccounts = toNumber(data.overdueAccounts);
  const totalOverdue = toNumber(data.totalOverdue);
  const writtenOffAccounts = toNumber(data.writtenOffAccounts);
  const settledAccounts = toNumber(data.settledAccounts);

  // 1. Credit utilization
  if (utilization !== null) {
    if (utilization > 70) {
      addRisk(
        "Very high credit utilization",
        "high",
        `Your credit utilization is ${utilization}%. Reduce outstanding credit balances where possible.`,
        3
      );
    } else if (utilization > 30) {
      addRisk(
        "Elevated credit utilization",
        "medium",
        `Your credit utilization is ${utilization}%. Try to bring it below 30%.`,
        1
      );
    }
  }

  // 2. Late payments
  if (latePayments !== null) {
    if (latePayments >= 10) {
      addRisk(
        "Repeated late payments",
        "high",
        `${latePayments} late payments were detected in the available payment history.`,
        3
      );
    } else if (latePayments >= 1) {
      addRisk(
        "Late payments detected",
        "medium",
        `${latePayments} late payments were detected. Maintain timely payments going forward.`,
        1
      );
    }
  }

  // 3. Missed payments
  if (missedPayments !== null) {
    if (missedPayments >= 2) {
      addRisk(
        "Multiple missed payments",
        "high",
        `${missedPayments} missed payments were detected. Review these accounts and clear any outstanding dues.`,
        3
      );
    } else if (missedPayments === 1) {
      addRisk(
        "Missed payment detected",
        "medium",
        "A missed payment was detected. Check the associated account and payment status.",
        1
      );
    }
  }

  // 4. Recent hard enquiries
  if (enquiries !== null) {
    if (enquiries >= 5) {
      addRisk(
        "High number of credit enquiries",
        "high",
        `${enquiries} hard enquiries were reported in the last 12 months. Avoid unnecessary credit applications.`,
        3
      );
    } else if (enquiries >= 3) {
      addRisk(
        "Multiple recent credit enquiries",
        "medium",
        `${enquiries} hard enquiries were reported in the last 12 months.`,
        1
      );
    }
  }

  // 5. Overdue accounts
  if (overdueAccounts !== null) {
    if (overdueAccounts >= 2) {
      addRisk(
        "Multiple overdue accounts",
        "high",
        `${overdueAccounts} accounts are currently overdue. Prioritize clearing overdue payments.`,
        3
      );
    } else if (overdueAccounts === 1) {
      addRisk(
        "Account currently overdue",
        "medium",
        "One account is currently overdue. Clear the outstanding dues as soon as possible.",
        1
      );
    }
  }

  // 6. Total overdue amount
  if (totalOverdue !== null && totalOverdue > 0) {
    addRisk(
      "Outstanding overdue amount",
      totalOverdue >= 50000 ? "high" : "medium",
      `Your report shows ₹${totalOverdue.toLocaleString("en-IN")} in overdue payments.`,
      totalOverdue >= 50000 ? 3 : 1
    );
  }

  // 7. Written-off accounts
  if (writtenOffAccounts !== null && writtenOffAccounts > 0) {
    addRisk(
      "Written-off account reported",
      "high",
      "Your report contains a written-off account. Contact the lender to understand the outstanding status and available resolution options.",
      3
    );
  }

  // 8. Settled accounts
  if (settledAccounts !== null && settledAccounts > 0) {
    addRisk(
      "Account settled for less than full amount",
      "medium",
      "Your report indicates an account settled for less than the full amount. Check the account's current reporting status.",
      1
    );
  }

  // Overall classification
  let riskLevel = "low";

  if (criticalRisk || riskPoints >= 6) {
    riskLevel = "high";
  } else if (riskPoints >= 2) {
    riskLevel = "medium";
  }

  return {
    riskLevel,
    riskPoints,
    riskFactors,
  };
};
