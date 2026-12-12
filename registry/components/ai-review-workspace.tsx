"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { shortcuts, useShortcut } from "@ui-sdk/react/shortcuts";
import { cn } from "cn";
import {
  ArrowLeftIcon,
  CheckIcon,
  CommandIcon,
  FileTextIcon,
  MessageSquareIcon,
  PanelLeftIcon,
  RotateCcwIcon,
} from "lucide-react";

import { Button } from "./button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "./field";
import { Input } from "./input";
import { ReasoningTrail, type ReasoningStep } from "./reasoning-trail";
import {
  createResizableController,
  Resizable,
  ResizableHandle,
  ResizablePanel,
} from "./resizable";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "./tabs";
import { Textarea } from "./textarea";

export type ReviewStatus = "pending" | "approved" | "changes-requested";
export type ReviewDecision = {
  status: Exclude<ReviewStatus, "pending">;
  feedback?: string;
};
export type AIReviewItem = {
  id: string;
  title: string;
  category: string;
  summary: string;
  status: ReviewStatus;
  output: ReactNode;
  reasoning: readonly ReasoningStep[];
  details: readonly { label: string; value: string }[];
};
export type AIReviewWorkspaceProps = Omit<
  ComponentProps<"section">,
  "children"
> & {
  items: readonly AIReviewItem[];
  onDecision: (id: string, decision: ReviewDecision) => void | Promise<void>;
  label?: string;
};

const statusLabels: Record<ReviewStatus, string> = {
  pending: "Awaiting review",
  approved: "Approved",
  "changes-requested": "Changes requested",
};
const views = [
  { value: "output", label: "Output" },
  { value: "reasoning", label: "Reasoning" },
  { value: "details", label: "Details" },
];

