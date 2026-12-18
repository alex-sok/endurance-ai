import { BANDS, PRICE } from "./pricing-content";

// The published example rounds the full twelve credits to the implementation fee.
const example = BANDS[1];
const dollars = (amount: string) => Number(amount.replace(/[$,]/g, ""));
const implementation = dollars(PRICE.implementation);
const total = dollars(example.annual);
const remaining = (total - implementation).toLocaleString("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function PricePlan() {
  return (
    <figure className="credit-example">
      <figcaption>Illustration at {example.monthly} a month</figcaption>
      <div className="credit-row">
        <p>With credits</p>
        <div className="credit-track">
          <span style={{ width: (implementation / total) * 100 + "%" }}>
            <span className="sr-only">Implementation </span>
            {PRICE.implementation}
          </span>
          <span>
            <span className="sr-only">Subscription </span>
            {remaining}
          </span>
        </div>
        <strong>{example.annual}</strong>
      </div>
      <div className="credit-row">
        <p>Subscription alone</p>
        <div className="credit-track">
          <span />
        </div>
        <strong>{example.annual}</strong>
      </div>
      <div className="credit-key">
        <span>Implementation</span>
        <span>Subscription</span>
      </div>
      <p className="price-source">
        This example includes only the {PRICE.implementation} implementation credit. The month your third live run
        closes determines how much falls in the first calendar year.{" "}
        <a className="inline" href="#trust">Check the separate mispayment credit</a>.
      </p>
    </figure>
  );
}
