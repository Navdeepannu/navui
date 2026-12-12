"use client";

import { useEffect } from "react";
import { createAgent } from "@ui-sdk/react/agent";

import {
  allowedDemoActions,
  belongsToDemo,
  canReadDemoChoices,
  permitsAgentAction,
  validCommandFor,
} from "./preview-agent-policy";
import {
  isPreviewAgentRequest,
  PREVIEW_AGENT_CHANNEL,
  type PreviewAgentRequest,
  type PreviewAgentResponse,
} from "./preview-agent-protocol";

export function createPreviewAgentEnvironment(host: Window = window) {
  let scope: HTMLElement | null = null;
  const sdk = createAgent({
    allow: (step) => permitsAgentAction(step, sdk.snapshot(), scope),
  });
  const environmentId = crypto.randomUUID();
  const snapshot = () => {
    const root = scope;
    return root
      ? sdk.snapshot().filter((entry) => belongsToDemo(entry, root))
      : [];
  };
  let detach: (() => void) | undefined;

  function attach(previewId: string, root: HTMLElement) {
    detach?.();
    scope = root;
    let connection:
      | {
          sessionId: string;
          stop: () => void;
          abort: AbortController;
          busy: boolean;
        }
      | undefined;
    let sequence = 0;
    let lastSnapshot = "";
    let scheduled: ReturnType<typeof setTimeout> | undefined;
    const post = (data: PreviewAgentResponse) =>
      host.parent.postMessage(data, host.location.origin);
    const identity = (sessionId: string) =>
      ({
        channel: PREVIEW_AGENT_CHANNEL,
        previewId,
        environmentId,
        sessionId,
      }) as const;
    function publish(force = false) {
      if (!connection) return;
      try {
        const entries = snapshot();
        const capabilities = Object.fromEntries(
          entries.map((entry) => [entry.ref, allowedDemoActions(entry, root)]),
        );
        const serialized = JSON.stringify([entries, capabilities]);
        if (!force && serialized === lastSnapshot) return;
        lastSnapshot = serialized;
        post({
          ...identity(connection.sessionId),
          type: "snapshot",
          sequence: sequence++,
          snapshot: entries,
          capabilities,
        });
      } catch {
        post({
          ...identity(connection.sessionId),
          type: "error",
          message: "The SDK snapshot is unavailable. Reconnect to try again.",
        });
      }
    }
    function schedule() {
      if (!connection || scheduled !== undefined) return;
      scheduled = setTimeout(() => {
        scheduled = undefined;
        publish();
      }, 24);
    }
    function stop() {
      connection?.abort.abort();
      connection?.stop();
      connection = undefined;
      clearTimeout(scheduled);
      scheduled = undefined;
    }
    function connect(sessionId: string) {
      stop();
      sequence = 0;
      lastSnapshot = "";
      const unsubscribe = sdk.subscribe(schedule);
      const observer = new MutationObserver(schedule);
      // DOM changes cover SDK pending state, mounting, and controlled values after callbacks settle.
      observer.observe(root.ownerDocument.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: [
          "class",
          "hidden",
          "inert",
          "value",
          "checked",
          "disabled",
          "readonly",
          "aria-busy",
          "aria-invalid",
          "aria-disabled",
          "aria-expanded",
          "aria-checked",
          "aria-label",
          "aria-labelledby",
          "aria-describedby",
          "data-disabled",
          "data-readonly",
          "data-required",
          "data-invalid",
          "aria-readonly",
          "aria-hidden",
          "type",
          "autocomplete",
          "data-open",
          "data-closed",
          "data-pending",
          "data-selected",
          "data-checked",
          "data-agent-hidden",
          "data-agent-secret",
          "data-agent-confirm",
          "data-navui-agent-press",
        ],
      });
      for (const event of ["input", "change", "reset"])
        host.document.addEventListener(event, schedule, true);
      connection = {
        sessionId,
        abort: new AbortController(),
        busy: false,
        stop: () => {
          unsubscribe();
          observer.disconnect();
          for (const event of ["input", "change", "reset"])
            host.document.removeEventListener(event, schedule, true);
        },
      };
      publish(true);
    }
    async function request(data: PreviewAgentRequest) {
      if (data.type === "connect") {
        connect(data.sessionId);
        return;
      }
      const current = connection;
      if (!current || current.sessionId !== data.sessionId) return;
      if (data.type === "disconnect") {
        stop();
        return;
      }
      if (data.type === "refresh") {
        publish(true);
        return;
      }
      if (data.type !== "choices" && data.type !== "action") return;
      const entry = snapshot().find((entry) => entry.ref === data.ref);
      if (data.type === "choices") {
        if (!entry || !canReadDemoChoices(entry, root)) {
          post({
            ...identity(data.sessionId),
            type: "choices-result",
            requestId: data.requestId,
            ref: data.ref,
            items: [],
            more: 0,
            message: "Choices are unavailable for this component.",
          });
          return;
        }
        try {
          const result = await sdk.query({
            within: data.ref,
            text: data.text || undefined,
            from: data.from,
          });
          if (connection !== current) return;
          const match = Array.isArray(result)
            ? result.find((item) => item.ref === data.ref)
            : undefined;
          post({
            ...identity(data.sessionId),
            type: "choices-result",
            requestId: data.requestId,
            ref: data.ref,
            items: match?.items ?? [],
            more: match?.more ?? 0,
            message: !Array.isArray(result)
              ? result.error
              : typeof match?.note === "string"
                ? match.note
                : undefined,
          });
        } catch {
          if (connection === current)
            post({
              ...identity(data.sessionId),
              type: "choices-result",
              requestId: data.requestId,
              ref: data.ref,
              items: [],
              more: 0,
              message: "The SDK could not read these choices.",
            });
        }
        return;
      }
      const reply = (ok: boolean, message: string) => {
        if (connection === current)
          post({
            ...identity(data.sessionId),
            type: "action-result",
            requestId: data.requestId,
            ok,
            message,
          });
      };
      if (
        !entry ||
        !allowedDemoActions(entry, root).includes(data.command.action) ||
        !validCommandFor(entry, data.command)
      ) {
        reply(false, "This action is unavailable or requires confirmation.");
        return;
      }
      if (current.busy) {
        reply(false, "Wait for the current action to finish.");
        return;
      }
      current.busy = true;
      try {
        const args = "value" in data.command ? [data.command.value] : [];
        const result = await sdk.act(
          { steps: [{ ref: data.ref, action: data.command.action, args }] },
          { signal: current.abort.signal },
        );
        reply(result.ok, result.error?.message ?? "Action completed.");
      } catch {
        reply(false, "The demonstration action could not complete.");
      } finally {
        current.busy = false;
        if (connection === current) publish();
      }
    }
    const listener = (event: MessageEvent) => {
      if (
        host.parent === host ||
        event.source !== host.parent ||
        event.origin !== host.location.origin ||
        !isPreviewAgentRequest(event.data) ||
        event.data.previewId !== previewId
      )
        return;
      void request(event.data);
    };
    const pagehide = () => {
      if (connection)
        post({
          ...identity(connection.sessionId),
          type: "error",
          message: "The preview left the page. Reconnect after it loads.",
        });
      stop();
    };
    host.addEventListener("message", listener);
    host.addEventListener("pagehide", pagehide);
    if (host.parent !== host)
      post({
        channel: PREVIEW_AGENT_CHANNEL,
        type: "ready",
        previewId,
        environmentId,
      });
    const cleanup = () => {
      stop();
      scope = null;
      host.removeEventListener("message", listener);
      host.removeEventListener("pagehide", pagehide);
      if (detach === cleanup) detach = undefined;
    };
    detach = cleanup;
    return cleanup;
  }
  return { attach };
}

let environment: ReturnType<typeof createPreviewAgentEnvironment> | undefined;
export function PreviewAgentBridge({ previewId }: { previewId: string }) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-navui-agent-demo]");
    if (!root) return;
    environment ??= createPreviewAgentEnvironment();
    return environment.attach(previewId, root);
  }, [previewId]);
  return null;
}
