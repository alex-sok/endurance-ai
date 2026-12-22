import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { sampleDraft, sampleHistory } from "../app/guides/commission-review.ts";
import { checkCopy, checkPaths, loads, orders, runCheck } from "../app/guides/freight-checks.ts";
const csv = rows => rows.map(row => row.map(v => '"' + String(v).replaceAll('"','""') + '"').join(",")).join("\n") + "\n";
const reports = Object.keys(checkPaths).flatMap(check => {
  const changed = runCheck(check, true);
  return runCheck(check).map(({id, decision}, i) => [
    check, id, decision, checkCopy[check].change, changed[i].decision,
    "https://endurancelabs.ai" + checkPaths[check] + "#replay",
  ]);
});
export const files = {
  "billing.csv": csv([
    ["fictional_load","delivered","bill_date","signed_page_on_file","invoice_match","base_usd","fee_usd","receipt","split_allowed"],
    ...loads.map(r => [r.id,true,"",r.signed,r.billed,r.base,r.fee,r.receipt,r.split]),
  ]),
  "commissions.csv": csv([
    ["period","fictional_load","broker","deal","paid_usd","margin_usd","share_pct","adjustment_usd"],
    ...sampleHistory.split("\n").map(line => [...line.split(","),"","",""]),
    ...sampleDraft.split("\n").map(line => {
      const [id,broker,deal,...values] = line.split(",");
      return ["draft",id,broker,deal,"",...values];
    }),
  ]),
  "dispatch.csv": csv([
    ["fictional_case","approved","confirmed","expected_ref","expected_stop","expected_pickup","order","saved_ref","saved_stop","saved_pickup"],
    ...orders.flatMap(r => (r.rows.length ? r.rows : [null]).map(o =>
      [r.id,r.approved,r.confirmed,"R24","Dock B","10:30",o?.order ?? "",o?.ref ?? "",o?.stop ?? "",o?.pickup ?? ""])),
  ]),
  "results.csv": csv([["test","fictional_record","original_result","one_change_to_test","result_after_change","interactive_example"],...reports]),
};
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [file, body] of Object.entries(files)) {
    writeFileSync(new URL("../public/resources/freight-tests/" + file, import.meta.url),body);
  }
}
