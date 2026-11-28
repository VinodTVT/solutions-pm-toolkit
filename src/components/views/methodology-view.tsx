"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Flag, ListChecks, Package, Target } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { METHODOLOGY_PHASES } from "@/lib/content";
import { PHASE_META } from "@/lib/pm-utils";
import type { DeliveryPhase } from "@/lib/types";

export function MethodologyView() {
  const [selected, setSelected] = useState<DeliveryPhase>("discovery");
  const phase = METHODOLOGY_PHASES.find((p) => p.key === selected) ?? METHODOLOGY_PHASES[0];

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Solutions Delivery Lifecycle</CardTitle>
          <CardDescription>
            The five-phase framework behind this toolkit: each phase ends with a hard gate, and
            nothing moves forward until its exit criteria are signed off. Click a phase to
            explore it.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Flow */}
          <ol className="flex flex-col gap-2 md:flex-row md:items-stretch">
            {METHODOLOGY_PHASES.map((p, i) => {
              const active = p.key === selected;
              return (
                <li key={p.key} className="flex flex-1 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(p.key)}
                    aria-pressed={active}
                    className={cn(
                      "flex w-full flex-col gap-1 rounded-xl border p-3 text-left transition-colors",
                      active
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "hover:bg-muted/60"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                          active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        )}
                      >
                        {i + 1}
                      </span>
                      <span className="flex items-center gap-1.5 text-sm font-semibold">
                        <span className={cn("h-2 w-2 rounded-full", PHASE_META[p.key].dot)} aria-hidden="true" />
                        {p.label}
                      </span>
                    </span>
                    <span className="text-xs leading-snug text-muted-foreground">{p.tagline}</span>
                  </button>
                  {i < METHODOLOGY_PHASES.length - 1 && (
                    <span className="hidden shrink-0 text-muted-foreground/60 md:block" aria-hidden="true">
                      →
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>

      {/* Phase detail */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">
              Phase {METHODOLOGY_PHASES.findIndex((p) => p.key === phase.key) + 1}: {phase.label}
            </CardTitle>
            <CardDescription className="font-medium text-foreground/80">{phase.tagline}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex gap-2.5 rounded-lg border bg-muted/40 p-3">
              <Target className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-sm leading-relaxed">{phase.objective}</p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <section aria-label="Key activities">
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <ListChecks className="h-3.5 w-3.5" aria-hidden="true" /> Key activities
                </h3>
                <ul className="flex flex-col gap-1.5">
                  {phase.activities.map((a) => (
                    <li key={a} className="flex gap-2 text-sm leading-snug">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                      {a}
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-label="Artifacts">
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <Package className="h-3.5 w-3.5" aria-hidden="true" /> Artifacts produced
                </h3>
                <ul className="flex flex-col gap-1.5">
                  {phase.artifacts.map((a) => (
                    <li key={a} className="flex gap-2 text-sm leading-snug">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" aria-hidden="true" />
                      {a}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Flag className="h-4 w-4 text-primary" aria-hidden="true" />
                {phase.gate}
              </CardTitle>
              <CardDescription>Exit criteria — all must be met to proceed</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2">
                {phase.exitCriteria.map((c) => (
                  <li key={c} className="flex gap-2 text-sm leading-snug">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    {c}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="h-4 w-4 text-amber-500" aria-hidden="true" />
                Watch-outs
              </CardTitle>
              <CardDescription>Classic failure modes in this phase</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2">
                {phase.watchouts.map((w) => (
                  <li key={w} className="flex gap-2 text-sm leading-snug">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500/80" aria-hidden="true" />
                    {w}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
