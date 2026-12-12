"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  BoldIcon,
  CheckIcon,
  ItalicIcon,
  LinkIcon,
  StrikethroughIcon,
  Trash2Icon,
  UnderlineIcon,
  XIcon,
} from "lucide-react";

import { Button } from "./button";
import { Input } from "./input";
import {
  activeLink,
  activeMarks,
  linkSelection,
  MARKS,
  normalizeRuns,
  readEditor,
  readSelection,
  replaceRuns,
  restoreSelection,
  safeHref,
  selectedRuns,
  serializeValue,
  setLink,
  setMarks,
  writeEditor,
  type Mark,
  type RichTextValue,
  type TextRun,
  type TextSelection,
} from "./rich-text-editor-engine";
import { Toggle, ToggleGroup } from "./toggle";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "./toolbar";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

export type { Mark, RichTextValue, TextRun } from "./rich-text-editor-engine";

export type RichTextEditorProps = {
  defaultValue?: string | readonly TextRun[];
  onValueChange?: (value: RichTextValue) => void;
  readOnly?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

const controls = [
  { value: "bold", label: "Bold", icon: BoldIcon },
  { value: "italic", label: "Italic", icon: ItalicIcon },
  { value: "strike", label: "Strikethrough", icon: StrikethroughIcon },
  { value: "underline", label: "Underline", icon: UnderlineIcon },
] as const;

type Snapshot = { runs: TextRun[]; selection: TextSelection };
type Bubble = {
  rect: DOMRect;
  marks: Mark[];
  href?: string;
  hasLink: boolean;
  root: HTMLElement;
};
const sameSelection = (a: TextSelection | null, b: TextSelection | null) =>
  !!a && !!b && a.from === b.from && a.to === b.to;

export function RichTextEditor({
  defaultValue = "",
  onValueChange,
  readOnly = false,
  disabled = false,
  placeholder = "Write something…",
  className,
  id,
  "aria-label": ariaLabel = "Rich text editor",
  "aria-labelledby": ariaLabelledBy,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const initialValue = useRef(defaultValue);
  const initialized = useRef(false);
  const selected = useRef<TextSelection | null>(null);
  const dismissed = useRef<TextSelection | null>(null);
  const mayShowToolbar = useRef(false);
  const pointer = useRef<number | null>(null);
  const frame = useRef<number | null>(null);
  const editingLink = useRef(false);
  const composing = useRef(false);
  const history = useRef<{ entries: Snapshot[]; index: number }>({
    entries: [],
    index: -1,
  });
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [linkMode, setLinkMode] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const errorId = useId();
  const instructionsId = useId();
  const focusToolbarOnShow = useRef(false);
  const editable = !readOnly && !disabled;

  const record = useCallback((runs: TextRun[], selection: TextSelection) => {
    const state = history.current;
    const previous = state.entries[state.index];
    if (previous && JSON.stringify(previous.runs) === JSON.stringify(runs)) {
      previous.selection = selection;
      return;
    }
    state.entries = [
      ...state.entries.slice(0, state.index + 1),
      { runs, selection },
    ].slice(-100);
    state.index = state.entries.length - 1;
  }, []);

  useLayoutEffect(() => {
    const editor = editorRef.current;
    if (!editor || initialized.current) return;
    const initial = initialValue.current;
    const runs = normalizeRuns(
      typeof initial === "string" ? [{ text: initial }] : initial,
    );
    writeEditor(editor, runs);
    record(runs, { from: 0, to: 0 });
    // The DOM is intentionally uncontrolled so React never resets its caret.
    editor.dataset.empty = String(runs.length === 0);
    initialized.current = true;
  }, [record]);

  const hide = useCallback(() => {
    editingLink.current = false;
    focusToolbarOnShow.current = false;
    selected.current = null;
    setLinkMode(false);
    setBubble(null);
  }, []);

  const refresh = useCallback(() => {
    const editor = editorRef.current;
    if (!editor || !editable || pointer.current !== null || composing.current)
      return;
    const doc = editor.ownerDocument;
    if (editingLink.current || menuRef.current?.contains(doc.activeElement)) {
      const saved = selected.current;
      if (saved) {
        const model = readEditor(editor);
        const start = model.pointAt(saved.from);
        const end = model.pointAt(saved.to);
        const range = doc.createRange();
        range.setStart(start.node, start.offset);
        range.setEnd(end.node, end.offset);
        const rect = range.getBoundingClientRect();
        const runs = model.runs;
        setBubble((previous) =>
          previous
            ? {
                ...previous,
                rect,
                marks: activeMarks(runs, saved),
                href: activeLink(runs, saved),
                hasLink: selectedRuns(runs, saved).some((run) => !!run.href),
              }
            : previous,
        );
      }
      return;
    }
    if (!editor.contains(doc.activeElement)) {
      hide();
      return;
    }
    const selection = doc.getSelection();
    const model = readEditor(editor);
    const offsets = readSelection(editor, model);
    if (!selection?.rangeCount || !offsets || offsets.from === offsets.to) {
      dismissed.current = null;
      mayShowToolbar.current = false;
      hide();
      return;
    }
    if (!mayShowToolbar.current || sameSelection(dismissed.current, offsets))
      return;
    dismissed.current = null;
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) {
      hide();
      return;
    }
    const view = doc.defaultView;
    if (
      view &&
      (rect.bottom < 0 ||
        rect.top > view.innerHeight ||
        rect.right < 0 ||
        rect.left > view.innerWidth)
    ) {
      hide();
      return;
    }
    selected.current = offsets;
    setBubble({
      rect,
      marks: activeMarks(model.runs, offsets),
      href: activeLink(model.runs, offsets),
      hasLink: selectedRuns(model.runs, offsets).some((run) =>
        Boolean(run.href),
      ),
      root: doc.body,
    });
  }, [editable, hide]);

  const schedule = useCallback(() => {
    const view = editorRef.current?.ownerDocument.defaultView;
    if (!view || pointer.current !== null || frame.current !== null) return;
    frame.current = view.requestAnimationFrame(() => {
      frame.current = null;
      refresh();
    });
  }, [refresh]);

  useEffect(() => {
    const editor = editorRef.current;
    const doc = editor?.ownerDocument;
    const view = doc?.defaultView;
    if (!editor || !doc || !view) return;
    if (!editable) {
      // Derived from the actual DOM in the scheduled callback; no editable mode remains.
      pointer.current = null;
      const id = view.requestAnimationFrame(hide);
      return () => view.cancelAnimationFrame(id);
    }
    function down(event: PointerEvent) {
      if (event.button !== 0 || !event.isPrimary) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (menuRef.current?.contains(target)) return;
      if (editor?.contains(target)) {
        mayShowToolbar.current = false;
        pointer.current = event.pointerId;
        dismissed.current = null;
        hide();
      } else {
        mayShowToolbar.current = false;
        hide();
      }
    }
    function up(event: PointerEvent) {
      if (pointer.current !== event.pointerId) return;
      pointer.current = null;
      mayShowToolbar.current = true;
      schedule(); // Wait for native selection to settle after mouseup.
    }
    function cancel() {
      pointer.current = null;
      mayShowToolbar.current = false;
      hide();
    }
    function focus(event: FocusEvent) {
      const target = event.target;
      if (
        target instanceof Node &&
        !editor?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        mayShowToolbar.current = false;
        hide();
      }
    }
    doc.addEventListener("pointerdown", down, true);
    doc.addEventListener("pointerup", up, true);
    doc.addEventListener("pointercancel", cancel, true);
    doc.addEventListener("selectionchange", schedule);
    doc.addEventListener("focusin", focus);
    editor.addEventListener("keyup", schedule);
    view.addEventListener("blur", cancel);
    view.addEventListener("resize", schedule);
    view.visualViewport?.addEventListener("resize", schedule);
    view.visualViewport?.addEventListener("scroll", schedule);
    view.addEventListener("scroll", schedule, true);
    return () => {
      doc.removeEventListener("pointerdown", down, true);
      doc.removeEventListener("pointerup", up, true);
      doc.removeEventListener("pointercancel", cancel, true);
      doc.removeEventListener("selectionchange", schedule);
      doc.removeEventListener("focusin", focus);
      editor.removeEventListener("keyup", schedule);
      view.removeEventListener("blur", cancel);
      view.removeEventListener("resize", schedule);
      view.visualViewport?.removeEventListener("resize", schedule);
      view.visualViewport?.removeEventListener("scroll", schedule);
      view.removeEventListener("scroll", schedule, true);
      if (frame.current !== null) view.cancelAnimationFrame(frame.current);
      frame.current = null;
      pointer.current = null;
    };
  }, [editable, hide, schedule]);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    const view = menu?.ownerDocument.defaultView;
    if (!menu || !view || !bubble || !editable) return;
    const rect = bubble.rect;
    function positionMenu() {
      if (!menu || !view) return;
      const { width, height } = menu.getBoundingClientRect();
      const gap = 8;
      const viewport = view.visualViewport;
      const left = viewport?.offsetLeft ?? 0;
      const top = viewport?.offsetTop ?? 0;
      const right = left + (viewport?.width ?? view.innerWidth);
      const bottom = top + (viewport?.height ?? view.innerHeight);
      const x = Math.max(
        left + gap,
        Math.min(rect.left + rect.width / 2 - width / 2, right - width - gap),
      );
      const above = rect.top - height - gap;
      const y = Math.max(
        top + gap,
        Math.min(
          above >= top + gap ? above : rect.bottom + gap,
          bottom - height - gap,
        ),
      );
      menu.style.left = x + "px";
      menu.style.top = y + "px";
      menu.style.visibility = "visible";
    }
    positionMenu();
    if (focusToolbarOnShow.current) {
      focusToolbarOnShow.current = false;
      menu.querySelector<HTMLElement>("button")?.focus();
    }
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(positionMenu);
    observer.observe(menu);
    return () => observer.disconnect();
  }, [bubble, linkMode, editable]);

  useEffect(() => {
    if (linkMode && editable) inputRef.current?.focus();
  }, [linkMode, editable]);

  const publish = useCallback(
    (runs: TextRun[], selection: TextSelection, remember = true) => {
      const editor = editorRef.current;
      if (!editor) return;
      if (remember) record(runs, selection);
      const value = serializeValue(editor, runs);
      editor.dataset.empty = String(value.text.length === 0);
      onValueChange?.(value);
    },
    [onValueChange, record],
  );

  const commit = useCallback(
    (
      runs: TextRun[],
      before: TextSelection,
      after: TextSelection,
      keepToolbarFocus = false,
    ) => {
      const editor = editorRef.current;
      if (!editor || !editable) return;
      record(readEditor(editor).runs, before);
      editingLink.current = false;
      setLinkMode(false);
      dismissed.current = null;
      writeEditor(editor, runs);
      if (!keepToolbarFocus) editor.focus({ preventScroll: true });
      restoreSelection(editor, after);
      selected.current = after;
      publish(runs, after);
      schedule();
    },
    [editable, publish, record, schedule],
  );

  const insertText = useCallback(
    (text: string) => {
      const editor = editorRef.current;
      if (!editor || !editable) return;
      const model = readEditor(editor);
      const selection = readSelection(editor, model);
      if (!selection) return;
      const replacement = normalizeRuns([{ text }]);
      const after =
        selection.from +
        replacement.reduce((sum, run) => sum + run.text.length, 0);
      commit(replaceRuns(model.runs, selection, replacement), selection, {
        from: after,
        to: after,
      });
    },
    [commit, editable],
  );

  const moveHistory = useCallback(
    (delta: -1 | 1) => {
      const editor = editorRef.current;
      if (!editor || !editable) return;
      const state = history.current;
      const index = state.index + delta;
      const snapshot = state.entries[index];
      if (!snapshot) return;
      state.index = index;
      hide();
      dismissed.current = null;
      writeEditor(editor, snapshot.runs);
      editor.focus({ preventScroll: true });
      restoreSelection(editor, snapshot.selection);
      publish(snapshot.runs, snapshot.selection, false);
      schedule();
    },
    [editable, hide, publish, schedule],
  );

  // Native beforeinput also covers mobile keyboard actions and browser undo menus.
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !editable) return;
    const surface = editor;
    function beforeInput(event: InputEvent) {
      if (!event.cancelable || event.isComposing || composing.current) return;
      const model = readEditor(surface);
      const selection = readSelection(surface, model);
      if (selection) record(model.runs, selection);
      if (
        event.inputType === "insertParagraph" ||
        event.inputType === "insertLineBreak"
      ) {
        event.preventDefault();
        insertText("\n");
      } else if (
        event.inputType === "historyUndo" ||
        event.inputType === "historyRedo"
      ) {
        event.preventDefault();
        moveHistory(event.inputType === "historyUndo" ? -1 : 1);
      }
    }
    editor.addEventListener("beforeinput", beforeInput);
    return () => editor.removeEventListener("beforeinput", beforeInput);
  }, [editable, insertText, moveHistory, record]);

  function handleInput() {
    const editor = editorRef.current;
    if (!editor || !editable || composing.current) return;
    const model = readEditor(editor);
    const selection = readSelection(editor, model) ?? {
      from: model.length,
      to: model.length,
    };
    publish(model.runs, selection);
    dismissed.current = null;
    schedule();
  }

  function changeMarks(next: string[], currentSelection?: TextSelection) {
    const editor = editorRef.current;
    const selection = currentSelection ?? selected.current;
    if (!editor || !selection || selection.from === selection.to || !editable)
      return;
    const runs = readEditor(editor).runs;
    const current = activeMarks(runs, selection);
    const changes: Partial<Record<Mark, boolean>> = {};
    for (const mark of MARKS) {
      if (current.includes(mark) !== next.includes(mark))
        changes[mark] = next.includes(mark);
    }
    if (!Object.keys(changes).length) return;
    const keepFocus = menuRef.current?.contains(
      editor.ownerDocument.activeElement,
    );
    commit(setMarks(runs, selection, changes), selection, selection, keepFocus);
  }

  function openLink() {
    const editor = editorRef.current;
    const selection = selected.current;
    if (!editor || !selection || !editable) return;
    const runs = readEditor(editor).runs;
    selected.current = linkSelection(runs, selection);
    editingLink.current = true;
    setUrl(activeLink(runs, selection) ?? "");
    setError("");
    setLinkMode(true);
  }

  function applyLink(remove = false) {
    const editor = editorRef.current;
    const selection = selected.current;
    if (!editor || !selection || !editable) return;
    const href = remove ? undefined : safeHref(url);
    if (!remove && !href) {
      setError("Enter a valid http:// or https:// URL.");
      return;
    }
    commit(
      setLink(readEditor(editor).runs, selection, href),
      selection,
      selection,
    );
  }

  function cancelLink() {
    const editor = editorRef.current;
    const selection = selected.current;
    editingLink.current = false;
    setLinkMode(false);
    if (editor && selection) {
      editor.focus({ preventScroll: true });
      restoreSelection(editor, selection);
      schedule();
    }
  }

  function dismissToolbar() {
    const editor = editorRef.current;
    const selection = selected.current;
    dismissed.current = selection;
    hide();
    if (editor && selection) {
      editor.focus({ preventScroll: true });
      restoreSelection(editor, selection);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!editable || event.nativeEvent.isComposing) return;
    const editor = editorRef.current;
    if (!editor) return;
    const selection = readSelection(editor);
    const modifier = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();
    if (
      event.altKey &&
      event.key === "F10" &&
      selection &&
      selection.from !== selection.to
    ) {
      event.preventDefault();
      const button = menuRef.current?.querySelector<HTMLElement>("button");
      if (button) button.focus();
      else {
        mayShowToolbar.current = true;
        focusToolbarOnShow.current = true;
        dismissed.current = null;
        schedule();
      }
      return;
    }
    if (key === "escape" && bubble) {
      event.preventDefault();
      dismissToolbar();
      return;
    }
    if (!modifier || event.altKey) return;
    if (key === "z" || key === "y") {
      event.preventDefault();
      moveHistory(key === "y" || event.shiftKey ? 1 : -1);
      return;
    }
    const mark: Mark | undefined = !event.shiftKey
      ? ({ b: "bold", i: "italic", u: "underline" } as Record<string, Mark>)[
          key
        ]
      : key === "x"
        ? "strike"
        : undefined;
    if (!mark || !selection || selection.from === selection.to) return;
    event.preventDefault();
    const current = activeMarks(readEditor(editor).runs, selection);
    changeMarks(
      current.includes(mark)
        ? current.filter((value) => value !== mark)
        : [...current, mark],
      selection,
    );
  }

  return (
    <>
      <div
        className={[
          "relative w-full rounded-md border border-input bg-background text-foreground",
          editable
            ? "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background"
            : "",
          disabled ? "cursor-not-allowed opacity-60" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div
          id={id}
          ref={editorRef}
          contentEditable={editable}
          role="textbox"
          aria-label={ariaLabelledBy ? undefined : ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-multiline="true"
          aria-placeholder={placeholder}
          aria-describedby={instructionsId}
          aria-readonly={readOnly || undefined}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : 0}
          data-placeholder={placeholder}
          className="relative min-h-32 px-3 py-2 text-base leading-5 break-words whitespace-pre-wrap outline-none data-[empty=true]:before:pointer-events-none data-[empty=true]:before:absolute data-[empty=true]:before:text-muted-foreground data-[empty=true]:before:content-[attr(data-placeholder)] sm:pointer-fine:text-[13px] [&_a]:text-primary [&_a]:underline [&_strong]:font-semibold"
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => {
            composing.current = true;
            hide();
          }}
          onCompositionEnd={() => {
            composing.current = false;
            handleInput();
          }}
          onPaste={(event) => {
            if (!editable) return;
            event.preventDefault();
            insertText(event.clipboardData.getData("text/plain"));
          }}
          onDrop={(event) => {
            if (editable) event.preventDefault();
          }}
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a"))
              event.preventDefault();
          }}
        />
      </div>
      <span id={instructionsId} className="sr-only">
        Select text, then use Alt+F10 to focus the formatting toolbar. Escape
        returns to the editor.
      </span>

      {editable &&
        bubble &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-50 max-w-[calc(100vw-1rem)] rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md"
            style={{ visibility: "hidden" }}
            onMouseDown={(event) => {
              // Keep the document selection when pressing a control, but allow actual input focus.
              if (
                !(event.target instanceof Element) ||
                !event.target.closest("input")
              )
                event.preventDefault();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                if (linkMode) cancelLink();
                else dismissToolbar();
              }
            }}
          >
            {linkMode ? (
              <div className="flex max-w-full flex-col gap-1 p-1">
                <div className="flex items-center gap-1">
                  <Input
                    ref={inputRef}
                    aria-label="Link URL"
                    aria-invalid={!!error || undefined}
                    aria-describedby={error ? errorId : undefined}
                    placeholder="https://example.com"
                    inputMode="url"
                    autoComplete="url"
                    value={url}
                    onChange={(event) => {
                      setUrl(event.target.value);
                      setError("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        applyLink();
                      }
                    }}
                    className="w-48 min-w-0 flex-1"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Apply link"
                    onClick={() => applyLink()}
                  >
                    <CheckIcon />
                  </Button>
                  {bubble.hasLink && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remove link"
                      onClick={() => applyLink(true)}
                    >
                      <Trash2Icon />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Cancel link editing"
                    onClick={cancelLink}
                  >
                    <XIcon />
                  </Button>
                </div>
                {error && (
                  <p
                    id={errorId}
                    role="alert"
                    className="text-xs text-destructive"
                  >
                    {error}
                  </p>
                )}
              </div>
            ) : (
              <Toolbar
                aria-label="Text formatting"
                orientation="horizontal"
                className="flex flex-wrap items-center gap-0.5 border-0 bg-transparent p-0 shadow-none"
              >
                <ToggleGroup
                  orientation="horizontal"
                  multiple
                  aria-label="Text styles"
                  value={bubble.marks}
                  onValueChange={(next) => changeMarks(next)}
                >
                  {controls.map(({ value, label, icon: Icon }) => (
                    <Tooltip key={value}>
                      <TooltipTrigger
                        render={
                          <Toggle
                            size="icon"
                            value={value}
                            aria-label={label}
                            className="aria-pressed:bg-accent aria-pressed:text-accent-foreground"
                          />
                        }
                      >
                        <Icon aria-hidden="true" />
                      </TooltipTrigger>
                      <TooltipContent>{label}</TooltipContent>
                    </Tooltip>
                  ))}
                </ToggleGroup>
                <ToolbarSeparator />
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <ToolbarButton
                        render={<Button variant="ghost" size="icon" />}
                        type="button"
                        aria-label="Edit link"
                        aria-pressed={!!bubble.href}
                        className="aria-pressed:bg-accent"
                        onClick={openLink}
                      />
                    }
                  >
                    <LinkIcon aria-hidden="true" />
                  </TooltipTrigger>
                  <TooltipContent>Link</TooltipContent>
                </Tooltip>
              </Toolbar>
            )}
          </div>,
          bubble.root,
        )}
    </>
  );
}
