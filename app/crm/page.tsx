import { commercialMeeting } from "@/app/book/commercial-meetings";
import { ProductStory, StoryClose, StoryIntro } from "@/app/experience/product-story";
import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import { AskRocky, FollowUp, UpNext } from "./previews";

export const metadata = pageMetadata("/crm");

export default function CrmPage() {
  return (
    <ProductStory
      product="crm"
      title={["AI-native CRM.", "From call to follow-up."]}
      description="Turn commitments from emails and meeting notes into suggested deal updates and follow-up drafts you can review."
      actions={
        <>
          <a className="btn" href="#example">Review a follow-up</a>
          <a className="story-link" href={commercialMeeting("/crm").href}>Book a demo</a>
        </>
      }
    >
      <section className="story-wrap story-section" id="example">
        <StoryIntro title="What did we promise on the call?">
          <p>
            <strong>Jules needs two quotes before Friday’s budget meeting.</strong> Follow the request
            from Tuesday’s call notes to a suggested deal update and a draft reply.
          </p>
        </StoryIntro>
        <FollowUp />
        <div className="story-pair">
          <article>
            <UpNext />
            <p className="story-eyebrow">Up next</p>
            <h3>See who’s waiting on you.</h3>
            <p>
              Find overdue tasks, unanswered emails, and suggested changes to your deals in one place.
              Switch to Meetings to see who’s joining and what’s on the agenda.
            </p>
          </article>
          <article>
            <AskRocky />
            <p className="story-eyebrow">Ask Rocky</p>
            <h3>Find the deals worth a call.</h3>
            <p>
              Ask Rocky, the CRM assistant, which deals have gone two weeks without contact
              or how much pipeline is open at each stage.
            </p>
          </article>
        </div>
      </section>
      <StoryClose booking={commercialMeeting("/crm").href} title="Walk through a deal with us." compare />
      <StructuredData graph={[productPage("/crm", "/crm")]} />
    </ProductStory>
  );
}
