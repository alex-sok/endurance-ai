import { commercialMeeting } from "@/app/book/commercial-meetings";
import { Frame } from "@/app/experience/frame";
import { GuideLink } from "@/app/guides/guide-link";
import { ArticleByline, ArticleData } from "@/app/structured-data";
import { LEARN_ARTICLES, getLearnArticle, learnCitations, learnPath } from "@/lib/learn-articles";
import { pageMetadata } from "@/lib/seo";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { LinkedText } from "../linked-text";
import styles from "../learn.module.css";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return LEARN_ARTICLES.map(({ slug }) => ({ slug }));
}

async function getArticle({ params }: Props) {
  const { slug } = await params;
  return getLearnArticle(slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  return pageMetadata(learnPath(await getArticle(props)));
}

export default async function LearnArticlePage(props: Props) {
  const article = await getArticle(props);
  const path = learnPath(article);
  const focus = commercialMeeting(path);
  return (
    <Frame current={path} focus={focus}>
      <ArticleData
        path={path}
        product={article.product}
        alsoAbout={"alsoAbout" in article ? article.alsoAbout : undefined}
        headline={article.hed}
        sources={learnCitations(article)}
      />
      <main id="main">
        <article>
          <header className={`wrap directory-intro ${styles.intro}`}>
            <nav className="eyebrow" aria-label="Breadcrumb">
              <GuideLink href="/learn">Learn</GuideLink> / <span aria-current="page">{article.kicker}</span>
            </nav>
            <h1>{article.hed}</h1>
            <p className="lead"><LinkedText text={article.dek} /></p>
            <ArticleByline path={path} />
            <p className={styles.pull}>{article.pull}</p>
          </header>
          <section className="wrap chapter ledger" id="essay">
            <div>
              <p className="eyebrow">{article.kicker}</p>
              <h2>Essay</h2>
            </div>
            <div className={`ledger-text ${styles.body}`}>
              {article.grafs.map((graf) => (
                <p key={graf}><LinkedText text={graf} /></p>
              ))}
              <p className={styles.close}><LinkedText text={article.close} /></p>
              <h3>Sources</h3>
              <ul className={styles.sources}>
                {article.sources.map(([label, href]) => (
                  <li key={href}>
                    <a href={href}>{label}<ArrowUpRight size={16} aria-hidden="true" /></a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <section className="wrap contact" id="contact">
            <div>
              <h2>Walk through the week, not the model card.</h2>
              <p className="lead">Bring the desk, the record, and the exception that still needs an owner.</p>
            </div>
            <div className="actions">
              <a className="btn" href={focus.href}>Book a walkthrough</a>
              <GuideLink className="btn ghost" href="/learn">All essays</GuideLink>
            </div>
          </section>
        </article>
      </main>
    </Frame>
  );
}
