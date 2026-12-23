import type { Project } from '../../types/project';
import { ExternalLink } from '../ui/ExternalLink';

export function SmallerBuilds({ projects }: { projects: Project[] }) {
  return (
    <ul>
      {projects.map((project) => (
        <li
          key={project.id}
          id={`project-${project.id}`}
          data-project-id={project.id}
          className="grid gap-x-12 gap-y-3 border-t border-line py-7 lg:grid-cols-[19rem_1fr_12rem]"
        >
          <div>
            <h4 className="text-xl font-semibold tracking-[-0.01em]">{project.name}</h4>
            <p className="mt-1 text-base text-fg-muted">{project.summary}</p>
          </div>
          <div className="max-w-[38rem] text-base leading-relaxed text-fg-muted">
            <p>{project.steps.join(' ')}</p>
            {project.role ? <p className="mt-2">{project.role}</p> : null}
            <p className="mt-2 text-fg-subtle">{project.technologies.join(', ')}</p>
          </div>
          <p className="flex flex-wrap gap-x-5 text-base font-medium lg:justify-end">
            {project.links.map((link) => (
              <ExternalLink key={link.href} href={link.href} className="link inline-flex min-h-11 items-center lg:items-start">
                {link.label}
                <span className="sr-only"> of {project.name}</span>
              </ExternalLink>
            ))}
            <ExternalLink href={project.githubUrl} className="link inline-flex min-h-11 items-center lg:items-start">
              GitHub
              <span className="sr-only"> repository for {project.name}</span>
            </ExternalLink>
          </p>
        </li>
      ))}
    </ul>
  );
}
