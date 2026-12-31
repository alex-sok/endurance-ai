import { foundingStory } from "@/lib/founders";

export function FoundingStoryText() {
  return <>
    <p>{foundingStory.opening} {foundingStory.projects}</p>
    <p>Getting an AI to work in a demo was easy, building production ready systems for enterprise is the hard part.</p>
    <p><strong>In {foundingStory.year}, we started Endurance AI Labs to solve that problem together.</strong></p>
  </>;
}
