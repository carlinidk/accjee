"use client";

import { useEffect } from "react";

import Lenis from "lenis";

export default function SmoothScrollProvider({ children }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.35,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.72,
      touchMultiplier: 0.95,
      easing: (t) => 1 - Math.pow(1 - t, 3)
    });

    let frameId = 0;
    let cleanupScrollTrigger = () => {};

    const raf = (time) => {
      lenis.raf(time);
      frameId = window.requestAnimationFrame(raf);
    };

    frameId = window.requestAnimationFrame(raf);
    document.documentElement.classList.add("lenis");

    (async () => {
      try {
        const { gsap } = await import("gsap");
        const { ScrollTrigger } = await import("gsap/ScrollTrigger");

        gsap.registerPlugin(ScrollTrigger);

        const update = () => ScrollTrigger.update();
        lenis.on("scroll", update);

        cleanupScrollTrigger = () => {
          if (typeof lenis.off === "function") {
            lenis.off("scroll", update);
          }
        };

        ScrollTrigger.refresh();
      } catch {
        cleanupScrollTrigger = () => {};
      }
    })();

    return () => {
      cleanupScrollTrigger();
      window.cancelAnimationFrame(frameId);
      document.documentElement.classList.remove("lenis");
      lenis.destroy();
    };
  }, []);

  return children;
}
