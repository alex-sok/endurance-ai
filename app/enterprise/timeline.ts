export const timeline = [
  {
    when: "Weeks 1–2", title: "Watch one task from start to finish",
    body: "An executive sponsor chooses one decision and a person who owns it. Spend 30 to 60 minutes with each operator at the point where they do the work. Record the source systems, exceptions, monthly volume and cost per verified result.",
    result: "The owner signs off on a process map and a baseline. If two teams count a completed task differently, resolve that first.",
  },
  {
    when: "Weeks 2–3", title: "Agree on access and a test",
    body: "Start with approved read-only access or a limited export. Match identifiers across systems. Test a record the reviewer may see and a restricted one they must never see. Reserve some cases for the final evaluation.",
    result: "IT and the owner approve a permissions list, a written scope, a cost ceiling and a rollback plan. Stop if access crosses a boundary.",
  },
  {
    when: "Weeks 3–12", title: "Run the workflow alongside the current process",
    body: "Compare both methods on the same records. Keep changes in draft until a separate approval allows an action. In a weekly review, show the source record, the proposed answer and any correction. Track review time, missed errors, retries and fees.",
    result: "The reviewer keeps a decision log and retests failures. If a duplicate action slips through, pause the workflow and use the original process.",
  },
  {
    when: "Days 85–90", title: "Decide whether to continue",
    body: "Have a reviewer score the reserved cases. Finance compares total cost at equal verified volume and checks which expenses actually fell. Include setup, integration, software, support, review, corrections and losses from missed errors. Count each expense once.",
    result: "The sponsor can stop, revise or approve a defined next phase. Extra locations and write access require their own scope and price.",
  },
] as const;

export const returnExample = "Fictional 90-day example. Both methods complete 3,000 verified tasks. The current process costs $12,000. The pilot costs $2,000 for setup, $3,000 for software, $5,000 for labor including review and $500 for unrecovered errors. That totals $10,500, or $3.50 per task versus $4.00 today. The modeled difference is $1,500. If the labor budget stays fixed, report hours freed separately from cash savings.";
