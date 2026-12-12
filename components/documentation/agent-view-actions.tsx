"use client";

import { useEffect, useRef, useState } from "react";
import type { AgentComponent } from "@ui-sdk/react/agent";
import { CheckIcon, ChevronDownIcon } from "lucide-react";

import { Button } from "@/registry/components/button";
import { Checkbox } from "@/registry/components/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/registry/components/field";
import { Input } from "@/registry/components/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@/registry/components/select";

import { InlineCode } from "./inline-code";
import type {
  AgentChoice,
  DemoAction,
  DemoCommand,
} from "./preview-agent-protocol";
import type { usePreviewAgent } from "./use-preview-agent";

type AgentConnection = ReturnType<typeof usePreviewAgent>;
export type AgentEditor = "value" | "choices";
export type AgentActionRunner = (command: DemoCommand) => Promise<void>;

export function useAgentViewActions(
  entry: AgentComponent,
  runAction: AgentConnection["runAction"],
) {
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const operation = useRef(0);
  const running = useRef(false);
  useEffect(
    () => () => {
      operation.current++;
    },
    [entry.ref],
  );
  async function execute(command: DemoCommand) {
    if (running.current) return;
    running.current = true;
    const current = ++operation.current;
    setBusy(true);
    setResult(null);
    try {
      const response = await runAction(entry.ref, command);
      if (operation.current === current) setResult(response);
    } catch {
      if (operation.current === current)
        setResult({
          ok: false,
          message:
            "The action could not complete. Check the preview before retrying.",
        });
    } finally {
      running.current = false;
      if (operation.current === current) setBusy(false);
    }
  }
  return { execute, busy, result };
}

