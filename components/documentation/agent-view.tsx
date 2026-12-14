"use client";

import { useId, useState, type ReactNode, type RefObject } from "react";
import type { AgentComponent } from "@ui-sdk/react/agent";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible";
import { cn } from "cn";
import { ChevronDownIcon, RotateCcwIcon, ScanSearchIcon } from "lucide-react";

import { Button } from "@/registry/components/button";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/components/tabs";
import { CopyButton } from "@/components/blocks/copy-button";

import {
  AgentViewActions,
  AgentViewEditor,
  useAgentViewActions,
  type AgentEditor,
} from "./agent-view-actions";
import { AgentViewJson } from "./agent-view-json";
import { InlineCode } from "./inline-code";
import { usePreviewAgent } from "./use-preview-agent";

const structure = new Set([
  "ref",
  "component",
  "label",
  "actions",
  "items",
  "more",
  "source",
  "section",
  "row",
]);
const primaryProperties = new Set([
  "value",
  "checked",
  "open",
  "pending",
  "disabled",
  "readOnly",
  "invalid",
  "error",
  "confirm",
]);
export function agentValue(value: unknown): string {
  if (typeof value === "string") return value === "" ? '""' : value;
  return JSON.stringify(value) ?? String(value);
}
function InspectorDetails({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Collapsible className="min-w-0">
      <CollapsibleTrigger className="group flex min-h-8 max-w-full items-center gap-1.5 rounded-md text-start text-[13px] leading-5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11">
        {label}
        <ChevronDownIcon
          aria-hidden="true"
          className="size-3.5 shrink-0 group-data-open:rotate-180 motion-safe:transition-transform"
        />
      </CollapsibleTrigger>
      <CollapsiblePanel className="pt-2">{children}</CollapsiblePanel>
    </Collapsible>
  );
}
function StateProperty({
  name,
  value,
  changed,
}: {
  name: string;
  value: unknown;
  changed: boolean;
}) {
  const literal = agentValue(value);
  const content = (
    <span
      className={cn(
        "min-w-0 rounded-sm motion-safe:transition-colors motion-safe:duration-300",
        changed && "bg-accent text-accent-foreground",
      )}
      data-changed={changed || undefined}
    >
      <InlineCode
        className={cn(
          "motion-safe:transition-colors motion-safe:duration-300",
          changed && "bg-accent dark:bg-accent",
        )}
      >
        {literal}
      </InlineCode>
      {changed && <span className="sr-only"> (updated)</span>}
    </span>
  );
  return (
    <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-1">
      <dt>
        <code className="font-mono text-[13px] leading-5 font-normal wrap-anywhere">
          {name}
        </code>
        <span aria-hidden="true">:</span>
      </dt>
      <dd className="min-w-0">
        {literal.length > 100 ||
        (value !== null && typeof value === "object") ? (
          <InspectorDetails label={`View ${name}`}>{content}</InspectorDetails>
        ) : (
          content
        )}
      </dd>
    </div>
  );
}
type Connection = ReturnType<typeof usePreviewAgent>;
function Properties({
  values,
  entry,
  changed,
}: {
  values: [string, unknown][];
  entry: AgentComponent;
  changed: Set<string>;
}) {
  return (
    <dl className="flex min-w-0 flex-col gap-2">
      {values.map(([name, value]) => (
        <StateProperty
          key={name}
          name={name}
          value={value}
          changed={changed.has(`${entry.ref}:${name}`)}
        />
      ))}
    </dl>
  );
}
function ComponentRow({
  entry,
  connection,
}: {
  entry: AgentComponent;
  connection: Connection;
}) {
  const [expanded, setExpanded] = useState(false);
  const [editor, setEditor] = useState<AgentEditor | null>(null);
  const editorId = useId();
  const live = connection.status === "live";
  const actions = live ? (connection.capabilities[entry.ref] ?? []) : [];
  const execution = useAgentViewActions(entry, connection.runAction);
  const values = Object.entries(entry).filter(([key]) => !structure.has(key));
  const main = values
    .filter(
      ([key, value]) =>
        primaryProperties.has(key) &&
        agentValue(value).length <= 100 &&
        (value === null || typeof value !== "object"),
    )
    .slice(0, 3);
  const shown = new Set(main.map(([key]) => key));
  const additional = values.filter(([key]) => !shown.has(key));
  function edit(next: AgentEditor) {
    setEditor(editor === next && expanded ? null : next);
    setExpanded(true);
  }
  return (
    <Collapsible
      render={<tbody role="rowgroup" />}
      open={expanded}
      onOpenChange={(open) => {
        setExpanded(open);
        if (!open) setEditor(null);
      }}
      className="block border-t border-border first-of-type:border-t-0 @min-[40rem]/agent-inspector:table-row-group"
    >
      <tr
        role="row"
        className="block align-top @min-[40rem]/agent-inspector:table-row"
      >
        <th
          scope="row"
          role="rowheader"
          className="block min-w-0 px-4 pt-4 pb-2 text-start font-normal @min-[40rem]/agent-inspector:table-cell @min-[40rem]/agent-inspector:py-4"
        >
          <div className="flex min-w-0 flex-col items-start gap-2">
            <span className="text-sm leading-5 font-medium wrap-anywhere">
              {entry.label || "Unnamed component"}
            </span>
            <InlineCode>{entry.component}</InlineCode>
            <CollapsibleTrigger className="group flex min-h-8 items-center gap-1.5 rounded-md text-start text-[13px] leading-5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11">
              Details
              <ChevronDownIcon
                aria-hidden="true"
                className="size-3.5 group-data-open:rotate-180 motion-safe:transition-transform"
              />
            </CollapsibleTrigger>
          </div>
        </th>
        <td
          role="cell"
          className="block min-w-0 px-4 py-2 @min-[40rem]/agent-inspector:table-cell @min-[40rem]/agent-inspector:py-4"
        >
          <span
            aria-hidden="true"
            className="mb-2 block font-medium text-muted-foreground @min-[40rem]/agent-inspector:hidden"
          >
            State
          </span>
          {main.length ? (
            <Properties
              values={main}
              entry={entry}
              changed={connection.changed}
            />
          ) : (
            <p className="text-muted-foreground">
              {values.length
                ? `${values.length} ${values.length === 1 ? "property" : "properties"} in details`
                : "No exposed state"}
            </p>
          )}
          {main.length > 0 && additional.length > 0 && (
            <p className="mt-2 text-muted-foreground">
              {additional.length} more in details
            </p>
          )}
        </td>
        <td
          role="cell"
          className="block min-w-0 px-4 pt-2 pb-4 @min-[40rem]/agent-inspector:table-cell @min-[40rem]/agent-inspector:py-4"
        >
          <span
            aria-hidden="true"
            className="mb-2 block font-medium text-muted-foreground @min-[40rem]/agent-inspector:hidden"
          >
            Action
          </span>
          <AgentViewActions
            entry={entry}
            actions={actions}
            {...execution}
            editor={expanded ? editor : null}
            editorId={editorId}
            onEdit={edit}
            live={live}
          />
        </td>
      </tr>
      <CollapsiblePanel
        render={<tr role="row" />}
        className="block @min-[40rem]/agent-inspector:table-row"
      >
        <td
          role="cell"
          colSpan={3}
          className="block min-w-0 bg-muted/20 px-4 py-4 @min-[40rem]/agent-inspector:table-cell"
        >
          <div className="flex min-w-0 flex-col gap-5">
            {editor && (
              <div id={editorId}>
                <p className="mb-3 font-medium">
                  {editor === "value" ? "Edit value" : "Explore choices"}
                </p>
                <AgentViewEditor
                  key={editor}
                  entry={entry}
                  actions={actions}
                  editor={editor}
                  {...execution}
                  readChoices={connection.readChoices}
                  live={live}
                />
              </div>
            )}
            <div className="grid min-w-0 gap-5 @min-[40rem]/agent-inspector:grid-cols-2">
              <div className="min-w-0">
                <p className="mb-2 font-medium">Reference</p>
                <InlineCode>{entry.ref}</InlineCode>
                {["source", "section", "row"]
                  .filter((key) => entry[key] !== undefined)
                  .map((key) => (
                    <p key={key} className="mt-2 wrap-anywhere">
                      {key}:{" "}
                      {key === "source" ? (
                        <InlineCode>{agentValue(entry[key])}</InlineCode>
                      ) : (
                        agentValue(entry[key])
                      )}
                    </p>
                  ))}
              </div>
              <div className="min-w-0">
                <p className="mb-2 font-medium">SDK-supported actions</p>
                <div className="flex flex-wrap gap-1">
                  {entry.actions.length ? (
                    entry.actions.map((action) => (
                      <InlineCode key={action}>{action}</InlineCode>
                    ))
                  ) : (
                    <span className="text-muted-foreground">
                      None advertised
                    </span>
                  )}
                </div>
                <p className="mt-3 mb-2 font-medium">Permitted demo actions</p>
                <div className="flex flex-wrap gap-1">
                  {actions.length ? (
                    actions.map((action) => (
                      <InlineCode key={action}>{action}</InlineCode>
                    ))
                  ) : (
                    <span className="text-muted-foreground">Inspect only</span>
                  )}
                </div>
              </div>
              {additional.length > 0 && (
                <div className="min-w-0 @min-[40rem]/agent-inspector:col-span-2">
                  <p className="mb-2 font-medium">Additional properties</p>
                  <Properties
                    values={additional}
                    entry={entry}
                    changed={connection.changed}
                  />
                </div>
              )}
              {(entry.items || typeof entry.more === "number") && (
                <div className="min-w-0 @min-[40rem]/agent-inspector:col-span-2">
                  <InspectorDetails
                    label={`Available choices (${entry.items?.length ?? 0} included${entry.more ? `, ${entry.more} more` : ""})`}
                  >
                    <ul className="grid max-h-60 min-w-0 gap-x-6 gap-y-2 overflow-y-auto @min-[40rem]/agent-inspector:grid-cols-2">
                      {entry.items?.map((item) => (
                        <li key={item.value} className="min-w-0 wrap-anywhere">
                          {item.label} <InlineCode>{item.value}</InlineCode>
                        </li>
                      ))}
                    </ul>
                    {!!entry.more && (
                      <p className="mt-2 text-muted-foreground">
                        Use Read choices or Choose value to search the remaining
                        SDK choices.
                      </p>
                    )}
                  </InspectorDetails>
                </div>
              )}
            </div>
          </div>
        </td>
      </CollapsiblePanel>
    </Collapsible>
  );
}

