"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

import MagneticLink from "@/components/magnetic-link";
import Reveal from "@/components/reveal";
import WorksShowcase from "@/components/works-showcase";
import {
  collaborators,
  filmDetails,
  heroStats,
  partners,
  projects,
  services,
  siteData,
  socialLinks,
  vfxCapabilities
} from "@/lib/site-data";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } }
};

const fallbackFilm = {
  trailer: "/assets/videos/8.webm",
  summary: "A cinematic film from the ACJEE showcase.",
  cast: ["Lead", "Supporting", "Ensemble"]
};

export default function HomePage() {
  const [showIntro, setShowIntro] = useState(true);
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [activeFilmIndex, setActiveFilmIndex] = useState(null);
  const [contactForm, setContactForm] = useState({ name: "", email: "", project: "" });
  const [contactSent, setContactSent] = useState(false);

  const films = useMemo(
    () =>
      projects.map((project) => {
        const detail = filmDetails.find((item) => item.slug === project.slug) ?? fallbackFilm;
        return { ...project, trailer: detail.trailer, summary: detail.summary, cast: detail.cast };
      }),
    []
  );

  const activeFilm = activeFilmIndex === null ? null : films[activeFilmIndex];
  const structuredData = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: siteData.studioName,
      description: "Film production, ad films, and VFX studio.",
      email: siteData.contact.email,
      telephone: siteData.contact.phone,
      url: "https://acjeeentertainment.com",
      sameAs: socialLinks.map((s) => s.href).filter((href) => href.startsWith("https://"))
    }),
    []
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionEnabled(!mediaQuery.matches);
    update();
    mediaQuery.addEventListener?.("change", update);
    return () => mediaQuery.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowIntro(false), siteData.media.introDurationMs);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const lock = showIntro || activeFilm !== null;
    const previousOverflow = document.body.style.overflow;
    const previousTouchAction = document.body.style.touchAction;
    if (lock) {
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
    }
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.touchAction = previousTouchAction;
    };
  }, [showIntro, activeFilm]);

  useEffect(() => {
    const onKeyDown = (event) => event.key === "Escape" && setActiveFilmIndex(null);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const { scrollY } = useScroll();
  const heroVideoY = useTransform(scrollY, [0, 900], motionEnabled ? [0, 130] : [0, 0]);
  const heroVideoScale = useTransform(scrollY, [0, 900], motionEnabled ? [1, 1.08] : [1, 1]);
  const aboutImageY = useTransform(scrollY, [800, 2400], motionEnabled ? [72, -72] : [0, 0]);
  const aboutVideoY = useTransform(scrollY, [800, 2400], motionEnabled ? [-38, 48] : [0, 0]);

  const submitContact = (event) => {
    event.preventDefault();
    const subject = `Project inquiry from ${contactForm.name || "ACJEE website"}`;
    const body = [
      `Name: ${contactForm.name || "Not provided"}`,
      `Email: ${contactForm.email || "Not provided"}`,
      "",
      "Project Brief:",
      contactForm.project || "No details provided"
    ].join("\n");
    window.location.href = `mailto:${siteData.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setContactSent(true);
  };

  const showNextFilm = () => {
    if (activeFilmIndex === null) {
      return;
    }
    setActiveFilmIndex((activeFilmIndex + 1) % films.length);
  };

  const showPrevFilm = () => {
    if (activeFilmIndex === null) {
      return;
    }
    setActiveFilmIndex((activeFilmIndex - 1 + films.length) % films.length);
  };

  return (
    <main className="relative overflow-x-clip bg-[var(--color-bg)] text-[var(--color-text)]">
      <AnimatePresence>
        {showIntro ? (
          <motion.div
            key="intro-overlay"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } }}
            className="fixed inset-0 z-[90] overflow-hidden bg-black"
          >
            <video className="absolute inset-0 h-full w-full object-cover" autoPlay muted playsInline preload="auto" poster={siteData.media.introPoster}>
              <source src={siteData.media.introVideo} type="video/webm" />
            </video>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,5,0.18),rgba(5,5,5,0.45)_35%,rgba(5,5,5,0.88))]" />
            <div className="relative flex h-full flex-col justify-between px-5 py-6 md:px-8 md:py-8 lg:px-10">
              <div className="flex items-start justify-between gap-4">
                <div className="rounded-full border border-white/12 bg-black/30 px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-white/70 backdrop-blur-md">Intro sequence</div>
                <button type="button" onClick={() => setShowIntro(false)} className="rounded-full border border-white/12 bg-black/30 px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-white/70 backdrop-blur-md transition-colors duration-300 hover:border-[var(--color-accent)] hover:text-white">Skip</button>
              </div>
              <div className="mx-auto flex w-full max-w-[1600px] flex-col items-start justify-end gap-6 pb-4 md:pb-8">
                <Image src="/brand/acjee-logo.png" alt="ACCJEE Entertainment" width={320} height={108} className="h-auto w-[10rem] object-contain md:w-[14rem]" priority />
                <div className="max-w-[56rem]">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-[var(--color-accent-soft)]">Intro film</p>
                  <h2 className="mt-4 font-[var(--font-display)] text-[clamp(3rem,8vw,7.2rem)] font-black uppercase leading-[0.9] tracking-[-0.06em] text-white">Cinema, distilled.</h2>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <header className="fixed inset-x-0 top-0 z-40">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 md:px-8 lg:px-10">
          <Link href="#top" className="group inline-flex items-center gap-3 rounded-full border border-white/10 bg-black/30 px-3 py-2 backdrop-blur-md">
            <Image src="/brand/acjee-logo.png" alt="ACCJEE Entertainment" width={120} height={40} className="h-7 w-auto object-contain transition-transform duration-500 group-hover:scale-[1.02]" priority />
          </Link>
          <nav className="hidden items-center gap-2 rounded-full border border-white/10 bg-black/30 px-2 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.25em] text-white/70 backdrop-blur-md md:flex">
            {[["Opening", "#top"], ["Leadership", "#leadership"], ["Films", "#films"], ["Collaborators", "#collaborators"], ["VFX", "#vfx"], ["Services", "#services"], ["Contact", "#contact"]].map(([label, href]) => (
              <Link key={label} href={href} className="rounded-full px-3 py-2 transition-colors duration-300 hover:bg-white/6 hover:text-white">{label}</Link>
            ))}
          </nav>
        </div>
      </header>

      <section id="top" className="relative min-h-screen overflow-hidden px-5 pb-12 pt-28 md:px-8 lg:px-10">
        <div className="relative mx-auto flex min-h-[calc(100vh-8rem)] w-full max-w-[1600px] flex-col justify-between gap-10">
          <div className="space-y-5">
            <motion.p initial="hidden" animate="visible" variants={fadeUp} className="max-w-[35rem] text-sm font-medium uppercase tracking-[0.28em] text-[var(--color-muted)]">Films. Ads. Visual stories.</motion.p>
            <motion.h1 initial="hidden" animate="visible" variants={fadeUp} className="max-w-[12ch] font-[var(--font-display)] text-[clamp(3.3rem,8.6vw,8.4rem)] font-black uppercase leading-[0.88] tracking-[-0.06em] text-[var(--color-text)]">Story in focus.</motion.h1>
          </div>

          <motion.div style={motionEnabled ? { y: heroVideoY, scale: heroVideoScale } : undefined} className="relative mx-auto w-full max-w-[1480px]">
            <div className="rounded-[1.6rem] border border-white/12 bg-black p-2 shadow-[0_40px_130px_rgba(255,90,0,0.2)] md:p-3">
              <div className="relative overflow-hidden rounded-[1.1rem]">
                <video className="aspect-[16/9] w-full object-cover saturate-[0.9]" autoPlay loop muted playsInline preload="metadata" poster={siteData.media.heroPoster}>
                  <source src={siteData.media.heroVideo} type="video/webm" />
                </video>
              </div>
            </div>
          </motion.div>

          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} className="grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
              {heroStats.map((stat) => (
                <div key={stat.label} className="space-y-2">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[var(--color-muted)]">{stat.label}</p>
                  <p className="text-lg font-semibold text-white">{stat.value}</p>
                </div>
              ))}
            </motion.div>
            <motion.div initial="hidden" animate="visible" variants={fadeUp} className="flex flex-col gap-4 md:flex-row">
              <MagneticLink href="#films" className="inline-flex min-w-[13rem] items-center justify-between gap-4 rounded-full border border-[var(--color-accent)] bg-[var(--color-accent)] px-6 py-4 text-sm font-semibold uppercase tracking-[0.24em] text-black" label="Films"><span>Watch reel</span><span className="text-lg leading-none">&nearr;</span></MagneticLink>
              <MagneticLink href="#contact" className="inline-flex min-w-[13rem] items-center justify-between gap-4 rounded-full border border-white/12 bg-white/5 px-6 py-4 text-sm font-semibold uppercase tracking-[0.24em] text-white" label="Contact"><span>Get in touch</span><span className="text-lg leading-none">&nearr;</span></MagneticLink>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="leadership" className="relative px-5 py-24 md:px-8 md:py-32 lg:px-10">
        <div className="mx-auto grid max-w-[1600px] gap-14 lg:grid-cols-[0.94fr_1.06fr] lg:gap-20">
          <div className="space-y-6">
            <Reveal className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-[var(--color-muted)]">Leadership</Reveal>
            <Reveal as="h2" className="max-w-[13ch] font-[var(--font-display)] text-[clamp(3rem,8vw,6.4rem)] font-black uppercase leading-[0.9] tracking-[-0.05em]">Founder. Crew. Process.</Reveal>
            <Reveal className="max-w-[34rem] text-base leading-8 text-white/72 md:text-lg">A closer look at the people behind each frame.</Reveal>
            <div className="space-y-3">
              {siteData.aboutLines.slice(0, 2).map((line, index) => (
                <div key={line} className="line-mask">
                  <motion.p initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.9 }} transition={{ duration: 0.8, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }} className="max-w-[44rem] text-[1rem] leading-[1.8] text-white/82 md:text-[1.15rem]">{line}</motion.p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative grid gap-6 md:grid-cols-[0.85fr_1.15fr]">
            <motion.div style={motionEnabled ? { y: aboutImageY } : undefined} className="relative min-h-[26rem] overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03]">
              <Image src="/assets/images/used/opti/thomas.JPG" alt="Founder portrait" fill className="object-cover" sizes="(max-width: 768px) 100vw, 28vw" />
            </motion.div>
            <motion.div style={motionEnabled ? { y: aboutVideoY } : undefined} className="relative min-h-[34rem] overflow-hidden rounded-[2rem] border border-white/10 bg-black">
              <video className="absolute inset-0 h-full w-full object-cover" autoPlay loop muted playsInline preload="metadata" poster={siteData.media.aboutPoster}>
                <source src={siteData.media.aboutVideo} type="video/webm" />
              </video>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="films" className="relative border-y border-white/10">
        <WorksShowcase projects={projects} />
        <div className="px-5 pb-20 md:px-8 lg:px-10">
          <div className="mx-auto max-w-[1600px]">
            <Reveal className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-[var(--color-muted)]">Portfolio</Reveal>
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              {films.map((film, index) => (
                <article key={film.slug} className="overflow-hidden rounded-[1.7rem] border border-white/10 bg-white/[0.03]">
                  <div className="relative min-h-[14rem]">
                    <Image src={film.poster} alt={film.title} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 48vw" />
                  </div>
                  <div className="space-y-5 p-6">
                    <h3 className="text-2xl font-semibold uppercase tracking-[-0.03em] text-white">{film.title}</h3>
                    <div className="relative overflow-hidden rounded-xl border border-white/12">
                      <video className="aspect-video w-full object-cover" autoPlay loop muted playsInline preload="none" poster={film.poster}>
                        <source src={film.trailer} type="video/webm" />
                      </video>
                      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,5,0.04),rgba(5,5,5,0.64))]" />
                      <button type="button" onClick={() => setActiveFilmIndex(index)} className="absolute bottom-3 right-3 rounded-full border border-white/20 bg-black/70 px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-white transition-colors hover:border-[var(--color-accent)]">Open trailer</button>
                    </div>
                    <p className="text-sm leading-7 text-white/74">{film.summary}</p>
                    <div>
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-[var(--color-muted)]">Cast</p>
                      <p className="mt-2 text-sm text-white/88">{film.cast.join(" · ")}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="collaborators" className="relative px-5 py-20 md:px-8 lg:px-10">
        <div className="mx-auto max-w-[1600px]">
          <Reveal className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-[var(--color-muted)]">Collaborators</Reveal>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {collaborators.map((person) => (
              <article key={person.name} className="overflow-hidden rounded-[1.7rem] border border-white/10 bg-white/[0.03]">
                <div className="relative min-h-[20rem]">
                  <Image src={person.photo} alt={person.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw" />
                </div>
                <div className="p-5">
                  <h3 className="text-2xl font-semibold uppercase tracking-[-0.04em] text-white">{person.name}</h3>
                  <p className="mt-2 text-sm text-white/72">{person.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="vfx" className="relative border-y border-white/10 px-5 py-20 md:px-8 lg:px-10">
        <div className="mx-auto max-w-[1600px] rounded-[2rem] border border-[var(--color-accent)]/40 bg-[linear-gradient(130deg,rgba(255,130,24,0.14),rgba(255,255,255,0.02)_55%)] p-6 md:p-10">
          <Reveal className="inline-flex rounded-full border border-white/15 bg-black/35 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-[var(--color-accent-soft)]">VFX Branch</Reveal>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.32em] text-[var(--color-muted)]">Sub-brand logo</p>
              <div className="mt-4 inline-flex rounded-2xl border border-white/18 bg-black/35 px-4 py-3">
                <Image src="/assets/images/logos/logo_horizontal_alt.svg" alt="VFX branch logo" width={240} height={56} className="h-auto w-auto max-w-[15rem]" />
              </div>
              <h2 className="mt-7 max-w-[16ch] font-[var(--font-display)] text-[clamp(2.1rem,5.5vw,4.1rem)] font-black uppercase leading-[0.92] tracking-[-0.05em]">Precision VFX.</h2>
              <p className="mt-4 max-w-[36rem] text-base leading-8 text-white/75">Fast, controlled, production-ready VFX.</p>
              <ul className="mt-6 space-y-2 text-sm text-white/88">
                {vfxCapabilities.map((cap) => (
                  <li key={cap} className="border-l-2 border-[var(--color-accent)]/70 pl-3">{cap}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.32em] text-[var(--color-muted)]">Showreel</p>
              <video className="mt-4 aspect-video w-full rounded-2xl border border-white/14 object-cover" controls preload="none" poster="/assets/images/used/cloud/opti/17.jpg">
                <source src="/assets/videos/8.webm" type="video/webm" />
              </video>
            </div>
          </div>
        </div>
      </section>

      <section className="relative px-5 py-14 md:px-8 lg:px-10">
        <div className="mx-auto max-w-[1600px] rounded-[1.7rem] border border-white/14 bg-[linear-gradient(90deg,rgba(255,127,36,0.2),rgba(255,86,0,0.1),rgba(0,0,0,0.42))] p-7 md:p-10">
          <Reveal className="text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-white/85">Partnerships</Reveal>
          <Reveal as="h2" className="mt-3 text-[clamp(2rem,4.8vw,4rem)] font-semibold uppercase leading-[0.95] tracking-[-0.03em]">Trusted collaborators.</Reveal>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {partners.map((partner) => (
              <div key={partner} className="rounded-xl border border-white/20 bg-black/26 px-4 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-white/92">{partner}</div>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="relative border-y border-white/10 px-5 py-20 md:px-8 lg:px-10">
        <div className="mx-auto max-w-[1600px]">
          <Reveal className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-[var(--color-muted)]">Services</Reveal>
          <Reveal as="h2" className="mt-6 max-w-[18ch] font-[var(--font-display)] text-[clamp(2.2rem,6vw,4.8rem)] font-black uppercase leading-[0.92] tracking-[-0.05em]">End-to-end production.</Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <div key={service} className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-sm font-semibold uppercase tracking-[0.12em] text-white/92">{service}</div>
            ))}
          </div>
        </div>
      </section>

      <footer id="contact" className="relative overflow-hidden px-5 pb-16 pt-20 md:px-8 md:pt-28 lg:px-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,126,48,0.16),transparent_48%),linear-gradient(180deg,rgba(255,110,24,0.04),rgba(5,5,5,0))]" />
        <div className="relative mx-auto flex max-w-[1600px] flex-col gap-12">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[64rem]">
              <Reveal className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-[var(--color-muted)]">Contact</Reveal>
              <Reveal as="h2" className="mt-6 font-[var(--font-display)] text-[clamp(3rem,10vw,8rem)] font-black uppercase leading-[0.9] tracking-[-0.07em]">Let&apos;s build.</Reveal>
            </div>
            <Reveal className="max-w-[28rem] text-base leading-7 text-white/72">Phone: {siteData.contact.phone}<br />Email: {siteData.contact.email}</Reveal>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
            <form onSubmit={submitContact} className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-6">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-[var(--color-muted)]">Project Brief</p>
              <div className="mt-4 grid gap-3">
                <input type="text" required placeholder="Name" value={contactForm.name} onChange={(event) => setContactForm((prev) => ({ ...prev, name: event.target.value }))} className="rounded-xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus:border-[var(--color-accent)]" />
                <input type="email" required placeholder="Email" value={contactForm.email} onChange={(event) => setContactForm((prev) => ({ ...prev, email: event.target.value }))} className="rounded-xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus:border-[var(--color-accent)]" />
                <textarea required placeholder="Tell us about your project" value={contactForm.project} onChange={(event) => setContactForm((prev) => ({ ...prev, project: event.target.value }))} rows={4} className="rounded-xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus:border-[var(--color-accent)]" />
              </div>
              <button type="submit" className="mt-4 rounded-full border border-[var(--color-accent)] bg-[var(--color-accent)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-black transition-opacity hover:opacity-90">Send Brief</button>
              {contactSent ? <p className="mt-3 text-xs uppercase tracking-[0.18em] text-white/60">Email draft opened in your mail app.</p> : null}
            </form>

            <div className="grid gap-4 md:grid-cols-2">
              {socialLinks.map((link) => (
                <MagneticLink key={link.label} href={link.href} external={link.external} className="group flex min-h-[7.75rem] flex-col justify-between rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-6 text-left transition-colors duration-300 hover:border-[var(--color-accent)] hover:bg-[rgba(255,115,40,0.08)]" label={link.label}>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[0.72rem] font-semibold uppercase tracking-[0.32em] text-[var(--color-muted)]">{link.meta}</span>
                    <span className="text-lg leading-none text-[var(--color-accent)] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">&nearr;</span>
                  </div>
                  <div>
                    <p className="text-2xl font-semibold uppercase tracking-[-0.04em] text-white">{link.label}</p>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{link.description}</p>
                  </div>
                </MagneticLink>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-white/10 pt-6 text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-[var(--color-muted)] md:flex-row md:items-center md:justify-between">
            <p>{siteData.studioName}</p>
            <p>Films. Ads. VFX.</p>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {activeFilm ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4">
            <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-black">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 md:px-6">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/85">{activeFilm.title}</p>
                <button type="button" onClick={() => setActiveFilmIndex(null)} className="rounded-full border border-white/20 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-white/75">Close</button>
              </div>
              <video className="aspect-video w-full object-cover" controls autoPlay preload="metadata" poster={activeFilm.poster}>
                <source src={activeFilm.trailer} type="video/webm" />
              </video>
              <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-3 md:px-6">
                <button type="button" onClick={showPrevFilm} className="rounded-full border border-white/20 px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-white/75">Prev</button>
                <p className="text-[0.68rem] uppercase tracking-[0.2em] text-white/55">{activeFilmIndex + 1} / {films.length}</p>
                <button type="button" onClick={showNextFilm} className="rounded-full border border-white/20 px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-white/75">Next</button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </main>
  );
}

