import { ResourceDirectory } from "@/app/buyer-resources/directory";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/integrations");

export default function Page() {
  return <ResourceDirectory group="/integrations"/>;
}