function ChoiceEditor({
  entry,
  execute,
  readChoices,
  editable,
  busy,
}: {
  entry: AgentComponent;
  execute: (command: DemoCommand) => Promise<void>;
  readChoices: AgentConnection["readChoices"];
  editable: boolean;
  busy: boolean;
}) {
  const [query, setQuery] = useState("");
  const generation = useRef(Symbol());
  const [options, setOptions] = useState<AgentChoice[]>(entry.items ?? []);
  const [more, setMore] = useState(
    typeof entry.more === "number" ? entry.more : 0,
  );
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [values, setValues] = useState<string[]>(() =>
    Array.isArray(entry.value)
      ? entry.value.filter(
          (value): value is string => typeof value === "string",
        )
      : typeof entry.value === "string"
        ? [entry.value]
        : [],
  );
  const loadingRequest = useRef(false);
  const choicesKey = JSON.stringify([entry.items, entry.more, entry.open]);
  useEffect(() => {
    const current = Symbol();
    generation.current = current;
    loadingRequest.current = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const result = await readChoices(entry.ref, query);
        if (current !== generation.current) return;
        setOptions(result.items);
        setMore(result.more);
        setMessage(result.message ?? "");
      } catch {
        if (current !== generation.current) return;
        setOptions([]);
        setMore(0);
        setMessage("Choices could not be read. Try searching again.");
      } finally {
        if (current === generation.current) {
          setLoading(false);
          loadingRequest.current = false;
        }
      }
    }, 180);
    return () => {
      generation.current = Symbol();
      clearTimeout(timer);
    };
  }, [entry.ref, query, readChoices, choicesKey]);
  function search(value: string) {
    generation.current = Symbol();
    loadingRequest.current = true;
    setLoading(true);
    setQuery(value);
  }
  async function loadMore() {
    if (loadingRequest.current) return;
    loadingRequest.current = true;
    setLoading(true);
    const current = generation.current;
    try {
      const result = await readChoices(entry.ref, query, options.length);
      if (current !== generation.current) return;
      setOptions((previous) => [
        ...new Map(
          [...previous, ...result.items].map((item) => [item.value, item]),
        ).values(),
      ]);
      setMore(result.more);
      setMessage(result.message ?? "");
    } catch {
      if (current === generation.current)
        setMessage("More choices could not be read. Try again.");
    } finally {
      if (current === generation.current) {
        setLoading(false);
        loadingRequest.current = false;
      }
    }
  }
  return (
    <div className="flex max-w-2xl min-w-0 flex-col gap-3">
      <Field>
        <FieldLabel>Search choices</FieldLabel>
        <Input
          controlSize="sm"
          value={query}
          onValueChange={search}
          aria-label={`Search choices for ${entry.label ?? entry.component}`}
        />
      </Field>
      {loading && (
        <p role="status" className="text-[13px] text-muted-foreground">
          Reading SDK choices…
        </p>
      )}
      {message && (
        <p
          role="status"
          className="text-[13px] leading-5 text-muted-foreground"
        >
          {message}
        </p>
      )}
      {!loading && !options.length && !message && (
        <p className="text-[13px] text-muted-foreground">No choices found.</p>
      )}
      {editable && !entry.multiple && options.length > 0 && (
        <Field>
          <FieldLabel>Value</FieldLabel>
          <Select
            items={options}
            value={values[0] ?? null}
            onValueChange={(value) => setValues(value ? [value] : [])}
          >
            <SelectTrigger
              size="sm"
              aria-label={`Choose value for ${entry.label ?? entry.component}`}
            >
              <SelectValue placeholder="Choose a value" />
              <ChevronDownIcon aria-hidden="true" />
            </SelectTrigger>
            <SelectContent sideOffset={4}>
              <SelectGroup>
                {options.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                    <SelectItemIndicator>
                      <CheckIcon aria-hidden="true" />
                    </SelectItemIndicator>
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      )}
      {editable && entry.multiple === true && (
        <fieldset className="flex max-h-40 flex-col gap-2 overflow-y-auto">
          <legend className="mb-2 text-[13px] font-medium">Values</legend>
          {options.map((item) => (
            <label
              key={item.value}
              className="flex min-h-8 items-center gap-2 text-[13px] leading-5"
            >
              <Checkbox
                checked={values.includes(item.value)}
                onCheckedChange={(checked) =>
                  setValues((current) =>
                    checked === true
                      ? [...current, item.value]
                      : current.filter((value) => value !== item.value),
                  )
                }
              />
              {item.label}
            </label>
          ))}
        </fieldset>
      )}
      {!editable && (
        <ul className="max-h-40 overflow-y-auto text-[13px] leading-6">
          {options.map((item) => (
            <li
              key={item.value}
              className="flex flex-wrap justify-between gap-x-2"
            >
              <span>{item.label}</span>
              <InlineCode>{item.value}</InlineCode>
            </li>
          ))}
        </ul>
      )}
      {more > 0 && (
        <Button size="sm" variant="ghost" disabled={loading} onClick={loadMore}>
          Load more choices ({more})
        </Button>
      )}
      {editable && (
        <Button
          size="sm"
          variant="outline"
          className="w-fit"
          disabled={busy || loading || (!entry.multiple && !values.length)}
          onClick={() =>
            execute({
              action: "setValue",
              value: entry.multiple === true ? values : values[0],
            })
          }
        >
          Choose value
        </Button>
      )}
    </div>
  );
}

