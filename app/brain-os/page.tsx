import type { Metadata } from "next";
import { BrainOSConsole } from "@/components/landing/BrainOSConsole";
import { Frame, EndSection } from "../experience/frame";
import { industries } from "@/app/landing/industries";
const industryExamples = industries.filter(({ id }) => id === "auto-dealerships" || id === "architecture-firms" || id === "golf-courses");

export const metadata: Metadata = {
  title: "Brain OS — Endurance AI Labs",
  description:
    "Explore Brain OS workflows and specialized products for golf courses, auto dealerships, architecture firms, and more.",
};

export default function BrainOSPage() {
  return <Frame current="/brain-os">
    <main id="main">
      <section className="wrap directory-intro">
        <p className="eyebrow">Brain OS</p>
        <h1>Industry console</h1>
        <p className="lead">Switch industries to see the numbers, tools, and decisions behind a working day. All records are fictional.</p>
      </section>
      <div className="wrap industry-console" id="console-tool">
        <BrainOSConsole variant="full"/>
      </div>
      <section className="wrap chapter demo-extras">
        <h2>Workflows by industry</h2>
        <div className="demo-links">{industryExamples.map(i=>
          <a key={i.id} id={i.id} href={"/use-cases#"+i.id}><strong>{i.label}</strong><span>{i.copy}</span></a>
        )}</div>
        <a className="inline" href="/use-cases">All industries</a>
      </section>
      <EndSection/>
    </main>
  </Frame>;
}
