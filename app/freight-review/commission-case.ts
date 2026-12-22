import { BANDS, PRICE } from "../../components/margins/pricing-content.ts";
import { cents } from "../industry-resources/cost-model.ts";
import { usd } from "../industry-resources/volume.ts";

export const example = {
  payees: "60", hourly: "40", before: "28", after: "12", extras: "0", cash: "0",
};
export type Inputs = typeof example;
export const labels = {
  payees: "Weekly payees in the closed run",
  hourly: "Loaded cost per hour ($)",
  before: "Current hours per week",
  after: "Pilot hours per week including corrections",
  extras: "Other first-year costs ($)",
  cash: "Verified annual cash benefit excluding time ($)",
};
export const keys = Object.keys(labels) as (keyof Inputs)[];
const listPrice = (text: string) => Number(text.replace(/[$,]/g, "")) * 100;
export function commissionCase(input: Inputs) {
  const payees = Number(input.payees);
  if (!/^\d+$/.test(input.payees) || payees < PRICE.floor || payees > 275) {
    return { issue: "Use the published bands for 25 to 275 weekly payees. Ask for a written quote outside this range." };
  }
  const band = BANDS.find(({ range }) => payees <= Number(range.split(" to ")[1]));
  const rate = cents(input.hourly);
  const before = cents(input.before);
  const after = cents(input.after);
  const extras = cents(input.extras);
  const cash = cents(input.cash);
  if (!band || rate === null || rate <= 0 || rate > 1000000 || before === null || after === null ||
    before > 1000000 || after > 1000000 || extras === null || cash === null) {
    return { issue: "Complete every field with nonnegative numbers and up to two decimal places. Use an hourly cost above zero. Hours and hourly cost are capped at 10,000." };
  }
  const setup = listPrice(PRICE.implementation);
  const annual = listPrice(band.annual);
  const cost = setup + annual + extras;
  // Hours are hundredths. Round the annual estimate once, threshold upward.
  const time = Math.round((before - after) * rate * 52 / 100);
  const threshold = Math.ceil(Math.max(0, cost - cash) * 100 / (52 * rate)) / 100;
  const net = time + cash - cost;
  return { lines: [
    band.range + " payees · " + usd(annual) + " annual subscription plus " + usd(setup) + " implementation.",
    "First-year cost before credits including other costs · " + usd(cost) + ".",
    "Cash impact before staff time · " + usd(cash - cost) + ".",
    "Annual value of the change in staff time · " + usd(time) + ". Net including time · " + usd(net) + ".",
    "Minimum weekly hours to free at this rate · " + threshold.toFixed(2) + ".",
  ], net, threshold, cost };
}
export const caveat = "Planning example at list prices for 52 weekly runs. Time freed may have no cash impact. Exclude unconfirmed flags. Confirm the implementation credit and the separate mispayment credit individually in the written quote. Neither credit is applied here.";
