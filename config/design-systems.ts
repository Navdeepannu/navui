export const designSystemIds = ["base", "pro"] as const;
export type DesignSystemId = (typeof designSystemIds)[number];

export const designSystems = [
  {
    id: "base",
    name: "Base",
    tier: "Free",
    description:
      "Reusable blocks for a consumer’s existing light and dark theme.",
  },
  {
    id: "pro",
    name: "Pro",
    tier: "Paid",
    description:
      "The paid design system is planned. There are no published Pro blocks yet.",
  },
] as const;

export function isDesignSystemId(value: string): value is DesignSystemId {
  return designSystems.some((system) => system.id === value);
}

export function getDesignSystem(id: DesignSystemId) {
  return designSystems.find((system) => system.id === id);
}
