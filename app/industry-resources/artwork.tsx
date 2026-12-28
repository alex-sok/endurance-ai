"use client";

import { useMemo } from "react";
import type { Sector } from "@/lib/industry-pages";
import { Miniature } from "../use-cases/miniature";
import { industryModel } from "./illustrations/models";
import styles from "../use-cases/showcase.module.css";

export function IndustryModel({ slug }: { slug: Sector["slug"] }) {
  const model = useMemo(() => industryModel(slug), [slug]);
  // The city towers need room for their base. A low ledger has much more
  // paper below it in the same viewBox.
  const framing = model.base > 290 ? styles.tall : model.base < 270 ? styles.wide : "";
  return <Miniature model={model} className={`${styles.model} ${framing}`} />;
}
