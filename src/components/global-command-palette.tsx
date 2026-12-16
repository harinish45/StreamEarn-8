"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CommandPalette,
  type CommandPaletteItem,
} from "@/components/ui/command-palette";
import { useTheme } from "@/components/theme-provider";
import { themes } from "@/lib/themes";

type GitHubRepo = {
  id: string;
  name: string;
  url: string;
  description: string;
  language: string;
};

export const OPEN_SEARCH_EVENT = "streamearn:open-search";

export function openGlobalSearch() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT));
  }
}

export function GlobalCommandPalette() {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loadedRepos, setLoadedRepos] = useState(false);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (!open || loadedRepos) return;
    let active = true;
    fetch("/api/github/repos", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data)) setRepos(data);
        setLoadedRepos(true);
      })
      .catch(() => {
        if (active) setLoadedRepos(true);
      });
    return () => {
      active = false;
    };
  }, [open, loadedRepos]);

  const items = useMemo<CommandPaletteItem[]>(() => {
    const go = (href: string) => () => {
      setOpen(false);
      router.push(href);
    };

    const navigation: CommandPaletteItem[] = [
      { id: "nav-home", group: "Navigate", icon: "layout", label: "Command Center", subtitle: "Dashboard overview", hint: "G H", keywords: "home dashboard overview", onSelect: go("/") },
      { id: "nav-projects", group: "Navigate", icon: "folder", label: "Project Command Center", subtitle: "Unified GitHub repositories & projects", hint: "P", keywords: "github repos repositories code build", onSelect: go("/projects") },
      { id: "nav-planner", group: "Navigate", icon: "file", label: "Planner & Notes", subtitle: "Today, tasks, calendar & sticky notes", hint: "T", keywords: "todo tasks notes calendar google keep", onSelect: go("/planner") },
      { id: "nav-cyber", group: "Navigate", icon: "shield", label: "Cybersecurity 3D Workspace", subtitle: "Interactive office floorplan & labs", hint: "C", keywords: "soc blue team red team ai llm ctf hack", onSelect: go("/cybersecurity") },
      { id: "nav-ai-tools", group: "Navigate", icon: "sparkles", label: "AI Tools", subtitle: "Category-wise curated AI tools", keywords: "llm coding image video agents", onSelect: go("/ai-tools") },
      { id: "nav-news", group: "Navigate", icon: "newspaper", label: "AI Tech News", subtitle: "Verified weekly AI updates", keywords: "news hn stories updates", onSelect: go("/news") },
      { id: "nav-programs", group: "Navigate", icon: "briefcase", label: "Programs & Fellowships", subtitle: "Ambassadors, fellowships & open source", keywords: "fellowship ambassador mentor gsoc", onSelect: go("/programs") },
      { id: "nav-internships", group: "Navigate", icon: "briefcase", label: "Internships", subtitle: "Recent internship opportunities", keywords: "jobs careers intern hiring", onSelect: go("/internships") },
      { id: "nav-opportunities", group: "Navigate", icon: "sparkles", label: "Programs Hub", subtitle: "Combined programs & cyber practice", keywords: "opportunities hub", onSelect: go("/opportunities") },
      { id: "nav-hub", group: "Navigate", icon: "file", label: "Resource Hub", subtitle: "Saved guides and references", keywords: "library docs guides", onSelect: go("/hub") },
      { id: "nav-earnings", group: "Navigate", icon: "card", label: "Earning Opportunities", subtitle: "Grants, bounties & freelancing", keywords: "money earn bounty grant", onSelect: go("/earnings") },
      { id: "nav-directory", group: "Navigate", icon: "link", label: "Directory", subtitle: "All curated websites & tools", keywords: "links directory bookmarks", onSelect: go("/directory") },
    ];

    const repoItems: CommandPaletteItem[] = repos.slice(0, 40).map((repo) => ({
      id: `repo-${repo.id}`,
      group: "GitHub Projects",
      icon: "folder",
      label: repo.name,
      subtitle: repo.description || repo.language || "GitHub repository",
      hint: repo.language || "Repo",
      keywords: `github repo project ${repo.language || ""}`,
      onSelect: () => {
        setOpen(false);
        window.open(repo.url, "_blank", "noopener,noreferrer");
      },
    }));

    const accountItems: CommandPaletteItem[] = [
      { id: "acc-notif", group: "Settings", icon: "bell", label: "Notifications", subtitle: "Alerts and updates", onSelect: go("/notifications") },
      { id: "acc-profile", group: "Settings", icon: "user", label: "Profile", subtitle: "Account details", onSelect: go("/profile") },
      { id: "acc-settings", group: "Settings", icon: "key", label: "Security & Settings", subtitle: "24-hour MFA and preferences", onSelect: go("/settings") },
      ...themes.map((t) => ({
        id: `theme-${t.name}`,
        group: "Themes",
        icon: "moon" as const,
        label: `Switch to ${t.name}`,
        subtitle: t.description,
        keywords: "theme dark light color mode",
        onSelect: () => {
          setTheme(t.name);
          setOpen(false);
        },
      })),
    ];

    return [...navigation, ...repoItems, ...accountItems];
  }, [repos, router, setTheme]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global search command palette"
      onClick={close}
      className="fixed inset-0 z-[250] flex items-start justify-center bg-black/65 px-3 pt-[12vh] backdrop-blur-sm sm:px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl"
      >
        <CommandPalette
          items={items}
          autoFocus
          onClose={close}
          placeholder="Search pages, GitHub repos, tools, themes…"
        />
      </div>
    </div>
  );
}
