"use client";

import { useEffect } from "react";
import { AppShell } from "@/components/app-shell";
import { useToolkitStore } from "@/lib/store";

export default function Home() {
  const hasHydrated = useToolkitStore((s) => s._hasHydrated);

  // The persisted store skips hydration on the server; rehydrate on mount so
  // the first client render matches the server output (no hydration mismatch).
  useEffect(() => {
    void useToolkitStore.persist.rehydrate();
  }, []);

  if (!hasHydrated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <span
          className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <line x1="4" y1="7" x2="14" y2="7" />
            <line x1="4" y1="12" x2="18" y2="12" />
            <line x1="4" y1="17" x2="10" y2="17" />
          </svg>
        </span>
        <p className="text-sm font-medium text-muted-foreground">Loading your workspace…</p>
        <span className="sr-only" role="status">
          Loading the Solutions PM Toolkit workspace from local storage.
        </span>
      </div>
    );
  }

  return <AppShell />;
}
