// Offsets use UTF-16 units, like DOM Range.
export const MARKS = ["bold", "italic", "strike", "underline"] as const;
export type Mark = (typeof MARKS)[number];
export type TextRun = { text: string; marks?: readonly Mark[]; href?: string };
export type RichTextValue = { text: string; html: string; runs: TextRun[] };
export type TextSelection = { from: number; to: number };

const BLOCKS = new Set([
  "DIV",
  "P",
  "LI",
  "BLOCKQUOTE",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
]);
const IGNORED = new Set([
  "SCRIPT",
  "STYLE",
  "IFRAME",
  "OBJECT",
  "VIDEO",
  "AUDIO",
]);
const TAGS: Record<Mark, string> = {
  bold: "strong",
  italic: "em",
  strike: "s",
  underline: "u",
};

export function safeHref(value: string) {
  try {
    const url = new URL(value.trim());
    if (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    )
      return url.href;
  } catch {
    return undefined;
  }
}

export function normalizeRuns(runs: readonly TextRun[]) {
  const output: TextRun[] = [];
  for (const run of runs) {
    for (const text of run.text.replace(/\r\n?/g, "\n").split(/(\n)/)) {
      if (!text) continue;
      const marks =
        text === "\n" ? [] : MARKS.filter((mark) => run.marks?.includes(mark));
      const href = text !== "\n" && run.href ? safeHref(run.href) : undefined;
      const previous = output.at(-1);
      if (
        text !== "\n" &&
        previous &&
        previous.text !== "\n" &&
        previous.href === href &&
        previous.marks?.join() === marks.join()
      ) {
        previous.text += text;
      } else {
        output.push({ text, marks, ...(href ? { href } : {}) });
      }
    }
  }
  return output;
}

function sliceRuns(runs: readonly TextRun[], from: number, to: number) {
  let offset = 0;
  const result: TextRun[] = [];
  for (const run of runs) {
    const end = offset + run.text.length;
    const start = Math.max(from, offset);
    const stop = Math.min(to, end);
    if (start < stop)
      result.push({
        ...run,
        text: run.text.slice(start - offset, stop - offset),
      });
    offset = end;
  }
  return result;
}

export function selectedRuns(
  runs: readonly TextRun[],
  { from, to }: TextSelection,
) {
  return sliceRuns(runs, from, to).filter((run) => run.text !== "\n");
}

export function activeMarks(
  runs: readonly TextRun[],
  selection: TextSelection,
) {
  const selected = selectedRuns(runs, selection);
  return selected.length
    ? MARKS.filter((mark) => selected.every((run) => run.marks?.includes(mark)))
    : [];
}

export function activeLink(runs: readonly TextRun[], selection: TextSelection) {
  const selected = selectedRuns(runs, selection);
  const href = selected[0]?.href;
  return href && selected.every((run) => run.href === href) ? href : undefined;
}

export function linkSelection(
  runs: readonly TextRun[],
  selection: TextSelection,
): TextSelection {
  const href = activeLink(runs, selection);
  if (!href) return selection;
  let offset = 0;
  let start = 0;
  for (const run of runs) {
    const end = offset + run.text.length;
    if (run.href !== href) {
      if (offset >= selection.to && start <= selection.from)
        return { from: start, to: offset };
      start = end;
    }
    offset = end;
  }
  return start <= selection.from ? { from: start, to: offset } : selection;
}

export function replaceRuns(
  runs: readonly TextRun[],
  { from, to }: TextSelection,
  replacement: readonly TextRun[],
) {
  return normalizeRuns([
    ...sliceRuns(runs, 0, from),
    ...replacement,
    ...sliceRuns(runs, to, Infinity),
  ]);
}

export function setMarks(
  runs: readonly TextRun[],
  selection: TextSelection,
  changes: Partial<Record<Mark, boolean>>,
) {
  const selected = sliceRuns(runs, selection.from, selection.to).map((run) => ({
    ...run,
    marks: MARKS.filter((mark) => changes[mark] ?? run.marks?.includes(mark)),
  }));
  return replaceRuns(runs, selection, selected);
}

export function setLink(
  runs: readonly TextRun[],
  selection: TextSelection,
  href?: string,
) {
  const safe = href ? safeHref(href) : undefined;
  if (href && !safe) return normalizeRuns(runs);
  return replaceRuns(
    runs,
    selection,
    sliceRuns(runs, selection.from, selection.to).map((run) => ({
      ...run,
      href: safe,
    })),
  );
}

