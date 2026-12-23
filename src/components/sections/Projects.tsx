import { caseStudies, majorProjects, moreProjects, smallerBuilds } from '../../config/projects';
import { site } from '../../config/site';
import { useGitHubRepos } from '../../hooks/useGitHubRepos';
import { CaseStudy } from '../projects/CaseStudy';
import { ProjectCard } from '../projects/ProjectCard';
import { ShowcaseProject } from '../projects/ShowcaseProject';
import { SmallerBuilds } from '../projects/SmallerBuilds';

export function Projects() {
  const github = useGitHubRepos(site.githubUsername);

  return (
    <section id="projects" aria-labelledby="projects-title" className="section">
      <div className="shell">
        <h2 id="projects-title" className="display text-[2.5rem] sm:text-[3.5rem]">
          Selected Projects
        </h2>
        <p className="mt-5 max-w-[42rem] text-lg leading-relaxed text-pretty text-fg-muted">
          Engineering solutions that explore AI, software systems, automation, and real-world problem solving.
        </p>

        <div className="mt-12 space-y-8 lg:mt-16 lg:space-y-10">
          {majorProjects.map((project, index) => (
            <ShowcaseProject key={project.id} project={project} github={github} reversed={index % 2 === 1} />
          ))}
        </div>

        <h2 className="display mt-28 text-[2.25rem] sm:text-[3rem] lg:mt-40">More projects you can try</h2>
        <p className="mt-5 max-w-[42rem] text-lg leading-relaxed text-pretty text-fg-muted">
          The dark panels are small working models that run in your browser, using the same rules as the real projects.
        </p>

        <div className="mt-14 space-y-20 lg:mt-16 lg:space-y-28">
          {caseStudies.map((project) => (
            <CaseStudy key={project.id} project={project} github={github} />
          ))}
        </div>

        <h3 className="display mt-24 text-[2rem] sm:text-[2.5rem] lg:mt-32">Apps</h3>
        <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {moreProjects.map((project) => (
            <li key={project.id} className="min-w-0">
              <ProjectCard project={project} github={github} />
            </li>
          ))}
        </ul>

        <h3 className="display mt-20 mb-8 text-[2rem] sm:text-[2.5rem] lg:mt-28">Smaller builds</h3>
        <SmallerBuilds projects={smallerBuilds} />
      </div>
    </section>
  );
}
