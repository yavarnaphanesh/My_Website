import { Mail } from "lucide-react";
import { resume } from "@/data/resume";

export function Contact() {
  const links = [
    { href: resume.links.linkedin, label: "LinkedIn" },
    { href: resume.links.github, label: "GitHub" },
    resume.phone ? { href: `tel:${resume.phone}`, label: resume.phone } : null,
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <section id="contact" className="scroll-mt-16 overflow-hidden bg-blazer text-paper">
      <div className="wrap grid items-end gap-10 pt-24 lg:grid-cols-[1.3fr_0.7fr] lg:pt-32">
        <div className="pb-16 lg:pb-28">
          <h2 className="text-[clamp(2.6rem,6vw,5rem)] leading-[0.95] font-black tracking-[-0.035em]">
            Got a data problem or a product idea?
          </h2>
          <p className="mt-6 max-w-xl text-lg text-paper/75">
            I&apos;m open to data engineering and analytics roles, and to freelance builds. Send me a line and I&apos;ll reply
            within a day.
          </p>
          <a
            href={`mailto:${resume.email}`}
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-brass px-7 py-4 text-lg font-bold text-[#1f1505] transition-colors hover:bg-brass-light"
          >
            <Mail size={20} aria-hidden /> {resume.email}
          </a>
          <ul className="mt-8 flex flex-wrap gap-6 text-paper/80">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="font-semibold underline underline-offset-4 hover:text-paper"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resume.photos.shirt}
          alt={`${resume.name} in a white shirt`}
          width={1000}
          height={1500}
          loading="lazy"
          className="mx-auto hidden w-full max-w-sm self-end rounded-t-[999px] bg-wall object-cover lg:block"
        />
      </div>
      <footer className="border-t border-paper/10">
        <p className="wrap py-6 text-sm text-paper/55">
          © {new Date().getFullYear()} {resume.name}. Built with Next.js and Claude Code.
        </p>
      </footer>
    </section>
  );
}
