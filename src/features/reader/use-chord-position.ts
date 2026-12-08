import { useLayoutEffect, type RefObject } from "react";

export function useChordPosition(
  anchor: HTMLButtonElement,
  dialog: RefObject<HTMLDialogElement | null>,
) {
  useLayoutEffect(() => {
    const panel = dialog.current!;
    const viewport = panel.parentElement!;
    const gap = 4;
    function place() {
      const bounds = viewport.getBoundingClientRect();
      const cue = anchor.getBoundingClientRect();
      const above = cue.top - bounds.top - gap;
      const below = bounds.bottom - cue.bottom - gap;
      panel.style.maxHeight =
        Math.max(
          1,
          Math.min(bounds.height, Math.floor(Math.max(above, below))),
        ) + "px";
      const height = panel.offsetHeight;
      const useAbove = above >= height || above > below;
      const top = useAbove ? above - height : cue.bottom - bounds.top + gap;
      const left = cue.left - bounds.left + (cue.width - panel.offsetWidth) / 2;
      panel.style.left =
        Math.max(0, Math.min(left, bounds.width - panel.offsetWidth)) + "px";
      panel.style.top =
        Math.max(0, Math.min(top, bounds.height - height)) + "px";
    }
    place();
    const observer = new ResizeObserver(place);
    for (const element of [viewport, anchor, panel]) observer.observe(element);
    window.addEventListener("scroll", place, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor, dialog]);
}
