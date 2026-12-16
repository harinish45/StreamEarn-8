"use client";

import * as React from "react";
import { BorderBeam, type BorderBeamColorVariant } from "border-beam";
import { Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  useSurfaceTheme,
  type SurfaceTheme,
} from "@/components/ui/beam-search-utils/use-surface-theme";

export interface BeamSearchProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  alwaysOn?: boolean;
  colorVariant?: BorderBeamColorVariant;
  theme?: SurfaceTheme;
  trailing?: React.ReactNode;
  className?: string;
}

export function BeamSearch({
  value,
  defaultValue = "",
  onChange,
  onSubmit,
  placeholder = "Search…",
  alwaysOn = false,
  colorVariant = "colorful",
  theme = "auto",
  trailing,
  className,
}: BeamSearchProps) {
  const resolved = useSurfaceTheme(theme);
  const [inner, setInner] = React.useState(defaultValue);
  const [focused, setFocused] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const current = value ?? inner;

  const update = (next: string) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  return (
    <BorderBeam
      size="line"
      colorVariant={colorVariant}
      theme={resolved}
      active={alwaysOn || focused}
      className={cn("w-full min-w-0", className)}
    >
      <label
        className={cn(
          "flex h-11 w-full min-w-0 items-center gap-2.5 rounded-xl border border-border bg-background/95 px-3.5 transition-colors",
          focused && "border-primary/40",
        )}
      >
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          value={current}
          placeholder={placeholder}
          onChange={(event) => update(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(event) => {
            if (event.key === "Enter") onSubmit?.(current);
            if (event.key === "Escape") update("");
          }}
          className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {current ? (
          <button
            type="button"
            aria-label="Clear"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              update("");
              inputRef.current?.focus();
            }}
            className="flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        ) : (
          trailing
        )}
      </label>
    </BorderBeam>
  );
}

export default BeamSearch;
