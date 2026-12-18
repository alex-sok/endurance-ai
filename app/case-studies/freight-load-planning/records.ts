export const path = "/case-studies/freight-load-planning";
export const download = path + "/results.csv";

// Only aggregate observations belong in this module. The planning comparison
// and the two-day message count have different units and different samples.
export const plan = { initial: 16, reference: 14, repeat: 14 } as const;
export const replies = { sent: 32, answered: 32 } as const;
export const gap = (count: number) => Math.abs(count - plan.reference);
export const counts = [
  ["Planner’s count", plan.reference],
  ["First AI draft", plan.initial],
  ["Repeat AI draft", plan.repeat],
] as const;
export const planningSummary = `On one shipment, a freight planner counted ${plan.reference} trucks. The first brainOS draft proposed ${plan.initial}. In a December 2026 repeat test, brainOS proposed ${plan.repeat}, matching the planner’s count.`;
export const planningLimit = "One shipment. The count alone cannot establish that a plan is feasible or that the brokerage used fewer trucks.";
export const replySummary = `On December 8 and 9, 2026, brainOS answered ${replies.answered} of ${replies.sent} messages from one planner.`;
export const replyLimit = "Messages can include retries and corrections. Receiving an answer does not establish that a plan was correct or accepted.";
