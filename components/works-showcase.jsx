"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import Reveal from "@/components/reveal";

export default function WorksShowcase({ projects }) {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const trackRef = useRef(null);
  const [activeSlug, setActiveSlug] = useState(null);

  useEffect(() => {
    let cleanup = () => {};

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsap.registerPlugin(ScrollTrigger);

      const context = gsap.context(() => {
        const mediaQuery = gsap.matchMedia();

        mediaQuery.add("(min-width: 1024px)", () => {
          const section = sectionRef.current;
          const pin = pinRef.current;
          const track = trackRef.current;

          if (!section || !pin || !track) {
            return undefined;
          }

          const getDistance = () => Math.max(track.scrollWidth - pin.clientWidth, 0);
          const initialDistance = getDistance();

          // If there is no horizontal overflow, do not pin.
          if (initialDistance < 8) {
            gsap.set(track, { x: 0 });
            return undefined;
          }

          const tween = gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${Math.max(getDistance(), 1)}`,
              scrub: 1.2,
              pin,
              snap: {
                snapTo: 1 / Math.max(projects.length - 1, 1),
                duration: { min: 0.18, max: 0.42 },
                ease: "power1.inOut"
              },
              anticipatePin: 1,
              invalidateOnRefresh: true
            }
          });

          return () => {
            tween.scrollTrigger?.kill();
            tween.kill();
          };
        });

        cleanup = () => mediaQuery.revert();
      }, sectionRef);

      cleanup = () => {
        context.revert();
      };
    })();

    return () => cleanup();
  }, []);

  return (
    <section
      id="works"
      ref={sectionRef}
      className="relative px-5 py-10 md:px-8 md:py-14 lg:px-10"
    >
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-10 flex flex-col gap-6 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-5">
            <Reveal className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-[var(--color-muted)]">
              Selected works
            </Reveal>
            <Reveal
              as="h2"
              className="max-w-[13ch] font-[var(--font-display)] text-[clamp(3rem,8vw,6.5rem)] font-black uppercase leading-[0.9] tracking-[-0.05em]"
            >
              Selected film reels.
            </Reveal>
          </div>

          <Reveal className="max-w-[31rem] text-base leading-8 text-white/72">
            Scroll to move through featured shorts and feature concepts.
          </Reveal>
        </div>
      </div>

      <div ref={pinRef} className="works-pin">
        <div
          ref={trackRef}
          className="works-track"
          onMouseLeave={() => setActiveSlug(null)}
        >
          {projects.map((project) => {
            const isDim = activeSlug && activeSlug !== project.slug;

            return (
              <motion.article
                key={project.slug}
                whileInView={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 32 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className={`project-card ${isDim ? "is-dim" : ""}`}
                onMouseEnter={() => setActiveSlug(project.slug)}
                onFocus={() => setActiveSlug(project.slug)}
                data-cursor="video"
                data-cursor-label={project.cursorLabel}
              >
                <div className="relative flex min-h-[34rem] flex-col justify-end p-6 md:min-h-[42rem] md:p-8">
                  <div className="absolute inset-0 overflow-hidden">
                    {project.video ? (
                      <video
                        className="h-full w-full object-cover"
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="none"
                        poster={project.poster}
                      >
                        <source src={project.video} type="video/webm" />
                      </video>
                    ) : (
                      <Image
                        src={project.poster}
                        alt={project.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 36rem"
                      />
                    )}
                  </div>

                  <div className="project-glow" />

                  <div className="relative z-10 space-y-6">
                    <div className="flex items-center justify-between gap-4 text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-[var(--color-muted)]">
                      <span>{project.category}</span>
                      <span>{project.year}</span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="max-w-[10ch] text-[clamp(1.8rem,4vw,3rem)] font-semibold uppercase leading-[0.92] tracking-[-0.05em] text-white">
                          {project.title}
                        </h3>
                        <span className="text-xl font-semibold text-[var(--color-accent)]">&nearr;</span>
                      </div>

                      <p className="max-w-[24rem] text-sm leading-7 text-white/72 md:text-base">
                        {project.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/12 bg-black/28 px-3 py-2 text-[0.64rem] font-semibold uppercase tracking-[0.28em] text-white/72"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
