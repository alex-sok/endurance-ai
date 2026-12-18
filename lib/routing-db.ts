import { drizzle } from "drizzle-orm/postgres-js";
import { store } from "@/lib/security-store";
import type { SQL } from "drizzle-orm";

export function runRouting(statement: SQL) {
  return drizzle(store()).execute(statement);
}
