import { commercialMeeting } from "@/app/book/commercial-meetings";
import { ProductStory, StoryClose, StoryIntro } from "@/app/experience/product-story";
import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import { HandoffReview, ScoutPlan, ShiftBrief } from "./previews";

export const metadata = pageMetadata("/looking-glass");

export default function LookingGlassPage() {
  return (
    <ProductStory
      product="looking-glass"
      title={["The outer-loop IDE", "for coding agents."]}
      description="Track Codex and Claude Code across repos. See what’s blocked, what’s still local, and which pull requests need your review."
      actions={
        <>
          <a className="btn" href="#example">Review a handoff</a>
          <a className="story-link" href={commercialMeeting("/looking-glass").href}>Book a demo</a>
        </>
      }
    >
      <section className="story-wrap story-section" id="example">
        <StoryIntro title="Which commit passed CI?">
          <p>
            <strong>Codex finished a fix for API timeouts.</strong> GitHub shows green checks on PR #184.
            Compare Sam’s local branch with the pull request before you accept the handoff.
          </p>
        </StoryIntro>
        <HandoffReview />
        <div className="story-pair">
          <article>
            <ShiftBrief />
            <p className="story-eyebrow">Shift brief</p>
            <h3>See where your agents need you.</h3>
            <p>
              Start with the handoffs, blocked builds, and agent questions waiting for you across repos.
              Switch to Watch to see where teammates’ branches touch the same files.
            </p>
          </article>
          <article>
            <ScoutPlan />
            <p className="story-eyebrow">Planning with Scout</p>
            <h3>Hand off the plan with the branch.</h3>
            <p>
              Ask Scout what could break and how to test it. Send a teammate the plan, branch name, and
              relevant files so they can pick up the work in Codex, Claude Code, Grok CLI, or Cursor.
            </p>
          </article>
        </div>
      </section>
      <StoryClose booking={commercialMeeting("/looking-glass").href} title="Walk through an agent handoff with us." compare />
      <StructuredData graph={[productPage("/looking-glass", "/looking-glass")]} />
    </ProductStory>
  );
}
