import { notFound } from "next/navigation";
import { sectors, sections, topicPath } from "@/lib/industry-pages";

export function findSector(slug: string) {
  return sectors.find(s => s.slug === slug) ?? notFound();
}

export type DetailProps = { params: Promise<{ industry: string; section: string; slug: string }> };

export async function findGuide(props: DetailProps) {
  const params = await props.params;
  const sector = findSector(params.industry);
  const section = sections.find(item => item === params.section);
  const topic = sector.topics.find(item => item.slug === params.slug);
  if (!topic || !section) notFound();
  return { sector, section, topic, path: topicPath(sector, section, topic) };
}
