import { CircleCheck } from "lucide-react";
import styles from "./demo.module.css";

export function DemoAgenda() {
  return (
    <aside className={styles.agenda} aria-label="Walkthrough agenda">
      <div className={styles.port} aria-hidden="true" />
      <div className={styles.topics}>
        <h2>What we’ll cover</h2>
        <ul>
          <li><CircleCheck aria-hidden />What did your team have to check by hand?</li>
          <li><CircleCheck aria-hidden />What could AI handle in the tools you use?</li>
          <li><CircleCheck aria-hidden />How would you check the result?</li>
        </ul>
      </div>
    </aside>
  );
}
