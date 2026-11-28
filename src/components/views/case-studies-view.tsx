"use client";

import { AlertCircle, ArrowRight, CheckCircle2, Info } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CASE_STUDIES } from "@/lib/content";

export function CaseStudiesView() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-2.5 rounded-xl border border-dashed bg-muted/30 p-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          These are <strong className="font-semibold text-foreground">illustrative sample case
          studies</strong> that show how the methodology plays out end-to-end — every metric is
          an example, not a claim. Replace them with your own delivery stories: situation,
          approach mapped to the lifecycle phases, outcomes and lessons.
        </p>
      </div>

      {CASE_STUDIES.map((cs) => (
        <Card key={cs.id}>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <CardTitle className="text-base">{cs.title}</CardTitle>
                <CardDescription>{cs.context}</CardDescription>
              </div>
              <span className="rounded-full border border-dashed bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                Sample · illustrative
              </span>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <section aria-label="Situation">
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> Situation
                </h3>
                <p className="text-sm leading-relaxed">{cs.situation}</p>
                <p className="mt-2 text-xs italic text-muted-foreground">Role: {cs.role}</p>
              </section>

              <section aria-label="Approach">
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /> Approach
                </h3>
                <ol className="flex flex-col gap-2">
                  {cs.approach.map((step, i) => (
                    <li key={step.phase} className="flex gap-2.5">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary" aria-hidden="true">
                        {i + 1}
                      </span>
                      <p className="text-sm leading-snug">
                        <span className="font-semibold">{step.phase}:</span> {step.detail}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>

              <section aria-label="Outcomes">
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Outcomes
                </h3>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                  {cs.outcomes.map((o) => (
                    <div key={o.label} className="rounded-lg border bg-card p-2.5 text-center">
                      <p className="text-lg font-semibold tabular-nums leading-tight text-primary">{o.value}</p>
                      <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">{o.label}</p>
                    </div>
                  ))}
                </div>
                <h4 className="mt-4 mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Lessons
                </h4>
                <ul className="flex flex-col gap-1.5">
                  {cs.lessons.map((l) => (
                    <li key={l} className="flex gap-2 text-sm leading-snug">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                      {l}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
