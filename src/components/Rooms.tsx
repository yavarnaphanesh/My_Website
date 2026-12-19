"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, type Variants } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { resume, type Room } from "@/data/resume";

const ease = [0.22, 1, 0.36, 1] as const;
const SWING_MS = 650;
const FULL_CLIP = "inset(0px 0px 0px 0px round 0px 0px 0px 0px)";

/** Clip path that matches the door's arch on screen, so the room can grow out of it and shrink back into it. */
function clipFrom(el: HTMLElement | null) {
  if (!el) return FULL_CLIP;
  const r = el.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const radius = r.width / 2;
  return `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px round ${radius}px ${radius}px 0px 0px)`;
}

const TILT_SPRING = { stiffness: 160, damping: 18, mass: 0.6 };

function Door({
  room,
  open,
  onOpen,
  frameRef,
  buttonRef,
}: {
  room: Room;
  open: boolean;
  onOpen: () => void;
  frameRef: (el: HTMLDivElement | null) => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  const reduce = useReducedMotion();
  // Hover or keyboard focus leaves the door ajar, so both inputs get the same hint.
  const [ajar, setAjar] = useState(false);

  // Pointer tilt: the whole door turns a little toward the pointer, in 3D.
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, TILT_SPRING);
  const rotateY = useSpring(tiltY, TILT_SPRING);

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduce || open) return;
    const r = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 16);
    tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
  };
  const settle = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  useEffect(() => {
    if (open) settle(); // flatten before the room grows out of the frame
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const state = open ? "open" : ajar ? "ajar" : "shut";
  const swing = reduce ? { duration: 0 } : { duration: SWING_MS / 1000, ease };
  const light = reduce ? { duration: 0 } : { duration: 0.5, ease };

  return (
    <div
      className="door-light flex flex-col items-center [perspective:1100px]"
      style={{ "--paint": room.paint } as React.CSSProperties}
    >
      <motion.div
        className="relative w-full max-w-[13rem] [transform-style:preserve-3d]"
        style={{ rotateX, rotateY }} // stays flat with reduced motion: the pointer handler never tilts it
      >
        <button
          ref={buttonRef}
          type="button"
          onClick={onOpen}
          onPointerMove={onPointerMove}
          onPointerEnter={() => setAjar(true)}
          onPointerLeave={() => {
            setAjar(false);
            settle();
          }}
          onFocus={() => setAjar(true)}
          onBlur={() => setAjar(false)}
          aria-haspopup="dialog"
          aria-label={`Open the ${room.door} door`}
          className="group relative block w-full [transform-style:preserve-3d]"
        >
          {/* Casing. The room grows out of this box, so it keeps its size and ref. */}
          <div
            ref={frameRef}
            className="relative aspect-[5/9] rounded-t-[999px] border-[0.625rem] border-b-0 border-[#d8dfe4] shadow-[0_18px_30px_-18px_rgb(0_0_0/0.45)] [transform-style:preserve-3d] night:border-[#c3ccd4]"
          >
            {/* The lit room behind the door */}
            <div className="absolute inset-0 overflow-hidden rounded-t-[999px] bg-[radial-gradient(ellipse_at_50%_70%,var(--door-core)_0%,var(--door-mid)_35%,var(--door-edge)_100%)]">
              <motion.span
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_45%_60%,var(--door-lamp)_0%,transparent_65%)]"
                initial={false}
                animate={{ opacity: state === "open" ? 1 : state === "ajar" ? 0.55 : 0.15 }}
                transition={light}
              />
              <span className="absolute inset-x-4 bottom-5 text-center text-xs font-semibold text-[var(--door-ink)] opacity-80">
                Come in
              </span>
              {/* Recessed jamb: the inner faces of the frame, in shadow */}
              <span
                aria-hidden
                className="absolute inset-0 rounded-t-[999px] shadow-[inset_0_0_0_5px_#aeb8c1,inset_9px_0_14px_rgb(0_0_0/0.45),inset_-9px_0_14px_rgb(0_0_0/0.3),inset_0_10px_16px_rgb(0_0_0/0.35)]"
              />
            </div>

            {/* The door leaf, hinged on the left. It sits outside the clipped room so it can swing out toward you. */}
            <motion.div
              className="door-panel absolute inset-0 rounded-t-[999px] shadow-[inset_-6px_0_10px_rgb(0_0_0/0.25)] [transform-style:preserve-3d]"
              style={{ backgroundColor: room.paint, transformOrigin: "left center" }}
              initial={false}
              animate={{ rotateY: state === "open" ? -100 : state === "ajar" && !reduce ? -30 : 0 }}
              transition={swing}
            >
              {/* Leaf thickness: the edge you see as it turns */}
              <span
                aria-hidden
                className="absolute top-[28%] right-0 bottom-0 w-2.5 origin-right [transform:rotateY(-90deg)]"
                style={{ backgroundColor: room.paint, filter: "brightness(0.6)" }}
              />
              <span className="absolute inset-x-3 top-[30%] rounded-[3px] bg-gradient-to-b from-brass-light to-brass px-2 py-1.5 text-center text-[0.8125rem] leading-tight font-bold text-[#2b1d08] shadow-md">
                {room.door}
              </span>
              <span className="absolute top-[56%] right-3 flex items-center" aria-hidden>
                <span className="h-2.5 w-7 rounded-full bg-gradient-to-b from-brass-light to-brass shadow" />
                <span className="-ml-1 h-5 w-2.5 rounded-full bg-gradient-to-b from-brass-light to-brass shadow" />
              </span>
            </motion.div>
          </div>
          <span className="block h-2 rounded-b bg-[#cdd5dc] night:bg-[#aeb8c1]" aria-hidden />

          {/* Warm light spilling out across the floor as the door opens */}
          <motion.span
            aria-hidden
            className="pointer-events-none absolute top-full left-[-30%] h-16 w-[160%] origin-top bg-[linear-gradient(to_bottom,var(--door-spill),transparent_85%)] [clip-path:polygon(24%_0,76%_0,100%_100%,0_100%)]"
            initial={false}
            animate={{
              opacity: state === "open" ? 1 : state === "ajar" ? 0.6 : 0,
              scaleY: state === "open" ? 1 : state === "ajar" ? 0.55 : 0.2,
            }}
            transition={light}
          />
        </button>
      </motion.div>
      <p className="relative mt-3 text-center text-sm text-muted" aria-hidden>
        {room.work.length} inside
      </p>
    </div>
  );
}

