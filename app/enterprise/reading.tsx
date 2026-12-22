import { evaluationMeeting } from "./evaluations";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import type { ReactNode } from "react";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Frame } from "@/app/experience/frame";
import { DirectoryIntro } from "@/app/experience/directory-intro";
import { ArticleByline, ArticleData } from "@/app/structured-data";
import ui from "@/app/evidence/pages.module.css";

// The technical documentation layout uses an inline outline here so it also
// works before hydration and stays in the reading order on narrow screens.
export function Reading({ path, title, lead, topics, sources, children, workflow }: {
  path: "/enterprise" | "/research/workflow-costs";
  title: string;
  lead: string;
  topics: Record<string, string>;
  sources: string[];
  children: ReactNode;
  workflow: string;
}) {
  const focus = commercialMeeting(path);
  return <Frame focus={focus} choices={path === "/enterprise" ? [evaluationMeeting("wholesale-match")] : undefined} current={path === "/enterprise" ? "/compare" : "/case-studies"}>
    <ArticleData path={path} product="/" headline={title} sources={sources}/>
    <main id="main" className={ui.page}>
      <article>
        <DirectoryIntro path={path}>
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
          <ArticleByline path={path}/>
          <nav className={ui.links} aria-label="On this page">
            {Object.entries(topics).map(([id, text]) => <a key={id} href={"#" + id}>{text}</a>)}
          </nav>
        </DirectoryIntro>
        <Layout height="auto" contentWidth={960} content={
          <LayoutContent isScrollable={false} padding={8}>
            <VStack gap={8}>{children}</VStack>
          </LayoutContent>
        }/>
        <section className="wrap contact">
          <VStack gap={2} hAlign="start">
            <h2>Bring one workflow.</h2>
            <p>Walk through the volume, exceptions and approval steps with Alex or Ramzy. Use a fictional example.</p>
          </VStack>
          <a className="btn" href={focus.href} data-workflow={workflow}>Book a 30-minute assessment</a>
        </section>
      </article>
    </main>
  </Frame>;
}

export function Chapter({ id, label, title, children, links }: {
  id: string; label: string; title: string; children: ReactNode; links: Record<string, string>;
}) {
  return <section id={id} aria-labelledby={id + "-title"}>
    <VStack gap={4}>
      <VStack gap={2}>
        <Text as="p" className="eyebrow">{label}</Text>
        <Heading level={2} id={id + "-title"}>{title}</Heading>
      </VStack>
      {children}
      <HStack wrap="wrap" gap={4}>
        {Object.entries(links).map(([href, name]) =>
          <a key={href} className="inline" href={href} download={href.startsWith("/resources/") || undefined}>{name}</a>)}
      </HStack>
    </VStack>
  </section>;
}

export function Copy({ children }: {children: ReactNode}) {
  return <Text as="p" display="block" size="lg">{children}</Text>;
}