type ActionProps = {
  entry: AgentComponent;
  actions: DemoAction[];
  execute: AgentActionRunner;
  busy: boolean;
  result: { ok: boolean; message: string } | null;
  editor: AgentEditor | null;
  editorId: string;
  onEdit: (editor: AgentEditor) => void;
  live: boolean;
};
export function AgentViewActions({
  entry,
  actions,
  execute,
  busy,
  result,
  editor,
  editorId,
  onEdit,
  live,
}: ActionProps) {
  const collection = ["select", "combobox"].includes(entry.component);
  const canChoose = actions.includes("setValue") && collection;
  const canReadChoices =
    live &&
    collection &&
    !entry.confirm &&
    entry.value !== "[redacted]" &&
    (!!entry.items?.length || !!entry.more || canChoose);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {actions.includes("setValue") && !collection && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onEdit("value")}
            aria-expanded={editor === "value"}
            aria-controls={editorId}
          >
            Set value
          </Button>
        )}
        {canReadChoices && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onEdit("choices")}
            aria-expanded={editor === "choices"}
            aria-controls={editorId}
          >
            {canChoose ? "Choose value…" : "Read choices…"}
          </Button>
        )}
        {actions.includes("clear") && (
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => execute({ action: "clear" })}
          >
            Clear
          </Button>
        )}
        {actions.includes("setChecked") &&
          (typeof entry.checked === "boolean" ? (
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() =>
                execute({ action: "setChecked", value: !entry.checked })
              }
            >
              {entry.checked ? "Set false" : "Set true"}
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => execute({ action: "setChecked", value: true })}
              >
                Set true
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => execute({ action: "setChecked", value: false })}
              >
                Set false
              </Button>
            </>
          ))}
        {actions.includes("setOpen") && (
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() =>
              execute({ action: "setOpen", value: entry.open !== true })
            }
          >
            {entry.open === true ? "Close" : "Open"}
          </Button>
        )}
        {actions.includes("press") && (
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => execute({ action: "press" })}
          >
            Press
          </Button>
        )}
      </div>
      {(busy || result) && (
        <p
          role="status"
          className="text-[13px] leading-5 text-muted-foreground"
        >
          {busy
            ? "Running SDK action…"
            : `${result?.ok ? "Done" : "Not completed"}: ${result?.message}`}
        </p>
      )}
      {!actions.length && (
        <p className="text-[13px] leading-5 text-muted-foreground">
          Inspect only
        </p>
      )}
    </div>
  );
}
function ValueEditor({
  entry,
  execute,
  busy,
  allowed,
}: {
  entry: AgentComponent;
  execute: AgentActionRunner;
  busy: boolean;
  allowed: boolean;
}) {
  const [draft, setDraft] = useState(
    typeof entry.value === "string" && entry.value !== "[redacted]"
      ? entry.value
      : "",
  );
  if (entry.confirm || entry.value === "[redacted]")
    return (
      <p className="text-muted-foreground">
        This field is protected from demonstration actions.
      </p>
    );
  return (
    <form
      className="max-w-2xl min-w-0"
      onSubmit={(event) => {
        event.preventDefault();
        if (allowed && !busy)
          void execute({ action: "setValue", value: draft });
      }}
    >
      <FieldGroup>
        {!allowed && (
          <p className="text-muted-foreground">
            This action is unavailable until the SDK permits editing.
          </p>
        )}
        <Field disabled={!allowed || busy}>
          <FieldLabel>New value</FieldLabel>
          <Input
            controlSize="sm"
            aria-label={`New value for ${entry.label ?? entry.component}`}
            value={draft}
            onValueChange={setDraft}
            disabled={!allowed || busy}
          />
        </Field>
        <Button
          size="sm"
          variant="outline"
          type="submit"
          className="w-fit"
          disabled={!allowed || busy}
        >
          Apply value
        </Button>
      </FieldGroup>
    </form>
  );
}
export function AgentViewEditor({
  entry,
  actions,
  editor,
  execute,
  readChoices,
  busy,
  live,
}: {
  entry: AgentComponent;
  actions: DemoAction[];
  editor: AgentEditor;
  execute: AgentActionRunner;
  readChoices: AgentConnection["readChoices"];
  busy: boolean;
  live: boolean;
}) {
  if (editor === "value")
    return (
      <ValueEditor
        entry={entry}
        execute={execute}
        busy={busy}
        allowed={live && actions.includes("setValue")}
      />
    );
  if (!live || entry.confirm || entry.value === "[redacted]")
    return (
      <p className="text-[13px] leading-5 text-muted-foreground">
        This action is no longer available. Check the preview before continuing.
      </p>
    );
  return (
    <ChoiceEditor
      entry={entry}
      execute={execute}
      readChoices={readChoices}
      editable={actions.includes("setValue")}
      busy={busy}
    />
  );
}
