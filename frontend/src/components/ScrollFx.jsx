import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollFx() {
  const barRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return undefined;
    let ctx;
    let disposed = false;
    let idleId = 0;
    let timerId = 0;
    let refreshTimerId = 0;

    const initScrollFx = () => {
      if (disposed) return;
      Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
        .then(([{ gsap }, { ScrollTrigger }]) => {
          if (disposed) return;
          gsap.registerPlugin(ScrollTrigger);

          ctx = gsap.context(() => {
            // 1. Top reading/scroll progress bar
            if (barRef.current) {
              gsap.to(barRef.current, {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: document.documentElement,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 0.15,
                },
              });
            }

            // 2. Subtle non-blocking reveal for below-the-fold sections (keeps content visible & avoids CLS)
            const sections = gsap.utils.toArray("main > section");
            sections.slice(1).forEach((sec) => {
              gsap.fromTo(
                sec,
                { y: 14, opacity: 0.96 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.55,
                  ease: "power2.out",
                  clearProps: "transform",
                  scrollTrigger: {
                    trigger: sec,
                    start: "top 92%",
                    once: true,
                  },
                }
              );
            });
          });

          // Refresh after lazy sections mount on homepage
          refreshTimerId = window.setTimeout(() => {
            if (!disposed) ScrollTrigger.refresh();
          }, 900);
        })
        .catch(() => {
          // Non-fatal progressive enhancement
        });
    };

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(initScrollFx, { timeout: 1800 });
    } else {
      timerId = window.setTimeout(initScrollFx, 800);
    }

    return () => {
      disposed = true;
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId) window.clearTimeout(timerId);
      if (refreshTimerId) window.clearTimeout(refreshTimerId);
      if (ctx) ctx.revert();
    };
  }, [pathname]);

  return <div ref={barRef} className="scroll-progress-bar" aria-hidden="true" />;
}
