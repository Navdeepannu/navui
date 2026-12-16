import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { GET as getItem } from "../../app/api/catalog/[name]/route.ts";
import { GET } from "../../app/api/catalog/route.ts";
import robots from "../../app/robots.ts";
import sitemap from "../../app/sitemap.ts";
import { JsonLd } from "../../components/seo/json-ld.tsx";
import { getPublicCatalog as buildCatalog } from "../../lib/discovery-build.ts";
import { getPublicCatalog, searchCatalog } from "../../lib/discovery.ts";
import { pageMetadata } from "../../lib/seo.ts";

test("discovery is unique, public, installable and generated from the canonical catalog", () => {
  const items = getPublicCatalog();
  assert.equal(new Set(items.map((item) => item.name)).size, items.length);
  assert.ok(items.length > 20);
  assert.deepEqual(items, buildCatalog());
  for (const item of items) {
    assert.notEqual(item.designSystem, "pro");
    assert.doesNotMatch(
      item.name,
      /ai-review-workspace|reasoning-trail|segment-spotlight/,
    );
    assert.ok(existsSync(`public/r/${item.name}.json`));
    assert.ok(existsSync(`public/docs/${item.name}.md`));
    assert.equal(new URL(item.registryUrl).origin, "https://navui.dev");
  }
  assert.deepEqual(
    JSON.parse(readFileSync("public/catalog.json", "utf8")).items,
    items,
  );
  assert.ok(
    searchCatalog(new URLSearchParams("q=magnetic")).some(
      (item) => item.name === "magnetic-button",
    ),
  );
  assert.equal(
    searchCatalog(new URLSearchParams("designSystem=pro")).length,
    0,
  );
});
test("catalog endpoints return JSON and deny unknown or archived entries", async () => {
  const response = GET(new Request("https://navui.dev/api/catalog?q=magnetic"));
  assert.match(response.headers.get("content-type"), /application\/json/);
  assert.equal((await response.json()).total, 1);
  for (const name of ["missing", "ai-review-workspace"])
    assert.equal(
      (
        await getItem(new Request("https://navui.dev"), {
          params: Promise.resolve({ name }),
        })
      ).status,
      404,
    );
});
test("canonical metadata and sitemap exclude preview and duplicate fragments", () => {
  assert.equal(
    pageMetadata("/components/magnetic-button", "Magnetic Button").alternates
      .canonical,
    "https://navui.dev/components/magnetic-button",
  );
  const entries = sitemap();
  assert.equal(new Set(entries.map((entry) => entry.url)).size, entries.length);
  assert.ok(
    entries.every(
      (entry) => !entry.url.includes("/preview/") && !entry.url.includes("#"),
    ),
  );
  assert.ok(entries.some((entry) => entry.url.endsWith("/docs/agents")));
});
test("JSON-LD safely serializes script boundaries and training policy leaves search accessible", () => {
  const html = renderToStaticMarkup(
    createElement(JsonLd, {
      data: {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "</script><script>bad()</script>",
      },
    }),
  );
  assert.ok(html.includes("\\u003c/script>"));
  const before = process.env.NAVUI_ALLOW_AI_TRAINING;
  try {
    process.env.NAVUI_ALLOW_AI_TRAINING = "false";
    const rules = robots().rules;
    assert.equal(rules.at(-1).disallow, "/");
    assert.equal(rules[1].allow, "/");
  } finally {
    if (before === undefined) delete process.env.NAVUI_ALLOW_AI_TRAINING;
    else process.env.NAVUI_ALLOW_AI_TRAINING = before;
  }
});
