"use client";

import { useEffect, useRef } from "react";

const SHOW_DELAY_MS = 150;
const GAP = 8;

// One tooltip for the whole site. Any element with a data-tooltip attribute gets it on
// hover and keyboard focus; data-tooltip-side="right" puts it beside instead of above, and
// data-tooltip-gap on it or a parent sets the distance in px (to clear the seek bar, say).
// It is a popover, so it also shows over fullscreen video and open dialogs and is never
// clipped by a scrolling parent. Icon-only buttons still need their own aria-label.
export default function TooltipLayer() {
  const tipRef = useRef(null);

  useEffect(() => {
    const tip = tipRef.current;
    if (!tip?.showPopover) return undefined;
    let target = null;
    let timer;

    const place = () => {
      const box = target.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = tip;
      const gap = Number(target.closest("[data-tooltip-gap]")?.dataset.tooltipGap) || GAP;
      let left = box.left + box.width / 2 - width / 2;
      let top = box.top - height - gap;
      if (target.dataset.tooltipSide === "right") {
        left = box.right + GAP;
        top = box.top + box.height / 2 - height / 2;
      } else if (top < GAP) {
        top = box.bottom + GAP;
      }
      left = Math.max(GAP, Math.min(left, document.documentElement.clientWidth - width - GAP));
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    };

    // Keeps the text right when the button changes under the pointer (Play / Pause).
    const observer = new MutationObserver(() => {
      if (!target?.dataset.tooltip) return;
      tip.textContent = target.dataset.tooltip;
      if (tip.matches(":popover-open")) place();
    });

    const hide = () => {
      clearTimeout(timer);
      observer.disconnect();
      target = null;
      if (tip.matches(":popover-open")) tip.hidePopover();
    };

    const show = (next) => {
      if (next === target) return;
      hide();
      if (!next) return;
      target = next;
      observer.observe(next, { attributes: true, attributeFilter: ["data-tooltip"] });
      timer = setTimeout(() => {
        if (!target?.isConnected) return hide();
        tip.textContent = target.dataset.tooltip;
        tip.showPopover();
        place();
      }, SHOW_DELAY_MS);
    };

    const find = (e) => e.target.closest?.("[data-tooltip]") ?? null;
    const onPointerOver = (e) => e.pointerType === "mouse" && show(find(e));
    const onFocusIn = (e) => e.target.matches?.(":focus-visible") && show(find(e));
    const onKeyDown = (e) => e.key === "Escape" && hide();

    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", hide);
    document.addEventListener("keydown", onKeyDown);
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("scroll", hide, { passive: true, capture: true });
    return () => {
      hide();
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", hide);
      document.removeEventListener("keydown", onKeyDown);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("scroll", hide, { capture: true });
    };
  }, []);

  return (
    <div
      ref={tipRef}
      popover="manual"
      aria-hidden="true"
      // Inline because globals.css gives every direct child of body position: relative
      style={{ position: "fixed" }}
      className="pointer-events-none inset-auto m-0 whitespace-nowrap rounded-full border-0 bg-neutral-900/90 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md"
    />
  );
}
