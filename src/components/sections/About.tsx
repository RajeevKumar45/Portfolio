import { site } from '../../config/site';

export function About() {
  const { degree, institution, location } = site.education;

  return (
    <section id="about" aria-labelledby="about-title" className="section">
      <div className="shell grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-[1fr_24rem]">
        <div>
          <h2 id="about-title" className="display text-[2.5rem] sm:text-[3.5rem]">
            About me
          </h2>
          <div className="mt-8 max-w-[42rem] space-y-5 text-lg leading-relaxed text-pretty text-fg-muted">
            {site.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div id="education" className="card self-end p-6 sm:p-8">
          <h3 className="text-lg font-semibold">Education</h3>
          <p className="display mt-4 text-[1.375rem] leading-tight">{degree}</p>
          <p className="mt-3 text-fg-muted">{institution}</p>
          <p className="text-fg-muted">{location}</p>
          <p className="mt-4 text-base text-fg-subtle">Currently studying</p>
        </div>
      </div>
    </section>
  );
}
