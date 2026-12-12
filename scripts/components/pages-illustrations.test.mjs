import assert from "node:assert/strict";
import { register } from "node:module";
import test from "node:test";

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import config from "../../next.config.ts";
import { BrandConnection } from "../../registry/illustrations/brand-connection.tsx";
import { ConnectionKnot } from "../../registry/illustrations/connection-knot.tsx";
import CustomerStoryOne from "../../registry/pages/base/customer-stories/customer-story-one.tsx";
import CustomersOne from "../../registry/pages/base/customers/customers-one.tsx";
import LegalOne from "../../registry/pages/base/privacy-policy/legal-one.tsx";
import SecurityOne from "../../registry/pages/base/security/security-one.tsx";

const render = (component, props) =>
  new DOMParser().parseFromString(
    renderToStaticMarkup(React.createElement(component, props)),
    "text/html",
  );

test("ConnectionKnot scopes all SVG definitions per instance and forwards customization", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      React.Fragment,
      null,
      React.createElement(ConnectionKnot, {
        title: "A connection",
        width: 320,
        strokeWidth: 2,
      }),
      React.createElement(ConnectionKnot),
    ),
  );
  const doc = new DOMParser().parseFromString(html, "text/html");
  const ids = [...doc.querySelectorAll("[id]")].map((node) => node.id);
  assert.equal(ids.length, 6);
  assert.equal(new Set(ids).size, ids.length);
  for (const node of doc.querySelectorAll("[stroke], [fill], [filter]"))
    for (const value of node
      .getAttributeNames()
      .map((name) => node.getAttribute(name))) {
      const match = value.match(/^url\(#(.+)\)$/);
      if (match) assert.ok(ids.includes(match[1]));
    }
  assert.equal(doc.querySelector("svg").getAttribute("width"), "320");
  assert.ok(doc.querySelector('g[stroke-width="2"]'));
  assert.equal(doc.querySelector("title").textContent, "A connection");
  assert.equal(
    doc.querySelectorAll("svg")[1].getAttribute("aria-hidden"),
    "true",
  );
});

test("BrandConnection supports custom logos, accessible names and dimensions", () => {
  const doc = render(BrandConnection, {
    productLogo: "Product logo",
    customerLogo: "Customer logo",
    productName: "Product",
    customerName: "Customer",
    width: 400,
    height: 180,
    className: "custom-composition",
  });
  const image = doc.querySelector('[role="img"]');
  assert.equal(image.getAttribute("aria-label"), "Product and Customer");
  assert.match(image.getAttribute("style"), /width:400px;height:180px/);
  assert.match(image.className, /custom-composition/);
  assert.match(image.textContent, /Product logo/);
});

test("editorial pages preserve article anchors and allow custom legal content", () => {
  const story = render(CustomerStoryOne);
  assert.match(story.body.textContent, /3,000\+/);
  assert.ok(
    story.querySelector('a[href="https://linear.app/customers/openai"]'),
  );
  for (const anchor of story.querySelectorAll('nav a[href^="#"]'))
    assert.ok(story.getElementById(anchor.hash.slice(1)));
  const legal = render(LegalOne, {
    title: "Terms and conditions",
    updatedAt: "2027-01-01",
    sections: [{ id: "scope", title: "Scope", content: "Custom terms." }],
  });
  assert.equal(legal.querySelector("h1").textContent, "Terms and conditions");
  assert.equal(legal.querySelector("time").textContent, "2027-01-01");
  assert.ok(legal.querySelector('a[href="#scope"]'));
  assert.match(legal.getElementById("scope").textContent, /Custom terms/);
});

test("security and directory defaults label illustrative content and handle empty data", () => {
  const security = render(SecurityOne);
  assert.match(security.body.textContent, /No certifications are asserted/);
  assert.match(security.body.textContent, /Identity and access management/);
  assert.ok(!security.querySelector('a[href="#"]'));
  const customers = render(CustomersOne, { stories: [], customers: [] });
  assert.match(customers.body.textContent, /No customers listed/);
  assert.match(
    customers.body.textContent,
    /does not imply a customer relationship/,
  );
});

test("old customer story preview and category routes redirect into Pages", async () => {
  const redirects = await config.redirects();
  for (const source of [
    "/blocks/base/customer-story",
    "/preview/base/customer-story-one",
    "/preview/base/release-handoff-story",
    "/blocks/base/customer-story/release-handoff-story.md",
  ]) {
    const redirect = redirects.find((item) => item.source === source);
    assert.ok(redirect, source);
    assert.equal(redirect.permanent, true);
    assert.match(redirect.destination, /\/pages\//);
  }
});

test("page Markdown includes the installable source closure and rejects unknown pages", async () => {
  register(
    `data:text/javascript,${encodeURIComponent('export async function resolve(specifier, context, next) { if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true }; return next(specifier, context); }')}`,
  );
  const { GET: getPageMarkdown } =
    await import("../../app/(site)/pages/[category]/[slug]/source/route.ts");
  const response = await getPageMarkdown(
    new Request(
      "https://navui.dev/pages/customer-stories/customer-story-one/source",
    ),
    {
      params: Promise.resolve({
        category: "customer-stories",
        slug: "customer-story-one",
      }),
    },
  );
  assert.equal(response.status, 200);
  assert.match(response.headers.get("Content-Type"), /text\/markdown/);
  const markdown = await response.text();
  assert.match(markdown, /@navui\/base-page-customer-story-one/);
  assert.match(markdown, /components\/illustrations\/brand-connection\.tsx/);
  assert.match(markdown, /components\/illustrations\/connection-knot\.tsx/);
  assert.match(markdown, /components\/ui\/svgs\/openai\.tsx/);
  const missing = await getPageMarkdown(
    new Request("https://navui.dev/pages/customers/missing/source"),
    { params: Promise.resolve({ category: "customers", slug: "missing" }) },
  );
  assert.equal(missing.status, 404);
});
