/** Bake Hairline's rounded solids into portable SVG paths; no Hairline runtime is shipped. */
import { readFile, writeFile } from "node:fs/promises";
import vm from "node:vm";

const kernelPath = new URL(
  "../../.agents/skills/hairline-create/kernel.js",
  import.meta.url,
);
const kernel = await readFile(kernelPath, "utf8");
for (const name of ["layer-stack", "contour-stack"]) {
  const figure = await readFile(
    new URL(`./figures/${name}.js`, import.meta.url),
    "utf8",
  );
  const context = vm.createContext({ hairline() {} });
  vm.runInContext(kernel, context);
  vm.runInContext(figure, context);
  const parts = vm.runInContext("geometry()", context);
  const output = new URL(
    `../../registry/illustrations/${name}.tsx`,
    import.meta.url,
  );
  const source = await readFile(output, "utf8");
  const geometry = `// BEGIN HAIRLINE GEOMETRY\nconst plates = ${JSON.stringify(parts, null, 2)} as const;\n// END HAIRLINE GEOMETRY`;
  await writeFile(
    output,
    source.replace(
      /\/\/ BEGIN HAIRLINE GEOMETRY[\s\S]*?\/\/ END HAIRLINE GEOMETRY/,
      () => geometry,
    ),
  );
  console.log(`${name}: projected ${parts.length} rounded solids`);
}
