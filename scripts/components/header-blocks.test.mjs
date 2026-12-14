import assert from "node:assert/strict";
import { test } from "node:test";

import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

import SdkHeaderFour from "../../registry/blocks/base/header/header-four/header-four-ui-sdk.tsx";
import BaseHeaderFour from "../../registry/blocks/base/header/header-four/header-four.tsx";
import SdkHeader from "../../registry/blocks/base/header/header-one/header-one-ui-sdk.tsx";
import BaseHeader from "../../registry/blocks/base/header/header-one/header-one.tsx";
import SdkHeaderThree from "../../registry/blocks/base/header/header-three/header-three-ui-sdk.tsx";
import BaseHeaderThree from "../../registry/blocks/base/header/header-three/header-three.tsx";
import SdkHeaderTwo from "../../registry/blocks/base/header/header-two/header-two-ui-sdk.tsx";
import BaseHeaderTwo from "../../registry/blocks/base/header/header-two/header-two.tsx";

async function renderStep(action) {
  await act(async () => {
    action();
    await new Promise((resolve) => setTimeout(resolve, 45));
  });
}

for (const [family, Header] of [
  ["shadcn", BaseHeader],
  ["UI SDK", SdkHeader],
]) {
  test(`${family} Header One exposes the same destinations and closes its named mobile dialog`, async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    try {
      await renderStep(() =>
        root.render(
          createElement(Header, {
            links: [{ label: "Documentation", href: "#documentation" }],
          }),
        ),
      );
      assert.equal(
        host.querySelector("nav a").getAttribute("href"),
        "#documentation",
      );
      const logo = host.querySelector("header a svg");
      assert.equal(logo.getAttribute("viewBox"), "0 0 32 24");
      const trigger = host.querySelector(
        'button[aria-label="Open navigation"]',
      );
      trigger.focus();
      await renderStep(() => trigger.click());
      const dialog = document.querySelector('[role="dialog"]');
      assert.ok(dialog);
      assert.equal(
        document.getElementById(dialog.getAttribute("aria-labelledby"))
          .textContent,
        "Navigation",
      );
      assert.equal(
        dialog.querySelector("nav a").getAttribute("href"),
        "#documentation",
      );
      assert.ok(dialog.matches("[data-header-sheet][data-open]"));
      const close = [...dialog.querySelectorAll("button")].find(
        (button) => button.textContent.trim() === "Close",
      );
      assert.ok(close);
      await renderStep(() => close.click());
      assert.equal(document.querySelector('[role="dialog"]'), null);
      await renderStep(() => trigger.click());
      const destination = document.querySelector('[role="dialog"] nav a');
      destination.addEventListener("click", (event) => event.preventDefault(), {
        once: true,
      });
      await renderStep(() => destination.click());
      assert.equal(document.querySelector('[role="dialog"]'), null);
    } finally {
      await act(() => root.unmount());
      host.remove();
    }
  });
}

for (const [number, family, Header] of [
  ["Two", "shadcn", BaseHeaderTwo],
  ["Two", "UI SDK", SdkHeaderTwo],
  ["Three", "shadcn", BaseHeaderThree],
  ["Three", "UI SDK", SdkHeaderThree],
  ["Four", "shadcn", BaseHeaderFour],
  ["Four", "UI SDK", SdkHeaderFour],
]) {
  test(`${family} Header ${number} closes mobile navigation on Escape, selection and desktop resize`, async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const originalMatchMedia = window.matchMedia;
    let resize;
    window.matchMedia = (query) =>
      query === "(min-width: 64rem)"
        ? {
            matches: false,
            addEventListener: (_, listener) => {
              resize = listener;
            },
            removeEventListener: () => {
              resize = undefined;
            },
          }
        : originalMatchMedia(query);
    try {
      await renderStep(() => root.render(createElement(Header)));
      const logo = host.querySelector("header a svg");
      assert.equal(logo?.getAttribute("viewBox"), "0 0 32 24");
      const trigger = host.querySelector(
        'button[aria-label^="Open navigation"]',
      );
      assert.ok(trigger);
      const panel = document.getElementById(
        trigger.getAttribute("aria-controls"),
      );
      assert.ok(panel);
      await renderStep(() => trigger.click());
      assert.equal(trigger.getAttribute("aria-expanded"), "true");
      const group = panel.querySelector('button[aria-expanded="false"]');
      if (group) {
        const childPanel = document.getElementById(
          group.getAttribute("aria-controls"),
        );
        assert.ok(childPanel.hasAttribute("inert"));
        await renderStep(() => group.click());
        assert.equal(group.getAttribute("aria-expanded"), "true");
        assert.ok(!childPanel.hasAttribute("inert"));
      }
      await renderStep(() =>
        panel.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
        ),
      );
      assert.equal(trigger.getAttribute("aria-expanded"), "false");
      assert.equal(document.activeElement, trigger);
      await renderStep(() => trigger.click());
      const link = [...panel.querySelectorAll("a")].find(
        (link) => !link.closest("[inert], details:not([open])"),
      );
      assert.ok(link);
      link.addEventListener("click", (event) => event.preventDefault(), {
        once: true,
      });
      await renderStep(() => link.click());
      assert.equal(trigger.getAttribute("aria-expanded"), "false");

      await renderStep(() => trigger.click());
      await renderStep(() => resize({ matches: true }));
      assert.equal(trigger.getAttribute("aria-expanded"), "false");

      if (number !== "Two") {
        const desktopTrigger = host.querySelector(
          '[aria-label="Primary navigation"] button[aria-expanded="false"]',
        );
        assert.ok(desktopTrigger);
        desktopTrigger.focus();
        await renderStep(() => desktopTrigger.click());
        assert.equal(desktopTrigger.getAttribute("aria-expanded"), "true");
        const destination = number === "Three" ? "Dashboard" : "Cloud Hosting";
        const panelLink = [...document.querySelectorAll("a")].find((anchor) =>
          anchor.textContent.includes(destination),
        );
        assert.ok(panelLink);
        await renderStep(() =>
          desktopTrigger.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
          ),
        );
        assert.equal(desktopTrigger.getAttribute("aria-expanded"), "false");
      }

      await renderStep(() =>
        root.render(
          createElement(Header, {
            brand: { label: "Custom brand", href: "/brand" },
            logo: createElement("span", { "data-custom-logo": "" }, "CB"),
            links: [
              number === "Two"
                ? { label: "Documentation", href: "/docs" }
                : { name: "Documentation", href: "/docs" },
            ],
          }),
        ),
      );
      assert.equal(
        host.querySelector('a[href="/brand"] [data-custom-logo]')?.textContent,
        "CB",
      );
      assert.equal(
        host.querySelector('nav a[href="/docs"]')?.textContent.trim(),
        "Documentation",
      );
    } finally {
      await act(() => root.unmount());
      window.matchMedia = originalMatchMedia;
      host.remove();
    }
  });
}
