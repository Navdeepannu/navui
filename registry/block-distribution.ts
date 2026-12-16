import { existsSync, readFileSync } from "node:fs";
import { posix as path } from "node:path";

import ts from "typescript";

import { illustrationCatalog } from "./illustration-catalog.ts";
import type {
  BlockCatalogEntry,
  IllustrationCatalogEntry,
  PageCatalogEntry,
  RegistryFile,
} from "./types.ts";

export type DistributionFile = RegistryFile & { content: string };

export type DistributionItem = {
  name: string;
  title: string;
  description: string;
  type: "registry:block" | "registry:ui";
  files: DistributionFile[];
  dependencies: string[];
  registryDependencies: string[];
  meta?: {
    category: string;
    collection?: "page";
    series: BlockCatalogEntry["series"];
    seriesNumber: number;
    designSystem: BlockCatalogEntry["designSystem"];
    implementation: BlockCatalogEntry["implementation"];
    logicalId: string;
  };
};

const uiSdkPins = {
  "@ui-sdk/core": "@ui-sdk/core@0.1.0-beta.17",
  "@ui-sdk/react": "@ui-sdk/react@0.1.0-beta.17",
} as const;

export function displayInstallTarget(target: string) {
  return target
    .replace(/^@components\//, "components/")
    .replace(/^@ui\//, "components/ui/")
    .replace(/^@lib\//, "lib/")
    .replace(/^@hooks\//, "hooks/");
}

function packageName(specifier: string) {
  const parts = specifier.split("/");
  return parts.slice(0, specifier.startsWith("@") ? 2 : 1).join("/");
}

function findModule(source: string) {
  return [
    source,
    `${source}.tsx`,
    `${source}.ts`,
    `${source}/index.tsx`,
    `${source}/index.ts`,
  ].find(
    (candidate) => /\.[cm]?[jt]sx?$/.test(candidate) && existsSync(candidate),
  );
}

function localSource(specifier: string, importer: string) {
  if (specifier.startsWith("."))
    return path.normalize(path.join(path.dirname(importer), specifier));
  if (specifier.startsWith("@/")) return specifier.slice(2);
}

function sharedFile(
  source: string,
  family: BlockCatalogEntry["implementation"],
) {
  const illustration = illustrationCatalog.find(
    ({ registry }) => registry.files[0].source === source,
  );
  if (illustration)
    return {
      name: illustration.registryName,
      file: illustration.registry.files[0],
      illustration,
    };
  const base = source.startsWith("components/ui/");
  const sdk = source.startsWith("registry/blocks/base/sdk/");
  const utility = /^(lib|hooks)\//.test(source);

  if (!base && !sdk && !utility)
    throw new Error(`Unsupported shared block dependency: ${source}`);
  if ((family === "ui-sdk" && base) || (family !== "ui-sdk" && sdk)) {
    throw new Error(
      `Block uses a primitive from another implementation: ${source}`,
    );
  }

  const relative = source.replace(
    /^(components\/ui|registry\/blocks\/base\/sdk)\//,
    "",
  );
  const name = `block-${base ? "ui" : sdk ? "sdk" : "shared"}-${relative.replace(/\.[^.]+$/, "").replaceAll("/", "-")}`;
  const target = base
    ? `@ui/${relative}`
    : sdk
      ? `@components/blocks/sdk/${relative}`
      : `@${source}`;
  const type =
    base || sdk
      ? "registry:ui"
      : source.startsWith("hooks/")
        ? "registry:hook"
        : "registry:lib";
  return {
    name,
    file: { source, target, type },
    illustration: undefined,
  } satisfies {
    name: string;
    file: RegistryFile;
    illustration?: (typeof illustrationCatalog)[number];
  };
}

function relativeImport(from: string, to: string, original: string) {
  const target = /\.[cm]?[jt]sx?$/.test(original)
    ? to
    : to.replace(/\.[cm]?[jt]sx?$/, "");
  const relative = path.relative(
    path.dirname(displayInstallTarget(from)),
    displayInstallTarget(target),
  );
  return relative.startsWith(".") ? relative : `./${relative}`;
}

function addCanonicalExport(content: string, file: string, exportName: string) {
  const ast = ts.createSourceFile(file, content, ts.ScriptTarget.Latest);
  for (const statement of ast.statements) {
    if (
      ts.isFunctionDeclaration(statement) &&
      statement.name &&
      statement.modifiers?.some(
        (modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword,
      )
    ) {
      const name = statement.name.text;
      const specifier = name === exportName ? name : `${name} as ${exportName}`;
      return `${content.trimEnd()}\n\nexport { ${specifier} };\n`;
    }
    if (
      ts.isExportAssignment(statement) &&
      ts.isIdentifier(statement.expression)
    ) {
      const name = statement.expression.text;
      if (name !== exportName)
        return `${content.trimEnd()}\n\nexport { ${name} as ${exportName} };\n`;
      const hasNamedExport = ast.statements.some(
        (candidate) =>
          ts.isFunctionDeclaration(candidate) &&
          candidate.name?.text === name &&
          candidate.modifiers?.some(
            (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
          ),
      );
      return hasNamedExport
        ? content
        : `${content.trimEnd()}\n\nexport { ${name} };\n`;
    }
  }
  throw new Error(
    `${file}: use a named default component so the install can expose ${exportName}.`,
  );
}

export function resolveBlockDistribution(
  block: BlockCatalogEntry | PageCatalogEntry,
  distribution: "canonical" | "legacy" | "former" = "canonical",
) {
  const isPage = block.collection === "page";
  const legacy = distribution === "legacy";
  const movedAlias = legacy && Boolean(block.previousCategory);
  const former = distribution === "former";
  const logicalId = former ? block.formerLogicalId : block.logicalId;
  const slug = former ? block.formerCanonicalSlug : block.canonicalSlug;
  if (!logicalId || !slug) throw new Error(`No former series for ${block.id}.`);
  const title = movedAlias
    ? block.title
    : former
      ? block.canonicalTitle.replace(/ One$/, " Two")
      : block.canonicalTitle;
  const root =
    block.designSystem === "base"
      ? movedAlias
        ? block.concept
        : logicalId
      : `${block.designSystem}-${logicalId}`;
  const stem = movedAlias
    ? block.slug
    : block.implementation === "ui-sdk"
      ? `${root}-ui-sdk`
      : root;
  function supportingName(file: RegistryFile) {
    if (movedAlias) return path.basename(file.target);
    const filename = path.basename(file.source);
    return former && filename.startsWith(`${block.logicalId}-`)
      ? logicalId + filename.slice(block.logicalId.length)
      : filename;
  }
  const ownFiles = new Map<string, RegistryFile>(
    block.registry.files
      .filter(
        (file) =>
          legacy ||
          (!file.legacyOnly &&
            !file.source.startsWith("registry/blocks/base/sdk/")),
      )
      .map((file, index) => [
        file.source,
        {
          ...file,
          target:
            (legacy && !movedAlias) ||
            file.type === "registry:file" ||
            (file.shared && file.target.startsWith("@components/"))
              ? file.target
              : index === 0
                ? isPage
                  ? `@components/pages/${block.slug}.tsx`
                  : `@components/blocks/${stem}.tsx`
                : block.registry.fileLayout === "flat"
                  ? `@components/blocks/${block.designSystem === "base" ? "" : `${block.designSystem}-`}${supportingName(file)}`
                  : `@components/blocks/${root}/${supportingName(file)}`,
        },
      ]),
  );
  const installName = legacy
    ? block.registryName
    : isPage
      ? block.registryName
      : `${block.designSystem}-${slug}`;
  const item: DistributionItem = {
    name: installName,
    title,
    description: block.description,
    type: "registry:block",
    meta: {
      category: block.category,
      ...(isPage && { collection: "page" as const }),
      series: former ? "two" : block.series,
      seriesNumber: former ? 2 : block.seriesNumber,
      designSystem: block.designSystem,
      implementation: block.implementation,
      logicalId,
    },
    files: [],
    dependencies: [],
    registryDependencies: [],
  };
  const result = resolveSources(
    item,
    ownFiles,
    block.implementation,
    block.registry.dependencies,
    legacy,
  );
  if (!legacy || movedAlias) {
    const primarySource = result.item.files[0];
    primarySource.content = addCanonicalExport(
      primarySource.content,
      primarySource.source,
      title.replaceAll(" ", ""),
    );
  }
  return result;
}

export function resolveIllustrationDistribution(
  illustration: IllustrationCatalogEntry,
) {
  return resolveSources(
    {
      name: illustration.registryName,
      title: illustration.title,
      description: illustration.description,
      type: "registry:ui",
      files: [],
      dependencies: [],
      registryDependencies: [],
    },
    new Map(illustration.registry.files.map((file) => [file.source, file])),
    "independent",
    illustration.registry.dependencies,
  );
}

function resolveSources(
  item: DistributionItem,
  ownFiles: Map<string, RegistryFile>,
  family: BlockCatalogEntry["implementation"],
  packages: readonly string[],
  includeExtra = false,
) {
  const items = new Map<string, DistributionItem>();
  const targetOwners = new Map<string, string>();
  const visited = new Set<string>();
  const declaredPackages = new Map(
    packages.map((name) => [name.replace(/@[^@/]+$/, ""), name]),
  );
  function visit(file: RegistryFile, owner: DistributionItem) {
    const target = displayInstallTarget(file.target);
    const previous = targetOwners.get(target);
    if (previous && previous !== file.source)
      throw new Error(`Conflicting sources for ${target}`);
    targetOwners.set(target, file.source);
    if (visited.has(target)) return;
    visited.add(target);
    const content = readFileSync(file.source, "utf8");
    const result = { ...file, content };
    owner.files.push(result);
    if (!/\.[cm]?[jt]sx?$/.test(file.source)) return;
    const replacements = [];

    for (const { fileName, pos } of ts.preProcessFile(content, true, true)
      .importedFiles) {
      const local = localSource(fileName, file.source);
      if (local) {
        const source = ownFiles.has(local) ? local : findModule(local);
        if (!source)
          throw new Error(`${file.source}: cannot resolve ${fileName}`);
        const own = ownFiles.get(source);
        const dependency = own ? null : sharedFile(source, family);
        const installFile = own ?? dependency!.file;
        let dependencyOwner = owner;
        if (dependency) {
          dependencyOwner = items.get(dependency.name) ?? {
            name: dependency.name,
            title: dependency.illustration?.title ?? dependency.name,
            description:
              dependency.illustration?.description ??
              "Shared source used by NavUI blocks.",
            type: "registry:ui",
            files: [],
            registryDependencies: [],
            dependencies: [],
          };
          items.set(dependency.name, dependencyOwner);
          const registryName = `@navui/${dependency.name}`;
          if (
            owner !== dependencyOwner &&
            !owner.registryDependencies.includes(registryName)
          ) {
            owner.registryDependencies.push(registryName);
          }
        }
        const specifier = fileName.startsWith(".")
          ? relativeImport(file.target, installFile.target, fileName)
          : `@/${displayInstallTarget(installFile.target).replace(/\.[cm]?[jt]sx?$/, "")}`;
        if (specifier !== fileName)
          replacements.push({ pos: pos + 1, fileName, specifier });
        visit(installFile, dependencyOwner);
      } else {
        const npm = packageName(fileName);
        if (["react", "react-dom", "next"].includes(npm)) continue;
        const provider = npm.startsWith("@ui-sdk/")
          ? "ui-sdk"
          : npm.startsWith("@base-ui/") ||
              npm.startsWith("@radix-ui/") ||
              npm === "radix-ui"
            ? "shadcn"
            : undefined;
        if (provider && family !== provider) {
          throw new Error(
            `${file.source}: ${npm} does not match the ${family} implementation.`,
          );
        }
        const pin =
          declaredPackages.get(npm) ??
          uiSdkPins[npm as keyof typeof uiSdkPins] ??
          npm;
        if (!owner.dependencies.includes(pin)) owner.dependencies.push(pin);
        if (
          npm === "@ui-sdk/react" &&
          !owner.dependencies.includes(uiSdkPins["@ui-sdk/core"])
        ) {
          owner.dependencies.push(uiSdkPins["@ui-sdk/core"]);
        }
      }
    }

    for (const { pos, fileName, specifier } of replacements.reverse()) {
      if (result.content.slice(pos, pos + fileName.length) !== fileName)
        throw new Error(`Invalid import range in ${file.source}`);
      result.content =
        result.content.slice(0, pos) +
        specifier +
        result.content.slice(pos + fileName.length);
    }
  }

  const primary = ownFiles.values().next().value;
  if (primary) visit(primary, item);
  for (const file of ownFiles.values()) {
    if (includeExtra || file.type === "registry:file") visit(file, item);
  }
  const shared = [...items.values()];
  return {
    item,
    shared,
    files: [...item.files, ...shared.flatMap((dependency) => dependency.files)],
    dependencies: [
      ...new Set(
        [item, ...shared].flatMap((dependency) => dependency.dependencies),
      ),
    ],
  };
}
