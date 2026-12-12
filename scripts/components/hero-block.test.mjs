import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import Hero from "../../registry/blocks/base/hero/hero-section-one/hero-section-one.tsx";

function render(props) {
  const surface = document.createElement("div");
  surface.innerHTML = renderToStaticMarkup(h(Hero, props));
  return surface;
}

test("Hero One exposes a named section and a native action with a real preview destination", () => {
  const surface = render({});
  const section = surface.querySelector("section");
  assert.equal(
    section.querySelector("h1").id,
    section.getAttribute("aria-labelledby"),
  );
  const action = section.querySelector("a");
  const destination = [...section.querySelectorAll("[id]")].find(
    (node) => "#" + node.id === action.getAttribute("href"),
  );
  assert.ok(destination.querySelector("figure"));
  assert.equal(destination.tabIndex, -1);
  assert.equal(section.querySelector("form, button"), null);
});

test("consumers can replace copy, hide the preview, and supply their own destinations", () => {
  const surface = render({
    heading: "Hand off the launch",
    eyebrow: null,
    primaryAction: { label: "Read the brief", href: "/brief" },
    secondaryAction: { label: "Contact sales", href: "/contact" },
    preview: null,
  });
  assert.equal(surface.querySelector("h1").textContent, "Hand off the launch");
  assert.deepEqual(
    [...surface.querySelectorAll("a")].map((link) => link.getAttribute("href")),
    ["/brief", "/contact"],
  );
  assert.equal(surface.querySelector("figure"), null);
  assert.ok(!surface.textContent.includes("Team workspace"));
});