const roomVariants: Variants = {
  closed: (clip: string) => ({
    clipPath: clip,
    transition: { duration: 0.6, ease, when: "afterChildren" },
  }),
  open: {
    clipPath: FULL_CLIP,
    transition: { duration: 0.75, ease, when: "beforeChildren", staggerChildren: 0.06 },
  },
};

// Doorway light (daylight or lamplight, from --door-flood) fills the screen as the room grows, then fades to reveal it.
const glowVariants: Variants = {
  closed: { opacity: 1, transition: { duration: 0.25 } },
  open: { opacity: 0, transition: { duration: 0.8, ease } },
};

// The room itself settles into place in 3D, as if you've just stepped through.
const sceneVariants: Variants = {
  closed: { opacity: 0, scale: 0.94, rotateX: 5, y: 24, transition: { duration: 0.25 } },
  open: { opacity: 1, scale: 1, rotateX: 0, y: 0, transition: { duration: 0.7, ease, staggerChildren: 0.06 } },
};

const itemVariants: Variants = {
  closed: { opacity: 0, y: 18, transition: { duration: 0.18 } },
  open: { opacity: 1, y: 0, transition: { duration: 0.45, ease } },
};

/** Deterministic 0..1 noise, so the motes keep their places between renders. */
const noise = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const MOTES = 28;

