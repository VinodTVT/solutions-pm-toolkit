"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  CalendarRange,
  FolderKanban,
  LayoutDashboard,
  Menu,
  Route,
  ShieldAlert,
  Sparkles,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useToolkitStore } from "@/lib/store";
import type { ViewKey } from "@/lib/types";
import { DataMenu } from "@/components/shared/data-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { DashboardView } from "@/components/views/dashboard-view";
import { ProjectsView } from "@/components/views/projects-view";
import { TimelineView } from "@/components/views/timeline-view";
import { RisksView } from "@/components/views/risks-view";
import { ResourcesView } from "@/components/views/resources-view";
import { MethodologyView } from "@/components/views/methodology-view";
import { CaseStudiesView } from "@/components/views/case-studies-view";
import { AboutView } from "@/components/views/about-view";

const NAV_SECTIONS: { label: string; items: { key: ViewKey; label: string; icon: LucideIcon }[] }[] = [
  {
    label: "Portfolio",
    items: [
      { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { key: "projects", label: "Projects", icon: FolderKanban },
      { key: "timeline", label: "Timeline", icon: CalendarRange },
      { key: "risks", label: "Risk Register", icon: ShieldAlert },
      { key: "resources", label: "Resources", icon: Users },
    ],
  },
  {
    label: "Playbook",
    items: [
      { key: "methodology", label: "Methodology", icon: Route },
      { key: "case-studies", label: "Case Studies", icon: BookOpen },
    ],
  },
  {
    label: "Workspace",
    items: [{ key: "about", label: "About & Profile", icon: UserRound }],
  },
];

const VIEW_META: Record<ViewKey, { title: string; description: string }> = {
  dashboard: {
    title: "Portfolio Dashboard",
    description: "Health, spend and delivery signals across your solutions portfolio.",
  },
  projects: {
    title: "Projects",
    description: "Your delivery portfolio — status, phase, progress and budgets.",
  },
  timeline: {
    title: "Delivery Timeline",
    description: "Schedule overview with milestones and today's marker.",
  },
  risks: {
    title: "Risk Register",
    description: "Probability × impact scoring, heat map and mitigation tracking.",
  },
  resources: {
    title: "Resource Allocation",
    description: "Who is on what — capacity, assignments and utilization.",
  },
  methodology: {
    title: "Solutions Delivery Methodology",
    description: "The five-phase lifecycle, gates and watch-outs used in this toolkit.",
  },
  "case-studies": {
    title: "Delivery Case Studies",
    description: "Illustrative walkthroughs of the methodology in action.",
  },
  about: {
    title: "About & Profile",
    description: "Your details, skills and certifications — editable in place.",
  },
};

function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <line x1="4" y1="7" x2="14" y2="7" />
          <line x1="4" y1="12" x2="18" y2="12" />
          <line x1="4" y1="17" x2="10" y2="17" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-tight">Solutions PM</span>
        <span className="block text-[11px] font-medium text-muted-foreground">Toolkit</span>
      </span>
    </div>
  );
}

function NavButtons({ onNavigate }: { onNavigate?: () => void }) {
  const view = useToolkitStore((s) => s.view);
  const setView = useToolkitStore((s) => s.setView);

  return (
    <nav aria-label="Main navigation" className="flex flex-col gap-5">
      {NAV_SECTIONS.map((section) => (
        <div key={section.label}>
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {section.label}
          </p>
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const active = view === item.key;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => {
                      setView(item.key);
                      onNavigate?.();
                    }}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                    )}
                  >
                    <item.icon className={cn("h-4 w-4 shrink-0", active && "text-primary")} aria-hidden="true" />
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SampleDataBadge() {
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant="outline" className="hidden gap-1.5 border-dashed text-muted-foreground md:inline-flex">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Sample data
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-64 text-center">
          Started from illustrative sample data. Open the Data menu to export, import, reset or
          clear your workspace.
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function AppShell() {
  const view = useToolkitStore((s) => s.view);
  const meta = VIEW_META[view];

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <div className="flex min-h-screen w-full">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
          <div className="px-5 py-5">
            <Logo />
          </div>
          <div className="thin-scroll flex-1 overflow-y-auto px-3 pb-4">
            <NavButtons />
          </div>
          <div className="border-t border-sidebar-border px-4 py-4">
            <p className="mb-3 text-[11px] leading-relaxed text-muted-foreground">
              Data lives in this browser (localStorage). Export a JSON backup from the Data menu.
            </p>
            <div className="flex items-center gap-2">
              <DataMenu showLabel />
              <ThemeToggle />
            </div>
          </div>
        </aside>

        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
            <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
              {/* Mobile nav */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" className="size-9 lg:hidden" aria-label="Open navigation">
                    <Menu className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 bg-sidebar p-0">
                  <div className="px-5 pt-5">
                    <SheetTitle className="sr-only">Navigation</SheetTitle>
                    <SheetDescription className="sr-only">
                      Move between toolkit sections.
                    </SheetDescription>
                    <Logo />
                  </div>
                  <div className="thin-scroll overflow-y-auto px-3 pb-6 pt-5">
                    <NavButtons onNavigate={() => document.activeElement instanceof HTMLElement && document.activeElement.blur()} />
                    <div className="mt-6 flex items-center gap-2 border-t border-sidebar-border px-3 pt-4">
                      <DataMenu showLabel />
                      <ThemeToggle />
                    </div>
                  </div>
                </SheetContent>
              </Sheet>

              <div className="min-w-0 flex-1">
                <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
                  {meta.title}
                </h1>
                <p className="hidden truncate text-xs text-muted-foreground sm:block">
                  {meta.description}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <SampleDataBadge />
                <div className="lg:hidden">
                  <DataMenu />
                </div>
                <div className="lg:hidden">
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-7xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                >
                  {view === "dashboard" && <DashboardView />}
                  {view === "projects" && <ProjectsView />}
                  {view === "timeline" && <TimelineView />}
                  {view === "risks" && <RisksView />}
                  {view === "resources" && <ResourcesView />}
                  {view === "methodology" && <MethodologyView />}
                  {view === "case-studies" && <CaseStudiesView />}
                  {view === "about" && <AboutView />}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>

          <footer className="mt-auto border-t bg-background px-4 py-3 text-xs text-muted-foreground sm:px-6">
            <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2">
              <p>Solutions PM Toolkit · local-first portfolio, risk &amp; resource management</p>
              <p>Next.js · TypeScript · Tailwind CSS · shadcn/ui</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
