"use client";

import type React from "react";
import { createContext, useContext, useEffect, useLayoutEffect, useRef } from "react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CardWatermark } from "@/components/cards/CardWatermark";
import { cn } from "@/lib/utils";

/*
 * A card that shows as much data as its box has room for.
 *
 * Content goes in DataCardSections. Each has a priority, and the card shows
 * them in that order until the next one would not fit, so no card needs height
 * breakpoints. Width is handled in CSS: sections reflow with container queries
 * on `card-content`.
 *
 * Every card reads in the same order: a DataCardHeadline, the thing it
 * measures (a chart, gauges, a commit), then DataCardFacts. Content packs to
 * the top and facts are dropped one row at a time, so free space stays at the
 * bottom, smaller than a row while there are facts left to show.
 *
 * Whoever places the card says whether its height is fixed by wrapping it in
 * DataCardBounds. Outside one, the card is as tall as its content.
 */

// Small enough to stay in the corner, so it fades out before the values below the title.
const WATERMARK_SIZE = 160;

const BoundedContext = createContext(false);

/** `bounded`: the cards inside get a definite height and must fit into it. */
export function DataCardBounds({
  bounded,
  children,
}: {
  bounded: boolean;
  children: React.ReactNode;
}) {
  return <BoundedContext.Provider value={bounded}>{children}</BoundedContext.Provider>;
}

function sectionsByPriority(body: HTMLElement): HTMLElement[] {
  // sort() is stable, so equal priorities keep their document order: a parent comes right before its first child.
  return Array.from(body.querySelectorAll<HTMLElement>("[data-priority]")).sort(
    (a, b) => Number(a.dataset.priority) - Number(b.dataset.priority)
  );
}

// A section and its first nested one are shown together when they have the same priority, because the rest of it
// is only their heading.
function sectionGroups(body: HTMLElement): HTMLElement[][] {
  const groups: HTMLElement[][] = [];
  for (const section of sectionsByPriority(body)) {
    const parent = groups.at(-1)?.at(-1);
    if (parent?.contains(section) && parent.dataset.priority === section.dataset.priority) groups.at(-1)!.push(section);
    else groups.push([section]);
  }
  return groups;
}

// Layout rounds subpixel heights, which can report 1px of overflow that isn't there.
const overflows = (el: HTMLElement) => el.scrollHeight > el.clientHeight + 1;

// Tries the real layout instead of adding up heights, so it holds for any
// arrangement of sections. It moves on from the current state rather than
// starting over: visible sections are never hidden and reshown, which would
// drop keyboard focus.
function fitSections(body: HTMLElement) {
  const groups = sectionGroups(body);
  const hide = (group: HTMLElement[], hidden: boolean) => group.forEach((section) => (section.hidden = hidden));
  const firstHidden = groups.findIndex((group) => group.some((section) => section.hidden));
  let shown = firstHidden === -1 ? groups.length : firstHidden;
  groups.forEach((group, i) => hide(group, i >= shown));

  while (shown > 1 && overflows(body)) hide(groups[--shown], true);

  while (shown < groups.length) {
    hide(groups[shown], false);
    if (overflows(body)) {
      hide(groups[shown], true);
      break;
    }
    shown++;
  }
}

function showDefaultSections(body: HTMLElement) {
  for (const section of sectionsByPriority(body)) section.hidden = "extra" in section.dataset;
}

