import { foundingStory } from "@/lib/founders";

export function FoundingStoryText() {
  return <>
    <p>{foundingStory.opening} {foundingStory.projects}</p>
    <p>Getting AI to work in a demo is easy. Building production-ready AI systems for enterprises is hard.</p>
    <p><strong>{`That’s why we started Endurance AI Labs in ${foundingStory.year}.`}</strong></p>
  </>;
}
