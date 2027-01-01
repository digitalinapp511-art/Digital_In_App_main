import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollFx() {
  const barRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return undefined;
    let ctx;
    let disposed = false;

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

          // 2. Smooth 8pt upward reveal for marked sections & cards
          const sections = gsap.utils.toArray("main > section");
          sections.slice(1).forEach((sec) => {
            gsap.fromTo(
              sec,
              { y: 24, opacity: 0.01 },
              {
                y: 0,
                opacity: 1,
                duration: 0.72,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: sec,
                  start: "top 86%",
                  once: true,
                },
              }
            );
          });
        });

        // Refresh after lazy sections mount on homepage
        setTimeout(() => {
          if (!disposed) ScrollTrigger.refresh();
        }, 700);
      })
      .catch(() => {
        // Non-fatal progressive enhancement
      });

    return () => {
      disposed = true;
      if (ctx) ctx.revert();
    };
  }, [pathname]);

  return <div ref={barRef} className="scroll-progress-bar" aria-hidden="true" />;
}
