"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import { KpiCard } from "@/components/shared/kpi-card";
import { cn } from "@/lib/utils";
import { useToolkitStore } from "@/lib/store";
import type { Resource } from "@/lib/types";

function utilizationOf(r: Resource): number {
  return r.allocations.reduce((sum, a) => sum + a.percent, 0);
}

function utilizationMeta(util: number): { label: string; className: string } {
  if (util > 100) return { label: "Over-allocated", className: "text-rose-600 dark:text-rose-400" };
  if (util >= 60) return { label: "Healthy", className: "text-emerald-600 dark:text-emerald-400" };
  if (util >= 30) return { label: "Light", className: "text-amber-600 dark:text-amber-400" };
  return { label: "Spare capacity", className: "text-muted-foreground" };
}

// ── Resource dialog ─────────────────────────────────────────────────────────

function ResourceDialog({
  open,
  onOpenChange,
  resource,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource: Resource | null;
}) {
  const addResource = useToolkitStore((s) => s.addResource);
  const updateResource = useToolkitStore((s) => s.updateResource);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [capacity, setCapacity] = useState("40");
  const [initialized, setInitialized] = useState<Resource | null>(null);

  if (resource !== initialized) {
    setInitialized(resource);
    if (resource) {
      setName(resource.name);
      setRole(resource.role);
      setCapacity(String(resource.capacityHours));
    } else {
      setName("");
      setRole("");
      setCapacity("40");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }
    const payload = {
      name: name.trim(),
      role: role.trim() || "Team member",
      capacityHours: Math.max(1, Number(capacity) || 40),
    };
    if (resource) {
      updateResource(resource.id, payload);
      toast.success("Resource updated", { description: payload.name });
    } else {
      addResource({ ...payload, allocations: [] });
      toast.success("Resource added", { description: payload.name });
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{resource ? "Edit resource" : "Add resource"}</DialogTitle>
          <DialogDescription>
            Name, role and weekly capacity. Assign projects on the resource card.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="res-name">Name *</Label>
            <Input
              id="res-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Maya Chen"
              required
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="res-role">Role</Label>
            <Input
              id="res-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Solution Architect"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="res-cap">Weekly capacity (hours)</Label>
            <Input
              id="res-cap"
              type="number"
              min={1}
              max={60}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{resource ? "Save" : "Add resource"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Resource card ──────────────────────────────────────────────────────────

function ResourceCard({
  resource,
  onEdit,
  onDelete,
}: {
  resource: Resource;
  onEdit: (r: Resource) => void;
  onDelete: (r: Resource) => void;
}) {
  const projects = useToolkitStore((s) => s.projects);
  const updateResource = useToolkitStore((s) => s.updateResource);

  const util = utilizationOf(resource);
  const meta = utilizationMeta(util);

  function assign(projectId: string, percent: number) {
    const allocations = [
      ...resource.allocations.filter((a) => a.projectId !== projectId),
      { projectId, percent },
    ];
    updateResource(resource.id, { allocations });
    toast.success("Assignment saved", {
      description: `${resource.name} → ${projects.find((p) => p.id === projectId)?.name} (${percent}%)`,
    });
  }

  function unassign(projectId: string) {
    updateResource(resource.id, {
      allocations: resource.allocations.filter((a) => a.projectId !== projectId),
    });
    toast.success("Assignment removed");
  }

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary"
              aria-hidden="true"
            >
              {resource.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </span>
            <div>
              <CardTitle className="text-base">{resource.name}</CardTitle>
              <p className="text-xs text-muted-foreground">
                {resource.role} · {resource.capacityHours}h/wk
              </p>
            </div>
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="size-7" onClick={() => onEdit(resource)} aria-label={`Edit ${resource.name}`}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => onDelete(resource)}
              aria-label={`Delete ${resource.name}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Utilization</span>
            <span className={cn("font-semibold tabular-nums", meta.className)}>
              {util}% · {meta.label}
            </span>
          </div>
          <Progress
            value={Math.min(util, 100)}
            className={cn("h-2", util > 100 && "[&>div]:bg-rose-500")}
            aria-label={`${util}% allocated`}
          />
        </div>

        {resource.allocations.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {resource.allocations.map((a) => {
              const p = projects.find((x) => x.id === a.projectId);
              return (
                <li key={a.projectId} className="flex items-center justify-between gap-2 rounded-lg border bg-card px-2.5 py-1.5">
                  <span className="min-w-0 truncate text-xs font-medium">{p?.name ?? "Deleted project"}</span>
                  <span className="flex shrink-0 items-center gap-1">
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={a.percent}
                      onChange={(e) =>
                        assign(a.projectId, Math.max(0, Math.min(150, Number(e.target.value) || 0)))
                      }
                      className="h-6 w-16 px-1.5 text-right text-xs tabular-nums"
                      aria-label={`Allocation percent for ${p?.name}`}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-6 text-muted-foreground hover:text-destructive"
                      onClick={() => unassign(a.projectId)}
                      aria-label={`Remove ${resource.name} from ${p?.name}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <AssignForm projects={projects} onAssign={assign} />
      </CardContent>
    </Card>
  );
}

function AssignForm({
  projects,
  onAssign,
}: {
  projects: { id: string; name: string }[];
  onAssign: (projectId: string, percent: number) => void;
}) {
  const [projectId, setProjectId] = useState("");
  const [percent, setPercent] = useState("25");

  if (projects.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">Create a project first to assign work.</p>
    );
  }

  return (
    <form
      className="mt-auto flex gap-2 pt-1"
      onSubmit={(e) => {
        e.preventDefault();
        if (!projectId) return;
        onAssign(projectId, Math.max(1, Math.min(150, Number(percent) || 25)));
        setProjectId("");
      }}
    >
      <div className="min-w-0 flex-1">
        <Select value={projectId || undefined} onValueChange={setProjectId}>
          <SelectTrigger className="w-full text-xs" aria-label="Assign to project">
            <SelectValue placeholder="Assign to project…" />
          </SelectTrigger>
          <SelectContent>
            {projects.map((p) => (
              <SelectItem key={p.id} value={p.id} className="text-xs">
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Input
        type="number"
        min={1}
        max={150}
        value={percent}
        onChange={(e) => setPercent(e.target.value)}
        className="h-9 w-20 text-xs tabular-nums"
        aria-label="Allocation percent"
      />
      <Button type="submit" size="sm" variant="outline" className="shrink-0" aria-label="Save assignment">
        <Plus className="h-3.5 w-3.5" />
      </Button>
    </form>
  );
}

// ── Resources view ──────────────────────────────────────────────────────────

export function ResourcesView() {
  const resources = useToolkitStore((s) => s.resources);
  const projects = useToolkitStore((s) => s.projects);
  const deleteResource = useToolkitStore((s) => s.deleteResource);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Resource | null>(null);
  const [deleting, setDeleting] = useState<Resource | null>(null);

  const stats = useMemo(() => {
    const utils = resources.map(utilizationOf);
    const avg = utils.length ? Math.round(utils.reduce((a, b) => a + b, 0) / utils.length) : 0;
    const over = utils.filter((u) => u > 100).length;
    const totalHours = resources.reduce((sum, r) => sum + r.capacityHours, 0);
    return { avg, over, totalHours };
  }, [resources]);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Team size" value={String(resources.length)} sub="People with allocations" icon={Users} />
        <KpiCard label="Avg. utilization" value={`${stats.avg}%`} sub="Across the whole team" icon={Users} />
        <KpiCard
          label="Over-allocated"
          value={String(stats.over)}
          sub="Above 100% of capacity"
          icon={Users}
          iconClassName={stats.over > 0 ? "bg-rose-500/10 text-rose-600 dark:text-rose-400" : undefined}
        />
        <KpiCard
          label="Weekly capacity"
          value={`${stats.totalHours}h`}
          sub="Sum of contracted hours"
          icon={Users}
        />
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {projects.length} project{projects.length === 1 ? "" : "s"} available for assignment
        </p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add resource
        </Button>
      </div>

      {resources.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center">
          <Users className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium">No resources yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Add your delivery team — architects, leads, BAs — and assign them across projects.
          </p>
          <Button onClick={openCreate} className="mt-1">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add resource
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {resources.map((r) => (
            <ResourceCard
              key={r.id}
              resource={r}
              onEdit={(x) => {
                setEditing(x);
                setDialogOpen(true);
              }}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      <ResourceDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditing(null);
        }}
        resource={editing}
      />

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Their allocations across all projects will be removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (deleting) {
                  deleteResource(deleting.id);
                  toast.success("Resource removed", { description: deleting.name });
                }
              }}
            >
              Remove resource
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
