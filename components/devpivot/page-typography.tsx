import * as React from "react";
import { cn } from "@/lib/utils";

/** Small uppercase label above page titles (module / focus). */
export function Eyebrow({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-xs font-semibold uppercase tracking-wider text-brand",
        className
      )}
      {...props}
    >
      {children}
    </p>
  );
}

type PageHeadingProps = {
  title: string;
  eyebrow?: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
  /** Override h1 sizing (e.g. long DSA problem titles). */
  titleClassName?: string;
};

/** Page hero: h1 + optional eyebrow + subtitle; short brand rule under title. */
export function PageHeading({
  title,
  eyebrow,
  description,
  className,
  titleClassName,
}: PageHeadingProps) {
  return (
    <div className={cn("space-y-2", className)}>
      {eyebrow ? <div>{eyebrow}</div> : null}
      <div className="inline-block max-w-full">
        <h1
          className={cn(
            "font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl",
            titleClassName
          )}
        >
          {title}
        </h1>
        <div className="mt-3 h-1 w-12 rounded-full bg-brand/80" aria-hidden />
      </div>
      {description ? (
        <div className="mt-2 max-w-2xl text-muted-foreground [&_p]:mb-2 [&_p:last-child]:mb-0">
          {description}
        </div>
      ) : null}
    </div>
  );
}

type SectionHeadingProps = {
  children: React.ReactNode;
  as?: "h2" | "h3";
  className?: string;
};

/** In-page section title: left brand rule + heading text. */
export function SectionHeading({
  children,
  as: Comp = "h2",
  className,
}: SectionHeadingProps) {
  return (
    <Comp
      className={cn(
        "border-l-2 border-brand/50 pl-3 font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl",
        className
      )}
    >
      {children}
    </Comp>
  );
}

/** Shared class for collapsible row triggers (DSA problem panels, SD sections). */
export const accentCollapsibleTriggerClass =
  "flex h-11 w-full min-h-11 items-center justify-between rounded-t-lg border-l-2 border-brand/40 bg-brand/[0.06] px-3 pl-3 text-left text-sm font-medium text-foreground transition-colors duration-75 hover:bg-muted/50 dark:bg-brand/[0.08] [&[aria-expanded=true]_svg]:rotate-180";

/** Brand-tinted pill for taxonomy tags (patterns, SD tags). */
export const tagBrandClass =
  "border-brand/35 bg-brand/10 font-medium text-brand hover:bg-brand/15 dark:text-brand";
