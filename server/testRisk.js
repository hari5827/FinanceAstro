
import { analyzeCreditRisk } from "./services/creditRiskService.js";

const sampleData = {
  creditUtilization: 27,
  totalCreditLimit: 200000,
  totalOutstanding: 54000,

  paymentHistory: {
    onTimePayments: 11,
    latePayments: 1,
  },

  recentEnquiries: 2,
};

const result = analyzeCreditRisk(sampleData);

console.log("Risk Analysis:");
console.log(JSON.stringify(result, null, 2));
