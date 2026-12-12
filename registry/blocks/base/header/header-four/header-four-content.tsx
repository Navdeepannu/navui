type NavigationLink = {
  name: string;
  href: string;
};

type NavigationGroup = {
  title: string;
  items: NavigationLink[];
};

export type NavigationItem =
  | {
      name: string;
      href: string;
      groups?: never;
    }
  | {
      name: string;
      href?: never;
      groups: NavigationGroup[];
    };

export const navigationItems: NavigationItem[] = [
  {
    name: "Products",
    groups: [
      {
        title: "Platform",
        items: [
          {
            name: "Cloud Hosting",
            href: "#",
          },
          {
            name: "Edge Network",
            href: "#",
          },
          {
            name: "Data Storage",
            href: "#",
          },
          {
            name: "Monitoring",
            href: "#",
          },
        ],
      },
      {
        title: "Developer Tools",
        items: [
          {
            name: "Automation",
            href: "#",
          },
          {
            name: "Preview Environments",
            href: "#",
          },
          {
            name: "Analytics",
            href: "#",
          },
          {
            name: "Integrations",
            href: "#",
          },
        ],
      },
    ],
  },
  {
    name: "Resources",
    groups: [
      {
        title: "Learn",
        items: [
          {
            name: "Guides",
            href: "#",
          },
          {
            name: "Articles",
            href: "#",
          },
          {
            name: "Examples",
            href: "#",
          },
          {
            name: "Courses",
            href: "#",
          },
        ],
      },
      {
        title: "Connect",
        items: [
          {
            name: "Community",
            href: "#",
          },
          {
            name: "Customer Stories",
            href: "#",
          },
          {
            name: "Events",
            href: "#",
          },
          {
            name: "Support",
            href: "#",
          },
        ],
      },
    ],
  },
  {
    name: "Pricing",
    href: "#",
  },
  {
    name: "Docs",
    href: "#",
  },
];
