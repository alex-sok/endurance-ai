import { Stack } from "@astryxdesign/core/Stack";
import { CircleCheck } from "lucide-react";
import styles from "./demo.module.css";

export function DemoAgenda() {
  return (
    <aside className={styles.agenda} aria-label="Walkthrough agenda">
      <figure className={styles.port} aria-hidden="true" />
      <Stack className={styles.topics} gap={0}>
        <p className={styles.introNote}>You’ll meet Alex Sok or Ramzy Azar, two of our co-founders. Bring a description of a job you’ve finished. No files or preparation needed.</p>
        <h2>What we’ll cover</h2>
        <ul>
          <li><CircleCheck aria-hidden />What did your team have to check by hand?</li>
          <li><CircleCheck aria-hidden />What could AI handle in the tools you use?</li>
          <li><CircleCheck aria-hidden />How would you check the result?</li>
        </ul>
      </Stack>
    </aside>
  );
}