export function AIReviewWorkspace({
  items,
  onDecision,
  label = "AI Review Workspace",
  className,
  onFocusCapture,
  onBlurCapture,
  ...props
}: AIReviewWorkspaceProps) {
  const scope = useId();
  const titleId = useId();
  const root = useRef<HTMLElement>(null);
  const queueSearch = useRef<HTMLInputElement>(null);
  const measuredWide = useRef(false);
  const recoverPaneFocus = useRef(false);
  const [wide, setWide] = useState(false);
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const commandButton = useRef<HTMLButtonElement>(null);
  const queueButton = useRef<HTMLButtonElement>(null);
  const requestButton = useRef<HTMLButtonElement>(null);
  const [layout, setLayoutController] = useState(createResizableController);
  const [selectedId, setSelectedId] = useState<string | null>(
    items[0]?.id ?? null,
  );
  const [view, setView] = useState<string | null>("output");
  const [query, setQuery] = useState("");
  const [mobileDetail, setMobileDetail] = useState(false);
  const requestAfterCommand = useRef(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [requestTarget, setRequestTarget] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const pending = useRef(false);
  const [notice, setNotice] = useState(
    "Decisions stay with the application. Review each output before approving.",
  );
  const [saveError, setSaveError] = useState<string | null>(null);
  const selected = items.find((item) => item.id === selectedId) ?? items[0];
  const requested = items.find((item) => item.id === requestTarget);
  const filtered = items.filter((item) =>
    [item.title, item.category, statusLabels[item.status]]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const waiting = items.filter((item) => item.status === "pending").length;

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const measure = () => {
      const next = node.getBoundingClientRect().width >= 736;
      if (next === measuredWide.current) return;
      recoverPaneFocus.current =
        node.contains(document.activeElement) &&
        !!document.activeElement?.closest("[data-review-pane]");
      measuredWide.current = next;
      if (next) setLayoutController(createResizableController());
      setWide(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!recoverPaneFocus.current) return;
    recoverPaneFocus.current = false;
    if (mobileDetail && selected) detailHeading.current?.focus();
    else queueSearch.current?.focus();
  }, [wide, mobileDetail, selected]);
  useEffect(() => () => shortcuts.setScope(scope, false), [scope]);
  useShortcut("mod+shift+k", () => setCommandOpen((open) => !open), {
    scope,
    when: () => !requestTarget,
    description: "Open review commands",
  });

  function chooseItem(item: AIReviewItem, moveFocus = true) {
    setSelectedId(item.id);
    setMobileDetail(true);
    setView("output");
    setNotice(`Selected ${item.title}. ${statusLabels[item.status]}.`);
    requestAnimationFrame(() => {
      if (moveFocus && !wide) detailHeading.current?.focus();
    });
  }

  function restoreLayout() {
    if (wide) layout.setLayout([32, 68]);
    setNotice("Default panel layout restored.");
  }

  function showQueue() {
    if (wide) layout.expand(0);
    setMobileDetail(false);
    setNotice("Review queue shown.");
  }

  function openRequest() {
    if (!selected || selected.status !== "pending" || pending.current) return;
    setFeedback("");
    setFeedbackError("");
    setRequestTarget(selected.id);
  }

  async function decide(item: AIReviewItem, decision: ReviewDecision) {
    if (
      pending.current ||
      item.status !== "pending" ||
      !items.some((candidate) => candidate.id === item.id)
    )
      return;
    pending.current = true;
    setPendingId(item.id);
    setSaveError(null);
    setNotice(`Saving decision for ${item.title}…`);
    try {
      await onDecision(item.id, decision);
      setNotice(`${item.title}: ${statusLabels[decision.status]}.`);
      if (decision.status === "changes-requested") setRequestTarget(null);
    } catch {
      const message = `Could not save the decision for ${item.title}. Your feedback is preserved. Try again.`;
      setSaveError(message);
      setNotice("Decision was not saved.");
    } finally {
      pending.current = false;
      setPendingId(null);
    }
  }

  function runCommand(value: string) {
    setCommandOpen(false);
    const target = items.find((item) => value === `item:${item.id}`);
    if (target) chooseItem(target, false);
    else if (value.startsWith("view:")) {
      setView(value.slice(5));
      setMobileDetail(true);
    } else if (value === "layout:restore") restoreLayout();
    else if (value === "queue:show") showQueue();
    else if (value === "review:approve" && selected)
      void decide(selected, { status: "approved" });
    else if (value === "review:changes") requestAfterCommand.current = true;
  }

  const queue = (
    <div className="flex flex-col gap-4 p-4">
      <Field>
        <FieldLabel>Find a review item</FieldLabel>
        <Input
          ref={queueSearch}
          type="search"
          value={query}
          onValueChange={setQuery}
          placeholder="Title, type, or status…"
        />
      </Field>
      <ul aria-label="Review queue" className="flex flex-col gap-1">
        {filtered.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              aria-current={selected?.id === item.id ? "true" : undefined}
              onClick={() => chooseItem(item)}
              className="flex w-full flex-col gap-1.5 rounded-md border border-transparent px-3 py-3 text-start outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-current:border-border aria-current:bg-background aria-current:shadow-xs motion-safe:transition-[background-color,border-color,box-shadow] motion-safe:duration-150"
            >
              <span className="flex w-full items-baseline justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  {item.category}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {item.id}
                </span>
              </span>
              <span className="text-[13px] leading-5 font-medium wrap-anywhere">
                {item.title}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full",
                    item.status === "approved"
                      ? "bg-foreground"
                      : item.status === "changes-requested"
                        ? "border border-foreground"
                        : "bg-muted-foreground",
                  )}
                />
                {statusLabels[item.status]}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!filtered.length && (
        <p className="text-sm leading-6 text-muted-foreground">
          {items.length
            ? "No items match. Clear the search to see the queue."
            : "No outputs to review yet."}
        </p>
      )}
      <p className="hidden text-xs leading-5 text-muted-foreground @min-[46rem]/review:block">
        Drag the divider, or focus it and use arrow keys. Enter collapses the
        queue.
      </p>
    </div>
  );
  const detail = selected ? (
    <div className="flex min-w-0 flex-col">
      <header className="flex flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            variant="ghost"
            className={wide ? "hidden" : undefined}
            onClick={() => {
              showQueue();
              requestAnimationFrame(() => queueSearch.current?.focus());
            }}
          >
            <ArrowLeftIcon aria-hidden="true" /> Back to queue
          </Button>
          <span className="text-xs text-muted-foreground">
            {statusLabels[selected.status]}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            {selected.id}
          </span>
        </div>
        <h3
          ref={detailHeading}
          tabIndex={-1}
          className="rounded-sm text-xl leading-7 font-semibold tracking-tight wrap-anywhere outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {selected.title}
        </h3>
        <p className="text-sm leading-6 text-muted-foreground">
          {selected.summary}
        </p>
      </header>
      <Tabs value={view} onValueChange={setView}>
        <div className="px-5">
          <TabsList variant="underline" aria-label="Review views">
            <TabsIndicator />
            {views.map((tab) => (
              <TabsTab key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTab>
            ))}
          </TabsList>
        </div>
        <TabsPanel value="output">
          <article
            aria-label="Generated output"
            className="flex min-h-56 flex-col gap-4 px-5 text-sm leading-7 wrap-anywhere"
          >
            {selected.output}
          </article>
        </TabsPanel>
        <TabsPanel value="reasoning">
          <ReasoningTrail
            key={selected.id}
            variant="plain"
            headingLevel={4}
            label="Task explanation"
            steps={selected.reasoning}
          />
        </TabsPanel>
        <TabsPanel value="details">
          <dl className="grid gap-5 px-5 py-1 text-sm">
            {selected.details.map((detail) => (
              <div key={detail.label} className="grid gap-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  {detail.label}
                </dt>
                <dd className="leading-6 wrap-anywhere">{detail.value}</dd>
              </div>
            ))}
          </dl>
        </TabsPanel>
      </Tabs>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-5">
        <p className="text-xs text-muted-foreground">
          {pendingId === selected.id
            ? "Saving decision…"
            : selected.status === "pending"
              ? "A human decision is required."
              : "Decision recorded."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            ref={requestButton}
            variant="outline"
            disabled={selected.status !== "pending" || !!pendingId}
            focusableWhenDisabled
            onClick={openRequest}
          >
            Request changes
          </Button>
          <Button
            disabled={selected.status !== "pending" || !!pendingId}
            focusableWhenDisabled
            onClick={() => decide(selected, { status: "approved" })}
          >
            <CheckIcon aria-hidden="true" />
            Approve
          </Button>
        </div>
      </footer>
    </div>
  ) : (
    <p className="p-6 text-sm text-muted-foreground">
      Select an output when it arrives to begin the review.
    </p>
  );

  return (
    <section
      {...props}
      ref={root}
      aria-labelledby={titleId}
      onFocusCapture={(event) => {
        onFocusCapture?.(event);
        shortcuts.setScope(scope, true);
      }}
      onBlurCapture={(event) => {
        onBlurCapture?.(event);
        if (!event.currentTarget.contains(event.relatedTarget))
          shortcuts.setScope(scope, false);
      }}
      className={cn(
        "@container/review w-full min-w-0 overflow-hidden rounded-xl border border-border bg-background text-foreground",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id={titleId} className="text-sm font-semibold wrap-anywhere">
            {label}
          </h2>
          <p className="text-xs text-muted-foreground">
            {waiting} awaiting review · {items.length} outputs
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {wide && (
            <Button
              ref={queueButton}
              variant="ghost"
              onClick={() => {
                if (layout.isCollapsed(0)) layout.expand(0);
                else layout.collapse(0);
                setNotice(
                  layout.isCollapsed(0)
                    ? "Review queue hidden. Use Queue to restore it."
                    : "Review queue shown.",
                );
              }}
              aria-label="Toggle review queue"
            >
              <PanelLeftIcon aria-hidden="true" /> Queue
            </Button>
          )}
          {wide && (
            <Button
              variant="ghost"
              onClick={restoreLayout}
              aria-label="Restore default layout"
            >
              <RotateCcwIcon aria-hidden="true" />
            </Button>
          )}
          <Dialog
            open={commandOpen}
            onOpenChange={setCommandOpen}
            onOpenChangeComplete={(open) => {
              if (!open && requestAfterCommand.current) {
                requestAfterCommand.current = false;
                openRequest();
              }
            }}
          >
            <DialogTrigger
              ref={commandButton}
              render={<Button variant="outline" />}
              aria-keyshortcuts="Control+Shift+K Meta+Shift+K"
            >
              <CommandIcon aria-hidden="true" /> Commands
            </DialogTrigger>
            <DialogBackdrop />
            <DialogContent finalFocus={() => commandButton.current}>
              <DialogTitle>Review commands</DialogTitle>
              <DialogDescription>
                Navigate outputs, change views, or review the selected item.
              </DialogDescription>
              <div className="mt-4">
                <Command onAction={runCommand}>
                  <CommandInput
                    aria-label="Search review commands"
                    placeholder="Search actions or outputs…"
                  />
                  <CommandEmpty>No commands match your search.</CommandEmpty>
                  <CommandList>
                    <CommandGroup>
                      <CommandGroupLabel>Selected output</CommandGroupLabel>
                      <CommandItem
                        value="review:approve"
                        disabled={
                          !selected ||
                          selected.status !== "pending" ||
                          !!pendingId
                        }
                      >
                        <CheckIcon aria-hidden="true" />
                        Approve selected output
                      </CommandItem>
                      <CommandItem
                        value="review:changes"
                        disabled={
                          !selected ||
                          selected.status !== "pending" ||
                          !!pendingId
                        }
                      >
                        <MessageSquareIcon aria-hidden="true" />
                        Request changes
                      </CommandItem>
                      {views.map((tab) => (
                        <CommandItem
                          key={tab.value}
                          value={`view:${tab.value}`}
                          disabled={!selected}
                        >
                          Show {tab.label}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                    <CommandGroup>
                      <CommandGroupLabel>Review queue</CommandGroupLabel>
                      {items.map((item) => (
                        <CommandItem
                          key={item.id}
                          value={`item:${item.id}`}
                          label={item.title}
                        >
                          <FileTextIcon aria-hidden="true" />
                          {item.title}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                    <CommandGroup>
                      <CommandGroupLabel>Layout</CommandGroupLabel>
                      <CommandItem value="queue:show">
                        Show review queue
                      </CommandItem>
                      <CommandItem value="layout:restore" disabled={!wide}>
                        Restore default layout
                      </CommandItem>
                    </CommandGroup>
                  </CommandList>
                </Command>
              </div>
              <div className="mt-4 flex justify-end">
                <DialogClose render={<Button variant="ghost" />}>
                  Close commands
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      {wide ? (
        <Resizable controller={layout}>
          <ResizablePanel
            data-review-pane
            defaultSize={32}
            minSize="224px"
            maxSize={42}
            collapsible
            className="bg-muted/25"
          >
            {queue}
          </ResizablePanel>
          <ResizableHandle aria-label="Resize review queue" />
          <ResizablePanel
            data-review-pane
            defaultSize={68}
            minSize="384px"
            className="min-h-128"
          >
            {detail}
          </ResizablePanel>
        </Resizable>
      ) : (
        <div data-review-pane className="min-h-80">
          {mobileDetail && selected ? detail : queue}
        </div>
      )}
      <div className="flex flex-col gap-2 border-t border-border px-4 py-3">
        <p role="status" className="text-xs leading-5 text-muted-foreground">
          {notice}
        </p>
        {saveError && !requestTarget && (
          <p role="alert" className="text-sm leading-6 text-foreground">
            {saveError}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Commands: Ctrl/⌘ + Shift + K while focus is inside this workspace.
        </p>
      </div>
      <Dialog
        open={requestTarget !== null}
        onOpenChange={(next, details) => {
          if (!next && pending.current) details.cancel();
          else if (!next) setRequestTarget(null);
        }}
      >
        <DialogBackdrop />
        <DialogContent
          finalFocus={() => requestButton.current ?? commandButton.current}
        >
          <DialogTitle>Request changes</DialogTitle>
          <DialogDescription>
            {requested
              ? requested.title
              : "This review item is no longer available."}
          </DialogDescription>
          <div className="mt-5 flex flex-col gap-4">
            <Field invalid={!!feedbackError}>
              <FieldLabel>Requested changes</FieldLabel>
              <Textarea
                value={feedback}
                onValueChange={(next) => {
                  setFeedback(next);
                  setFeedbackError("");
                }}
                rows={4}
                disabled={!!pendingId}
              />
              <FieldDescription>
                Describe what should change and why.
              </FieldDescription>
              <FieldError>{feedbackError}</FieldError>
            </Field>
            {saveError && (
              <p role="alert" className="text-sm">
                {saveError}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="outline"
                disabled={!!pendingId}
                focusableWhenDisabled
                onClick={() => setRequestTarget(null)}
              >
                Cancel
              </Button>
              <Button
                disabled={
                  !requested || !!pendingId || requested.status !== "pending"
                }
                focusableWhenDisabled
                onClick={async () => {
                  if (!feedback.trim()) {
                    setFeedbackError(
                      "Describe the changes needed before sending.",
                    );
                    return;
                  }
                  if (requested)
                    await decide(requested, {
                      status: "changes-requested",
                      feedback: feedback.trim(),
                    });
                }}
              >
                {pendingId ? "Saving…" : "Send request"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
