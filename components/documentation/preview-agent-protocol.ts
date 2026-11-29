import type { AgentComponent } from "@ui-sdk/react/agent";

export const PREVIEW_AGENT_CHANNEL = "navui-preview-agent-v2";
export const demoActions = [
  "setValue",
  "clear",
  "setChecked",
  "setOpen",
  "press",
] as const;
export type DemoAction = (typeof demoActions)[number];
export type DemoCommand =
  | { action: "setValue"; value: string | string[] }
  | { action: "setChecked" | "setOpen"; value: boolean }
  | { action: "clear" | "press" };
export type AgentChoice = { value: string; label: string };
export type DemoCapabilities = Record<string, DemoAction[]>;

type Identity = {
  channel: typeof PREVIEW_AGENT_CHANNEL;
  previewId: string;
  sessionId: string;
};
export type PreviewAgentRequest = Identity &
  (
    | { type: "connect" | "disconnect" | "refresh" }
    | {
        type: "choices";
        requestId: string;
        ref: string;
        text: string;
        from: number;
      }
    | { type: "action"; requestId: string; ref: string; command: DemoCommand }
  );
export type PreviewAgentResponse =
  | {
      channel: typeof PREVIEW_AGENT_CHANNEL;
      type: "ready";
      previewId: string;
      environmentId: string;
    }
  | (Identity & { environmentId: string } & (
        | {
            type: "snapshot";
            sequence: number;
            snapshot: AgentComponent[];
            capabilities: DemoCapabilities;
          }
        | { type: "error"; message: string }
        | {
            type: "action-result";
            requestId: string;
            ok: boolean;
            message: string;
          }
        | {
            type: "choices-result";
            requestId: string;
            ref: string;
            items: AgentChoice[];
            more: number;
            message?: string;
          }
      ));

export function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function isId(value: unknown): value is string {
  return typeof value === "string" && /^[\w-]{1,100}$/.test(value);
}
function isBase(data: unknown): data is Record<string, unknown> {
  return (
    isRecord(data) &&
    data.channel === PREVIEW_AGENT_CHANNEL &&
    typeof data.previewId === "string" &&
    data.previewId.length < 200
  );
}
export function isDemoCommand(data: unknown): data is DemoCommand {
  if (!isRecord(data)) return false;
  if (data.action === "clear" || data.action === "press")
    return Object.keys(data).length === 1;
  if (Object.keys(data).length !== 2) return false;
  if (data.action === "setOpen" || data.action === "setChecked")
    return typeof data.value === "boolean";
  return (
    data.action === "setValue" &&
    ((typeof data.value === "string" && data.value.length <= 4000) ||
      (Array.isArray(data.value) &&
        data.value.length <= 100 &&
        data.value.every(
          (value) => typeof value === "string" && value.length <= 1000,
        )))
  );
}
export function isPreviewAgentRequest(
  data: unknown,
): data is PreviewAgentRequest {
  if (!isBase(data) || !isId(data.sessionId)) return false;
  if (["connect", "disconnect", "refresh"].includes(String(data.type)))
    return true;
  if (
    !isId(data.requestId) ||
    typeof data.ref !== "string" ||
    data.ref.length > 100
  )
    return false;
  if (data.type === "action") return isDemoCommand(data.command);
  return (
    data.type === "choices" &&
    typeof data.text === "string" &&
    data.text.length <= 200 &&
    Number.isSafeInteger(data.from) &&
    Number(data.from) >= 0 &&
    Number(data.from) <= 10000
  );
}
function isSnapshot(value: unknown): value is AgentComponent[] {
  return (
    Array.isArray(value) &&
    value.every(
      (entry) =>
        isRecord(entry) &&
        typeof entry.ref === "string" &&
        typeof entry.component === "string" &&
        (entry.label === undefined || typeof entry.label === "string") &&
        (entry.items === undefined || isChoices(entry.items)) &&
        (entry.more === undefined ||
          (Number.isSafeInteger(entry.more) && Number(entry.more) >= 0)) &&
        Array.isArray(entry.actions) &&
        entry.actions.every((action) => typeof action === "string"),
    )
  );
}
function isChoices(value: unknown): value is AgentChoice[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isRecord(item) &&
        typeof item.value === "string" &&
        typeof item.label === "string",
    )
  );
}
export function isPreviewAgentResponse(
  data: unknown,
): data is PreviewAgentResponse {
  if (!isBase(data) || !isId(data.environmentId)) return false;
  if (data.type === "ready") return true;
  if (!isId(data.sessionId)) return false;
  if (data.type === "error") return typeof data.message === "string";
  if (data.type === "snapshot")
    return (
      Number.isSafeInteger(data.sequence) &&
      Number(data.sequence) >= 0 &&
      isSnapshot(data.snapshot) &&
      isRecord(data.capabilities) &&
      Object.values(data.capabilities).every(
        (actions) =>
          Array.isArray(actions) &&
          actions.every((action) => demoActions.includes(action)),
      )
    );
  if (!isId(data.requestId)) return false;
  if (data.type === "action-result")
    return typeof data.ok === "boolean" && typeof data.message === "string";
  return (
    data.type === "choices-result" &&
    typeof data.ref === "string" &&
    isChoices(data.items) &&
    Number.isSafeInteger(data.more) &&
    Number(data.more) >= 0 &&
    (data.message === undefined || typeof data.message === "string")
  );
}
