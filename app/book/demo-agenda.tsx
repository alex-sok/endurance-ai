import { CircleCheck } from "lucide-react";
import styles from "./demo.module.css";

export function DemoAgenda() {
  return (
    <aside className={styles.agenda} aria-label="Demo agenda">
      <div className={styles.port} aria-hidden="true" />
      <div className={styles.topics}>
        <h2>What we’ll cover</h2>
        <ul>
          <li><CircleCheck aria-hidden />Pick a workflow that slows your team down.</li>
          <li><CircleCheck aria-hidden />See how brainOS pulls answers from the tools you already use.</li>
          <li><CircleCheck aria-hidden />Decide which steps your team needs to approve.</li>
        </ul>
      </div>
    </aside>
  );
}
