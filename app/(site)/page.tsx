import { pageMetadata } from "@/lib/seo";

import { PageData } from "@/components/seo/page-data";
import { Overview } from "@/components/site/overview";

export const metadata = pageMetadata("/", "A library of considered details");

export default function Home() {
  return (
    <>
      <PageData path="/" title="NavUI" />
      <Overview />
    </>
  );
}
