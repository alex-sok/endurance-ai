import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import styles from "./product-example.module.css";

type View = { label: string; count?: number; content: ReactNode };

// Share the product pages' switcher, including its arrow keys and step controls.
export function Preview({ id, name, icon, views, source }: {
  id: string;
  name: string;
  icon: ReactNode;
  views: View[];
  source?: ReactNode;
}) {
  return (
    <div className={source ? "story-panel" : styles.preview} data-switcher="">
      <div className={styles.bar}>
        <div className={styles.heading}>{icon}{name}</div>
        <div className={"story-tabs " + styles.tabs} role="group" aria-label={name}>
          {views.map(({ label, count }, i) => (
            <button key={label} data-switch={i} aria-controls={id + i} aria-pressed={i === 0}>
              {label}{count !== undefined && <span>{count}</span>}
            </button>
          ))}
        </div>
        {source && <small>Sample data</small>}
      </div>
      <div aria-live="polite">
        {views.map(({ label, content }, i) => (
          <div key={label} data-panel={i} id={id + i} hidden={i !== 0}>
            {content}
          </div>
        ))}
      </div>
      {source}
    </div>
  );
}

type QueueItem = {
  title: string;
  detail: string;
  status: string;
  initials: string;
  icon: LucideIcon;
  tone: string;
};

export function QueuePreview({ id, name, icon, queues }: {
  id: string;
  name: string;
  icon: ReactNode;
  queues: { label: string; items: QueueItem[] }[];
}) {
  return (
    <Preview
      id={id}
      name={name}
      icon={icon}
      views={queues.map(({ label, items }) => ({
        label,
        count: items.length,
        content: (
          <ul className={styles.queue}>
            {items.map(({ title, icon: Icon, detail, status, initials, tone }) => (
              <li key={title} className={tone}>
                <div className={styles.icon}><Icon size={17} aria-hidden="true" /></div>
                <div className={styles.item}>{title}<span>{detail}</span></div>
                <span className={styles.status}>{status}</span>
                <span className={styles.avatar}>{initials}</span>
              </li>
            ))}
          </ul>
        ),
      }))}
    />
  );
}
