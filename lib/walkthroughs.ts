export const walkthroughs = {
  "late-load": {
    name: "Freight brokerage", key: "freight", task: "loads",
    title: "Check a late delivery",
    lead: "Follow a Denver to Omaha shipment from the late queue to its last tracking update. Decide what dispatch needs to verify before contacting the shipper.",
    steps: [
      ["Find load MF-1051", "Open the Load Board. In Running late, choose the Harborline Fixtures shipment from Denver to Omaha. The sample board shows 10:30 a.m. Eastern on December 11. Delivery was due at 8:30 a.m.", "Four loads are running late. MF-1051 is two hours overdue."],
      ["Check the last update", "Open the load record. The last tracking ping was at 10:20 a.m. and the revised delivery estimate is noon Eastern. Delivery actual is blank. Proof of delivery is marked “Not due.”", "MF-1051 shows a new estimate and no recorded delivery time."],
    ],
    decision: "Ask dispatch to confirm the revised arrival with the carrier. Wait for a delivery record before requesting a signed receipt. A tracking update alone cannot confirm delivery.",
    next: "/workflows/proof-of-delivery", nextLabel: "Check proof of delivery",
  },
  "construction-wip": {
    name: "Construction", key: "construction", task: "wip",
    title: "Find an underbilled job",
    lead: "Use the October work in progress schedule to compare earned revenue and billings for Westhaven Medical Center. The sample job has a $42,800 gap.",
    steps: [
      ["Locate the contract", "Open WIP Schedule for October 2026. Find Westhaven Medical Center, job CR250001. The contract is $1,240,000 and the schedule shows 72% completion. Multiplying those figures gives $892,800 earned.", "The October schedule lists 120 jobs. Westhaven is the first job in progress."],
      ["Compare earned and billed amounts", "Choose Underbilled in the job filter and search for Westhaven. Scroll across to Billings to date. Subtract $850,000 billed from $892,800 earned.", "The filtered schedule shows one job with $42,800 under Asset · underbilled."],
    ],
    decision: "Check the progress sign-off and the billing cutoff with the project manager. A timing difference can explain the gap. Confirm what the contract allows before preparing another application.",
    next: "/tools/construction-wip", nextLabel: "Try the WIP calculator",
  },
  "property-screening": {
    name: "Real estate", key: "realEstate", task: "pipeline",
    title: "Screen a property before an offer",
    lead: "Compare the asking price and debt coverage for Cedar Row Apartments with the assumptions in the fictional investment committee record.",
    steps: [
      ["Find the acquisition", "Open Acquisition Pipeline and find Cedar Row Apartments, deal D-241 in Charlotte. The row shows 144 apartments, a $24.8 million asking price and 93% occupancy.", "The deal is at committee with a base debt service coverage ratio of 1.38×."],
      ["Read the downside case", "Choose Details. Under stress, the coverage ratio falls to 1.21×. The model shows a $21.83 million bid limit at the sample 12% target. The asking price is $2.97 million above that limit.", "The expanded record flags concessions and a possible tax reassessment."],
    ],
    decision: "Read the committee note before advancing the deal. In this example the team can spend $18,000 on initial reviews and must reconcile the concession ledger and tax estimate before making an offer.",
    next: "/use-cases/real-estate/workflows/property-diligence", nextLabel: "Review the diligence file",
  },
  "deal-funding": {
    name: "Auto dealerships", key: "dealer", task: "operations",
    title: "Trace a dealership funding delay",
    lead: "Follow a delivered car from the operations desk to a missing lienholder endorsement. See which record the finance manager needs before closing the funding review.",
    steps: [
      ["Filter for funding holds", "Open Operations desk and select Funding. Look for Gulf Lantern Honda, reference CIT-42200. In the November 5 snapshot, the contract was due October 25 and is 11 days late.", "The Funding list shows a $30,298 unfunded balance for CIT-42200."],
      ["Open the lender’s record", "Choose the row marked Missing lienholder endorsement. The car was delivered October 20. The file shows 16 days in transit and an escalation threshold of five days after delivery.", "The checklist names Pioneer Road Bank and assigns the review to the F&I manager."],
    ],
    decision: "Match the order to the signed contract, ask the lender about the missing endorsement and verify the deposit against the funding advice. The sample requires all three checks and a decision note before resolution.",
    next: "/use-cases/auto-dealerships/workflows/deal-funding-follow-up", nextLabel: "Follow up on delivered deals",
  },
} as const;

export type Walkthrough = keyof typeof walkthroughs;
export const walkthroughNames = Object.keys(walkthroughs) as Walkthrough[];
export const walkthroughPath = (slug: Walkthrough) => `/walkthroughs/${slug}` as const;
export const walkthroughImage = (slug: Walkthrough, step: number) => `/walkthroughs/${slug}-${step}.webp`;
export const walkthroughPages = Object.fromEntries(walkthroughNames.map(slug => {
  const guide = walkthroughs[slug];
  return [walkthroughPath(slug), {
    type: "article", title: guide.title + " | Brain OS demo", description: guide.lead,
    image: { url: walkthroughImage(slug, 2), width: 1440, height: 930, alt: guide.steps[1][2] },
  }];
})) as Record<ReturnType<typeof walkthroughPath>, {
  title: string; description: string; type: "article"; image: {url: string; width: number; height: number; alt: string};
}>;
