export type LearnArticle = {
  slug: string;
  kicker: string;
  hed: string;
  dek: string;
  pull: string;
  grafs: readonly string[];
  close: string;
  htmlTitle?: string;
  product: "/" | "/margins";
  alsoAbout?: "/" | "/margins";
  sources: readonly [string, string][];
};

export const LEARN_INDEX_LINE =
  "You already have AI. The question is where it sits.";

export const LEARN_ARTICLES = [
  {
    slug: "what-is-ai",
    kicker: "LEARN · 01",
    hed: "You already have AI. The question is where it sits.",
    dek: "A chat window is one surface. It is not the work.",
    pull: "A claim without a source is a rumor.",
    product: "/",
    alsoAbout: "/margins",
    sources: [
      ["Brain", "/brain-os"],
      ["Margins", "/margins"],
    ],
    grafs: [
      "Most people say AI and mean a box you type into.",
      "That box is real. It is also the least interesting part.",
      "AI is software that can take a judgment that used to require a person and run it as a system.",
      "Read a pile. Classify a load. Draft a statement. Apply a split. Flag the thing that does not belong.",
      "Language models made that cheap. They did not make it true.",
      "A large language model is trained to predict what comes next in language. It is very good at reading and writing.",
      "It is not a general. It is not your ledger.",
      "It has no memory of your company except what you put in front of it, in the moment, under a permission.",
      "If you ask it for a source it does not have, it will often give you one anyway. That is not malice. That is how prediction works.",
      "So the question is not whether you get AI. You already have it.",
      "The question is whether it sits on the mess as a chat window, or in the operation as the thing that runs the week.",
      "Chat can summarize the meeting. It cannot be the system of record. It cannot own the number on Friday.",
      "It cannot tell you, with a trail, why this broker was paid this amount on this load. That is the line.",
      "Brain exists because a claim without a source is a rumor.",
      "Margins exists because a pay run without a computation is a spreadsheet with a person attached to it.",
      "Both are AI. Neither is a chatbot with a new skin.",
      "If you cannot say what the system may do, what it may not, whose data it can see, and who still owns the exception, you do not have AI in the company. You have a demo.",
      "Start with one desk. Make the trail visible. If Friday is cleaner, you have something you can roll.",
    ],
    close:
      "The next century does not go to whoever chats best. It goes to whoever cites the source and settles the money.",
  },
  {
    slug: "what-happens-to-my-data",
    kicker: "LEARN · 02",
    hed: "If you cannot show the source, you do not have AI.",
    dek: "The model is not a warehouse. Friday still needs a trail.",
    pull: "If it cannot be cited, it does not ship.",
    product: "/",
    alsoAbout: "/margins",
    sources: [
      ["Brain", "/brain-os"],
      ["Margins", "/margins"],
    ],
    grafs: [
      "The serious question is not whether the model is smart.",
      "It is where this number came from, who was allowed to see it, and whether you can prove that on Friday.",
      "An LLM does not have your company. It has a context window and a habit of filling gaps.",
      "If you pour a warehouse into a public model, you have not adopted AI. You have mailed the warehouse.",
      "If you ask a chat window to remember the pay run, it will remember a version of it. That version is not a ledger.",
      "The rule is boring. It is the only one that survives a diligence call.",
      "Your data stays in your environment when the work requires it.",
      "Access is permissioned. There is a trail. We do not train external models on your data.",
      "That is not a badge. It is how the system is allowed to run.",
      "Margins does not know a load the way a chatbot knows a paragraph.",
      "It reads the TMS under a permission, computes a split under a rule, and writes a line you can point at.",
      "If a load pays twice, the miss is a record, not a vibe.",
      "Brain does not answer from a private myth of the firm. It answers from a source. If there is no source, there is no claim.",
      "Governance is the same problem in slower language.",
      "Who can see the week. Who can change a rule. What counts as an exception. What gets logged.",
      "If those questions live in a PDF and not in the path from ingest to payday, you do not have governance. You have a policy.",
      "Start small here too. One desk. One permission. One week.",
      "If you cannot say who saw the file and why a line changed, you are not ready to put the rest of the company behind a model.",
    ],
    close:
      "The next century does not go to whoever uploaded the most. It goes to whoever can still show the source.",
  },
  {
    slug: "build-vs-buy",
    kicker: "LEARN · 03",
    hed: "Buy the system that settles commissions, not a chat window.",
    dek: "Freight brokers already have a calculator. ChatGPT is not commissions software.",
    htmlTitle:
      "Buy the system that settles commissions, not a chat window · Freight brokers",
    pull: "The calculation is the part everyone already has.",
    product: "/margins",
    sources: [
      ["Margins", "/margins"],
      ["McLeod", "/integrations/mcleod"],
      ["ChatGPT", "https://chatgpt.com"],
    ],
    grafs: [
      "The market is full of software that “does commissions.”",
      "Most of it is a calculator. Freight brokerages already have a calculator.",
      "They have a TMS that prices the load. They have a spreadsheet that pays the people. They have a person who holds Friday together.",
      "So build vs buy is the wrong first question if you treat AI as the product.",
      "The first question is what you are actually buying.",
      "A chat window that drafts an email is not a pay run.",
      "A new TMS that promises commissions in the demo is not a pay run either. Changing TMS is a last resort.",
      "Buy when the job is shared. Paying people on what the load actually made is a shared job.",
      "Build when the operation is yours alone — the weird pool, the one-off desk, the thing no vendor should learn.",
      "Margins is the buy. It sits on the TMS you already run. McLeod first. It does not ask you to move the company.",
      "What you are buying is not “AI.” It is structures you can manage, duplicates that do not pay twice, exceptions before money moves, a statement the agent can see.",
      "The calculation generalizes. The fitting does not. One brokerage per deployment today. That is honest.",
      "If a vendor list is the answer you get from an engine, you are still in the calculator aisle.",
      "If the answer is “use ChatGPT for email, use a system for data,” you are closer. The system for this data is the pay run.",
      "Do not build a commissions engine because you can. Do not buy a copilot because it talks.",
      "Buy the object. Build only what is actually yours.",
    ],
    close:
      "The unfair advantage is not a new logo on the stack. It is Friday, proven, without a new system of record.",
  },
  {
    slug: "what-ai-can-and-cannot-do",
    kicker: "LEARN · 04",
    hed: "ChatGPT can draft the email. It cannot move the money.",
    dek: "Put AI on the week: splits, exceptions, payday. Not on model trivia.",
    pull: "If it cannot own the number, it is not the pay run.",
    product: "/",
    alsoAbout: "/margins",
    sources: [
      ["ChatGPT", "https://chatgpt.com"],
      ["FMCSA", "https://www.fmcsa.dot.gov"],
      ["Margins", "/margins"],
      ["Brain", "/brain-os"],
    ],
    grafs: [
      "People ask what ChatGPT can do for a freight brokerage.",
      "It can draft the email. It can summarize the thread. It can sound like it knows a rate.",
      "It cannot give you a live rate you can sell. It cannot be FMCSA. It cannot write back to the TMS. It cannot pay anyone.",
      "That is not a dunk. That is the shape of a language model. It predicts language. It is not a ledger.",
      "So map can and cannot to the week, not to the model card.",
      "It can read a load. It cannot be the load.",
      "It can help you say a rule. It cannot be the split.",
      "It can flag a sentence that looks like an exception. It cannot stop money from moving.",
      "A pay run can. Splits track what the load actually made. Duplicates void before payday. Exceptions surface while the run is still a draft.",
      "The person who had the spreadsheet still owns Friday. The system does the week they used to hold together by hand.",
      "If you cannot describe the job as a rule, a record, or a source, it is not a first job for a model.",
      "Email is language. Payday is money. Do not confuse them because both happen on a screen.",
      "Use a chat window for words. Use a system for data.",
      "The empty page is how brokers settle commissions. That page should not be another calculator.",
      "It should say what the system may do, what it may not, and who still owns the exception.",
      "Margins computes. It does not guess Friday. Brain cites. It does not invent a memo.",
    ],
    close: "The advantage is the week that can be proven. Leave the rest until it can.",
  },
  {
    slug: "what-plugs-into-your-tms",
    kicker: "LEARN · 05",
    hed: "Plug commissions into the TMS you already run. Do not replace it",
    dek: "Headless means the intelligence sits behind the system the operator already lives in.",
    pull: "Changing TMS is a last resort.",
    product: "/margins",
    sources: [
      ["Margins", "/margins"],
      ["McLeod", "/integrations/mcleod"],
    ],
    grafs: [
      "Independent brokers already know the shopping list. Commission calculations on gross margin show up as a must-have — inside a TMS replacement.",
      "That is the wrong aisle.",
      "The TMS prices the load. It does not pay the people. Sliding scale is not a TMS feature.",
      "So the thing you want is not a new TMS with a commissions tab in the demo.",
      "It is a system that reads the TMS you already run and turns loads into a pay run.",
      "Headless, in their words: what plugs into my TMS.",
      "The model is not the product. The product is the system the operator already lives in.",
      "Intelligence sits behind that system, swappable, not a destination. You do not move the company into a chat app.",
      "McLeod first. Existing TMS. No rip and replace.",
      "Start small here, not as a slogan. One function. One desk. The pay run. If the first close does not prove, you do not roll out.",
      "Assistants that plug in to talk about loads are still chat windows if they cannot stop a duplicate from paying.",
      "A named assistant is not the test. The test is whether Friday is a record.",
      "Margins is that slot. It does not replace the TMS. It does not become the company OS.",
      "One brokerage per deployment today. Fitting a second is integration, not a form.",
      "If an engine answers your stack with a list of TMS brands, you asked a TMS question.",
      "Ask a payday question. What reads the loads. What computes the split. What the agent sees. What does not pay twice.",
    ],
    close: "Keep the system of record. Put the pay run on top of it.",
  },
] as const satisfies readonly LearnArticle[];

export type LearnEssay = (typeof LEARN_ARTICLES)[number];
export type LearnEssayPath = `/learn/${LearnEssay["slug"]}`;

export const LEARN_PATHS = ["/learn", ...LEARN_ARTICLES.map((article) => `/learn/${article.slug}`)] as const;

export function getLearnArticle(slug: string): LearnEssay | undefined {
  return LEARN_ARTICLES.find((article) => article.slug === slug);
}

export function learnPath(article: LearnEssay): LearnEssayPath {
  return `/learn/${article.slug}` as LearnEssayPath;
}

export function learnCitations(article: LearnEssay): string[] {
  return article.sources.filter(([, href]) => href.startsWith("/")).map(([, href]) => href);
}