export function DataCard({
  title,
  icon,
  action,
  children,
}: {
  title: React.ReactNode;
  icon?: PhosphorIcon;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const bounded = useContext(BoundedContext);

  // No dependency list: new data can change any section's height.
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    if (bounded) fitSections(body);
    else showDefaultSections(body);
  });

  useEffect(() => {
    const body = bodyRef.current;
    if (!body || !bounded) return;
    const observer = new ResizeObserver(() => fitSections(body));
    observer.observe(body);
    return () => observer.disconnect();
  }, [bounded]);

  return (
    <Card className="relative isolate h-full">
      {icon ? <CardWatermark icon={icon} size={WATERMARK_SIZE} /> : null}
      <CardHeader className="pb-cluster">
        <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
          {title}
        </CardTitle>
        {action ? <CardAction className="row-span-1 self-center">{action}</CardAction> : null}
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col">
        <div
          ref={bodyRef}
          className={cn("flex flex-1 flex-col gap-stack", bounded && "min-h-0 overflow-hidden")}
        >
          {children}
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * One block of a DataCard that is shown or dropped as a whole. Sections can be
 * nested: the inner one needs the same number as its parent or a higher one. Give
 * the first the same number when the parent is only a heading without it.
 *
 * - `priority`: lowest number first; the lowest is always shown
 * - `extra`: only for spare room, so left out when the height isn't bounded
 * - `divided`: draws a rule above the section
 *
 * A section that should absorb free height takes `flex-1` and a `min-h-*`.
 */
export function DataCardSection({
  priority = 0,
  extra = false,
  divided = false,
  className,
  children,
}: {
  priority?: number;
  extra?: boolean;
  divided?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-priority={priority}
      data-extra={extra ? "" : undefined}
      className={cn("shrink-0", divided && "border-t pt-stack", className)}
    >
      {children}
    </div>
  );
}

/** Puts sections side by side once the card is wide enough. Facts inside keep one column. */
export function DataCardColumns({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid shrink-0 grid-cols-1 gap-x-columns gap-y-stack not-has-[[data-priority]:not([hidden])]:hidden @md/card-content:grid-cols-2 **:data-[slot=card-facts]:grid-cols-1">
      {children}
    </div>
  );
}

/**
 * The one thing to read first. All headlines have the same height, so the rules
 * below them line up between neighbouring cards.
 *
 * - `detail`: a short line under the headline
 * - `aside`: up to two supporting values, right-aligned; wraps below when narrow
 */
export function DataCardHeadline({
  icon,
  detail,
  aside,
  children,
}: {
  icon?: React.ReactNode;
  detail?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <DataCardSection className="flex min-h-14 flex-wrap items-center justify-between gap-x-stack gap-y-compact">
      <div className="flex min-w-0 items-center gap-stack">
        {icon}
        <div className="min-w-0">
          {children}
          {detail ? (
            <div className="mt-compact flex items-center gap-inline text-xs text-muted-foreground">
              {detail}
            </div>
          ) : null}
        </div>
      </div>
      {aside ? (
        <div className="flex min-w-0 flex-col items-end gap-compact font-mono text-xs text-muted-foreground tabular-nums">
          {aside}
        </div>
      ) : null}
    </DataCardSection>
  );
}

/** One value of a headline's `aside`, with an icon. `label` names it for screen readers. */
export function DataCardAside({
  icon: Icon,
  label,
  children,
  ...props
}: React.ComponentProps<"span"> & { icon: PhosphorIcon; label: string }) {
  return (
    <span {...props} className="flex max-w-32 cursor-default items-center gap-compact">
      <Icon aria-hidden className="size-3 shrink-0" />
      <span className="sr-only">{label}</span>
      <span className="truncate">{children}</span>
    </span>
  );
}

/** Names a group inside a card, with an optional summary on the right. */
export function DataCardLabel({
  summary,
  children,
}: {
  summary?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-cluster font-mono text-xs text-muted-foreground">
      <span className="uppercase tracking-widest">{children}</span>
      {summary}
    </div>
  );
}

/** A list of DataCardFact rows, in two columns once the card is wide enough. */
export function DataCardFacts({ children }: { children: React.ReactNode }) {
  return (
    <dl
      data-slot="card-facts"
      className="grid grid-cols-1 gap-x-columns gap-y-inline font-mono text-xs @md/card-content:grid-cols-2"
    >
      {children}
    </dl>
  );
}

/** A label and its value. Each row is a section, so it is shown or dropped on its own. */
export function DataCardFact({
  label,
  priority,
  extra,
  children,
}: {
  label: React.ReactNode;
  priority: number;
  extra?: boolean;
  children: React.ReactNode;
}) {
  return (
    <DataCardSection
      priority={priority}
      extra={extra}
      className="flex min-w-0 items-center justify-between gap-cluster"
    >
      <dt className="min-w-0 truncate text-muted-foreground uppercase">{label}</dt>
      <dd className="max-w-3/4 shrink-0 truncate text-right tabular-nums">{children}</dd>
    </DataCardSection>
  );
}

export function DataCardError({ children }: { children: React.ReactNode }) {
  return (
    <DataCardSection>
      <p className="font-mono text-xs text-muted-foreground">{children}</p>
    </DataCardSection>
  );
}
