import { useEffect, useRef, type ReactNode } from "react";
import type { Filters, RuntimeBand, TypeFilter } from "../lib/types";
import { Label } from "./ui/Label";
import { Pill } from "./ui/Pill";

interface FiltersDrawerProps {
  open: boolean;
  onClose: () => void;
  filters: Filters;
  onChange: (f: Partial<Filters>) => void;
  matchCount: number;
}

const TYPES: [TypeFilter, string][] = [["all", "All"], ["Movie", "Movies"], ["Series", "Series"]];
const RUNTIMES: [RuntimeBand, string][] = [["any", "Any"], ["short", "Under 100 min"], ["mid", "100 – 140"], ["long", "140+"]];

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-7 first:mt-0">
      <Label as="div" muted className="mb-3 text-[10px] tracking-wide">{title}</Label>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

export function FiltersDrawer({ open, onClose, filters, onChange, matchCount }: FiltersDrawerProps) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label="Filters"
      aria-modal="true"
      tabIndex={-1}
      className={`fixed inset-y-0 right-0 z-(--z-drawer) w-[300px] max-w-full overflow-y-auto border-l border-white/10 bg-black/90 px-8 py-10 outline-none backdrop-blur-md transition-[translate,visibility] duration-(--duration-title) ${
        open ? "visible translate-x-0" : "invisible translate-x-full"
      }`}
    >
      <button
        type="button"
        aria-label="Close filters"
        onClick={onClose}
        className="absolute right-5 top-4 text-lg text-fg-3 hover:text-fg"
      >
        ✕
      </button>

      <Group title="Type">
        {TYPES.map(([v, label]) => (
          <Pill key={v} active={filters.type === v} onClick={() => onChange({ type: v })}>{label}</Pill>
        ))}
      </Group>
      <Group title="Runtime">
        {RUNTIMES.map(([v, label]) => (
          <Pill key={v} active={filters.runtime === v} onClick={() => onChange({ runtime: v })}>{label}</Pill>
        ))}
      </Group>

      <p className="mt-7 text-xs text-fg-3">
        {matchCount} {matchCount === 1 ? "title matches" : "titles match"}
      </p>
    </div>
  );
}
