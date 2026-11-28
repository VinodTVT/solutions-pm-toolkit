// ─── Solutions PM Toolkit · global store (zustand + localStorage persist) ───
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  Milestone,
  Profile,
  Project,
  Resource,
  Risk,
  ViewKey,
} from "./types";
import {
  DEFAULT_PROFILE,
  SAMPLE_MILESTONES,
  SAMPLE_PROJECTS,
  SAMPLE_RESOURCES,
  SAMPLE_RISKS,
} from "./sample-data";
import { uid } from "./pm-utils";

interface ToolkitState {
  // data
  projects: Project[];
  milestones: Milestone[];
  risks: Risk[];
  resources: Resource[];
  profile: Profile;
  // ui
  view: ViewKey;
  _hasHydrated: boolean;

  // ui actions
  setView: (v: ViewKey) => void;
  setHasHydrated: (b: boolean) => void;

  // projects
  addProject: (p: Omit<Project, "id">) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  // milestones
  addMilestone: (m: Omit<Milestone, "id">) => void;
  updateMilestone: (id: string, patch: Partial<Milestone>) => void;
  deleteMilestone: (id: string) => void;

  // risks
  addRisk: (r: Omit<Risk, "id" | "code">) => void;
  updateRisk: (id: string, patch: Partial<Risk>) => void;
  deleteRisk: (id: string) => void;

  // resources
  addResource: (r: Omit<Resource, "id">) => void;
  updateResource: (id: string, patch: Partial<Resource>) => void;
  deleteResource: (id: string) => void;

  // profile
  updateProfile: (patch: Partial<Profile>) => void;

  // data management
  resetSampleData: () => void;
  clearAllData: () => void;
  importData: (payload: unknown) => { ok: boolean; error?: string };
}

function sampleState() {
  return {
    projects: structuredClone(SAMPLE_PROJECTS),
    milestones: structuredClone(SAMPLE_MILESTONES),
    risks: structuredClone(SAMPLE_RISKS),
    resources: structuredClone(SAMPLE_RESOURCES),
    profile: structuredClone(DEFAULT_PROFILE),
  };
}

function emptyState() {
  return {
    projects: [] as Project[],
    milestones: [] as Milestone[],
    risks: [] as Risk[],
    resources: [] as Resource[],
    profile: structuredClone(DEFAULT_PROFILE),
  };
}

export const useToolkitStore = create<ToolkitState>()(
  persist(
    (set, get) => ({
      ...sampleState(),
      view: "dashboard",
      _hasHydrated: false,

      setView: (v) => set({ view: v }),
      setHasHydrated: (b) => set({ _hasHydrated: b }),

      // ── projects ─────────────────────────────────────────────
      addProject: (p) =>
        set((s) => ({ projects: [...s.projects, { ...p, id: uid() }] })),
      updateProject: (id, patch) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),
      deleteProject: (id) =>
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          milestones: s.milestones.filter((m) => m.projectId !== id),
          risks: s.risks.map((r) => (r.projectId === id ? { ...r, projectId: null } : r)),
          resources: s.resources.map((r) => ({
            ...r,
            allocations: r.allocations.filter((a) => a.projectId !== id),
          })),
        })),

      // ── milestones ───────────────────────────────────────────
      addMilestone: (m) =>
        set((s) => ({ milestones: [...s.milestones, { ...m, id: uid() }] })),
      updateMilestone: (id, patch) =>
        set((s) => ({
          milestones: s.milestones.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),
      deleteMilestone: (id) =>
        set((s) => ({ milestones: s.milestones.filter((m) => m.id !== id) })),

      // ── risks ───────────────────────────────────────────────
      addRisk: (r) => {
        const maxCode = get().risks.reduce((max, x) => {
          const n = parseInt(x.code.replace(/[^0-9]/g, ""), 10);
          return Number.isNaN(n) ? max : Math.max(max, n);
        }, 0);
        const code = `R-${String(maxCode + 1).padStart(2, "0")}`;
        set((s) => ({ risks: [...s.risks, { ...r, id: uid(), code }] }));
      },
      updateRisk: (id, patch) =>
        set((s) => ({
          risks: s.risks.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        })),
      deleteRisk: (id) => set((s) => ({ risks: s.risks.filter((r) => r.id !== id) })),

      // ── resources ───────────────────────────────────────────
      addResource: (r) =>
        set((s) => ({ resources: [...s.resources, { ...r, id: uid() }] })),
      updateResource: (id, patch) =>
        set((s) => ({
          resources: s.resources.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        })),
      deleteResource: (id) =>
        set((s) => ({ resources: s.resources.filter((r) => r.id !== id) })),

      // ── profile ─────────────────────────────────────────────
      updateProfile: (patch) =>
        set((s) => ({ profile: { ...s.profile, ...patch } })),

      // ── data management ─────────────────────────────────────
      resetSampleData: () => set({ ...sampleState() }),
      clearAllData: () => set({ ...emptyState() }),

      importData: (payload) => {
        if (typeof payload !== "object" || payload === null) {
          return { ok: false, error: "The file does not contain a valid workspace." };
        }
        const data = payload as Record<string, unknown>;
        const arrays = ["projects", "milestones", "risks", "resources"];
        for (const key of arrays) {
          if (!Array.isArray(data[key])) {
            return { ok: false, error: `Missing or invalid "${key}" in the file.` };
          }
        }
        if (typeof data.profile !== "object" || data.profile === null) {
          return { ok: false, error: 'Missing or invalid "profile" in the file.' };
        }
        set({
          projects: data.projects as Project[],
          milestones: data.milestones as Milestone[],
          risks: data.risks as Risk[],
          resources: data.resources as Resource[],
          profile: data.profile as Profile,
        });
        return { ok: true };
      },
    }),
    {
      name: "solutions-pm-toolkit-v1",
      storage: createJSONStorage(() => localStorage),
      version: 1,
      skipHydration: true, // rehydrated manually in the root page (SSR-safe)
      partialize: (s) => ({
        projects: s.projects,
        milestones: s.milestones,
        risks: s.risks,
        resources: s.resources,
        profile: s.profile,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

/** Export everything needed for a JSON backup file. */
export function exportPayload() {
  const s = useToolkitStore.getState();
  return {
    exportedAt: new Date().toISOString(),
    app: "solutions-pm-toolkit",
    version: 1,
    projects: s.projects,
    milestones: s.milestones,
    risks: s.risks,
    resources: s.resources,
    profile: s.profile,
  };
}
