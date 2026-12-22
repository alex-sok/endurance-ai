import { mkdirSync, writeFileSync } from "node:fs";
import { industries } from "../lib/industry-reading.ts";
import { approvalMemo, purchaseFile } from "../app/pilots/purchasing.ts";

mkdirSync("public/resources/approvals", { recursive:true });
for (const slug of industries) writeFileSync("public" + purchaseFile(slug), approvalMemo(slug));
