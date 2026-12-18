import { ResourceDirectory } from "@/app/buyer-resources/directory";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/compare");

export default function Page() {
  return <ResourceDirectory group="/compare"/>;
}
