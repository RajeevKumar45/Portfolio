import type { GitHubState } from '../../hooks/useGitHubRepos';
import type { Project } from '../../types/project';
import { ProjectLinks } from './ProjectLinks';
import { Steps } from './Steps';

export function ProjectCard({ project, github }: { project: Project; github: GitHubState }) {
  const titleId = `project-${project.id}-title`;

  return (
    <article id={`project-${project.id}`} aria-labelledby={titleId} data-project-id={project.id} className="card flex h-full flex-col overflow-hidden">
      {project.image ? (
        <img
          src={project.image.src}
          alt={project.image.alt}
          width={project.image.width}
          height={project.image.height}
          loading="lazy"
          decoding="async"
          className="aspect-[16/10] w-full border-b border-line bg-sunken object-cover object-top"
        />
      ) : null}
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <h4 id={titleId} className="display text-[1.75rem]">
          {project.name}
        </h4>
        <p className="mt-2 text-pretty">{project.summary}</p>
        <p className="mt-1.5 text-base text-fg-subtle">{project.context}</p>
        <div className="mt-6">
          <Steps steps={project.steps} label={`How ${project.name} works`} />
        </div>
        {project.role ? (
          <p className="mt-5 text-base leading-relaxed text-fg-muted">
            <span className="font-semibold text-fg">My part: </span>
            {project.role}
          </p>
        ) : null}
        <p className="mt-5 text-base text-fg-muted">
          <span className="font-semibold text-fg">Built with </span>
          {project.technologies.join(', ')}
        </p>
        {project.note ? <p className="mt-3 text-sm text-fg-subtle">{project.note}</p> : null}
        <ProjectLinks project={project} github={github} className="mt-auto pt-7" />
      </div>
    </article>
  );
}
