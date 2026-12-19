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
 * Whoever places the card says whether its height is fixed by wrapping it in
 * DataCardBounds. Outside one, the card is as tall as its content.
 */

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
  // sort() is stable, so equal priorities keep their document order.
  return Array.from(body.querySelectorAll<HTMLElement>("[data-priority]")).sort(
    (a, b) => Number(a.dataset.priority) - Number(b.dataset.priority)
  );
}

// Layout rounds subpixel heights, which can report 1px of overflow that isn't there.
const overflows = (el: HTMLElement) => el.scrollHeight > el.clientHeight + 1;

// Tries the real layout instead of adding up heights, so it holds for any
// arrangement of sections. It moves on from the current state rather than
// starting over: visible sections are never hidden and reshown, which would
// drop keyboard focus.
function fitSections(body: HTMLElement) {
  const sections = sectionsByPriority(body);
  const firstHidden = sections.findIndex((section) => section.hidden);
  let shown = firstHidden === -1 ? sections.length : firstHidden;
  sections.forEach((section, i) => (section.hidden = i >= shown));

  while (shown > 1 && overflows(body)) sections[--shown].hidden = true;

  while (shown < sections.length) {
    sections[shown].hidden = false;
    if (overflows(body)) {
      sections[shown].hidden = true;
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
      {icon ? <CardWatermark icon={icon} /> : null}
      <CardHeader className="pb-cluster">
        <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
          {title}
        </CardTitle>
        {action ? <CardAction>{action}</CardAction> : null}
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
 * nested: the inner one needs the same number as its parent or a higher one.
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

/** Puts sections side by side once the card is wide enough. */
export function DataCardColumns({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid shrink-0 grid-cols-1 gap-x-columns gap-y-stack not-has-[[data-priority]:not([hidden])]:hidden @md/card-content:grid-cols-2">
      {children}
    </div>
  );
}

export function DataCardError({ children }: { children: React.ReactNode }) {
  return (
    <DataCardSection>
      <p className="font-mono text-xs text-muted-foreground">{children}</p>
    </DataCardSection>
  );
}
