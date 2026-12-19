"use client";

import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { resume } from "@/data/resume";
import { applySky, clockSky, type Sky } from "@/lib/sky";

const links = [
  { href: "#rooms", label: "Work" },
  { href: "#story", label: "Story" },
  { href: "#toolbox", label: "Toolbox" },
  { href: "#contact", label: "Contact" },
];

function LocalTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: resume.timezone }).format(new Date());
    setTime(format());
    const id = setInterval(() => setTime(format()), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="hidden items-center gap-2 text-sm opacity-70 lg:inline-flex">
      <span className="h-2 w-2 rounded-full bg-brass" aria-hidden />
      {resume.location.split(",")[0]}
      {time && <span className="font-mono text-xs">{time}</span>}
    </span>
  );
}

const SKY_META: Record<Sky, { label: string; Icon: typeof Sun }> = {
  day: { label: "Light", Icon: Sun },
  night: { label: "Dark", Icon: Moon },
};

/**
 * Two-state theme button: shows the current theme and flips Light ↔ Dark (saved until changed).
 * Before the first click the site follows the Hyderabad clock.
 */
function SkyToggle() {
  const [sky, setSky] = useState<Sky | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    const sync = () => setSky(html.dataset.sky === "night" ? "night" : "day");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(html, { attributes: true, attributeFilter: ["data-sky", "data-sky-mode"] });
    // While following the clock, flip the sky when Hyderabad crosses 06:00 or 18:00.
    const tick = setInterval(() => {
      if (html.dataset.skyMode === "auto") html.dataset.sky = clockSky(resume.timezone);
    }, 60_000);
    return () => {
      observer.disconnect();
      clearInterval(tick);
    };
  }, []);

  const current = sky ?? "day";
  const next: Sky = current === "night" ? "day" : "night";
  const { label, Icon } = SKY_META[current];
  const description = `Theme: ${label}. Switch to ${SKY_META[next].label}.`;

  return (
    <button
      type="button"
      onClick={() => applySky(next)}
      aria-label={description}
      title={description}
      className="grid h-9 w-9 place-items-center rounded-full border border-current/25 transition-colors hover:bg-ink/10 night:hover:bg-paper/10"
    >
      {/* Rendered only after hydration, so the icon always matches the actual theme */}
      {sky && <Icon size={17} aria-hidden />}
    </button>
  );
}

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? "bg-paper/90 text-ink shadow-[0_1px_0_rgb(21_35_59/0.12)] backdrop-blur-md night:bg-[#0f1a2e]/90 night:text-paper night:shadow-[0_1px_0_rgb(233_238_241/0.1)]"
          : "text-ink night:text-paper"
      }`}
    >
      <nav className="wrap flex items-center justify-between py-4" aria-label="Main">
        <a href="#top" className="text-lg font-extrabold tracking-tight">
          {resume.name}
        </a>
        <div className="flex items-center gap-5 md:gap-8">
          <LocalTime />
          <ul className="hidden gap-7 text-[0.9375rem] font-medium md:flex">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="underline-offset-4 hover:underline">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <SkyToggle />
          <button
            className="md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>
      {open && (
        <ul className="wrap flex flex-col gap-4 pb-6 text-lg font-medium md:hidden">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
