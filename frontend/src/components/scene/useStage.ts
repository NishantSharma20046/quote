"use client";

import { type RefObject, useEffect, useRef } from "react";

export interface Stage {
  left: number;
  top: number;
  scale: number;
}

export const DESIGN_WINDOW = { width: 748 } as const;

export function useStage(elementId: string): RefObject<Stage | null> {
  const stage = useRef<Stage | null>(null);

  useEffect(() => {
    const element = document.getElementById(elementId);
    if (!element) return;

    function measure(target: HTMLElement) {
      const { left, top, width } = target.getBoundingClientRect();
      stage.current = { left, top, scale: width / DESIGN_WINDOW.width };
    }
    const update = () => measure(element);

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, [elementId]);

  return stage;
}
