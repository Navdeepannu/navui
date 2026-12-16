import type {
  BreadcrumbList,
  CollectionPage,
  SoftwareSourceCode,
  TechArticle,
} from "schema-dts";

import { siteConfig, siteIdentity } from "@/config/site";
import { absoluteUrl, getPublicCatalog } from "@/lib/discovery";

import { JsonLd } from "./json-ld";

export function PageData({
  path,
  title,
  article = false,
}: {
  path: string;
  title: string;
  article?: boolean;
}) {
  const url = absoluteUrl(path.split("#")[0]);
  if (title === "NavUI library")
    title = path.split("/").at(-1)?.replaceAll("-", " ") ?? "NavUI";
  const items = getPublicCatalog().filter(
    (item) =>
      new URL(item.documentationUrl).origin +
        new URL(item.documentationUrl).pathname ===
        url ||
      (path !== "/" && item.documentationUrl.startsWith(`${url}/`)),
  );
  return (
    <>
      <JsonLd<BreadcrumbList>
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "NavUI",
              item: absoluteUrl("/"),
            },
            ...(path === "/"
              ? []
              : [
                  {
                    "@type": "ListItem" as const,
                    position: 2,
                    name: title,
                    item: url,
                  },
                ]),
          ],
        }}
      />
      {article ? (
        <JsonLd<TechArticle>
          data={{
            "@context": "https://schema.org",
            "@type": "TechArticle",
            headline: title,
            url,
            author: { "@id": siteIdentity.person },
          }}
        />
      ) : items.length > 0 ? (
        <JsonLd<CollectionPage>
          data={{
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: title,
            url,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: items.map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: item.title,
                url: item.documentationUrl,
              })),
            },
          }}
        />
      ) : null}
      {items
        .filter(
          (item) =>
            new URL(item.documentationUrl).origin +
              new URL(item.documentationUrl).pathname ===
            url,
        )
        .map((item) => (
          <JsonLd<SoftwareSourceCode>
            key={item.name}
            data={{
              "@context": "https://schema.org",
              "@type": "SoftwareSourceCode",
              "@id": `${item.registryUrl}#source`,
              name: item.title,
              description: item.description,
              url: item.documentationUrl,
              codeRepository: siteConfig.links.github,
              programmingLanguage: "TypeScript",
              runtimePlatform: "React",
              author: { "@id": siteIdentity.person },
              codeSampleType: "full",
            }}
          />
        ))}
    </>
  );
}
