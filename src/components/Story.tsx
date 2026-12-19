import { resume } from "@/data/resume";

export function Story() {
  return (
    <section id="story" className="scroll-mt-16 bg-[#dde4e9] py-24 transition-colors duration-500 night:bg-[#0f1a2e] sm:py-32">
      <div className="wrap">
        <div className="grid items-end gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="text-4xl leading-none font-black tracking-[-0.03em] sm:text-6xl">From spreadsheets to pipelines.</h2>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Seven years in data, in order. Each move took me one layer closer to where the data comes from.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resume.photos.candid}
            alt={`${resume.name} laughing mid-conversation`}
            width={1600}
            height={1067}
            loading="lazy"
            className="aspect-[16/9] w-full rounded-2xl object-cover object-[50%_35%]"
          />
        </div>

        <ol className="mt-16 border-t-2 border-ink night:border-paper/60">
          {resume.story.map((chapter) => (
            <li
              key={`${chapter.company}-${chapter.year}`}
              className="grid gap-4 border-b border-ink/20 py-10 night:border-paper/15 md:grid-cols-[12rem_1fr] md:gap-10"
            >
              <p className="text-6xl leading-none font-black tracking-[-0.04em] text-ink/85 tabular-nums night:text-paper/85 sm:text-7xl">
                {chapter.year}
              </p>
              <div className="max-w-3xl">
                <h3 className="text-2xl font-bold">
                  {chapter.role}, {chapter.company}
                </h3>
                <p className="mt-1 text-muted">
                  {chapter.period}
                  {chapter.project && `. ${chapter.project}`}
                </p>
                <ul className="mt-4 space-y-2">
                  {chapter.highlights.map((h) => (
                    <li key={h} className="flex gap-3 leading-relaxed">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brass" aria-hidden />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
