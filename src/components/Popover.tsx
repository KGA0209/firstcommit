"use client";

// One popover for the whole app (difficulty badge, friendliness breakdown, glossary words).
//
//   <Popover content={<p>Hello</p>} label="Details">
//     {(props) => <button {...props}>Open</button>}
//   </Popover>
//
// - Rendered in a portal (on document.body), so no card or list can cut it off.
// - Placed below the thing that opened it, flips above when there's no room,
//   slides sideways to stay 8px inside the screen, and never covers its own trigger.
// - Desktop: opens on hover (short delay) and on keyboard focus. Touch: opens on tap.
// - Closes on mouse leave, a click outside, Escape and scroll. Only one is open at a time.
// Uses @floating-ui/react, a small library made exactly for this.

import { useEffect, useState } from "react";
import {
  arrow,
  autoUpdate,
  flip,
  FloatingArrow,
  FloatingPortal,
  offset,
  safePolygon,
  shift,
  size,
  useClick,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useRole,
} from "@floating-ui/react";

const MARGIN = 8; // distance from the screen edge

// Only one popover open at a time: opening one closes the one before it.
let closeOpenPopover: (() => void) | null = null;

export type PopoverTriggerProps = Record<string, unknown> & { ref: (node: HTMLElement | null) => void };

export function Popover({
  content,
  children,
  role = "tooltip",
  label,
  width = 300,
  decorative = false,
}: {
  content: React.ReactNode;
  /** Renders the trigger. Spread the props onto a focusable element (a button, or a span with tabIndex). */
  children: (props: PopoverTriggerProps, open: boolean) => React.ReactNode;
  /** "tooltip" for short text, "dialog" for bigger content with links */
  role?: "tooltip" | "dialog";
  /** Accessible name for a dialog popover */
  label?: string;
  /** Max width in px */
  width?: number;
  /** The same text is already in the page for screen readers (e.g. glossary words): hide the popover from them */
  decorative?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [arrowEl, setArrowEl] = useState<SVGSVGElement | null>(null); // state, not a ref: the arrow middleware reads it while rendering

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "bottom",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(10), // room for the arrow, so the trigger stays visible
      flip({ padding: MARGIN, fallbackAxisSideDirection: "none" }),
      shift({ padding: MARGIN }),
      // Never taller than the space left: long content scrolls inside instead of being cut off
      size({
        padding: MARGIN,
        apply({ availableHeight, availableWidth, elements }) {
          // read by the inner box below (the outer box must not scroll, or the arrow would be cut off)
          elements.floating.style.setProperty("--pop-max-h", `${Math.max(140, availableHeight)}px`);
          elements.floating.style.maxWidth = `${Math.min(width, availableWidth)}px`;
        },
      }),
      arrow({ element: arrowEl, padding: 10 }),
    ],
  });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, { mouseOnly: true, delay: { open: 150, close: 80 }, handleClose: safePolygon() }),
    useFocus(context),
    useClick(context, { ignoreMouse: true }), // tap on touch screens (mouse uses hover)
    useDismiss(context, { ancestorScroll: true }),
    useRole(context, { role, enabled: !decorative }),
  ]);

  // One open at a time
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    if (closeOpenPopover && closeOpenPopover !== close) closeOpenPopover();
    closeOpenPopover = close;
    return () => {
      if (closeOpenPopover === close) closeOpenPopover = null;
    };
  }, [open]);

  // Plain callback functions (using them as refs.x in JSX confuses the React Compiler lint)
  const { setReference, setFloating } = refs;

  return (
    <>
      {children({ ref: setReference, ...getReferenceProps() }, open)}
      {open && (
        <FloatingPortal>
          <div
            ref={setFloating}
            style={{ ...floatingStyles, width: "max-content", maxWidth: width }}
            aria-label={role === "dialog" && !decorative ? label : undefined}
            aria-hidden={decorative || undefined}
            {...getFloatingProps()}
            className="z-[100] rounded-[10px] border border-border bg-surface text-left text-[13px] font-normal normal-case leading-relaxed tracking-normal text-ink shadow-[0_8px_28px_rgba(0,0,0,0.16)]"
          >
            <div className="max-h-[var(--pop-max-h)] overflow-y-auto p-3.5">{content}</div>
            <FloatingArrow ref={setArrowEl} context={context} width={14} height={7} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
          </div>
        </FloatingPortal>
      )}
    </>
  );
}
