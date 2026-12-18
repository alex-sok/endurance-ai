import { Building2, CalendarClock, Mail, PhoneCall, Sparkles, Sunrise, Video } from "lucide-react";
import { Preview, QueuePreview } from "@/app/experience/product-example";
import shared from "@/app/experience/product-example.module.css";
import { DraftReply, SuggestedChange } from "./review";
import styles from "./previews.module.css";

const waveform = [
  3, 5, 8, 16, 20, 11, 8, 21, 32, 18, 24, 13, 17, 9, 3, 5, 10, 14, 9, 11,
  7, 4, 7, 9, 22, 16, 31, 39, 32, 19, 24, 14, 26, 12, 9, 5, 4, 8, 12, 22,
  38, 21, 34, 16, 20, 11, 12, 23, 19, 9, 7, 5, 6, 12, 15, 9, 19, 28, 16,
  21, 12, 8, 4, 8, 11, 18, 14, 9, 12, 6, 3,
];

function CallNotes() {
  return (
    <>
      <div className={styles.label}><PhoneCall size={16} aria-hidden="true" />Pilot pricing <span>Tue, 10:30 AM</span></div>
      <svg viewBox="0 0 360 96" className={styles.wave} aria-hidden="true">
        <defs>
          <linearGradient id="call-ink">
            <stop stopColor="#566481" />
            <stop offset=".35" stopColor="#a5cfe5" />
            <stop offset=".54" stopColor="#a8f0d9" />
            <stop offset=".75" stopColor="#7cbcb8" />
            <stop offset="1" stopColor="#566481" />
          </linearGradient>
        </defs>
        <path
          d={waveform.map((h, i) => "M" + (5 + i * 5) + " " + (48 - h) + "v" + (2 * h)).join("")}
          stroke="url(#call-ink)" strokeWidth="2.8" strokeLinecap="round"
        />
        <path d="M127.5 5V91" stroke="#c1e0e2" />
        <circle cx="127.5" cy="5" r="2.6" fill="#c1e0e2" />
      </svg>
      <div className={styles.label}><Sparkles size={16} aria-hidden="true" />Customer brief</div>
      <dl className={styles.brief}>
        <div><dt>Goal</dt><dd>Compare pilot options</dd></div>
        <div><dt>Quotes due</dt><dd>Thursday</dd></div>
        <div><dt>Budget review</dt><dd>Friday</dd></div>
      </dl>
    </>
  );
}

const steps = [
  {
    label: "Call notes",
    title: "One site or two?",
    body: "Jules originally asked for a one-site quote. The customer brief captures the second option and separates the quote deadline from the budget meeting.",
    action: "Review the suggested change",
    detail: <CallNotes />,
  },
  {
    label: "Next step",
    title: "Send both quotes by Thursday.",
    body: "Accept the suggested next step or keep the original. The deal stays in Proposal while Jules weighs both options.",
    action: "Read the draft reply",
    detail: <SuggestedChange />,
  },
  {
    label: "Draft",
    title: "Confirm what you’ll send.",
    body: "The draft includes both pricing options and the delivery date from the call. Edit the wording here. This sample stays unsent.",
    action: "Back to call notes",
    detail: <DraftReply />,
  },
];

export function FollowUp() {
  return (
    <Preview
      id="follow-up-"
      name="Alder Works"
      icon={<Building2 size={17} aria-hidden="true" />}
      views={steps.map(({ label, title, body, action, detail }) => ({
        label,
        content: (
          <div className="story-window">
            <div className="contract-answer">
              <div className={"story-kicker " + shared.heading}>
                <span className={shared.avatar + " " + shared.green} aria-hidden="true">JC</span> Jules Chen · Alder Works
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
              <button className="story-link" data-advance="">{action}</button>
            </div>
            <div className={shared.checks + " " + styles.detail}>{detail}</div>
          </div>
        ),
      }))}
      source={
        <figure className={shared.request}>
          <figcaption>Tuesday’s call <span>Jules Chen</span></figcaption>
          <blockquote>
            “We’re reviewing the budget on Friday. What would the pilot cost at one site versus two?
            Could you send both quotes by Thursday?”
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
      { title: "Alder Works", detail: "Pilot pricing", status: "Suggested", initials: "JC", icon: Sparkles, tone: shared.green },
      { title: "Harbor Steel", detail: "Contract question", status: "Reply due", initials: "NL", icon: Mail, tone: shared.blue },
      { title: "Cedar Freight", detail: "Book a demo", status: "Overdue", initials: "EM", icon: CalendarClock, tone: shared.amber },
    ],
  },
  {
    label: "Meetings",
    items: [
      { title: "Nina Lee", detail: "Harbor Steel · Terms", status: "1:30 PM", initials: "NL", icon: Video, tone: shared.blue },
      { title: "Tom Blake", detail: "Summit · Discovery", status: "3:00 PM", initials: "TB", icon: Video, tone: shared.green },
    ],
  },
];

export function UpNext() {
  return (
    <QueuePreview
      id="up-next-"
      name="Up next"
      icon={<Sunrise size={17} aria-hidden="true" />}
      queues={queues}
    />
  );
}

const questions = [
  {
    label: "Quiet deals",
    question: "Which deals have gone quiet for 14 days or more?",
    results: [["Maple Supply", 26], ["Portside", 21], ["Oak Mill", 16]],
    unit: "days",
  },
  {
    label: "By stage",
    question: "How much open pipeline is in each stage?",
    results: [["Discovery", 96000], ["Demo", 52000], ["Proposal", 74000]],
    unit: "dollars",
  },
] as const;

export function AskRocky() {
  return (
    <Preview
      id="rocky-"
      name="Rocky"
      icon={<Sparkles size={16} aria-hidden="true" />}
      views={questions.map(({ label, question, results, unit }) => {
        const max = Math.max(...results.map(([, value]) => value));
        return {
          label,
          content: (
            <div className={styles.answer}>
              <div>{question}</div>
              <dl>
                {results.map(([name, value]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>
                      <svg aria-hidden="true" height="5" width="100%">
                        <rect width="100%" height="5" rx="2.5" fill="#ffffff0d" />
                        <rect width={(100 * value / max) + "%"} height="5" rx="2.5" fill="currentColor" />
                      </svg>
                      {unit === "days" ? value + " days" : "$" + value.toLocaleString("en-US")}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ),
        };
      })}
    />
  );
}
