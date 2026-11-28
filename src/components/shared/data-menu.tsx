"use client";

import { useRef, useState } from "react";
import { format } from "date-fns";
import { Database, Download, RotateCcw, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { exportPayload, useToolkitStore } from "@/lib/store";

type DialogKind = "reset" | "clear" | null;

export function DataMenu({ showLabel = false }: { showLabel?: boolean }) {
  const [dialog, setDialog] = useState<DialogKind>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const importData = useToolkitStore((s) => s.importData);
  const resetSampleData = useToolkitStore((s) => s.resetSampleData);
  const clearAllData = useToolkitStore((s) => s.clearAllData);

  function handleExport() {
    const payload = exportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `solutions-pm-toolkit-${format(new Date(), "yyyyMMdd-HHmm")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Workspace exported", {
      description: "A JSON backup of all your data was downloaded.",
    });
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        const res = importData(parsed);
        if (res.ok) {
          toast.success("Workspace imported", {
            description: "Your projects, risks, resources and profile were replaced.",
          });
        } else {
          toast.error("Import failed", { description: res.error });
        }
      } catch {
        toast.error("Import failed", { description: "The file is not valid JSON." });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size={showLabel ? "sm" : "icon"} className={showLabel ? "gap-2" : "size-9"} aria-label="Data menu">
            <Database className="h-4 w-4" />
            {showLabel ? <span>Data</span> : null}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Workspace data</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={(event) => { event.preventDefault(); handleExport(); }}>
            <Download className="h-4 w-4" /> Export JSON backup
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={(event) => { event.preventDefault(); importInputRef.current?.click(); }}>
            <Upload className="h-4 w-4" /> Import from JSON
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={(event) => { event.preventDefault(); setDialog("reset"); }}>
            <RotateCcw className="h-4 w-4" /> Reset to sample data
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onSelect={(event) => { event.preventDefault(); setDialog("clear"); }}
          >
            <Trash2 className="h-4 w-4" /> Clear all data
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
        onChange={handleImportFile}
      />

      <AlertDialog open={dialog === "reset"} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset to sample data?</AlertDialogTitle>
            <AlertDialogDescription>
              This replaces your current projects, milestones, risks and resources with the
              illustrative starter dataset. Your profile settings are kept. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                resetSampleData();
                toast.success("Sample data restored");
              }}
            >
              Reset data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={dialog === "clear"} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear all data?</AlertDialogTitle>
            <AlertDialogDescription>
              This deletes every project, milestone, risk and resource in this browser. Export a
              JSON backup first if you might need this data later. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                clearAllData();
                toast.success("Workspace cleared", {
                  description: "Everything except your profile was removed.",
                });
              }}
            >
              Clear everything
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
