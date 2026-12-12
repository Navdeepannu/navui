"use client";

import Link from "next/link";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";

import { Button } from "@/registry/components/button";
import {
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/registry/components/menu";

export function SelectionMenu({
  label,
  value,
  options,
  icon: Icon,
}: {
  label: string;
  value: string;
  options: { value: string; label: string; href: string; hint?: string }[];
  icon?: LucideIcon;
}) {
  const selected =
    options.find((option) => option.value === value) ?? options[0];
  const selectedLabel = selected?.label ?? label;
  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="ghost" size="xs" />}
        aria-label={`${label}: ${selectedLabel}`}
        title={label}
        data-toolbar-filter-trigger
      >
        {Icon && (
          <Icon
            aria-hidden="true"
            data-icon="inline-start"
            className="text-muted-foreground"
          />
        )}
        <span className="text-muted-foreground">{label}</span>
        <span data-selection-value>{selectedLabel}</span>
        <ChevronDown
          aria-hidden="true"
          data-icon="inline-end"
          className="text-muted-foreground"
        />
      </MenuTrigger>
      <MenuContent
        data-toolbar-menu
        side="bottom"
        align="start"
        aria-label={label}
      >
        <MenuRadioGroup value={selected?.value ?? value}>
          {options.map((option) => (
            <MenuRadioItem
              key={option.value}
              value={option.value}
              label={option.label}
              aria-label={option.label}
              aria-description={option.hint}
              closeOnSelect
              render={<Link href={option.href} />}
            >
              <span className="flex-1 text-start">{option.label}</span>
              {option.hint && (
                <span className="shrink-0 text-xs">{option.hint}</span>
              )}
              <MenuItemIndicator keepMounted>
                <Check aria-hidden="true" />
              </MenuItemIndicator>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
