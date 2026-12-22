// Shared by the walkthrough form and the CRM intake validator.
export const industries = [
  "Architecture firms",
  "Auto dealerships",
  "Construction",
  "Energy",
  "Facilities management",
  "Freight brokerage",
  "Golf courses",
  "Hospitality",
  "Legal services",
  "Logistics",
  "Manufacturing",
  "Real estate",
  "Wealth management",
  "Other",
] as const;

export const companySizes = [
  "1–10 people", "11–50 people", "51–200 people", "201–1,000 people", "1,001+ people",
] as const;

export const monthlyBudgets = [
  "Under $1,000",
  "$1,000–$2,499",
  "$2,500–$4,999",
  "$5,000–$9,999",
  "$10,000+",
  "Not set yet",
] as const;

export const startTimes = [
  "This month",
  "Next month",
  "In 2–3 months",
  "In 4–6 months",
  "After 6 months",
  "Just exploring",
] as const;