/**
 * Quiet ambient motion behind an opened room, tinted from the room's paint:
 * drifting light pools, a slow window-light beam, floating dust and a vignette.
 * The data engineering room's motes stream sideways, like data through a pipe.
 * It stays fixed behind the text while the room scrolls, and stops for reduced motion.
 */
function RoomAmbience({ room }: { room: Room }) {
  const across = room.id === "data-engineering";
  const motes = Array.from({ length: MOTES }, (_, i) => {
    const size = 1.5 + noise(i, 1) * 2.5;
    return {
      size,
      left: across ? -5 + noise(i, 2) * 30 : noise(i, 2) * 100,
      top: across ? noise(i, 3) * 100 : 60 + noise(i, 3) * 45,
      duration: 16 + noise(i, 4) * 14,
      delay: -noise(i, 5) * 30,
      opacity: 0.25 + noise(i, 6) * 0.45,
      sway: `${(noise(i, 7) - 0.5) * (across ? 12 : 8)}vh`,
    };
  });

  return (
    <div
      aria-hidden
      className="pointer-events-none sticky top-0 -mb-[100svh] h-[100svh] overflow-hidden"
      style={{ "--paint": room.paint } as React.CSSProperties}
    >
      {/* Light pools */}
      <div
        className="room-anim absolute -top-1/4 -left-1/4 h-[80vmax] w-[80vmax] rounded-full opacity-40 blur-3xl"
        style={{
          background: "radial-gradient(circle, color-mix(in oklab, var(--paint), white 40%), transparent 65%)",
          animation: "room-drift-a 22s ease-in-out infinite alternate",
        }}
      />
      <div
        className="room-anim absolute -right-1/4 -bottom-1/3 h-[70vmax] w-[70vmax] rounded-full opacity-30 blur-3xl"
        style={{
          background: "radial-gradient(circle, color-mix(in oklab, var(--paint), #f6dfb0 35%), transparent 65%)",
          animation: "room-drift-b 28s ease-in-out infinite alternate",
        }}
      />
      {/* Window light beam */}
      <div
        className="room-anim absolute inset-y-0 left-1/4 w-1/3"
        style={{
          background: "linear-gradient(90deg, transparent, rgb(255 255 255 / 0.06) 35%, rgb(255 255 255 / 0.09) 50%, rgb(255 255 255 / 0.06) 65%, transparent)",
          animation: "room-beam 16s ease-in-out infinite alternate",
        }}
      />
      {/* Dust motes */}
      {motes.map((m, i) => (
        <span
          key={i}
          className="room-anim absolute rounded-full bg-white"
          style={
            {
              width: m.size,
              height: m.size,
              left: `${m.left}%`,
              top: `${m.top}%`,
              opacity: 0,
              "--mote-o": m.opacity,
              "--mote-sway": m.sway,
              animation: `${across ? "room-mote-across" : "room-mote-up"} ${m.duration}s linear ${m.delay}s infinite`,
            } as React.CSSProperties
          }
        />
      ))}
      {/* Vignette for depth; keeps the centre calm behind the text */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 45%, color-mix(in oklab, var(--paint), black 35%) 100%)" }}
      />
    </div>
  );
}

