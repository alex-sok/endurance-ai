import { commercialMeeting } from "@/app/book/commercial-meetings";
import { GuideLink } from "@/app/guides/guide-link";
import { brainOS, productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import { CarFront, DraftingCompass, Flag } from "lucide-react";
import { BrainOSConsole } from "@/components/landing/BrainOSConsole";
import { ProductStory, StoryClose, StoryIntro } from "../experience/product-story";
import { Knowledge } from "../experience/products";
import { industries } from "@/app/landing/industries";

const industryExamples = industries.filter(
  ({ id }) => id === "auto-dealerships" || id === "architecture-firms" || id === "golf-courses",
);

export const metadata = pageMetadata("/brain-os");

export default function BrainOSPage() {
  return (
    <>
      <StructuredData graph={[brainOS, productPage("/brain-os", "/")]} />
      <ProductStory
        product="industry"
        title={["Seven industries.", "One console."]}
        description="Try AI workflow automation with fictional records. Trace a shipment, check the contract and find out what’s holding up payment."
        actions={
          <>
            <a className="btn" href="#workspace">
              Explore the console
            </a>
            <a className="story-link" href="#answers">
              Try a contract question
            </a>
            <a className="story-link" href="#workflows">
              View workflows
            </a>
          </>
        }
      >
        <section className="story-wrap story-section" id="workspace">
          <StoryIntro title="Industry console">
            <p>
              <strong>Start with a day in logistics.</strong> Open the load board to see active freight lanes on the
              map, or check what’s holding up settlement. Switch industries to explore a different team’s work.
            </p>
            <p className="source-line">
              The reference freight brokerage had no QuickBooks connection in September 2026. The demo also shows DAT and Samsara.
              The brokerage did not connect them. <GuideLink className="story-link" href="/integrations#freight">See documented connections</GuideLink>
            </p>
          </StoryIntro>
          <div className="industry-console" id="console-tool">
            <BrainOSConsole variant="full" />
          </div>
        </section>
        <section className="story-wrap story-section" id="workflows">
          <p className="story-eyebrow">Use cases</p>
          <h2>Workflows by industry</h2>
          <div className="story-trio">
            {industryExamples.map((industry, index) => {
              const Icon = [CarFront, DraftingCompass, Flag][index];
              return (
                <a key={industry.id} id={industry.id} href={"/use-cases#" + industry.id}>
                  <span className="workflow-label">
                    <Icon size={18} />
                    {industry.label}
                  </span>
                  <h3>{industry.title}</h3>
                  <p>{industry.copy}</p>
                </a>
              );
            })}
          </div>
          <nav className="actions" aria-label="brainOS resources">
            <GuideLink className="story-link" href="/use-cases#industries">All industries</GuideLink>
            <GuideLink className="story-link" href="/use-cases/freight-brokerage">AI for freight brokers</GuideLink>
            <a className="story-link" href="/brain-os/use-cases">Freight dispatch case study</a>
            <a className="story-link" href="/brain-os/technical">brainOS technical guide</a>
          </nav>
        </section>
        <Knowledge />
        <section className="story-wrap story-section" id="order-entry">
          <StoryIntro title="Can an AI agent update an order in my freight software?">
            <p>
              A brainOS agent can update an order if your connector supports the change and the user has permission.
              At one brokerage, a dispatcher sent a load sheet in Microsoft Teams and reviewed the draft there.
              A separate confirmation call saved the order in McLeod, where dispatch could check the pickup time.
            </p>
            <p>
              Start with a closed order. Compare the saved fields with the approved draft and time every correction.
              Check which actions your software supports before giving the agent write access.
            </p>
            <nav className="actions" aria-label="Plan an AI workflow">
              <GuideLink className="story-link" href="/guides/mcleod-order-entry">Follow an order</GuideLink>
              <GuideLink className="story-link" href="/compatibility">Check integrations</GuideLink>
              <GuideLink className="story-link" href="/tools/ai-agent-roi">Estimate ROI</GuideLink>
            </nav>
          </StoryIntro>
        </section>
        <StoryClose booking={commercialMeeting("/brain-os").href} title="Start with one workflow." />
      </ProductStory>
    </>
  );
}
