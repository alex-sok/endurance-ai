import { GuideLink } from "@/app/guides/guide-link";
import { productPage, StructuredData } from "@/app/structured-data";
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
      <StructuredData graph={[productPage("/brain-os", "/")]} />
      <ProductStory
        product="industry"
        title={["Seven industries.", "One console."]}
        description="Find an answer in your company records, check the source and use it to review a shipment or a project budget. All records are fictional."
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
              DAT, Samsara and QuickBooks appear in the demo. The reference freight brokerage had no QuickBooks connection in September 2026.
              DAT and Samsara were also outside that deployment. <GuideLink className="story-link" href="/integrations">See documented connections</GuideLink>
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
        <StoryClose title="Start with one workflow." />
      </ProductStory>
    </>
  );
}
