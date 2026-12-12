import {
  BarChart3,
  BookOpen,
  Building2,
  LayoutDashboard,
  PlugZap,
  ShieldCheck,
  Users,
} from "lucide-react";

export const menuItems = [
  {
    name: "Features",
    href: "#features",
    children: [
      {
        name: "Dashboard",
        description: "Track payments and revenue",
        href: "#dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Integrations",
        description: "Connect your payment stack",
        href: "#integrations",
        icon: PlugZap,
      },
      {
        name: "Security",
        description: "Built-in fraud protection",
        href: "#security",
        icon: ShieldCheck,
      },
    ],
  },
  {
    name: "Solutions",
    href: "#solutions",
    children: [
      {
        name: "Startups",
        description: "Launch payments faster",
        href: "#startups",
        icon: Building2,
      },
      {
        name: "Teams",
        description: "Manage payment operations",
        href: "#teams",
        icon: Users,
      },
      {
        name: "Analytics",
        description: "Understand your growth",
        href: "#analytics",
        icon: BarChart3,
      },
    ],
  },
  { name: "Pricing", href: "#pricing" },
  { name: "Docs", href: "#docs", icon: BookOpen },
];
