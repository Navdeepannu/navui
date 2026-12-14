import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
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

const project = process.cwd();
const generator = path.join(project, "scripts/registry/generate.mjs");
const removedNames = [
  "base-use-case-one",
  "base-use-case-two",
  "base-release-use-cases",
  "base-description-list-one",
  "base-description-list-two",
  "base-release-specification",
];

function generate(directory, ...args) {
  return execFileSync(
    process.execPath,
    [
      "--disable-warning=ExperimentalWarning",
      "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON",
      "--experimental-strip-types",
      generator,
      ...args,
    ],
    { cwd: directory, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
}

test("scoped category removal prunes canonical and legacy payloads while preserving unrelated registry drift", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "navui-scoped-registry-"));
  try {
    for (const folder of ["registry", "components", "config", "lib", "hooks"])
      symlinkSync(
        path.join(project, folder),
        path.join(directory, folder),
        "dir",
      );
    mkdirSync(path.join(directory, "public/r"), { recursive: true });
    const untouched = {
      name: "unrelated-payload",
      type: "registry:ui",
      files: [],
      title: "Local metadata remains unchanged",
    };
    const index = {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "navui",
      homepage: "https://navui.dev",
      items: [
        untouched,
        ...removedNames.map((name) => ({
          name,
          type: "registry:block",
          files: [],
        })),
      ],
    };
    const contents = JSON.stringify(index, null, 2) + "\n";
    for (const file of ["registry.json", "public/r/registry.json"])
      writeFileSync(path.join(directory, file), contents);
    const unrelated =
      '{"name":"unrelated-payload","content":"pre-existing local bytes"}';
    writeFileSync(
      path.join(directory, "public/r/unrelated-payload.json"),
      unrelated,
    );
    for (const name of removedNames)
      writeFileSync(
        path.join(directory, `public/r/${name}.json`),
        JSON.stringify({ name }),
      );
    const scope = `--only=${removedNames.join(",")}`;
    generate(directory, scope);
    for (const file of ["registry.json", "public/r/registry.json"])
      assert.deepEqual(
        JSON.parse(readFileSync(path.join(directory, file), "utf8")),
        { ...index, items: [untouched] },
      );
    assert.equal(
      readFileSync(
        path.join(directory, "public/r/unrelated-payload.json"),
        "utf8",
      ),
      unrelated,
    );
    for (const name of removedNames)
      assert.equal(
        existsSync(path.join(directory, `public/r/${name}.json`)),
        false,
      );
    generate(directory, "--check", scope);
    generate(directory, scope);
    assert.equal(
      readFileSync(
        path.join(directory, "public/r/unrelated-payload.json"),
        "utf8",
      ),
      unrelated,
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("scoped regeneration can refresh a selected existing item without changing other payloads", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "navui-scoped-refresh-"));
  try {
    for (const folder of ["registry", "components", "config", "lib", "hooks"])
      symlinkSync(
        path.join(project, folder),
        path.join(directory, folder),
        "dir",
      );
    mkdirSync(path.join(directory, "public/r"), { recursive: true });
    const index = {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "navui",
      homepage: "https://navui.dev",
      items: [
        { name: "unchanged", type: "registry:ui", files: [] },
        { name: "base-stats-two", type: "registry:block", files: [] },
      ],
    };
    for (const file of ["registry.json", "public/r/registry.json"])
      writeFileSync(
        path.join(directory, file),
        JSON.stringify(index, null, 2) + "\n",
      );
    writeFileSync(
      path.join(directory, "public/r/unchanged.json"),
      "unchanged bytes",
    );
    generate(directory, "--only=base-code-demo-two");
    const payload = JSON.parse(
      readFileSync(
        path.join(directory, "public/r/base-code-demo-two.json"),
        "utf8",
      ),
    );
    assert.equal(payload.name, "base-code-demo-two");
    assert.ok(payload.files[0].content.includes("CodeDemoTwo"));
    for (const file of ["registry.json", "public/r/registry.json"]) {
      const next = JSON.parse(readFileSync(path.join(directory, file), "utf8"));
      assert.equal(next.items.length, 3);
      assert.deepEqual(next.items[0], index.items[0]);
      assert.equal(next.items[1].name, "base-code-demo-two");
      assert.deepEqual(next.items[2], index.items[1]);
    }
    assert.equal(
      readFileSync(path.join(directory, "public/r/unchanged.json"), "utf8"),
      "unchanged bytes",
    );
    generate(directory, "--check", "--only=base-code-demo-two");
    assert.throws(() => generate(directory, "--only="), /Command failed/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
