import type { ReactNode } from "react";

import { OnThisPage } from "./on-the-page";

export function DocumentationLayout({
  children,
  contentId,
}: {
  children: ReactNode;
  contentId: string;
}) {
  return (
    <div className="grid w-full min-w-0 items-start gap-8 min-[768px]:grid-cols-[minmax(0,1fr)_8rem] min-[1024px]:grid-cols-[minmax(0,1fr)_10rem] md:gap-4 lg:gap-8 xl:gap-10">
      <main
        id={contentId}
        data-documentation-content=""
        className="mx-auto flex w-full max-w-[52rem] min-w-0 flex-col gap-6 sm:gap-10 [&_:is(h2,h3)[id]]:[scroll-margin-block-start:2rem]"
      >
        {children}
      </main>
      <OnThisPage key={contentId} contentId={contentId} />
    </div>
  );
}
