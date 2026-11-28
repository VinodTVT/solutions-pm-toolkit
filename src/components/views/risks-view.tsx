"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Search, ShieldAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { RiskStatusBadge, SeverityBadge } from "@/components/shared/badges";
import { useToolkitStore } from "@/lib/store";
import {
  CATEGORY_META,
  fmtDate,
  RISK_STATUS_META,
  severityBand,
  severityScore,
  todayISO,
} from "@/lib/pm-utils";
import type { Risk, RiskCategory, RiskStatus } from "@/lib/types";

const LEVELS = [
  { v: 1, label: "1 · Rare" },
  { v: 2, label: "2 · Unlikely" },
  { v: 3, label: "3 · Possible" },
  { v: 4, label: "4 · Likely" },
  { v: 5, label: "5 · Almost certain" },
];
const IMPACTS = [
  { v: 1, label: "1 · Minor" },
  { v: 2, label: "2 · Low" },
  { v: 3, label: "3 · Moderate" },
  { v: 4, label: "4 · Major" },
  { v: 5, label: "5 · Severe" },
];

function cellShade(score: number): string {
  const band = severityBand(score);
  switch (band) {
    case "low":
      return "bg-emerald-100 dark:bg-emerald-950";
    case "medium":
      return "bg-amber-100 dark:bg-amber-950";
    case "high":
      return "bg-orange-200 dark:bg-orange-950";
    case "critical":
      return "bg-rose-300 dark:bg-rose-950";
  }
}

// ── Risk dialog ─────────────────────────────────────────────────────────────

interface RiskFormState {
  title: string;
  projectId: string; // "none" for portfolio-level
  category: RiskCategory;
  probability: number;
  impact: number;
  owner: string;
  mitigation: string;
  status: RiskStatus;
  reviewDate: string;
}

const blankRisk = (): RiskFormState => ({
  title: "",
  projectId: "none",
  category: "schedule",
  probability: 3,
  impact: 3,
  owner: "",
  mitigation: "",
  status: "open",
  reviewDate: todayISO(),
});

