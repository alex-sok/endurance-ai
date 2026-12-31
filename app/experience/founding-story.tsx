import { foundingStory } from "@/lib/founders";

export function FoundingStoryText() {
  return <>
    <p>{foundingStory.opening} {foundingStory.projects}</p>
    <p>Getting AI to work in a demo was easy. Building production-ready AI systems for enterprises is the hard part.</p>
    <p><strong>In {foundingStory.year}, we started Endurance AI Labs to solve that problem together.</strong></p>
  </>;
}
