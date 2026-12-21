"use client";

import { useState } from "react";
import { Stack } from "@astryxdesign/core/Stack";

// A self-contained reproduction of the early underwriting workflow. No
// customer records, production criteria, portal identifiers or network calls.
export function EarlyDemo() {
  return (
    <details className="early-demo">
      <summary>Try Ramzy’s underwriting example</summary>
      <UnderwritingExample/>
    </details>
  );
}

export function UnderwritingExample() {
  const [compared, setCompared] = useState(false);
  return (
    <Stack className="briefing" gap={3} hAlign="start">
      <small>Early demo recreated with fictional records</small>
      <h3>Which file needs a follow-up?</h3>
      <p>Two apartment buildings, one check. Can we verify the occupied units against the rent roll?</p>
      <table aria-label="Sample properties">
        <thead><tr><th>Property</th><th>Occupied</th><th>Rent roll</th></tr></thead>
        <tbody>
          <tr><th>Hill Street</th><td>28 units</td><td>28 units</td></tr>
          <tr><th>Park Lane</th><td>16 units</td><td>Missing</td></tr>
        </tbody>
      </table>
      <button className="quiet" type="button" aria-controls="screening-result" onClick={() => setCompared(!compared)}>
        {compared ? "Reset example" : "Compare the files"}
      </button>
      <section id="screening-result" role="status">
        {compared && <>
          <p>Hill Street’s counts match. Hold Park Lane for review until the broker sends the rent roll.</p>
          <h4>Draft request for the analyst to review</h4>
          <p>Could you send the current rent roll for Park Lane so we can verify the 16 occupied units?</p>
        </>}
      </section>
    </Stack>
  );
}