function RiskDialog({
  open,
  onOpenChange,
  risk,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  risk: Risk | null;
}) {
  const projects = useToolkitStore((s) => s.projects);
  const addRisk = useToolkitStore((s) => s.addRisk);
  const updateRisk = useToolkitStore((s) => s.updateRisk);
  const [form, setForm] = useState<RiskFormState>(blankRisk);
  const [initialized, setInitialized] = useState<Risk | null>(null);

  if (risk !== initialized) {
    setInitialized(risk);
    setForm(
      risk
        ? {
            title: risk.title,
            projectId: risk.projectId ?? "none",
            category: risk.category,
            probability: risk.probability,
            impact: risk.impact,
            owner: risk.owner,
            mitigation: risk.mitigation,
            status: risk.status,
            reviewDate: risk.reviewDate,
          }
        : blankRisk()
    );
  }

  const set = <K extends keyof RiskFormState>(key: K, value: RiskFormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Risk title is required");
      return;
    }
    const payload = {
      title: form.title.trim(),
      projectId: form.projectId === "none" ? null : form.projectId,
      category: form.category,
      probability: form.probability,
      impact: form.impact,
      owner: form.owner.trim() || "Unassigned",
      mitigation: form.mitigation.trim(),
      status: form.status,
      reviewDate: form.reviewDate,
    };
    if (risk) {
      updateRisk(risk.id, payload);
      toast.success("Risk updated", { description: payload.title });
    } else {
      addRisk(payload);
      toast.success("Risk added", { description: payload.title });
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{risk ? "Edit risk" : "Log new risk"}</DialogTitle>
          <DialogDescription>
            Score probability × impact (1–5). A score of 15+ is treated as critical.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="r-title">Risk title *</Label>
              <Input
                id="r-title"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Data quality gaps in legacy master data"
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-project">Project</Label>
              <Select value={form.projectId} onValueChange={(v) => set("projectId", v)}>
                <SelectTrigger id="r-project">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Portfolio-level</SelectItem>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-cat">Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) => set("category", v as RiskCategory)}
              >
                <SelectTrigger id="r-cat">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(CATEGORY_META) as RiskCategory[]).map((c) => (
                    <SelectItem key={c} value={c}>
                      {CATEGORY_META[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-prob">Probability</Label>
              <Select
                value={String(form.probability)}
                onValueChange={(v) => set("probability", Number(v))}
              >
                <SelectTrigger id="r-prob">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEVELS.map((l) => (
                    <SelectItem key={l.v} value={String(l.v)}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-impact">Impact</Label>
              <Select value={String(form.impact)} onValueChange={(v) => set("impact", Number(v))}>
                <SelectTrigger id="r-impact">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {IMPACTS.map((l) => (
                    <SelectItem key={l.v} value={String(l.v)}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-owner">Owner</Label>
              <Input
                id="r-owner"
                value={form.owner}
                onChange={(e) => set("owner", e.target.value)}
                placeholder="e.g. Delivery Manager"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-status">Status</Label>
              <Select value={form.status} onValueChange={(v) => set("status", v as RiskStatus)}>
                <SelectTrigger id="r-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(RISK_STATUS_META) as RiskStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>
                      {RISK_STATUS_META[s].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="r-review">Next review</Label>
              <Input
                id="r-review"
                type="date"
                value={form.reviewDate}
                onChange={(e) => set("reviewDate", e.target.value)}
              />
            </div>
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="r-mit">Mitigation / response</Label>
              <Textarea
                id="r-mit"
                rows={3}
                value={form.mitigation}
                onChange={(e) => set("mitigation", e.target.value)}
                placeholder="Actions, contingency, owner follow-ups…"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{risk ? "Save changes" : "Log risk"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Risks view ──────────────────────────────────────────────────────────────

export function RisksView() {
  const risks = useToolkitStore((s) => s.risks);
  const projects = useToolkitStore((s) => s.projects);
  const deleteRisk = useToolkitStore((s) => s.deleteRisk);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("active"); // open + mitigating
  const [projectFilter, setProjectFilter] = useState("all");
  const [matrixFilter, setMatrixFilter] = useState<{ p: number; i: number } | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Risk | null>(null);
  const [deleting, setDeleting] = useState<Risk | null>(null);

  const activeRisks = useMemo(() => risks.filter((r) => r.status !== "closed"), [risks]);

  const counts = useMemo(() => {
    const bySeverity = { low: 0, medium: 0, high: 0, critical: 0 };
    for (const r of activeRisks) bySeverity[severityBand(severityScore(r))]++;
    return {
      open: risks.filter((r) => r.status === "open").length,
      mitigating: risks.filter((r) => r.status === "mitigating").length,
      closed: risks.filter((r) => r.status === "closed").length,
      bySeverity,
    };
  }, [risks, activeRisks]);

  const matrix = useMemo(() => {
    // matrix[probability][impact] = count of active risks
    const m: number[][] = Array.from({ length: 6 }, () => Array(6).fill(0));
    for (const r of activeRisks) m[r.probability][r.impact]++;
    return m;
  }, [activeRisks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return risks
      .filter((r) =>
        statusFilter === "all"
          ? true
          : statusFilter === "active"
            ? r.status !== "closed"
            : r.status === statusFilter
      )
      .filter((r) => projectFilter === "all" || r.projectId === projectFilter)
      .filter((r) => !matrixFilter || (r.probability === matrixFilter.p && r.impact === matrixFilter.i))
      .filter((r) => !q || r.title.toLowerCase().includes(q) || r.owner.toLowerCase().includes(q))
      .sort((a, b) => severityScore(b) - severityScore(a));
  }, [risks, query, statusFilter, projectFilter, matrixFilter]);

  const projectName = (id: string | null) =>
    id ? projects.find((p) => p.id === id)?.name ?? "Unknown project" : "Portfolio-level";

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Summary strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryTile label="Open" value={counts.open} tone="text-rose-600 dark:text-rose-400" />
        <SummaryTile label="Mitigating" value={counts.mitigating} tone="text-amber-600 dark:text-amber-400" />
        <SummaryTile
          label="High + critical"
          value={counts.bySeverity.high + counts.bySeverity.critical}
          tone="text-orange-600 dark:text-orange-400"
        />
        <SummaryTile label="Closed" value={counts.closed} tone="text-muted-foreground" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Heat map */}
        <Card className="xl:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldAlert className="h-4 w-4 text-primary" aria-hidden="true" />
              Probability × impact map
            </CardTitle>
            <CardDescription>
              {matrixFilter
                ? `Filtered to P${matrixFilter.p}×I${matrixFilter.i} — click again to clear`
                : "Active risks only. Click a cell to filter the register."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-2">
              <div className="flex gap-1.5">
                <span className="hidden w-20 shrink-0 self-center text-right text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:block">
                  Probability
                </span>
                <div className="flex flex-col gap-1">
                  {[5, 4, 3, 2, 1].map((p) => (
                    <div key={p} className="flex items-center gap-1">
                      <span className="w-4 text-right text-[10px] font-semibold text-muted-foreground" aria-label={`Probability ${p}`}>
                        {p}
                      </span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((i) => {
                          const count = matrix[p][i];
                          const selected = matrixFilter?.p === p && matrixFilter?.i === i;
                          return (
                            <button
                              key={i}
                              type="button"
                              onClick={() =>
                                setMatrixFilter(selected ? null : { p, i })
                              }
                              aria-label={`Probability ${p}, impact ${i}: ${count} risk${count === 1 ? "" : "s"}`}
                              className={cn(
                                "flex h-9 w-11 items-center justify-center rounded-md text-xs font-semibold tabular-nums transition-all",
                                cellShade(p * i),
                                count === 0 && "text-muted-foreground/60",
                                selected && "ring-2 ring-primary ring-offset-1",
                                "hover:scale-105"
                              )}
                            >
                              {count > 0 ? count : ""}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <div className="flex items-center gap-1 pl-5">
                    <span className="w-4" />
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <span key={i} className="w-11 text-center text-[10px] font-semibold text-muted-foreground">
                          {i}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                Impact →
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Register table */}
        <Card className="xl:col-span-2">
          <CardHeader className="gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Risk register</CardTitle>
                <CardDescription>
                  {filtered.length} of {risks.length} risks shown
                </CardDescription>
              </div>
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" aria-hidden="true" /> Log risk
              </Button>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search risks or owners…"
                  className="pl-8"
                  aria-label="Search risks"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-32" aria-label="Filter by status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active only</SelectItem>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="mitigating">Mitigating</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={projectFilter} onValueChange={setProjectFilter}>
                <SelectTrigger className="w-full sm:w-44" aria-label="Filter by project">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All projects</SelectItem>
                  <SelectItem value="none">Portfolio-level</SelectItem>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            {filtered.length === 0 ? (
              <p className="px-3 py-10 text-center text-sm text-muted-foreground">
                No risks match the current filters.
              </p>
            ) : (
              <div className="thin-scroll max-h-[560px] overflow-y-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="sticky top-0 bg-card">
                    <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th scope="col" className="py-2 pl-2 pr-3 font-medium">Risk</th>
                      <th scope="col" className="py-2 pr-3 font-medium">Project</th>
                      <th scope="col" className="py-2 pr-3 font-medium">Cat.</th>
                      <th scope="col" className="py-2 pr-3 font-medium">Severity</th>
                      <th scope="col" className="py-2 pr-3 font-medium">Owner</th>
                      <th scope="col" className="py-2 pr-3 font-medium">Status</th>
                      <th scope="col" className="py-2 pr-3 font-medium">Review</th>
                      <th scope="col" className="py-2 pr-2 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr key={r.id} className="border-b last:border-0 align-top hover:bg-muted/40">
                        <td className="max-w-64 py-3 pl-2 pr-3">
                          <p className="font-medium leading-snug">{r.title}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {r.code}
                            {r.mitigation ? ` · ${r.mitigation}` : ""}
                          </p>
                        </td>
                        <td className="py-3 pr-3 text-xs">{projectName(r.projectId)}</td>
                        <td className="py-3 pr-3 text-xs text-muted-foreground">
                          {CATEGORY_META[r.category]}
                        </td>
                        <td className="py-3 pr-3">
                          <SeverityBadge risk={r} />
                        </td>
                        <td className="py-3 pr-3 text-xs">{r.owner}</td>
                        <td className="py-3 pr-3">
                          <RiskStatusBadge status={r.status} />
                        </td>
                        <td className="py-3 pr-3 text-xs tabular-nums text-muted-foreground">
                          {fmtDate(r.reviewDate)}
                        </td>
                        <td className="py-3 pr-2">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7"
                              onClick={() => {
                                setEditing(r);
                                setDialogOpen(true);
                              }}
                              aria-label={`Edit risk ${r.code}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setDeleting(r)}
                              aria-label={`Delete risk ${r.code}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <RiskDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditing(null);
        }}
        risk={editing}
      />

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete risk {deleting?.code}?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleting?.title}” will be removed from the register. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (deleting) {
                  deleteRisk(deleting.id);
                  toast.success("Risk deleted", { description: deleting.title });
                }
              }}
            >
              Delete risk
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function SummaryTile({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-2xl font-semibold tabular-nums", tone)}>{value}</p>
    </div>
  );
}
