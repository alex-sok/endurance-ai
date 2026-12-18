import { pageMetadata } from "@/lib/seo";
import { sections, sectors } from "@/lib/industry-pages";
import { IndustryGuide } from "@/app/industry-resources/guide";
import { findGuide, type DetailProps } from "@/app/industry-resources/routing";

export const dynamicParams = false;

export function generateStaticParams() {
  return sectors.flatMap(({ slug: industry, topics }) => sections.flatMap(section =>
    topics.map(({ slug }) => ({ industry, section, slug }))));
}

export async function generateMetadata(props: DetailProps) {
  return pageMetadata((await findGuide(props)).path);
}

export default async function Guide(props: DetailProps) {
  return <IndustryGuide {...await findGuide(props)}/>;
}
