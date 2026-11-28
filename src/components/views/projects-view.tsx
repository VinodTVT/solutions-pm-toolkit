"use client";

import { useMemo, useState } from "react";
import {
  Banknote,
  Building2,
  CalendarDays,
  CheckCircle2,
  Circle,
  Flag,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { PhaseChip, SeverityBadge, StatusBadge } from "@/components/shared/badges";
import { useToolkitStore } from "@/lib/store";
import {
  fmtCurrency,
  fmtDate,
  PHASE_META,
  PHASE_ORDER,
  STATUS_META,
  severityScore,
  todayISO,
} from "@/lib/pm-utils";
import type { DeliveryPhase, Project, ProjectStatus } from "@/lib/types";

// ── Project dialog (create / edit) ───────────────────────────────────────────

interface FormState {
  name: string;
  client: string;
  description: string;
  status: ProjectStatus;
  phase: DeliveryPhase;
  progress: number;
  startDate: string;
  endDate: string;
  budget: string;
  spend: string;
  healthNote: string;
}

const blankForm = (): FormState => ({
  name: "",
  client: "",
  description: "",
  status: "planned",
  phase: "discovery",
  progress: 0,
  startDate: todayISO(),
  endDate: "",
  budget: "0",
  spend: "0",
  healthNote: "",
});

function ProjectDialog({
  open,
  onOpenChange,
  project,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project | null;
}) {
  const addProject = useToolkitStore((s) => s.addProject);
  const updateProject = useToolkitStore((s) => s.updateProject);
  const [form, setForm] = useState<FormState>(blankForm);
  const [initialized, setInitialized] = useState<Project | null>(null);

  // Sync form when a different project is being edited
  if (project !== initialized) {
    setInitialized(project);
    setForm(
      project
        ? {
            name: project.name,
            client: project.client,
            description: project.description,
            status: project.status,
            phase: project.phase,
            progress: project.progress,
            startDate: project.startDate,
            endDate: project.endDate,
            budget: String(project.budget),
            spend: String(project.spend),
            healthNote: project.healthNote ?? "",
          }
        : blankForm()
    );
  }

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Project name is required");
      return;
    }
    const payload = {
      name: form.name.trim(),
      client: form.client.trim() || "Internal",
      description: form.description.trim(),
      status: form.status,
      phase: form.phase,
      progress: Math.max(0, Math.min(100, form.progress)),
      startDate: form.startDate,
      endDate: form.endDate || form.startDate,
      budget: Math.max(0, Number(form.budget) || 0),
      spend: Math.max(0, Number(form.spend) || 0),
      healthNote: form.healthNote.trim() || undefined,
    };
    if (project) {
      updateProject(project.id, payload);
      toast.success("Project updated", { description: payload.name });
    } else {
      addProject(payload);
      toast.success("Project created", { description: payload.name });
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{project ? "Edit project" : "New project"}</DialogTitle>
          <DialogDescription>
            {project
              ? "Update delivery details, budgets and status."
              : "Add a project to your solutions portfolio."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="p-name">Project name *</Label>
              <Input
                id="p-name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. ERP Platform Migration"
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="p-client">Client / business unit</Label>
              <Input
                id="p-client"
                value={form.client}
                onChange={(e) => set("client", e.target.value)}
                placeholder="e.g. Group Operations"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="p-status">Status</Label>
              <Select value={form.status} onValueChange={(v) => set("status", v as ProjectStatus)}>
                <SelectTrigger id="p-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(STATUS_META) as ProjectStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_META[s].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="p-phase">Delivery phase</Label>
              <Select value={form.phase} onValueChange={(v) => set("phase", v as DeliveryPhase)}>
                <SelectTrigger id="p-phase">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PHASE_ORDER.map((p) => (
                    <SelectItem key={p} value={p}>
                      {PHASE_META[p].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="p-progress">Progress: {form.progress}%</Label>
              <Slider
                id="p-progress"
                value={[form.progress]}
                onValueChange={([v]) => set("progress", v)}
                min={0}
                max={100}
                step={1}
                aria-label="Project progress"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="p-start">Start date</Label>
              <Input
                id="p-start"
                type="date"
                value={form.startDate}
                onChange={(e) => set("startDate", e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="p-end">Target end date</Label>
              <Input
                id="p-end"
                type="date"
                value={form.endDate}
                onChange={(e) => set("endDate", e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="p-budget">Budget (USD)</Label>
              <Input
                id="p-budget"
                type="number"
                min={0}
                step={1000}
                value={form.budget}
                onChange={(e) => set("budget", e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="p-spend">Spend to date (USD)</Label>
              <Input
                id="p-spend"
                type="number"
                min={0}
                step={1000}
                value={form.spend}
                onChange={(e) => set("spend", e.target.value)}
              />
            </div>
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="p-desc">Description</Label>
              <Textarea
                id="p-desc"
                rows={2}
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="What is this project delivering?"
              />
            </div>
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="p-health">Health note (RAID commentary)</Label>
              <Textarea
                id="p-health"
                rows={2}
                value={form.healthNote}
                onChange={(e) => set("healthNote", e.target.value)}
                placeholder="Current status, blockers, next steps…"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{project ? "Save changes" : "Create project"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Project detail sheet ────────────────────────────────────────────────────

function ProjectDetailSheet({
  project,
  onOpenChange,
  onEdit,
}: {
  project: Project | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (p: Project) => void;
}) {
  const milestones = useToolkitStore((s) => s.milestones);
  const risks = useToolkitStore((s) => s.risks);
  const resources = useToolkitStore((s) => s.resources);
  const addMilestone = useToolkitStore((s) => s.addMilestone);
  const updateMilestone = useToolkitStore((s) => s.updateMilestone);
  const deleteMilestone = useToolkitStore((s) => s.deleteMilestone);
  const projects = useToolkitStore((s) => s.projects);

  const [mName, setMName] = useState("");
  const [mDate, setMDate] = useState(todayISO());

  const current = project ? projects.find((p) => p.id === project.id) ?? project : null;

  const myMilestones = useMemo(
    () =>
      current
        ? milestones
            .filter((m) => m.projectId === current.id)
            .sort((a, b) => a.date.localeCompare(b.date))
        : [],
    [milestones, current]
  );
  const myRisks = useMemo(
    () =>
      current
        ? risks
            .filter((r) => r.projectId === current.id)
            .sort((a, b) => severityScore(b) - severityScore(a))
        : [],
    [risks, current]
  );
  const myResources = useMemo(
    () =>
      current
        ? resources
            .map((r) => ({
              resource: r,
              percent: r.allocations.find((a) => a.projectId === current.id)?.percent ?? 0,
            }))
            .filter((x) => x.percent > 0)
        : [],
    [resources, current]
  );

  if (!current) {
    return (
      <Sheet open={false} onOpenChange={onOpenChange}>
        <SheetContent />
      </Sheet>
    );
  }

  return (
    <Sheet open={!!project} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-xl">
        <SheetHeader className="border-b px-6 py-5">
          <div className="flex items-start justify-between gap-3 pr-8">
            <SheetTitle className="text-lg">{current.name}</SheetTitle>
            <StatusBadge status={current.status} />
          </div>
          <SheetDescription className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> {current.client}
            </span>
            <PhaseChip phase={current.phase} />
          </SheetDescription>
        </SheetHeader>

        <div className="thin-scroll flex-1 overflow-y-auto px-6 py-5">
          {current.description ? (
            <p className="text-sm leading-relaxed text-muted-foreground">{current.description}</p>
          ) : null}

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Progress" value={`${current.progress}%`} />
            <Stat
              label="Budget"
              value={fmtCurrency(current.budget, true)}
              sub={`${Math.round(current.budget > 0 ? (current.spend / current.budget) * 100 : 0)}% used`}
            />
            <Stat label="Start" value={fmtDate(current.startDate)} />
            <Stat label="Target end" value={fmtDate(current.endDate)} />
          </div>

          <div className="mt-4">
            <Progress value={current.progress} className="h-2" aria-label={`${current.progress}% complete`} />
          </div>

          {current.healthNote ? (
            <div className="mt-4 rounded-lg border bg-muted/40 p-3 text-sm">
              <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Flag className="h-3 w-3" aria-hidden="true" /> Health note
              </p>
              {current.healthNote}
            </div>
          ) : null}

          {/* Milestones */}
          <section className="mt-6" aria-label="Milestones">
            <h3 className="mb-3 text-sm font-semibold">Milestones</h3>
            <form
              className="mb-3 flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (!mName.trim()) return;
                addMilestone({
                  projectId: current.id,
                  name: mName.trim(),
                  date: mDate,
                  status: "pending",
                });
                setMName("");
                toast.success("Milestone added");
              }}
            >
              <Input
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                placeholder="New milestone…"
                aria-label="New milestone name"
                className="flex-1"
              />
              <Input
                type="date"
                value={mDate}
                onChange={(e) => setMDate(e.target.value)}
                aria-label="Milestone date"
                className="sm:w-40"
              />
              <Button type="submit" size="sm" className="shrink-0">
                <Plus className="h-4 w-4" aria-hidden="true" /> Add
              </Button>
            </form>
            {myMilestones.length === 0 ? (
              <p className="text-sm text-muted-foreground">No milestones yet.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {myMilestones.map((m) => (
                  <li
                    key={m.id}
                    className="group flex items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2"
                  >
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                      <Checkbox
                        checked={m.status === "complete"}
                        onCheckedChange={(checked) =>
                          updateMilestone(m.id, { status: checked ? "complete" : "pending" })
                        }
                        aria-label={`Mark "${m.name}" ${m.status === "complete" ? "pending" : "complete"}`}
                      />
                      <span
                        className={cn(
                          "truncate text-sm",
                          m.status === "complete" && "text-muted-foreground line-through"
                        )}
                      >
                        {m.name}
                      </span>
                      {m.status === "at-risk" ? (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          at risk
                        </span>
                      ) : null}
                    </label>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {fmtDate(m.date)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                      onClick={() => deleteMilestone(m.id)}
                      aria-label={`Delete milestone ${m.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Risks */}
          <section className="mt-6" aria-label="Risks">
            <h3 className="mb-3 text-sm font-semibold">Open risks on this project</h3>
            {myRisks.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                None logged. Add risks from the Risk Register.
              </p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {myRisks.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2">
                    <span className="min-w-0 flex-1 truncate text-sm">{r.title}</span>
                    <SeverityBadge risk={r} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Assigned resources */}
          <section className="mt-6" aria-label="Assigned resources">
            <h3 className="mb-3 text-sm font-semibold">Assigned resources</h3>
            {myResources.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No allocations yet. Assign resources from the Resources screen.
              </p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {myResources.map(({ resource, percent }) => (
                  <li key={resource.id} className="flex items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary" aria-hidden="true">
                        {resource.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </span>
                      <span className="truncate text-sm">{resource.name}</span>
                      <span className="hidden truncate text-xs text-muted-foreground sm:inline">
                        · {resource.role}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-medium tabular-nums">{percent}%</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="flex items-center justify-between gap-2 border-t px-6 py-4">
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              onOpenChange(false);
              onEdit(current);
            }}
          >
            <Pencil className="mr-1 h-3.5 w-3.5" aria-hidden="true" /> Edit project
          </Button>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums">{value}</p>
      {sub ? <p className="text-[11px] text-muted-foreground">{sub}</p> : null}
    </div>
  );
}

// ── Projects view ───────────────────────────────────────────────────────────

export function ProjectsView() {
  const projects = useToolkitStore((s) => s.projects);
  const milestones = useToolkitStore((s) => s.milestones);
  const risks = useToolkitStore((s) => s.risks);
  const deleteProject = useToolkitStore((s) => s.deleteProject);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects
      .filter((p) => statusFilter === "all" || p.status === statusFilter)
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.client.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [projects, query, statusFilter]);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(p: Project) {
    setEditing(p);
    setDialogOpen(true);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects…"
            className="pl-8"
            aria-label="Search projects"
          />
        </div>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {(Object.keys(STATUS_META) as ProjectStatus[]).map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_META[s].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" /> New project
          </Button>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <p className="text-sm font-medium">No projects found</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {projects.length === 0
              ? "Create your first project to start tracking the portfolio."
              : "Try clearing the search or status filter."}
          </p>
          {projects.length === 0 && (
            <Button onClick={openCreate} className="mt-1">
              <Plus className="h-4 w-4" aria-hidden="true" /> New project
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => {
            const openRisks = risks.filter(
              (r) => r.projectId === p.id && r.status !== "closed"
            ).length;
            const msCount = milestones.filter((m) => m.projectId === p.id).length;
            return (
              <Card key={p.id} className="flex flex-col transition-shadow hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="truncate text-base">{p.name}</CardTitle>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                        <Building2 className="h-3 w-3" aria-hidden="true" /> {p.client}
                      </p>
                    </div>
                    <StatusBadge status={p.status} className="shrink-0" />
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-3 pb-3">
                  {p.description ? (
                    <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
                  ) : null}

                  <div className="flex items-center justify-between text-xs">
                    <PhaseChip phase={p.phase} />
                    <span className="tabular-nums text-muted-foreground">
                      {fmtDate(p.startDate)} → {fmtDate(p.endDate)}
                    </span>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium tabular-nums">{p.progress}%</span>
                    </div>
                    <Progress value={p.progress} className="h-2" aria-label={`${p.progress}% complete`} />
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
                      {fmtCurrency(p.budget, true)} ·{" "}
                      {p.budget > 0 ? Math.round((p.spend / p.budget) * 100) : 0}% used
                    </span>
                    <span className="inline-flex items-center gap-3">
                      <span className="inline-flex items-center gap-1" title="Milestones">
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> {msCount}
                      </span>
                      <span
                        className={cn("inline-flex items-center gap-1", openRisks > 0 && "font-medium text-amber-600 dark:text-amber-400")}
                        title="Open risks"
                      >
                        <Flag className="h-3.5 w-3.5" aria-hidden="true" /> {openRisks}
                      </span>
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="mt-auto flex items-center gap-2 border-t pt-3">
                  <Button size="sm" className="flex-1" onClick={() => setSelected(p)}>
                    Open details
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(p)}
                    aria-label={`Edit ${p.name}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setDeleting(p)}
                    aria-label={`Delete ${p.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <ProjectDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditing(null);
        }}
        project={editing}
      />

      <ProjectDetailSheet
        project={selected}
        onOpenChange={(open) => !open && setSelected(null)}
        onEdit={(p) => openEdit(p)}
      />

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{deleting?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the project, its milestones and allocations, and unlinks its risks.
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (deleting) {
                  deleteProject(deleting.id);
                  toast.success("Project deleted", { description: deleting.name });
                }
              }}
            >
              Delete project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
