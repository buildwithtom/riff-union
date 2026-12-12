import { useEffect, useState, type RefObject } from "react";

export function useAutoscroll(sheet: RefObject<HTMLElement | null>) {
  const [scrolling, setScrolling] = useState(false);
  const [speed, setSpeed] = useState(32);

  useEffect(() => {
    if (!scrolling) return;
    let frame = 0;
    let previousTime: number | undefined;
    let remainder = 0;
    const stop = () => setScrolling(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") stop();
    };
    const tick = (time: number) => {
      // Some browsers round scroll positions. Carry fractions between frames.
      const elapsed =
        previousTime === undefined ? 0 : Math.min(time - previousTime, 100);
      previousTime = time;
      remainder += (elapsed * speed) / 1000;
      const step = Math.floor(remainder);
      if (step > 0) {
        remainder -= step;
        window.scrollBy({ top: step, behavior: "instant" });
      }
      const page = document.scrollingElement;
      const sheetBottom = sheet.current?.getBoundingClientRect().bottom;
      if (
        (sheetBottom !== undefined && sheetBottom <= window.innerHeight) ||
        !page ||
        page.scrollHeight - page.scrollTop - page.clientHeight <= 1
      ) {
        stop();
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", stop);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", stop);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, [scrolling, speed, sheet]);
  return { scrolling, setScrolling, speed, setSpeed };
}