export function AgentView({
  iframeRef,
  previewId,
  active = true,
}: {
  iframeRef: RefObject<HTMLIFrameElement | null>;
  previewId: string;
  active?: boolean;
}) {
  const statusId = useId();
  const [mode, setMode] = useState<string | null>("components");
  const connection = usePreviewAgent(iframeRef, previewId, active);
  const { snapshot, status, message } = connection;
  return (
    <Collapsible
      data-agent-view=""
      className="@container/agent-inspector min-w-0 overflow-hidden rounded-lg border border-border bg-showcase-surface font-sans text-[13px] leading-5 [&_button]:max-w-full [&_button]:leading-5"
    >
      <h3>
        <CollapsibleTrigger
          aria-label="Agent View"
          aria-describedby={statusId}
          className="group flex min-h-10 w-full items-center gap-2 rounded-lg px-3 py-2 text-start outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset pointer-coarse:min-h-11"
        >
          <ScanSearchIcon aria-hidden="true" className="size-4 shrink-0" />
          <span className="text-sm leading-5 font-medium">Agent View</span>
          {status === "live" && (
            <span className="text-[13px] leading-5 font-normal text-muted-foreground tabular-nums">
              {snapshot.length}{" "}
              {snapshot.length === 1 ? "component" : "components"}
            </span>
          )}
          <span
            id={statusId}
            role="status"
            className={
              status === "live"
                ? "sr-only"
                : "ms-auto flex items-center gap-2 text-[13px] leading-5 font-normal text-muted-foreground"
            }
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full bg-muted-foreground",
                status === "live" && "bg-primary",
              )}
            />
            {status === "live"
              ? "Live"
              : status === "loading"
                ? "Connecting…"
                : "Interrupted"}
            {status === "live" && (
              <span className="sr-only">
                {" "}
                · {snapshot.length}{" "}
                {snapshot.length === 1 ? "component" : "components"}
              </span>
            )}
          </span>
          <ChevronDownIcon
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 group-data-open:rotate-180 motion-safe:transition-transform motion-safe:duration-150",
              status === "live" && "ms-auto",
            )}
          />
        </CollapsibleTrigger>
      </h3>
      <CollapsiblePanel keepMounted className="border-t border-border">
        <Tabs value={mode} onValueChange={setMode}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
            <TabsList aria-label="Inspector mode">
              <TabsTab value="components">Components</TabsTab>
              <TabsTab value="json">JSON</TabsTab>
            </TabsList>
            <div className="flex flex-wrap items-center gap-2">
              {mode === "json" && (
                <CopyButton
                  value={JSON.stringify(snapshot, null, 2)}
                  label="Copy JSON"
                />
              )}
              {status === "error" && (
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Reconnect inspector"
                  onClick={connection.reconnect}
                >
                  <RotateCcwIcon aria-hidden="true" />
                  Reconnect
                </Button>
              )}
            </div>
          </div>
          {message && (
            <p
              role="status"
              className="px-4 py-3 text-[13px] leading-5 text-muted-foreground"
            >
              {message}
            </p>
          )}
          <TabsPanel
            value="components"
            className="m-0 max-h-[36rem] min-w-0 overflow-y-auto"
          >
            {!snapshot.length ? (
              <p className="p-4 text-[13px] leading-5 text-muted-foreground">
                {status === "loading"
                  ? "Waiting for the live demonstration."
                  : status === "error"
                    ? "The preview connection needs recovery. Reconnect to receive a fresh snapshot."
                    : "No SDK components discovered. Custom components without SDK registration are not listed."}
              </p>
            ) : (
              <table
                role="table"
                className="block w-full table-fixed text-start text-[13px] leading-5 @min-[40rem]/agent-inspector:table"
              >
                <caption className="sr-only">
                  Live SDK component state and permitted demonstration actions
                </caption>
                <colgroup className="hidden @min-[40rem]/agent-inspector:table-column-group">
                  <col className="w-[45%]" />
                  <col className="w-[30%]" />
                  <col className="w-[25%]" />
                </colgroup>
                <thead className="sr-only bg-muted/40 @min-[40rem]/agent-inspector:not-sr-only">
                  <tr>
                    {["Component", "State", "Action"].map((label) => (
                      <th
                        key={label}
                        scope="col"
                        className="border-b border-border px-4 py-3 text-start font-medium text-muted-foreground"
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                {snapshot.map((entry) => (
                  <ComponentRow
                    key={entry.ref}
                    entry={entry}
                    connection={connection}
                  />
                ))}
              </table>
            )}
          </TabsPanel>
          <TabsPanel value="json" className="m-0 flex min-h-0 min-w-0 flex-col">
            <AgentViewJson source={JSON.stringify(snapshot, null, 2)} />
          </TabsPanel>
        </Tabs>
        <p className="border-t border-border px-4 py-3 text-[13px] leading-5 text-muted-foreground">
          {status === "live"
            ? "Live SDK state. Actions are limited to permitted local demonstrations."
            : "Actions are unavailable until a fresh SDK snapshot is received."}
        </p>
      </CollapsiblePanel>
    </Collapsible>
  );
}
