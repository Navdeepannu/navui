"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import type { AgentComponent } from "@ui-sdk/react/agent";

import {
  isPreviewAgentResponse,
  PREVIEW_AGENT_CHANNEL,
  type DemoCapabilities,
  type DemoCommand,
  type PreviewAgentRequest,
  type PreviewAgentResponse,
} from "./preview-agent-protocol";

type RequestBody<T> = T extends PreviewAgentRequest
  ? Omit<T, "channel" | "previewId" | "sessionId">
  : never;
type OperationRequest = RequestBody<
  Extract<PreviewAgentRequest, { type: "choices" | "action" }>
>;
type Operation = {
  resolve: (response: PreviewAgentResponse | null) => void;
  timer: ReturnType<typeof setTimeout>;
};
type AgentState = {
  previewId: string;
  status: "loading" | "live" | "error";
  snapshot: AgentComponent[];
  capabilities: DemoCapabilities;
  changed: Set<string>;
  message?: string;
};
export function changedSnapshotKeys(
  previous: AgentComponent[],
  next: AgentComponent[],
) {
  const before = new Map(previous.map((entry) => [entry.ref, entry]));
  return next.flatMap((entry) => {
    const old = before.get(entry.ref);
    return old
      ? Object.keys(entry)
          .filter(
            (key) => JSON.stringify(old[key]) !== JSON.stringify(entry[key]),
          )
          .map((key) => `${entry.ref}:${key}`)
      : [];
  });
}

export function usePreviewAgent(
  iframeRef: RefObject<HTMLIFrameElement | null>,
  previewId: string,
  active: boolean,
) {
  const [state, setState] = useState<AgentState>({
    previewId,
    status: "loading",
    snapshot: [],
    capabilities: {},
    changed: new Set(),
  });
  const transport = useRef<{
    send: (data: OperationRequest) => Promise<PreviewAgentResponse | null>;
    reconnect: () => void;
  } | null>(null);
  useEffect(() => {
    if (!active) return;
    const frame = iframeRef.current;
    if (!frame) return;
    let disposed = false;
    let sessionId = "";
    let environmentId: string | undefined;
    let sequence = -1;
    let previous: AgentComponent[] = [];
    const highlights = new Map<string, number>();
    const pending = new Map<string, Operation>();
    let connectionTimer: ReturnType<typeof setTimeout> | undefined;
    let highlightTimer: ReturnType<typeof setTimeout> | undefined;
    const post = (data: PreviewAgentRequest) => {
      if (frame.isConnected)
        frame.contentWindow?.postMessage(data, window.location.origin);
    };
    const identity = () =>
      ({ channel: PREVIEW_AGENT_CHANNEL, previewId, sessionId }) as const;
    function finishOperations() {
      for (const operation of pending.values()) {
        clearTimeout(operation.timer);
        operation.resolve(null);
      }
      pending.clear();
    }
    function start() {
      if (disposed) return;
      if (sessionId) post({ ...identity(), type: "disconnect" });
      finishOperations();
      clearTimeout(connectionTimer);
      clearTimeout(highlightTimer);
      highlights.clear();
      sessionId = crypto.randomUUID();
      environmentId = undefined;
      sequence = -1;
      previous = [];
      setState({
        previewId,
        status: "loading",
        snapshot: [],
        capabilities: {},
        changed: new Set(),
      });
      post({ ...identity(), type: "connect" });
      connectionTimer = setTimeout(
        () =>
          setState((current) => ({
            ...current,
            status: "error",
            message: "The preview has not connected. Reconnect after it loads.",
          })),
        5000,
      );
    }
    function expireHighlights() {
      const now = Date.now();
      for (const [key, expires] of highlights)
        if (expires <= now) highlights.delete(key);
      setState((current) => ({
        ...current,
        changed: new Set(highlights.keys()),
      }));
      if (highlights.size)
        highlightTimer = setTimeout(
          expireHighlights,
          Math.max(1, Math.min(...highlights.values()) - now),
        );
    }
    const listener = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== frame.contentWindow ||
        !isPreviewAgentResponse(event.data) ||
        event.data.previewId !== previewId
      )
        return;
      const data = event.data;
      if (data.type === "ready") {
        start();
        return;
      }
      if (
        data.sessionId !== sessionId ||
        (environmentId && data.environmentId !== environmentId)
      )
        return;
      environmentId ??= data.environmentId;
      if (data.type === "snapshot") {
        if (data.sequence <= sequence) return;
        clearTimeout(connectionTimer);
        sequence = data.sequence;
        const now = Date.now();
        for (const [key, expires] of highlights)
          if (expires <= now) highlights.delete(key);
        for (const key of changedSnapshotKeys(previous, data.snapshot))
          highlights.set(key, now + 1000);
        previous = data.snapshot;
        setState({
          previewId,
          status: "live",
          snapshot: data.snapshot,
          capabilities: data.capabilities,
          changed: new Set(highlights.keys()),
        });
        clearTimeout(highlightTimer);
        if (highlights.size)
          highlightTimer = setTimeout(
            expireHighlights,
            Math.max(1, Math.min(...highlights.values()) - now),
          );
      } else if (data.type === "error") {
        clearTimeout(connectionTimer);
        setState((current) => ({
          ...current,
          status: "error",
          capabilities: {},
          message: data.message,
        }));
      } else {
        const operation = pending.get(data.requestId);
        if (!operation) return;
        clearTimeout(operation.timer);
        pending.delete(data.requestId);
        operation.resolve(data);
      }
    };
    const send = (data: OperationRequest) =>
      new Promise<PreviewAgentResponse | null>((resolve) => {
        const timer = setTimeout(
          () => {
            pending.delete(data.requestId);
            setState((current) => ({
              ...current,
              status: "error",
              capabilities: {},
              message:
                "The preview did not respond. Reconnect to receive a fresh snapshot.",
            }));
            resolve(null);
          },
          data.type === "action" ? 15000 : 5000,
        );
        pending.set(data.requestId, { resolve, timer });
        post({ ...identity(), ...data });
      });
    transport.current = { send, reconnect: start };
    window.addEventListener("message", listener);
    frame.addEventListener("load", start);
    queueMicrotask(() => {
      if (!disposed) start();
    });
    return () => {
      disposed = true;
      post({ ...identity(), type: "disconnect" });
      finishOperations();
      clearTimeout(connectionTimer);
      clearTimeout(highlightTimer);
      window.removeEventListener("message", listener);
      frame.removeEventListener("load", start);
      transport.current = null;
    };
  }, [iframeRef, previewId, active]);
  const runAction = useCallback(async (ref: string, command: DemoCommand) => {
    const response = await transport.current?.send({
      type: "action",
      requestId: crypto.randomUUID(),
      ref,
      command,
    });
    return response?.type === "action-result"
      ? { ok: response.ok, message: response.message }
      : {
          ok: false,
          message:
            "The action was interrupted or timed out. Check the preview before retrying.",
        };
  }, []);
  const readChoices = useCallback(async (ref: string, text = "", from = 0) => {
    const response = await transport.current?.send({
      type: "choices",
      requestId: crypto.randomUUID(),
      ref,
      text,
      from,
    });
    return response?.type === "choices-result"
      ? response
      : {
          items: [],
          more: 0,
          message: "Choices could not be read. Try again.",
        };
  }, []);
  const reconnect = useCallback(() => transport.current?.reconnect(), []);
  return {
    ...state,
    ...(state.previewId !== previewId || !active
      ? { snapshot: [], capabilities: {}, status: "loading" as const }
      : {}),
    runAction,
    readChoices,
    reconnect,
  };
}
