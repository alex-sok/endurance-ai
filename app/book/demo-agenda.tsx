import { CircleCheck } from "lucide-react";
import { reviewPlan } from "./review-plan";
import styles from "./demo.module.css";

export function DemoAgenda({ workflow }: { workflow?: string }) {
  return (
    <aside className={styles.agenda} aria-label="Demo agenda">
      <div className={styles.port} aria-hidden="true" />
      <div className={styles.topics}>
        <h2>What we’ll cover</h2>
        <ul>
          {reviewPlan(workflow).steps.map(step =>
            <li key={step}><CircleCheck aria-hidden />{step}</li>)}
        </ul>
      </div>
    </aside>
  );
}