// Parse only supported marks and links. Build selection offsets during the same walk.
export function readEditor(editor: HTMLElement) {
  const runs: TextRun[] = [];
  const boundaries = new WeakMap<Node, number[]>();
  const textStarts = new Map<Text, number>();
  const points = new Map<number, { node: Node; offset: number }>();
  let length = 0;

  function append(text: string, marks: readonly Mark[] = [], href?: string) {
    if (!text) return;
    runs.push({ text, marks, href });
    length += text.length;
  }

  function walk(
    element: HTMLElement,
    inherited: readonly Mark[],
    inheritedHref?: string,
  ) {
    const tag = element.tagName;
    const marks = new Set(inherited);
    const style = element.style;
    if (
      ["B", "STRONG"].includes(tag) ||
      style?.fontWeight === "bold" ||
      Number(style?.fontWeight) >= 600
    )
      marks.add("bold");
    if (
      style?.fontWeight === "normal" ||
      (style?.fontWeight &&
        Number(style.fontWeight) > 0 &&
        Number(style.fontWeight) < 600)
    )
      marks.delete("bold");
    if (
      ["I", "EM"].includes(tag) ||
      /^(italic|oblique)/.test(style?.fontStyle ?? "")
    )
      marks.add("italic");
    if (style?.fontStyle === "normal") marks.delete("italic");
    const decoration = `${style?.textDecorationLine} ${style?.textDecoration}`;
    if (tag === "U" || decoration.includes("underline")) marks.add("underline");
    if (
      ["S", "STRIKE", "DEL"].includes(tag) ||
      decoration.includes("line-through")
    )
      marks.add("strike");
    const href =
      tag === "A"
        ? safeHref(element.getAttribute("href") ?? "")
        : inheritedHref;
    const children = Array.from(element.childNodes);
    const offsets: number[] = [];
    let previousBlock = false;
    let previousVisible = false;
    children.forEach((child, index) => {
      const el = child.nodeType === 1 ? (child as HTMLElement) : null;
      const visible = el
        ? !IGNORED.has(el.tagName)
        : child.nodeType === 3 && !!child.nodeValue;
      const block = !!el && BLOCKS.has(el.tagName);
      if (visible && previousVisible && (previousBlock || block)) append("\n");
      offsets[index] = length;
      if (child.nodeType === 3) {
        const text = child as Text;
        textStarts.set(text, length);
        append(text.data, [...marks], href);
      } else if (el?.tagName === "BR") {
        if (
          index !== children.length - 1 ||
          !(element === editor || BLOCKS.has(tag))
        )
          append("\n");
      } else if (el && visible) {
        walk(el, [...marks], href);
      }
      if (visible) {
        previousBlock = block;
        previousVisible = true;
      }
    });
    offsets[children.length] = length;
    boundaries.set(element, offsets);
    offsets.forEach((position, offset) => {
      if (!points.has(position))
        points.set(position, { node: element, offset });
    });
  }

  walk(editor, []);

  return {
    runs: normalizeRuns(runs),
    length,
    offsetOf(node: Node, offset: number) {
      const start = textStarts.get(node as Text);
      return start === undefined
        ? boundaries.get(node)?.[offset]
        : start + offset;
    },
    pointAt(position: number) {
      const clamped = Math.max(0, Math.min(length, position));
      for (const [node, start] of textStarts) {
        if (node.length && start <= clamped && start + node.length >= clamped)
          return { node, offset: clamped - start };
      }
      return (
        points.get(clamped) ?? {
          node: editor,
          offset: editor.childNodes.length,
        }
      );
    },
  };
}

export function readSelection(
  editor: HTMLElement,
  model = readEditor(editor),
): TextSelection | null {
  const selection = editor.ownerDocument.getSelection();
  if (!selection?.rangeCount) return null;
  const range = selection.getRangeAt(0);
  if (
    !editor.contains(range.startContainer) ||
    !editor.contains(range.endContainer)
  )
    return null;
  const from = model.offsetOf(range.startContainer, range.startOffset);
  const to = model.offsetOf(range.endContainer, range.endOffset);
  return from === undefined || to === undefined ? null : { from, to };
}

export function restoreSelection(
  editor: HTMLElement,
  selection: TextSelection,
) {
  const model = readEditor(editor);
  const start = model.pointAt(selection.from);
  const end = model.pointAt(selection.to);
  const range = editor.ownerDocument.createRange();
  range.setStart(start.node, start.offset);
  range.setEnd(end.node, end.offset);
  const nativeSelection = editor.ownerDocument.getSelection();
  nativeSelection?.removeAllRanges();
  nativeSelection?.addRange(range);
}

export function writeEditor(editor: HTMLElement, runs: readonly TextRun[]) {
  const doc = editor.ownerDocument;
  const fragment = doc.createDocumentFragment();
  let line = doc.createElement("div");
  fragment.append(line);
  function finishLine() {
    if (!line.hasChildNodes()) line.append(doc.createElement("br"));
  }
  for (const run of normalizeRuns(runs)) {
    if (run.text === "\n") {
      finishLine();
      line = doc.createElement("div");
      fragment.append(line);
      continue;
    }
    let node: Node = doc.createTextNode(run.text);
    for (const mark of run.marks ?? []) {
      const wrapper = doc.createElement(TAGS[mark]);
      wrapper.append(node);
      node = wrapper;
    }
    if (run.href) {
      const link = doc.createElement("a");
      link.href = run.href;
      link.rel = "noopener noreferrer";
      link.append(node);
      node = link;
    }
    line.append(node);
  }
  finishLine();
  editor.replaceChildren(fragment);
}

export function serializeValue(
  editor: HTMLElement,
  rawRuns = readEditor(editor).runs,
): RichTextValue {
  const runs = normalizeRuns(rawRuns);
  const container = editor.ownerDocument.createElement("div");
  writeEditor(container, runs);
  return {
    text: runs.map((run) => run.text).join(""),
    html: container.innerHTML,
    runs,
  };
}
