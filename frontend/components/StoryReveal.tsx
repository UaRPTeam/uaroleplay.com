"use client";

import { useEffect, useRef, type ReactNode } from "react";

const revealSelector = "[data-story-reveal]";

export default function StoryReveal({ children, className }: {
  children: ReactNode;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const preference = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!root || !preference.matches || typeof IntersectionObserver !== "function") return;

    const targets = new Set(
      Array.from(root.querySelectorAll<HTMLElement>(revealSelector)).filter((target) =>
        target.getBoundingClientRect().top >= window.innerHeight
      )
    );
    if (!targets.size) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const target = entry.target as HTMLElement;
        if (target.dataset.storyMotion !== "waiting") continue;

        if (entry.isIntersecting) {
          target.dataset.storyMotion = "entering";
          observer.unobserve(target);
        } else if (entry.boundingClientRect.bottom <= 0) {
          finish(target);
        }
      }
    });

    function finish(target: HTMLElement) {
      delete target.dataset.storyMotion;
      targets.delete(target);
      observer.unobserve(target);
    }

    function showFocusedTarget(event: FocusEvent) {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(revealSelector) : null;
      if (target && targets.has(target)) finish(target);
    }

    function finishAnimation(event: AnimationEvent) {
      const target = event.target;
      if (target instanceof HTMLElement && targets.has(target) && target.dataset.storyMotion === "entering") {
        finish(target);
      }
    }

    function stop() {
      observer.disconnect();
      for (const target of targets) delete target.dataset.storyMotion;
      targets.clear();
    }

    for (const target of targets) {
      target.dataset.storyMotion = "waiting";
      observer.observe(target);
    }
    root.addEventListener("focusin", showFocusedTarget);
    root.addEventListener("animationend", finishAnimation);
    preference.addEventListener("change", stop, { once: true });

    return () => {
      stop();
      root.removeEventListener("focusin", showFocusedTarget);
      root.removeEventListener("animationend", finishAnimation);
      preference.removeEventListener("change", stop);
    };
  }, []);

  return <div ref={rootRef} className={className}>{children}</div>;
}
