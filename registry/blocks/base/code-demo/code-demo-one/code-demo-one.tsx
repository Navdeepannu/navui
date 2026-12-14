"use client";

import { AudioLines, Sparkles } from "lucide-react";

import { CodeBlock, CodeExample } from "@/components/code-block";

const examples: readonly CodeExample[] = [
  {
    id: "generate",
    label: "Generate text",
    language: "typescript",
    icon: <Sparkles className="size-4" />,
    code: `import { generateText } from 'ai';

const { text } = await generateText({
  model: 'your-model',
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

const result = streamText({
  model: 'your-model',
  prompt: 'Explain quantum computing.',
});

for await (const chunk of result.textStream) {
  process.stdout.write(chunk);
}`,
  },
];

export default function CodeDemoOne() {
  return (
    <section className="overflow-hidden bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center gap-4">
          <h2 className="max-w-[18ch] text-4xl tracking-tight text-balance sm:text-6xl">
            From your first request to production
          </h2>

          <p className="max-w-sm text-base leading-relaxed text-muted-foreground lg:justify-self-end">
            Generate complete responses or stream them in real time. One unified
            interface for building intelligent applications.
          </p>
        </div>

        <div className="relative isolate mt-12 sm:mt-16">
          <div className="relative mx-auto max-w-6xl">
            <CodeBlock examples={examples} className="bg-card shadow-sm" />
          </div>
        </div>
      </div>
    </section>
  );
}
