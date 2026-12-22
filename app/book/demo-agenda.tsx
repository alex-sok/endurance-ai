import { Stack } from "@astryxdesign/core/Stack";
import { CircleCheck } from "lucide-react";
import { reviewPlan, type Plan } from "./review-plan";
import styles from "./demo.module.css";

export function DemoAgenda({ workflow, plan }: { workflow?: string; plan?: Plan }) {
  return (
    <aside className={styles.agenda} aria-label="Walkthrough agenda">
      <figure className={styles.port} aria-hidden="true" />
      <Stack className={styles.topics} gap={0}>
        <p className={styles.introNote}>You’ll meet Alex Sok or Ramzy Azar, two of our co-founders. Bring a description of a job you’ve finished. No files or preparation needed.</p>
        <h2>What we’ll cover</h2>
        <ul>
          {(plan ?? reviewPlan(workflow)).steps.map(step =>
            <li key={step}><CircleCheck aria-hidden />{step}</li>)}
        </ul>
      </Stack>
    </aside>
  );
}
