import { ResourceArticle, resourceMetadata, slugs, type PageProps } from "@/app/buyer-resources/article";

const group = "/integrations";
export const dynamicParams = false;

export function generateStaticParams() {
  return slugs(group);
}

export function generateMetadata(props: PageProps) {
  return resourceMetadata(group, props);
}

export default function Page(props: PageProps) {
  return <ResourceArticle group={group} page={props}/>;
}
