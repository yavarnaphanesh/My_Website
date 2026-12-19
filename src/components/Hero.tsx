"use client";

import dynamic from "next/dynamic";
import { MotionConfig, motion } from "framer-motion";
import { resume } from "@/data/resume";
import { SplitFlap } from "./SplitFlap";

// Three.js loads in its own chunk after the page is up, never on the server
const PipelineFlow = dynamic(() => import("./PipelineFlow").then((m) => m.PipelineFlow), { ssr: false });

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  // Same markup on server and client. With reduced motion, MotionConfig drops the movement
  // and keeps only the fade, so nothing is left stuck at its starting style.
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease },
  });

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="top"
        className="relative overflow-hidden bg-[linear-gradient(180deg,#afbdc6_0%,#b8c5d0_55%,#c2cddb_100%)] pt-24 text-ink transition-colors duration-700 lg:min-h-[100svh] lg:pt-0 night:bg-[linear-gradient(180deg,#070d1a_0%,#0f1a2e_55%,var(--night-bg)_100%)] night:text-paper"
      >
        <PipelineFlow />
        {/* Photo column sizes itself to the cropped portrait; the text takes the rest */}
        <div className="wrap relative grid items-end gap-6 lg:min-h-[100svh] lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-14">
          {/* Photo: left column on desktop, below the text on mobile */}
          <motion.div
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease }}
            className="relative order-2 mx-auto w-fit self-end lg:order-1"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resume.photos.heroPortrait}
              alt={`${resume.name} in a black checked blazer, smiling`}
              // Transparent cut-out: sits straight on the hero background in both modes
              width={760}
              height={1450}
              fetchPriority="high"
              className="relative mx-auto block h-auto w-full max-w-[22rem] [mask-image:linear-gradient(to_bottom,black_82%,transparent)] transition-[filter] duration-700 night:[filter:brightness(0.8)_contrast(1.07)_saturate(0.85)] lg:h-[86svh] lg:max-h-[52rem] lg:w-auto lg:max-w-none"
            />
            {/* Night grade, clipped to the cut-out's own shape: cool moonlight on the highlights and
                a faint warm rim from the brass data streams below. Invisible by day. */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-700 night:opacity-100"
              style={{
                background:
                  "radial-gradient(ellipse at 85% 95%, rgb(226 183 101 / 0.45), transparent 45%), linear-gradient(to bottom, rgb(46 72 120 / 0.9), rgb(22 36 64 / 0.75))",
                maskImage: `url(${resume.photos.heroPortrait}), linear-gradient(to bottom, black 82%, transparent)`,
                maskSize: "100% 100%",
                maskComposite: "intersect",
                WebkitMaskImage: `url(${resume.photos.heroPortrait}), linear-gradient(to bottom, black 82%, transparent)`,
                WebkitMaskSize: "100% 100%",
                WebkitMaskComposite: "source-in",
              }}
            />
          </motion.div>

          <div className="@container relative z-10 order-1 pb-10 lg:order-2 lg:self-center lg:pt-24 lg:pb-16">
            <motion.p {...rise(0.1)} className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-base font-medium sm:text-lg">
              <span>
                Hi, I&apos;m <strong className="font-extrabold">{resume.shortName}</strong>
                <span className="opacity-60"> · {resume.role}, {resume.location.split(",")[0]}</span>
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-paper/70 px-3 py-1 text-sm night:bg-paper/10">
                <span className="h-2 w-2 rounded-full bg-[#2f7d4f]" aria-hidden />
                {resume.availability}
              </span>
            </motion.p>

            <motion.h1
              {...rise(0.2)}
              className="text-[clamp(2rem,11cqi,5.5rem)] leading-[0.95] font-black tracking-[-0.04em]"
            >
              {resume.heroTitle.map((line) => (
                <span key={line} className="block whitespace-nowrap">
                  {line}
                </span>
              ))}
            </motion.h1>

            <motion.div {...rise(0.45)} className="mt-8">
              <SplitFlap words={resume.boardRoles} />
            </motion.div>

            <motion.p {...rise(0.6)} className="mt-8 max-w-xl text-lg leading-relaxed opacity-80 sm:text-xl">
              {resume.heroSummary}
            </motion.p>

            <motion.div {...rise(0.7)} className="mt-9 flex flex-wrap gap-3">
              <a
                href="#rooms"
                className="rounded-full bg-ink px-6 py-3 font-semibold text-paper transition-colors hover:bg-blazer night:bg-brass-light night:text-ink night:hover:bg-paper"
              >
                See my work
              </a>
              <a
                href={`mailto:${resume.email}`}
                className="rounded-full border-2 border-current px-6 py-3 font-semibold transition-colors hover:bg-ink hover:text-paper night:hover:bg-paper night:hover:text-ink"
              >
                Email me
              </a>
            </motion.div>

            <motion.ul
              {...rise(0.8)}
              aria-label="At a glance"
              className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-current/20 pt-5 font-mono text-sm font-semibold opacity-75"
            >
              {resume.proof.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </motion.ul>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
