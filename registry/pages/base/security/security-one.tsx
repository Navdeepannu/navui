import type { ReactNode } from "react";

import { AsciiLogo } from "@/components/ui/ascii-logo";
import { Button } from "@/components/ui/button";
import SecurityCapabilities from "@/registry/blocks/base/security/security-one/security-one";

export type SecurityOneProps = {
  title?: string;
  introduction?: string;
  logoSrc?: string;
  credentials?: readonly {
    name: string;
    detail: string;
    evidenceHref?: string;
  }[];
  accessContent?: ReactNode;
  privacyContent?: ReactNode;
  trustCenterHref?: string;
};

const sampleLogo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath fill='black' d='M50 5 85 20v25c0 25-15 40-35 50C30 85 15 70 15 45V20Z'/%3E%3C/svg%3E";

export default function SecurityOne({
  title = "Trust starts with transparency.",
  introduction = "A place to explain how your product protects information, manages access and earns trust.",
  logoSrc = sampleLogo,
  credentials = [],
  accessContent = "Describe the authentication methods, role permissions and account lifecycle controls your product actually supports.",
  privacyContent = "Explain what you collect, how long you retain it and how customers can request access or deletion. Link to your published policies and documented processes.",
  trustCenterHref,
}: SecurityOneProps = {}) {
  return (
    <main className="bg-background text-foreground">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-16 sm:px-8 sm:pt-24">
        <header className="grid gap-5 sm:grid-cols-2 sm:items-end sm:gap-12">
          <h1 className="max-w-[16ch] text-4xl font-medium tracking-tight text-balance sm:text-5xl">
            {title}
          </h1>
          <p className="max-w-md leading-relaxed text-muted-foreground">
            {introduction}
          </p>
        </header>
        <AsciiLogo src={logoSrc} className="h-72 sm:h-96" />
        <p className="text-sm leading-6 text-muted-foreground">
          Illustrative security page. The example describes topics to document;
          it does not verify controls or certify compliance.
        </p>
        <section
          aria-labelledby="compliance-heading"
          className="grid gap-5 border-t pt-8"
        >
          <h2
            id="compliance-heading"
            className="text-2xl font-medium tracking-tight"
          >
            Compliance and evidence
          </h2>
          {credentials.length ? (
            <dl className="grid gap-6 sm:grid-cols-2">
              {credentials.map((item) => (
                <div key={item.name}>
                  <dt className="font-medium">{item.name}</dt>
                  <dd className="mt-2 text-sm leading-6 text-muted-foreground">
                    {item.detail}
                    {item.evidenceHref && (
                      <a
                        href={item.evidenceHref}
                        className="ms-2 rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        Review evidence
                      </a>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="max-w-2xl leading-relaxed text-muted-foreground">
              No certifications are asserted in this example. Publish
              credentials here only with current evidence and a clearly defined
              scope.
            </p>
          )}
        </section>
      </div>
      <SecurityCapabilities
        title="Security capabilities"
        description="Use these sections to explain your implemented controls. The following content is illustrative."
        controls={[
          {
            id: "encryption",
            name: "Encryption",
            detail:
              "Document encryption coverage and key management responsibilities.",
          },
          {
            id: "monitoring",
            name: "Monitoring",
            detail:
              "Explain how incidents are detected, triaged and communicated.",
          },
          {
            id: "continuity",
            name: "Business continuity",
            detail: "Describe tested backup and recovery procedures.",
          },
          {
            id: "development",
            name: "Secure development",
            detail:
              "Describe review, testing and vulnerability handling practices.",
          },
        ]}
      />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 sm:px-8 sm:pb-24">
        <section
          aria-labelledby="access-heading"
          className="grid gap-5 border-t pt-8 md:grid-cols-2"
        >
          <h2
            id="access-heading"
            className="text-2xl font-medium tracking-tight"
          >
            Identity and access management
          </h2>
          <div className="max-w-prose leading-relaxed text-muted-foreground">
            {accessContent}
          </div>
        </section>
        <section
          aria-labelledby="privacy-heading"
          className="grid gap-5 border-t pt-8 md:grid-cols-2"
        >
          <h2
            id="privacy-heading"
            className="text-2xl font-medium tracking-tight"
          >
            Privacy and data protection
          </h2>
          <div className="max-w-prose leading-relaxed text-muted-foreground">
            {privacyContent}
          </div>
        </section>
        {trustCenterHref && (
          <div className="flex flex-wrap items-center justify-between gap-6 border-t pt-8">
            <h2 className="text-xl font-medium">
              Explore the details behind our security.
            </h2>
            <Button nativeButton={false} render={<a href={trustCenterHref} />}>
              Visit trust center
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
