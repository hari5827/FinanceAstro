
import { parseCreditReport } from "./services/creditReportParser.js";

const sampleText = `
ILLUSTRATIVE CREDIT SCORE
742

Total credit limit ₹2,00,000
Total outstanding ₹54,000
Credit utilization 27%
Recent credit enquiries 2

Example Bank A Card
On time On time On time On time

Example Bank B Card
On time On time 1 day late On time

Example Finance Co. Loan
On time On time On time On time
`;

const result = parseCreditReport(sampleText);

console.log("Parsed Credit Report:");
console.log(JSON.stringify(result, null, 2));
