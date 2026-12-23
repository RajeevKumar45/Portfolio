import { caseStudies, moreProjects, smallerBuilds } from '../../config/projects';
import { site } from '../../config/site';
import { useGitHubRepos } from '../../hooks/useGitHubRepos';
import { CaseStudy } from '../projects/CaseStudy';
import { ProjectCard } from '../projects/ProjectCard';
import { SmallerBuilds } from '../projects/SmallerBuilds';

export function Projects() {
  const github = useGitHubRepos(site.githubUsername);

  return (
    <section id="projects" aria-labelledby="projects-title" className="section">
      <div className="shell">
        <h2 id="projects-title" className="display text-[2.5rem] sm:text-[3.5rem]">
          Projects you can try
        </h2>
        <p className="mt-5 max-w-[42rem] text-lg leading-relaxed text-pretty text-fg-muted">
          The dark panels are small working models that run in your browser, using the same rules as the real projects.
        </p>

        <div className="mt-14 space-y-20 lg:mt-20 lg:space-y-28">
          {caseStudies.map((project) => (
            <CaseStudy key={project.id} project={project} github={github} />
          ))}
        </div>

        <h3 className="display mt-24 text-[2rem] sm:text-[2.5rem] lg:mt-32">More projects</h3>
        <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
