import { commercialMeeting } from "@/app/book/commercial-meetings";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { ArticleByline, ArticleData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import { walkthroughNames, walkthroughs, walkthroughPath, walkthroughImage } from "@/lib/walkthroughs";
import styles from "../walkthrough.module.css";

export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return walkthroughNames.map(slug => ({slug}));
}
function findSlug(value: string) {
  return walkthroughNames.find(s => s === value) ?? notFound();
}

export async function generateMetadata({params}: Props) {
  return pageMetadata(walkthroughPath(findSlug((await params).slug)));
}

export default async function WalkthroughPage({params}: Props) {
  const slug = findSlug((await params).slug);
  const path = walkthroughPath(slug);
  const guide = walkthroughs[slug];
  return <Frame current="/demos" focus={commercialMeeting(path)}>
    <ArticleData path={path} headline={guide.title} product="/" sources={["/demos", guide.next]}/>
    <main id="main" className={styles.article}>
      <article>
        <header className="wrap directory-intro">
          <a className="eyebrow" href="/demos"><ArrowLeft size={15}/> Demos · {guide.name}</a>
          <h1>{guide.title}</h1>
          <p className="lead">{guide.lead}</p>
          <ArticleByline path={path}/>
          <div className="actions">
            <button className="btn" data-demo={guide.key} data-page={guide.task}>Open workspace</button>
            <a className="inline" href={path + "/transcript"} download><Download size={16}/>Text transcript</a>
          </div>
        </header>
        <div className="wrap" id="transcript">
          {guide.steps.map(([title, body, caption], index) => {
            const src = walkthroughImage(slug, index + 1);
            return <section key={title} className={styles.step}>
              <div>
                <p className="eyebrow">Step 0{index + 1} · Fictional records</p>
                <h2>{title}</h2>
                <p>{body}</p>
              </div>
              <figure>
                <a href={src} target="_blank" rel="noopener" aria-label={"Open full-size screenshot in new tab · " + title}>
                  <Image src={src} width={1440} height={930} alt={caption} unoptimized/>
                  <span>Enlarge <ArrowUpRight size={14}/></span>
                </a>
                <figcaption>{caption}</figcaption>
              </figure>
            </section>;
          })}
        </div>
        <section className="wrap chapter ledger">
          <h2>What happens next?</h2>
          <div className="ledger-text">
            <p>{guide.decision}</p>
            <p>The demo uses fictional records. Changes stay in the sample workspace.</p>
            <a className="inline" href={guide.next}>{guide.nextLabel}<ArrowUpRight size={17}/></a>
          </div>
        </section>
      </article>
      <section className="wrap contact">
        <h2>Try a workflow with your team.</h2>
        <a className="btn" href={commercialMeeting(path).href} data-workflow={guide.name}>Book a walkthrough</a>
      </section>
    </main>
  </Frame>;
}
