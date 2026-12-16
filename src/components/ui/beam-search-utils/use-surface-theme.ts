"use client";

import * as React from "react";

export type SurfaceTheme = "auto" | "light" | "dark";

export function useSurfaceTheme(theme: SurfaceTheme = "auto"): "light" | "dark" {
  const [resolved, setResolved] = React.useState<"light" | "dark">("dark");

  React.useEffect(() => {
    if (theme === "light" || theme === "dark") {
      setResolved(theme);
      return;
    }

    const detect = () => {
      const root = document.documentElement;
      if (root.classList.contains("light") || root.dataset.theme === "Light") {
        setResolved("light");
      } else if (root.classList.contains("dark")) {
        setResolved("dark");
      } else {
        setResolved("dark");
      }
    };

    detect();
    const observer = new MutationObserver(detect);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    return () => observer.disconnect();
  }, [theme]);

  return resolved;
}
