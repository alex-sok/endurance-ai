import { CircleCheck } from "lucide-react";
import styles from "./demo.module.css";

export function DemoAgenda() {
  return (
    <aside className={styles.agenda} aria-label="Walkthrough agenda">
      <div className={styles.port} aria-hidden="true" />
      <div className={styles.topics}>
        <h2>What we’ll cover</h2>
        <ul>
          <li><CircleCheck aria-hidden />Walk through one task your team does by hand.</li>
          <li><CircleCheck aria-hidden />See what brainOS can handle and what needs your approval.</li>
          <li><CircleCheck aria-hidden />Pick one step to test in the tools you already use.</li>
        </ul>
      </div>
    </aside>
  );
}
