export const siteConfig = {
  name: "NavUI",
  author: "Navdeep Singh",
  description:
    "Original, thoughtfully designed React components. An independent design engineering project by Navdeep Singh.",
  url: "https://navui.dev/",
  links: {
    github: "https://github.com/Navdeepannu/navui",
    x: "https://x.com/navdeepannu0",
  },
} as const;

export const homeNavigation = { title: "Overview", href: "/" } as const;

export const primaryNavigation = [
  { title: "Components", href: "/components" },
  { title: "Blocks", href: "/blocks" },
  { title: "Illustrations", href: "/illustrations" },
  { title: "Pages", href: "/pages" },
] as const;

export const resourceNavigation = [
  { title: "Design System", href: "/design-system" },
  { title: "Brand", href: "/brand" },
] as const;

export const siteIdentity = {
  website: `${siteConfig.url}#website`,
  person: `${siteConfig.url}#person`,
} as const;