function RoomView({ room, onClose }: { room: Room; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div variants={sceneVariants} className="wrap relative origin-top py-20 sm:py-24" style={{ transformPerspective: 1200 }}>
      <motion.div variants={itemVariants} className="flex flex-col-reverse items-start justify-between gap-6 sm:flex-row">
        <div className="max-w-2xl">
          <h3 id="room-title" className="text-4xl leading-tight font-black tracking-tight sm:text-6xl">
            {room.title}
          </h3>
          <p className="mt-4 text-lg text-paper/80 sm:text-xl">{room.intro}</p>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-paper/40 px-4 py-2 text-sm font-semibold hover:bg-paper/10"
        >
          <X size={16} aria-hidden /> Close the door
        </button>
      </motion.div>

      <ul className="mt-12 border-t border-paper/20">
        {room.work.map((item) => (
          <motion.li
            key={item.name}
            variants={itemVariants}
            className="grid gap-4 border-b border-paper/20 py-8 md:grid-cols-[0.9fr_1.4fr] md:gap-10"
          >
            <div>
              <h4 className="text-2xl font-bold">{item.name}</h4>
              <p className="mt-1 text-sm text-paper/70">
                {item.context}
                {item.status && <span className="ml-2 rounded-full bg-paper/15 px-2 py-0.5 text-xs">{item.status}</span>}
              </p>
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brass-light underline-offset-4 hover:underline"
                >
                  Visit the live site <ExternalLink size={14} aria-hidden />
                </a>
              )}
            </div>
            <div>
              <p className="text-lg leading-relaxed text-paper/90">{item.description}</p>
              <p className="mt-3 text-sm text-paper/65">{item.tags.join(", ")}</p>
            </div>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}

export function Rooms() {
  // `swingId`: which door leaf is open. `roomId`: which room fills the screen.
  const [swingId, setSwingId] = useState<string | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [clip, setClip] = useState(FULL_CLIP);
  const frames = useRef<Record<string, HTMLDivElement | null>>({});
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reduce = useReducedMotion();
  const room = resume.rooms.find((r) => r.id === roomId) ?? null;

  const enter = (id: string) => {
    if (swingId) return;
    setSwingId(id);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        setClip(clipFrom(frames.current[id]));
        setRoomId(id);
      },
      reduce ? 0 : SWING_MS - 100,
    );
  };

  const leave = useCallback(() => {
    if (!roomId) return;
    setClip(clipFrom(frames.current[roomId]));
    setRoomId(null);
  }, [roomId]);

  // Once the room has shrunk back into its door, swing the door shut.
  const onExited = () => {
    const id = swingId;
    setSwingId(null);
    if (id) buttons.current[id]?.focus({ preventScroll: true });
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  // Freeze the page behind the room so the door stays where the room will shrink back to.
  useEffect(() => {
    if (!roomId) return;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = "";
    };
  }, [roomId]);

  return (
    <section id="rooms" className="scroll-mt-16 py-24 sm:py-32">
      <div className="wrap">
        <div className="max-w-2xl">
          <h2 className="text-4xl leading-none font-black tracking-[-0.03em] sm:text-6xl">Four doors, one person.</h2>
          <p className="mt-5 text-lg text-muted">
            Data engineer by day, product builder by night. Open a door and walk in to see what I&apos;ve built in
            each room.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-x-10 lg:grid-cols-4">
          {resume.rooms.map((r) => (
            <Door
              key={r.id}
              room={r}
              open={swingId === r.id}
              onOpen={() => enter(r.id)}
              frameRef={(el) => {
                frames.current[r.id] = el;
              }}
              buttonRef={(el) => {
                buttons.current[r.id] = el;
              }}
            />
          ))}
        </div>
      </div>

      <AnimatePresence custom={clip} onExitComplete={onExited}>
        {room && (
          <motion.div
            key={room.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="room-title"
            custom={clip}
            variants={reduce ? undefined : roomVariants}
            initial={reduce ? false : "closed"}
            animate="open"
            exit={reduce ? undefined : "closed"}
            className="door-light fixed inset-0 z-[70] overflow-y-auto overscroll-contain text-paper"
            style={{ backgroundColor: room.paint, "--paint": room.paint } as React.CSSProperties}
          >
            <RoomAmbience room={room} />
            <motion.div
              aria-hidden
              variants={glowVariants}
              className="pointer-events-none absolute inset-x-0 top-0 h-[100svh] [background:var(--door-flood)]"
            />
            <RoomView room={room} onClose={leave} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
