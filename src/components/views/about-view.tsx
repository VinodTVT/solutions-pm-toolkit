"use client";

import { useState } from "react";
import { Award, BadgePlus, Briefcase, Building2, Info, Linkedin, Mail, MapPin, Pencil, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SKILL_SUGGESTIONS } from "@/lib/content";
import { useToolkitStore } from "@/lib/store";
import type { Profile } from "@/lib/types";

export function AboutView() {
  const profile = useToolkitStore((s) => s.profile);
  const updateProfile = useToolkitStore((s) => s.updateProfile);

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    updateProfile({ [key]: value } as Partial<Profile>);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-2.5 rounded-xl border border-dashed bg-muted/30 p-4">
        <Pencil className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          Everything on this page is <strong className="font-semibold text-foreground">editable
          placeholder content</strong> — click into any field to make it yours. Changes save
          automatically in this browser, and they are included when you export a JSON backup.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Profile card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Profile</CardTitle>
            <CardDescription>Shown to whoever you demo this toolkit to</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <span
                className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground"
                aria-hidden="true"
              >
                {(profile.name || "?")
                  .split(/\s+/)
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <div className="grid flex-1 gap-1.5 sm:grid-cols-2">
                <Field label="Name" id="pf-name" value={profile.name} onChange={(v) => set("name", v)} placeholder="Your Name" />
                <Field label="Title" id="pf-title" value={profile.title} onChange={(v) => set("title", v)} placeholder="Senior Project Manager — Solutions" />
              </div>
            </div>

            <div className="grid gap-1.5 sm:grid-cols-2">
              <Field label="Company" id="pf-company" value={profile.company} onChange={(v) => set("company", v)} placeholder="Your Company" icon={Building2} />
              <Field label="Location" id="pf-location" value={profile.location} onChange={(v) => set("location", v)} placeholder="City, Country" icon={MapPin} />
              <Field label="Email" id="pf-email" value={profile.email} onChange={(v) => set("email", v)} placeholder="you@example.com" icon={Mail} type="email" />
              <Field label="LinkedIn" id="pf-linkedin" value={profile.linkedin} onChange={(v) => set("linkedin", v)} placeholder="linkedin.com/in/your-handle" icon={Linkedin} />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="pf-bio">Bio</Label>
              <Textarea
                id="pf-bio"
                rows={3}
                value={profile.bio}
                onChange={(e) => set("bio", e.target.value)}
                placeholder="Industries you deliver in, scale of programs, what you care about as a delivery leader…"
              />
            </div>
          </CardContent>
        </Card>

        {/* Snapshot card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">At a glance</CardTitle>
            <CardDescription>Auto-generated from your entries</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <GlanceRow icon={Briefcase} label="Title" value={profile.title} />
            <GlanceRow icon={Building2} label="Company" value={profile.company} />
            <GlanceRow icon={MapPin} label="Location" value={profile.location} />
            <GlanceRow icon={Mail} label="Email" value={profile.email} />
            <GlanceRow icon={Award} label="Certifications" value={String(profile.certifications.length)} />
            <GlanceRow icon={Sparkles} label="Skills logged" value={String(profile.skills.length)} />
          </CardContent>
        </Card>
      </div>

      {/* Skills */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            Skills
          </CardTitle>
          <CardDescription>Press Enter to add. Click the × on a chip to remove it.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <ChipEditor
            items={profile.skills}
            placeholder="Add a skill, e.g. Benefits Realization…"
            onAdd={(item) => set("skills", [...profile.skills, item])}
            onRemove={(item) => set("skills", profile.skills.filter((s) => s !== item))}
            emptyMessage="No skills yet — add your delivery strengths."
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Info className="h-3 w-3" aria-hidden="true" /> Suggestions:
            </span>
            {SKILL_SUGGESTIONS.filter((s) => !profile.skills.includes(s)).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => set("skills", [...profile.skills, s])}
                className="rounded-full border border-dashed px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <BadgePlus className="mr-1 inline h-3 w-3" aria-hidden="true" />
                {s}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Certifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Award className="h-4 w-4 text-primary" aria-hidden="true" />
            Certifications
          </CardTitle>
          <CardDescription>
            Defaults below are common examples for senior PMs — keep only what you actually hold.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChipEditor
            items={profile.certifications}
            placeholder="Add a certification, e.g. PMP…"
            onAdd={(item) => set("certifications", [...profile.certifications, item])}
            onRemove={(item) => set("certifications", profile.certifications.filter((c) => c !== item))}
            emptyMessage="No certifications yet."
          />
        </CardContent>
      </Card>
    </div>
  );
}

// ── helpers ─────────────────────────────────────────────────────────────────

function Field({
  label,
  id,
  value,
  onChange,
  placeholder,
  icon: Icon,
  type = "text",
}: {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: typeof Mail;
  type?: string;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        {Icon ? (
          <Icon className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        ) : null}
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={Icon ? "pl-8" : undefined}
        />
      </div>
    </div>
  );
}

function GlanceRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b pb-2.5 last:border-0 last:pb-0">
      <span className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {label}
      </span>
      <span className="max-w-56 truncate text-right font-medium" title={value}>
        {value || "—"}
      </span>
    </div>
  );
}

function ChipEditor({
  items,
  placeholder,
  onAdd,
  onRemove,
  emptyMessage,
}: {
  items: string[];
  placeholder: string;
  onAdd: (item: string) => void;
  onRemove: (item: string) => void;
  emptyMessage: string;
}) {
  const [draft, setDraft] = useState("");

  function add() {
    const value = draft.trim();
    if (!value) return;
    if (items.includes(value)) {
      toast.info("Already on the list", { description: value });
      return;
    }
    onAdd(value);
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          className="sm:max-w-sm"
        />
        <button
          type="button"
          onClick={add}
          className="inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Add
        </button>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {items.map((item) => (
            <li
              key={item}
              className="group inline-flex items-center gap-1 rounded-full border bg-muted/60 py-1 pl-3 pr-1.5 text-sm"
            >
              {item}
              <button
                type="button"
                onClick={() => onRemove(item)}
                className="flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-rose-100 hover:text-rose-700 dark:hover:bg-rose-950"
                aria-label={`Remove ${item}`}
              >
                <X className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
