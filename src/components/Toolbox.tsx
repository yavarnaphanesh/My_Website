import { resume } from "@/data/resume";

export function Toolbox() {
  return (
    <section id="toolbox" className="scroll-mt-16 py-24 sm:py-32">
      <div className="wrap grid gap-16 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h2 className="text-4xl leading-none font-black tracking-[-0.03em] sm:text-5xl">Toolbox</h2>
          <dl className="mt-10 divide-y divide-ink/15 border-y border-ink/15 night:divide-paper/15 night:border-paper/15">
            {Object.entries(resume.toolbox).map(([group, items]) => (
              <div key={group} className="grid gap-2 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="font-bold">{group}</dt>
                <dd className="flex flex-wrap gap-2">
                  {items.map((item) => (
                    <span key={item} className="rounded-md bg-[#dde4e9] px-2.5 night:bg-[#1f2d47] py-1 text-[0.9375rem]">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className="text-2xl font-black tracking-tight">Education</h2>
          <p className="mt-4 font-semibold">{resume.education.degree}</p>
          <p className="text-muted">
            {resume.education.school}, {resume.education.period}
          </p>

          <h2 className="mt-12 text-2xl font-black tracking-tight">Certifications</h2>
          <ul className="mt-4 space-y-3">
            {resume.certifications.map((cert) => (
              <li key={cert} className="leading-snug">
                {cert}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
