import {
  CircleCheck, CircleDashed, FileCode2, GitBranch, GitCommitHorizontal, GitPullRequest,
  Layers, ListChecks, Rows3, Sparkles, SquareTerminal, Workflow,
} from "lucide-react";
import { Preview, QueuePreview } from "@/app/experience/product-example";
import styles from "@/app/experience/product-example.module.css";

const previousCommit = "a31f805";
const latestCommit = "e42b7c9";
const branch = "fix/retry-timeouts";

const handoff = [
  {
    label: "Handoff",
    title: "Two commits are still local.",
    body: <>CI passed on <code>{previousCommit}</code>. The fix and its regression test are still in Sam’s worktree. Ask Sam to push both commits before you sign off.</>,
    action: "View the updated pull request",
    head: previousCommit,
    checks: "CI passed",
  },
  {
    label: "New push",
    title: "The fix is on GitHub.",
    body: <>Sam pushed both commits. PR #184 now points to <code>{latestCommit}</code>. GitHub is running the checks again, this time with the new regression test.</>,
    action: "Review the CI results",
    head: latestCommit,
    checks: "CI running",
  },
  {
    label: "Review",
    title: "CI passed on the latest commit.",
    body: "The test confirms that the client stops after two attempts. You can accept Sam’s handoff in Looking Glass. Your team still decides when to merge in GitHub.",
    action: "Replay the handoff",
    head: latestCommit,
    checks: "CI passed",
  },
] as const;

function BranchStatus({ head, checks }: Pick<typeof handoff[number], "head" | "checks">) {
  const pushed = head === latestCommit;
  const x = pushed ? 336 : 204;
  return (
    <div className={styles.checks}>
      <div className={styles.heading}><GitBranch size={16} aria-hidden="true" />{branch}</div>
      <svg className={styles.graph} viewBox="0 0 400 112" fill="none" aria-hidden="true">
        <path d="M0 19H400M0 93H400" stroke="#ffffff12" strokeDasharray="3 5" />
        <g strokeWidth="2" fill="#13141a">
          <path d="M0 56H400" stroke="#616779" />
          <g stroke="#a2adf0">
            <path d="M45 56C87 56 71 19 116 19H204" fill="none" />
            <path d="M204 19H336" strokeDasharray={pushed ? undefined : "4 4"} />
            <circle cx="45" cy="56" r="4" />
            <circle cx="136" cy="19" r="4" />
            <circle cx="204" cy="19" r="4" />
            <circle cx="270" cy="19" r="4" />
            <circle cx="336" cy="19" r="4" />
          </g>
          <g stroke="#77b9a8">
            <path d="M93 56C130 56 113 93 161 93H218C257 93 240 56 278 56" fill="none" />
            <circle cx="93" cy="56" r="4" />
            <circle cx="159" cy="93" r="4" />
            <circle cx="209" cy="93" r="4" />
            <circle cx="278" cy="56" r="4" />
          </g>
          <circle cx={x} cy="19" r="8" stroke="#e2e5ff" />
          <circle cx={x} cy="19" r="3.5" fill="#dce0ff" className={styles.glow} />
        </g>
      </svg>
      <div className={styles.test}>
        <ListChecks size={17} aria-hidden="true" /> <strong>Branch status</strong>
        <span>atlas/api</span>
      </div>
      <div className={styles.test}>
        {checks === "CI passed"
          ? <CircleCheck size={16} className={styles.green} aria-hidden="true" />
          : <CircleDashed size={16} aria-hidden="true" />}
        PR head <code>{head}</code> <span>{checks}</span>
      </div>
      <div className={styles.test}>
        <GitCommitHorizontal size={16} aria-hidden="true" />
        Local HEAD <code>{latestCommit}</code> <span>{pushed ? "In sync" : "2 ahead"}</span>
      </div>
    </div>
  );
}

export function HandoffReview() {
  return (
    <Preview
      id="review-"
      name="PR #184 · API retries"
      icon={<GitPullRequest size={17} aria-hidden="true" />}
      views={handoff.map(({ label, title, body, action, head, checks }) => ({
        label,
        content: (
          <div className="story-window">
            <div className="contract-answer">
              <div className={"story-kicker " + styles.heading}>
                <span className={styles.avatar} aria-hidden="true">SR</span> Sam Reed · Codex
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
              <button className="story-link" data-advance="">{action}</button>
            </div>
            <BranchStatus head={head} checks={checks} />
          </div>
        ),
      }))}
      source={
        <figure className={styles.request}>
          <figcaption>Original request <span>Maya Patel, API team</span></figcaption>
          <blockquote>
            “Retry a timed-out GET request once. Add a regression test that fails if the client sends a third request.”
          </blockquote>
        </figure>
      }
    />
  );
}

const queues = [
  {
    label: "Needs you",
    items: [
      { title: "API retries", detail: "atlas/api · Codex", status: "Handoff", initials: "SR", icon: GitPullRequest, tone: styles.blue },
      { title: "CLI upgrade", detail: "orbit/cli · Claude Code", status: "Needs input", initials: "JL", icon: SquareTerminal, tone: styles.green },
      { title: "Preview build", detail: "nova/web · Codex", status: "Blocked", initials: "AM", icon: Workflow, tone: styles.amber },
    ],
  },
  {
    label: "Watch",
    items: [
      { title: "Router update", detail: "orbit/web · Claude Code", status: "File overlap", initials: "JL", icon: Layers, tone: styles.amber },
      { title: "SDK release", detail: "atlas/sdk · Codex", status: "In review", initials: "HW", icon: GitPullRequest, tone: styles.blue },
    ],
  },
];

export function ShiftBrief() {
  return (
    <QueuePreview
      id="brief-"
      name="Shift brief"
      icon={<Rows3 size={16} aria-hidden="true" />}
      queues={queues}
    />
  );
}

export function ScoutPlan() {
  return (
    <Preview
      id="scout-"
      name="Scout"
      icon={<Sparkles size={16} aria-hidden="true" />}
      views={[
        {
          label: "Plan",
          content: (
            <div className={styles.plan}>
              <div className={styles.heading}>API retries <span>Plan v2</span></div>
              <ol>
                <li>Retry timed-out GETs once.</li>
                <li>Test the two-attempt limit.</li>
              </ol>
            </div>
          ),
        },
        {
          label: "Handoff",
          content: (
            <div className={styles.plan}>
              <div className={styles.heading}><span className={styles.avatar} aria-hidden="true">SR</span>Sam Reed <span>Codex</span></div>
              <div className={styles.heading}><GitBranch size={16} aria-hidden="true" />{branch}</div>
              <div className={styles.heading}><FileCode2 size={16} aria-hidden="true" />src/http/retry.ts</div>
            </div>
          ),
        },
      ]}
    />
  );
}
