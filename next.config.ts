import type { NextConfig } from "next";

import {
  resolveBlockDistribution,
  resolveIllustrationDistribution,
} from "./registry/block-distribution";
import { blockImplementations, retiredComponents } from "./registry/catalog";
import { illustrationCatalog } from "./registry/illustration-catalog";
import { pageCatalog } from "./registry/page-catalog";

const blockSourceFiles = [
  ...new Set(
    blockImplementations
      .filter((block) => block.status === "published")
      .flatMap((block) =>
        resolveBlockDistribution(block).files.map((file) => file.source),
      ),
  ),
];

const illustrationSourceFiles = [
  ...new Set(
    illustrationCatalog
      .filter((item) => item.status === "published")
      .flatMap((item) =>
        resolveIllustrationDistribution(item).files.map((file) => file.source),
      ),
  ),
];

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/illustrations/*": illustrationSourceFiles,
    "/illustrations/*/source": illustrationSourceFiles,
    "/pages/*/*": pageCatalog.flatMap((page) =>
      resolveBlockDistribution(page).files.map((file) => file.source),
    ),
    "/blocks/*/*": blockSourceFiles,
    "/blocks/*/*/*": blockSourceFiles,
  },
  async headers() {
    return [
      {
        source: "/docs/:name.md",
        headers: [
          { key: "Content-Type", value: "text/markdown; charset=utf-8" },
          { key: "X-Robots-Tag", value: "noindex" },
          { key: "Cache-Control", value: "public, max-age=300, s-maxage=3600" },
        ],
      },
      {
        source: "/r/:name.json",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Cache-Control", value: "public, max-age=300, s-maxage=3600" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/blocks/base/customer-story",
        destination: "/pages/customer-stories",
        permanent: true,
      },
      ...[
        "customer-story-one",
        "customer-story-two",
        "release-handoff-story",
      ].flatMap((slug) => [
        {
          source: `/blocks/base/customer-story/${slug}.md`,
          destination: "/pages/customer-stories/customer-story-one/source",
          permanent: true,
        },
        {
          source: `/blocks/base/customer-story/${slug}`,
          destination: "/pages/customer-stories/customer-story-one",
          permanent: true,
        },
        {
          source: `/preview/base/${slug}`,
          destination: "/preview/pages/base/customer-story-one",
          permanent: true,
        },
      ]),
      ...retiredComponents.flatMap((item) =>
        "replacement" in item
          ? [
              {
                source: `/components/${item.slug}`,
                destination: `/components/${item.replacement}`,
                permanent: true,
              },
              {
                source: `/preview/components/${item.slug}`,
                destination: `/preview/components/${item.replacement}`,
                permanent: true,
              },
            ]
          : [],
      ),
      {
        source: "/blocks/iris/:path*",
        destination: "/blocks/base/:path*",
        permanent: true,
      },
      {
        source: "/preview/:system(iris|pro)/:slug",
        destination: "/preview/base/:slug",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "p1r7j2dwef.ufs.sh",
      },
    ],
  },
};

export default nextConfig;
