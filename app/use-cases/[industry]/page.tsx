import { pageMetadata } from "@/lib/seo";
import { hubPath, sectors } from "@/lib/industry-pages";
import { IndustryHub } from "@/app/industry-resources/hub";
import { findSector } from "@/app/industry-resources/routing";

export const dynamicParams = false;

type Props = { params: Promise<{ industry: string }> };

export function generateStaticParams() {
  return sectors.map(({ slug }) => ({ industry: slug }));
}

export async function generateMetadata({ params }: Props) {
  return pageMetadata(hubPath(findSector((await params).industry)));
}

export default async function Industry({ params }: Props) {
  return <IndustryHub sector={findSector((await params).industry)}/>;
}
