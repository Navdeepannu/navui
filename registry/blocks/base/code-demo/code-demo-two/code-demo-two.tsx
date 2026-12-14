"use client";

import { useState } from "react";
import { AudioLines, ChevronDown, Sparkles } from "lucide-react";

import { CodeBlock, type CodeExample } from "@/components/code-block";

const models = [
  {
    id: "gpt-4.1",
    label: "GPT-4.1",
    provider: "openai",
  },
  {
    id: "gpt-4.1-mini",
    label: "GPT-4.1 Mini",
    provider: "openai",
  },
  {
    id: "claude-sonnet-4-20250514",
    label: "Claude Sonnet 4",
    provider: "anthropic",
  },
  {
    id: "gemini-2.5-flash",
    label: "Gemini 2.5 Flash",
    provider: "google",
  },
] as const;

type Model = (typeof models)[number];

function createExamples(
  model: Model,
  gateway: boolean,
): readonly CodeExample[] {
  const providerImport = gateway
    ? ""
    : `import { ${model.provider} } from '@ai-sdk/${model.provider}';`;

  const modelValue = gateway
    ? `'${model.provider}/${model.id}'`
    : `${model.provider}('${model.id}')`;

  return [
    {
      id: "generate",
      label: "Generate text",
      language: "typescript",
      icon: <Sparkles className="size-4" />,
      code: `import { generateText } from 'ai';
${providerImport}

const { text } = await generateText({
  model: ${modelValue},
  prompt: 'Explain quantum computing.',
});

console.log(text);`,
    },
    {
      id: "stream",
      label: "Stream text",
      language: "typescript",
      icon: <AudioLines className="size-4" />,
      code: `import { streamText } from 'ai';
${providerImport}

const result = streamText({
  model: ${modelValue},
  prompt: 'Explain quantum computing.',
});

for await (const chunk of result.textStream) {
  process.stdout.write(chunk);
}`,
    },
  ];
}

export default function CodeDemoTwo() {
  const [modelId, setModelId] = useState<Model["id"]>(models[0].id);

  const [gateway, setGateway] = useState(false);

  const model = models.find((item) => item.id === modelId) ?? models[0];

  const examples = createExamples(model, gateway);

  return (
    <section className="overflow-hidden bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        {/* Section content */}

        <div>
          <h2 className="max-w-[14ch] text-4xl font-normal tracking-tight text-balance sm:text-6xl">
            Any Model One SDK
          </h2>

          <p className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground">
            A TypeScript toolkit for streaming responses, orchestrating agents,
            and integrating AI models into your applications.
          </p>
        </div>

        {/* Interactive code showcase */}

        <div className="relative isolate min-w-0">
          {/* Decorative background */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-12 -z-10 bg-[radial-gradient(ellipse_at_center,var(--foreground),transparent_65%)] opacity-[0.025] dark:opacity-[0.045]"
          />

          {/* Code panel */}

          <CodeBlock
            examples={examples}
            highlightChanges
            showWindowControls={false}
            className="relative bg-card shadow-sm"
          />

          {/* Model configuration */}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            {/* Model selector */}

            <div className="relative min-w-0">
              <select
                aria-label="AI model"
                value={modelId}
                onChange={(event) => {
                  const nextModel = models.find(
                    (item) => item.id === event.target.value,
                  );

                  if (nextModel) {
                    setModelId(nextModel.id);
                  }
                }}
                className="h-9 max-w-full appearance-none rounded-md border border-border bg-background py-1.5 pr-9 pl-3 text-sm text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {models.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>

              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted-foreground"
              />
            </div>

            {/* AI Gateway switch */}

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground select-none">
              <input
                type="checkbox"
                role="switch"
                checked={gateway}
                onChange={(event) => setGateway(event.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="relative h-5 w-9 shrink-0 rounded-full bg-muted-foreground/20 transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-background after:shadow-sm after:transition-transform peer-checked:after:translate-x-4 peer-checked:after:bg-primary-foreground motion-reduce:transition-none motion-reduce:after:transition-none"
              />
              Use AI Gateway
            </label>
          </div>

          {/* Accessible update announcement */}

          <p role="status" className="sr-only">
            Code updated for {model.label}
            {gateway ? " using AI Gateway" : ""}.
          </p>
        </div>
      </div>
    </section>
  );
}
