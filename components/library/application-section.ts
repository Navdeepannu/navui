import type { ApplicationNavigation } from "./application-navigation";

export function getContextNavigation(
  pathname: string,
  navigation: ApplicationNavigation,
) {
  if (pathname.startsWith("/components")) return navigation.components;
  if (pathname.startsWith("/blocks"))
    return pathname.startsWith("/blocks/pro")
      ? navigation.proBlocks
      : navigation.blocks;
  if (pathname.startsWith("/illustrations")) return navigation.illustrations;
  if (pathname.startsWith("/pages")) return navigation.pages;
  if (pathname.startsWith("/design-system") || pathname.startsWith("/brand"))
    return navigation.foundations;
}
