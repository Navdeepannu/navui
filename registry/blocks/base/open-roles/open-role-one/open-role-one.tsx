import { ArrowUpRight, BriefcaseBusiness } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";

type Role = {
  id: string;
  title: string;
  team: string;
  location: string;
  type: string;
  href: string;
};

const defaultRoles: readonly Role[] = [
  {
    id: "design-engineer",
    title: "Design Engineer",
    team: "Design",
    location: "Remote, Americas",
    type: "Full-time",
    href: "#",
  },
  {
    id: "product-designer",
    title: "Senior Product Designer",
    team: "Design",
    location: "Toronto",
    type: "Full-time",
    href: "#",
  },
  {
    id: "brand-designer",
    title: "Brand Designer",
    team: "Design",
    location: "Remote",
    type: "Contract",
    href: "#",
  },
  {
    id: "frontend-engineer",
    title: "Frontend Engineer",
    team: "Engineering",
    location: "Remote, Americas",
    type: "Full-time",
    href: "#",
  },
  {
    id: "platform-engineer",
    title: "Platform Engineer",
    team: "Engineering",
    location: "Toronto",
    type: "Full-time",
    href: "#",
  },
  {
    id: "fullstack-engineer",
    title: "Full Stack Engineer",
    team: "Engineering",
    location: "New York",
    type: "Full-time",
    href: "#",
  },
  {
    id: "developer-advocate",
    title: "Developer Advocate",
    team: "Developer Experience",
    location: "Remote",
    type: "Full-time",
    href: "#",
  },
  {
    id: "product-marketing",
    title: "Product Marketing Manager",
    team: "Marketing",
    location: "North America",
    type: "Full-time",
    href: "#",
  },
];

type OpenRoleIndexProps = {
  title?: string;
  roles?: readonly Role[];
};

export default function OpenRoleIndex({
  title = "Open Roles",
  roles = defaultRoles,
}: OpenRoleIndexProps = {}) {
  const teams = [...new Set(roles.map((role) => role.team))];

  return (
    <section className="bg-background px-5 py-16 text-foreground sm:px-8 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-6xl">
        {/* Section header */}
        <div className="mb-12 sm:mb-16">
          <h2 className="text-3xl tracking-tight text-balance sm:text-4xl lg:text-5xl">
            {title}
          </h2>

          <p className="mt-4 text-sm text-muted-foreground">
            {roles.length} {roles.length === 1 ? "open role" : "open roles"}
          </p>
        </div>

        {/* Empty state */}
        {roles.length === 0 && (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <BriefcaseBusiness />
              </EmptyMedia>

              <EmptyTitle>No open roles</EmptyTitle>

              <EmptyDescription>
                There are no open positions at the moment. Please check back
                later.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {/* Department groups */}
        <div className="space-y-10 sm:space-y-14">
          {teams.map((team) => (
            <div key={team}>
              <h3 className="mb-4 text-sm font-medium text-muted-foreground">
                {team}
              </h3>

              <ul className="divide-y divide-border">
                {roles
                  .filter((role) => role.team === team)
                  .map((role) => (
                    <li key={role.id} className="py-1.5 first:pt-0 last:pb-0">
                      <Item
                        render={<a href={role.href} />}
                        className="group -mx-3 grid w-auto cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 rounded-lg px-3 py-3.5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] md:gap-x-6 md:py-4"
                      >
                        {/* Role title */}
                        <ItemContent className="min-w-0">
                          <ItemTitle className="wrap-anywhere sm:text-base">
                            {role.title}
                          </ItemTitle>
                        </ItemContent>

                        {/* Role metadata */}
                        <ItemContent className="col-start-1 row-start-2 min-w-0 md:col-start-2 md:row-start-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <ItemDescription className="line-clamp-none wrap-anywhere">
                              {role.location}
                            </ItemDescription>

                            <Badge variant="outline">{role.type}</Badge>
                          </div>
                        </ItemContent>

                        {/* Apply action */}
                        <ItemActions className="col-start-2 row-span-2 row-start-1 self-center justify-self-end md:col-start-3 md:row-span-1">
                          <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                            Apply now
                            <ArrowUpRight
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          </span>
                        </ItemActions>
                      </Item>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
