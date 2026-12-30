// Copy and figures for the Margins pricing page. Kept short on purpose: the
// rate card, the year drawn, and two product frames carry most of the page.
export const PRICE = {
  implementation: "$9,500",
  implementationCredit: "$792", // Approximate monthly amount, rounded to whole dollars.
  warrantyBar: "$12,000",
  floor: 25,
  effective: "September 2026",
};

export const BANDS = [
  { range: "25 to 40", monthly: "$1,950", annual: "$23,400" },
  { range: "41 to 70", monthly: "$2,750", annual: "$33,000" },
  { range: "71 to 110", monthly: "$3,750", annual: "$45,000" },
  { range: "111 to 175", monthly: "$4,950", annual: "$59,400" },
  { range: "176 to 275", monthly: "$6,500", annual: "$78,000" },
  { range: "276 and up", monthly: "Quoted", annual: "Quoted" },
];

export const PRICING_HERO = {
  kicker: "Margins · Pricing",
  h1: "One number a month,",
  h1Em: "fixed for twelve months.",
  lede: `For a freight brokerage with 60 earners paid weekly, Margins costs ${BANDS[1].annual} a year. Across the full band of ${BANDS[1].range} payees, the monthly price is ${BANDS[1].monthly}. For ${BANDS[0].range} weekly payees, it’s ${BANDS[0].monthly} per month (${BANDS[0].annual} per year). Implementation adds ${PRICE.implementation} before credits.`,
  fillLabel: "Open the live demo",
  fillHref: "/margins/app/commissions",
  lineLabel: "Book a call",
};

export const PRICE_BLOCK = {
  kicker: "01 · The price",
  title: "Priced on the people your run pays.",
  note: "We read the count from your own closed runs, not your roster, so nobody is billed for a name that did not get paid. Your band is set at signature and does not change for twelve months, whoever you hire.",
  colophon: "List price, effective September 2026. Production figures on this page were queried on August 24, 2026 at the brokerage where Margins was built.",
};

export const YEAR_BLOCK = {
  kicker: "02 · What a year costs",
  title: "How the implementation credit works",
  note: `Implementation costs ${PRICE.implementation} at signature. The implementation credit starts in the month your third live run closes. It reduces your subscription bill for twelve months. That works out to about ${PRICE.implementationCredit} per month. Your written quote sets the exact installments and rounding.`,
};

export const BUYS_BLOCK = {
  kicker: "03 · What you get",
  title: "The run, and everyone's statement.",
  frames: [
    {
      kind: "held" as const,
      caption: "Every run holds as a draft until it proves out. Blockers stop the pay step; warnings ask for a look.",
    },
    {
      kind: "statement" as const,
      caption: "A portal for every earner, with locked statements that trace to the load behind them.",
    },
  ],
  note: "Your TMS connection, your comp plan encoded, your closed weeks reconciled, and one audit line per load per earner.",
};

export const TRUST_BLOCK = {
  kicker: "04 · What we take on",
  title: "The pilot and mispayment credit",
  points: [
    {
      id: "free-pilot", label: "The pilot is free",
      body: "Two to three days on your own loads. If it finds less than a year of Margins costs, we say so and we do not sell you the year.",
    },
    {
      id: "mispayment-credit", label: "A credit tied to mispayments caught",
      body: `If Margins identifies less than ${PRICE.warrantyBar} in mispayments before payment in the first twelve months, the stated credit is ${PRICE.implementation}.`,
    },
    {
      id: "credit-terms", label: "How do the two credits interact?",
      body: "The implementation credit starts when your third live run closes. The mispayment credit depends on the amount caught. Use your written quote to confirm eligibility, timing and whether the credits can be combined before calculating your total cost.",
    },
  ],
};

export const LINE_BLOCK = {
  kicker: "05 · When not to buy",
  title: "When Margins may not be a fit.",
  body: "Under about fifteen payees, a spreadsheet may still be the right fit. Margins supports one brokerage per deployment today; adding a second requires integration work.",
};

export const FAQ = {
  kicker: "06 · Questions",
  title: "Answered plainly.",
  items: [
    {
      q: "Does Margins move our money?",
      a: "No. It calculates pay, proves every dollar, and locks the run. Payment goes out however it does today.",
    },
    {
      q: "What happens if we add twenty brokers in March?",
      a: "Your pricing band stays the same until renewal. It is set at signature and fixed for twelve months, including when you add people.",
    },
    {
      q: "Why is there no free trial?",
      a: "A useful evaluation needs your TMS data and your compensation rules. The free pilot puts those into a parallel pay run, so you can compare the result with your current process.",
    },
    {
      q: "Our TMS already reports commissions.",
      related: { href: "/compare/margins-vs-tms" as const, label: "Check whether your TMS can handle commissions" },
      a: "Compare how it handles effective dates, approvals, duplicate loads, and locked statements. Ask your team to trace a split from the load to the final statement before deciding whether to change systems.",
    },
    {
      q: "How much does weekly broker commission software cost for 60 earners?",
      a: `For a brokerage paying 60 people in a typical closed run, Margins costs ${BANDS[1].monthly} per month, or ${BANDS[1].annual} per year. That is the ${BANDS[1].range} payee band. Add the ${PRICE.implementation} implementation fee before credits. Check your written quote for both credit provisions and whether they can be combined.`,
    },
    {
      q: "How much should a brokerage budget for its first year?",
      a: `The first band covers ${BANDS[0].range} weekly payees. The annual subscription costs ${BANDS[0].annual}. Add implementation and consult the written quote before applying any credit.`,
    },
    {
      q: "Can it handle our comp plan?",
      a: "Thirteen distinct pay mechanisms are in force at the brokerage where Margins was built. If the pilot finds a rule we have not encoded, we encode it and rerun.",
    },
    {
      q: "Do you train models on our data?",
      a: "No.",
    },
  ],
};
