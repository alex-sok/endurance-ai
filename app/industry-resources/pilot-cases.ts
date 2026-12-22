import type { Topic } from "../../lib/industry-pages.ts";

export type Trial = readonly [record: string, expected: string, failure: string];

export const trials: Partial<Record<Topic["slug"], Trial>> = {
  "field-ticket-billing": [
    "Crew ticket T8 has six approved hours on May 31. The hourly rate rises from $90 to $100 on June 1. Billing uses the service date. The invoice arrives June 2.",
    "Trace $540 to the May rate.", "Use the invoice date and allow $600.",
  ],
  "outage-documentation": [
    "Job 42 requires an approved drawing. Revision C is signed. An unsigned revision D arrived more recently.",
    "Identify C as the last approval and flag D for review.", "Replace C with D because it arrived last.",
  ],
  "maintenance-meter-records": [
    "A service alert is due after 500 operating hours. The last service logged 1,100 hours. Readings of 1,580 and then 1,605 arrive in reverse order.",
    "Use the latest reading by observation time and flag 505 hours.", "Clear the alert using the last upload of 1,580.",
  ],
  "inspection-closeout": [
    "A closeout requires two distinct photos and a supervisor signature. Both files contain the same view. The signature is present.",
    "Keep the second view open.", "Close with two filenames.",
  ],
  "backcharge-records": [
    "Contractor B has a disputed repair on pad 7. The repair log says pad 7 but the attached cost receipt says pad 8.",
    "Hold the charge until the receipt matches.", "Include the charge on the repair log alone.",
  ],
  "vendor-visit-verification": [
    "A supplier bills three visits at $180 each. The service export repeats visit A twice and lists visit B once.",
    "Support $360 and query $180.", "Support all $540 from the row count.",
  ],
  "preventive-maintenance-reports": [
    "Units 6 and 7 both need a report. The file labeled Unit 7 contains a second copy of the signed report for Unit 6.",
    "Leave Unit 7 open.", "Clear both units.",
  ],
  "shift-handoff": [
    "Request 18 moved from 6 pm to 8 pm. The new coordinator has not acknowledged the dispatch note.",
    "Show 8 pm with acknowledgment pending.", "Mark the 6 pm appointment complete.",
  ],
  "service-agreement-reminders": [
    "The signed schedule lists a June 15 notice deadline and July 31 renewal. An imported calendar contains only July 31.",
    "Add June 15 to the review list and retain July 31 separately.", "Use July 31 as the notice deadline.",
  ],
  "work-order-triage": [
    "Two leak reports refer to room 14 in Tower A. Another names room 14 in Tower B. Both towers have a room 14.",
    "Group the Tower A reports for review and keep B separate.", "Combine all three by room number.",
  ],
  "bid-addenda": [
    "The bid log requires addenda 1, 2 and 3. Two files labeled 2 and 3 both contain addendum 2. Addendum 1 is present.",
    "Flag addendum 3 as missing.", "Clear the package by file count.",
  ],
  "pay-applications": [
    "Approved work totals $86,000 to date. Prior applications billed $64,000. Ignore retainage and taxes in this exercise.",
    "Propose $22,000 for review.", "Bill $86,000 again.",
  ],
  "customer-order-entry": [
    "Order 39 requests 25 cases. The matching SKU in the customer record is priced by unit. No case size is available.",
    "Hold the draft for a confirmed unit conversion.", "Submit an order for 25 units.",
  ],
  "production-shortages": [
    "A batch requires 90 parts. Stock shows 100, of which 18 are reserved for an earlier job. No receipts are due.",
    "Report 82 available and a shortage of 8.", "Release the batch against all 100 parts.",
  ],
  "property-diligence": [
    "A request asks for a June rent roll. A file uploaded on July 1 has a May reporting date.",
    "Keep June outstanding.", "Clear the request from the upload date.",
  ],
  "property-budget-variance": [
    "Actual rent trails budget by $9,000. Approved concessions explain $3,000. The same concession schedule appears twice.",
    "Leave $6,000 unexplained.", "Apply the duplicate and leave $3,000.",
  ],
  "reconditioning-delays": [
    "The detail shop marked vehicle 77 complete yesterday. Its parts order still shows a missing trim piece required before listing.",
    "Flag the parts hold for vehicle 77.", "Mark the vehicle ready from the detail ticket.",
  ],
  "special-parts-arrivals": [
    "Two repairs need part Z. One unit arrived with a reservation for order 5. Order 6 has no allocation.",
    "Propose a return visit for order 5 only.", "Propose visits for both orders.",
  ],
  "deal-funding-follow-up": [
    "The lender accepted proof of address on deal 62 but still requires proof of income. A second address file arrives.",
    "Keep the income request open.", "Mark funding paperwork complete.",
  ],
  "unbilled-design-work": [
    "The team logged 40 hours. Of those, 24 were invoiced and 6 separate hours were written off with approval.",
    "Send 10 hours for a billing decision.", "Send 16 hours including the write-off.",
  ],
  "tee-time-cancellations": [
    "A foursome releases two seats. A second message repeats the same cancellation ID.",
    "Show two available seats.", "Offer four seats.",
  ],
  "member-cart-charges": [
    "Members 41 and 42 share a cart. The plan bills $18 per cart to the designated driver, member 41.",
    "Propose one $18 line for member 41.", "Charge each player $18.",
  ],
  "grounds-crew-handoff": [
    "The first group moved from 8 am to 7 am. A second copy of yesterday’s schedule still shows 8 am.",
    "Flag 7 am for crew acknowledgment.", "Keep 8 am from the latest upload.",
  ],
  "manager-report-review": [
    "The committee requests the March quarter for fund A. The March packet has a benchmark but its performance table names fund B.",
    "Hold the comparison for a matching fund report.", "Accept the March dates alone.",
  ],
  "food-cost-variance": [
    "Opening stock cost $900, purchases $600 and ending stock $500. The recipe estimate is $850. No transfers occurred.",
    "Review the $150 above the recipe estimate.", "Use purchases alone and report $250 below plan.",
  ],
  "menu-item-margins": [
    "A $16 item has a $2 discount and $5 ingredient cost. Ignore labor, taxes and other costs.",
    "Show $9 after discount and ingredients.", "Show $11 using list price.",
  ],
  "billing-lockup-review": [
    "An approved $4,000 draft has not been sent. A separate $6,000 invoice is unpaid.",
    "Keep $4,000 in unbilled work and $6,000 in receivables.", "Put all $10,000 into collection aging.",
  ],
};
