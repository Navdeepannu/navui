import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import ts from "typescript";

import {
  displayInstallTarget,
  resolveIllustrationDistribution,
} from "../../registry/block-distribution.ts";
import { illustrationCatalog } from "../../registry/illustration-catalog.ts";

test("interactive illustrations install together as portable files with the exact viewer source", () => {
  const directory = mkdtempSync(
    path.join(tmpdir(), "navui-abstract-consumer-"),
  );
  try {
    symlinkSync(
      path.join(process.cwd(), "node_modules"),
      path.join(directory, "node_modules"),
      "dir",
    );
    const files = [];
    const contents = new Map();
    for (const slug of [
      "layer-stack",
      "contour-stack",
      "growth-sparkline",
      "ai-context-window",
      "ai-semantic-search",
      "ai-model-routing",
      "ai-document-processing",
      "ai-token-stream",
      "ai-agent-handoff",
    ]) {
      const entry = illustrationCatalog.find((item) => item.slug === slug);
      const distribution = resolveIllustrationDistribution(entry);
      const payload = JSON.parse(readFileSync(`public/r/${slug}.json`, "utf8"));
      assert.deepEqual(
        [...distribution.dependencies].sort(),
        slug.startsWith("ai-") ? ["lucide-react", "motion"] : ["motion"],
      );
      assert.deepEqual(payload.dependencies, distribution.item.dependencies);
      const hasLogo = ["ai-model-routing", "ai-token-stream"].includes(slug);
      assert.deepEqual(
        distribution.item.registryDependencies,
        hasLogo ? ["@navui/block-ui-svgs-openai"] : [],
      );
      assert.equal(distribution.files.length, hasLogo ? 2 : 1);
      assert.equal(payload.files[0].content, distribution.files[0].content);
      for (const file of distribution.files) {
        assert.doesNotMatch(
          file.content,
          /from ["']@\/(?:registry|app|components\/(?:site|documentation|library))\//,
        );
        const filename = path.join(
          directory,
          displayInstallTarget(file.target),
        );
        if (contents.has(filename)) {
          assert.equal(
            contents.get(filename),
            file.content,
            `Conflicting installed target: ${filename}`,
          );
          continue;
        }
        contents.set(filename, file.content);
        mkdirSync(path.dirname(filename), { recursive: true });
        writeFileSync(filename, file.content);
        files.push(filename);
      }
    }
    const program = ts.createProgram(files, {
      noEmit: true,
      baseUrl: directory,
      paths: { "@/*": ["./*"] },
      strict: true,
      skipLibCheck: true,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      esModuleInterop: true,
    });
    const diagnostics = ts.getPreEmitDiagnostics(program);
    assert.equal(
      diagnostics.length,
      0,
      ts.formatDiagnosticsWithColorAndContext(diagnostics, {
        getCurrentDirectory: () => directory,
        getCanonicalFileName: (name) => name,
        getNewLine: () => "\n",
      }),
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
