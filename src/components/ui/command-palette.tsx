"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type CommandPaletteIconName =
  | "search"
  | "file"
  | "plus"
  | "user"
  | "moon"
  | "card"
  | "bell"
  | "key"
  | "folder"
  | "link"
  | "shield"
  | "sparkles"
  | "briefcase"
  | "newspaper"
  | "layout";

export interface CommandPaletteItem {
  id: string;
  group: string;
  icon: CommandPaletteIconName;
  label: string;
  subtitle?: string;
  hint?: string;
  keywords?: string;
  onSelect: () => void;
}

const paths: Record<CommandPaletteIconName, string[]> = {
  search: ["m21 21-4.3-4.3"],
  file: [
    "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",
    "M14 2v4a2 2 0 0 0 2 2h4",
    "M16 13H8",
    "M16 17H8",
  ],
  plus: ["M5 12h14", "M12 5v14"],
  user: ["M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"],
  moon: ["M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"],
  card: ["M2 10h20"],
  bell: [
    "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9",
    "M10.3 21a1.94 1.94 0 0 0 3.4 0",
  ],
  key: ["m21 2-9.6 9.6", "m15.5 7.5 3 3L22 7l-3-3"],
  folder: [
    "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
  ],
  link: [
    "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
    "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  ],
  shield: ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"],
  sparkles: [
    "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",
  ],
  briefcase: ["M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"],
  newspaper: [
    "M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2",
    "M18 14h-8",
    "M15 18h-5",
  ],
  layout: ["M3 3h7v7H3z", "M14 3h7v7h-7z", "M14 14h7v7h-7z", "M3 14h7v7H3z"],
};

export { CommandPalette as Component };

function Icon({
  name,
  className,
}: {
  name: CommandPaletteIconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-4 shrink-0", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "search" ? <circle cx="11" cy="11" r="8" /> : null}
      {name === "user" ? <circle cx="12" cy="7" r="4" /> : null}
      {name === "card" ? <rect x="2" y="5" width="20" height="14" rx="2" /> : null}
      {name === "key" ? <circle cx="7.5" cy="15.5" r="5.5" /> : null}
      {name === "briefcase" ? <rect x="2" y="7" width="20" height="14" rx="2" /> : null}
      {paths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

const defaultCommands: CommandPaletteItem[] = [
  { id: "new-proj", group: "Suggestions", icon: "plus", label: "Create new project", hint: "N", onSelect: () => {} },
  { id: "search-docs", group: "Suggestions", icon: "file", label: "Search documentation", hint: "D", onSelect: () => {} },
  { id: "copy-link", group: "Suggestions", icon: "link", label: "Copy share link", hint: "L", onSelect: () => {} },
  { id: "recent-files", group: "Workspace", icon: "folder", label: "Open recent files", hint: "R", onSelect: () => {} },
  { id: "invite", group: "Workspace", icon: "user", label: "Invite teammates", hint: "I", onSelect: () => {} },
  { id: "billing", group: "Workspace", icon: "card", label: "Billing and invoices", onSelect: () => {} },
  { id: "theme", group: "Settings", icon: "moon", label: "Switch theme", hint: "T", onSelect: () => {} },
  { id: "notif", group: "Settings", icon: "bell", label: "Notification preferences", onSelect: () => {} },
  { id: "keys", group: "Settings", icon: "key", label: "Manage API keys", onSelect: () => {} },
];

const ROW = 46;
const HEAD = 30;

export function CommandPalette({
  items = defaultCommands,
  placeholder = "Type a command or search StreamEarn…",
  onClose,
  autoFocus = false,
  className,
}: {
  items?: CommandPaletteItem[];
  placeholder?: string;
  onClose?: () => void;
  autoFocus?: boolean;
  className?: string;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [ran, setRan] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((c) => {
      const hay = `${c.label} ${c.group} ${c.subtitle || ""} ${c.keywords || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, query]);

  const layout = useMemo(() => {
    let y = 0;
    let last = "";
    return results.map((c) => {
      if (c.group !== last) {
        last = c.group;
        y += HEAD;
      }
      const top = y;
      y += ROW;
      return { ...c, top, header: top - HEAD };
    });
  }, [results]);

  const total = layout.length ? layout[layout.length - 1].top + ROW : 0;
  const safe = Math.min(active, Math.max(0, results.length - 1));
  const current = layout[safe];

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const el = listRef.current;
    if (!el || !current) return;
    const itemTop = current.top;
    const itemBottom = current.top + ROW;
    if (itemTop < el.scrollTop + 12) {
      el.scrollTop = Math.max(0, itemTop - HEAD);
    } else if (itemBottom > el.scrollTop + el.clientHeight - 12) {
      el.scrollTop = itemBottom - el.clientHeight + 12;
    }
  }, [current]);

  function run(item: CommandPaletteItem) {
    setRan(item.label);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setRan(null), 1600);
    item.onSelect();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape" && onClose) {
      e.preventDefault();
      onClose();
      return;
    }
    if (!results.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((safe + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((safe - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[safe]);
    }
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-foreground/15 bg-popover/95 shadow-2xl shadow-black/40 ring-1 ring-foreground/5 backdrop-blur-xl",
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b px-4">
        <Icon name="search" className="size-[18px] text-muted-foreground" />
        <input
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label="Search commands and pages"
          role="combobox"
          aria-expanded="true"
          aria-controls="cmd-list"
          aria-activedescendant={current ? `cmd-${safe}` : undefined}
          className="h-14 w-full bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground transition hover:text-foreground"
        >
          esc
        </button>
      </div>

      <div
        ref={listRef}
        id="cmd-list"
        role="listbox"
        aria-label="Commands"
        className="relative max-h-[360px] overflow-y-auto p-2"
      >
        {results.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-muted-foreground">
            No matches for{" "}
            <span className="font-medium text-foreground">&ldquo;{query}&rdquo;</span>
          </div>
        ) : (
          <div className="relative" style={{ height: total }}>
            {current ? (
              <div
                aria-hidden="true"
                className="absolute inset-x-0 rounded-lg bg-foreground/[0.08] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{
                  height: ROW - 4,
                  transform: `translateY(${current.top + 2}px)`,
                }}
              />
            ) : null}
            {layout.map((c, i) => (
              <div key={c.id}>
                {i === 0 || layout[i - 1].group !== c.group ? (
                  <div
                    className="absolute inset-x-3 flex items-end pb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"
                    style={{ top: c.header, height: HEAD }}
                  >
                    {c.group}
                  </div>
                ) : null}
                <div
                  id={`cmd-${i}`}
                  role="option"
                  aria-selected={i === safe}
                  onMouseMove={() => setActive(i)}
                  onClick={() => run(c)}
                  className="absolute inset-x-0 flex cursor-pointer items-center gap-3 rounded-lg px-3 text-sm"
                  style={{ top: c.top, height: ROW }}
                >
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-md border bg-background transition-colors",
                      i === safe ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    <Icon name={c.icon} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-foreground">{c.label}</div>
                    {c.subtitle ? (
                      <div className="truncate text-[11px] text-muted-foreground">
                        {c.subtitle}
                      </div>
                    ) : null}
                  </div>
                  {c.hint ? (
                    <kbd className="shrink-0 rounded border bg-background px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {c.hint}
                    </kbd>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <kbd className="rounded border bg-background px-1 font-mono">&uarr;</kbd>
            <kbd className="rounded border bg-background px-1 font-mono">&darr;</kbd> navigate
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="rounded border bg-background px-1 font-mono">&crarr;</kbd> open
          </span>
        </div>
        <span
          role="status"
          className={cn(
            "truncate font-medium text-emerald-600 transition-opacity duration-300 dark:text-emerald-400",
            ran ? "opacity-100" : "opacity-0",
          )}
        >
          {ran ? `Opening: ${ran}` : ""}
        </span>
      </div>
    </div>
  );
}
