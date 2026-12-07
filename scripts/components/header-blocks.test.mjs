import assert from "node:assert/strict";
import { test } from "node:test";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import BaseHeader from "../../registry/blocks/base/header/header-one/header-one.tsx";
import SdkHeader from "../../registry/blocks/base/header/header-one/header-one-ui-sdk.tsx";

async function renderStep(action) {
  await act(async () => {
    action();
    await new Promise(resolve => setTimeout(resolve, 45));
  });
}

for (const [family, Header] of [["shadcn", BaseHeader], ["UI SDK", SdkHeader]]) {
  test(`${family} Header One exposes the same destinations and closes its named mobile dialog`, async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    try {
      await renderStep(() => root.render(createElement(Header, {
        links: [{ label: "Documentation", href: "#documentation" }],
      })));
      assert.equal(host.querySelector("nav a").getAttribute("href"), "#documentation");
      const trigger = host.querySelector('button[aria-label="Open navigation"]');
      trigger.focus();
      await renderStep(() => trigger.click());
      const dialog = document.querySelector('[role="dialog"]');
      assert.ok(dialog);
      assert.equal(document.getElementById(dialog.getAttribute("aria-labelledby")).textContent, "Navigation");
      assert.equal(dialog.querySelector("nav a").getAttribute("href"), "#documentation");
      await renderStep(() => dialog.querySelector('button[aria-label="Close navigation"]').click());
      assert.equal(document.querySelector('[role="dialog"]'), null);
      await renderStep(() => trigger.click());
      const destination = document.querySelector('[role="dialog"] nav a');
      destination.addEventListener("click", event => event.preventDefault(), { once: true });
      await renderStep(() => destination.click());
      assert.equal(document.querySelector('[role="dialog"]'), null);
    } finally {
      await act(() => root.unmount());
      host.remove();
    }
  });
}
