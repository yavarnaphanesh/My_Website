import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Rooms } from "@/components/Rooms";
import { Story } from "@/components/Story";
import { Toolbox } from "@/components/Toolbox";
import { Contact } from "@/components/Contact";

export default function Home() {
  return (
    <>
      <a
        href="#rooms"
        className="sr-only z-[60] rounded bg-ink px-4 py-2 text-paper night:bg-brass-light night:text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to work
      </a>
      <Nav />
      <main>
        <Hero />
        <Rooms />
        <Story />
        <Toolbox />
        <Contact />
      </main>
    </>
  );
}
