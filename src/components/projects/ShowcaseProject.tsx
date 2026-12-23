import { ChevronDown } from 'lucide-react';
import type { GitHubState } from '../../hooks/useGitHubRepos';
import { cn } from '../../lib/cn';
import type { MajorProject } from '../../types/project';
import { ProjectDemo } from '../demos/ProjectDemo';
import { ProjectLinks } from './ProjectLinks';
import { Steps } from './Steps';

interface ShowcaseProjectProps {
  project: MajorProject;
  github: GitHubState;
  /** Puts the picture on the right on wide screens. */
  reversed: boolean;
}

/** A major project: picture, summary and links, with the demo and the inner workings one click away. */
export function ShowcaseProject({ project, github, reversed }: ShowcaseProjectProps) {
  const { image, featured, demo } = project;
  const titleId = `project-${project.id}-title`;

  return (
    <article
      id={`project-${project.id}`}
      aria-labelledby={titleId}
      data-project-id={project.id}
      className="group/card card overflow-hidden transition-colors duration-300 hover:border-line-strong"
    >
      {/* Wide screens: picture beside the title, highlights beside the links. Phones: one column in reading order. */}
      <div className={cn('grid grid-cols-1', reversed ? 'lg:grid-cols-[1fr_1.3fr]' : 'lg:grid-cols-[1.3fr_1fr]')}>
        <figure className={cn('flex min-w-0 flex-col justify-center bg-sunken p-4 sm:p-6 lg:p-7', reversed && 'lg:order-2')}>
          <img
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading="lazy"
            decoding="async"
            className="h-auto w-full rounded-lg border border-line transition-transform duration-500 ease-out-quart group-hover/card:-translate-y-1"
          />
          {image.caption ? <figcaption className="mt-3 text-sm text-fg-subtle">{image.caption}</figcaption> : null}
        </figure>

        <div className={cn('flex min-w-0 flex-col justify-center px-6 pt-7 sm:px-8 lg:px-10 lg:py-8', reversed && 'lg:order-1')}>
          {featured ? (
            <p className="mb-4">
              <span data-featured="" className="rounded-md bg-accent px-2.5 py-1 text-sm font-medium text-white">
                Featured
              </span>
            </p>
          ) : null}
          <h3 id={titleId} className={cn('display', featured ? 'text-[2.25rem] sm:text-[3rem]' : 'text-[2rem] sm:text-[2.375rem]')}>
            {project.name}
          </h3>
          <p className="mt-2.5 text-base font-medium text-pretty text-accent">{project.category}</p>
          <p className="mt-4 text-lg leading-normal text-pretty">{project.summary}</p>
        </div>

        <ul
          aria-label={`${project.name} highlights`}
          className={cn('min-w-0 space-y-2 px-6 pt-5 text-base leading-relaxed text-fg-muted sm:px-8 lg:px-7 lg:pt-8 lg:pb-9', reversed && 'lg:order-4')}
        >
          {project.highlights.map((highlight) => (
            <li key={highlight} className="relative pl-5 before:absolute before:top-[0.65em] before:left-0 before:size-1.5 before:rounded-full before:bg-accent">
              {highlight}
            </li>
          ))}
        </ul>

        <div className={cn('min-w-0 px-6 pt-6 pb-8 sm:px-8 lg:px-10 lg:pt-8 lg:pb-9', reversed && 'lg:order-3')}>
          <ul aria-label={`Built with, ${project.name}`} className="flex flex-wrap gap-1.5">
            {project.technologies.map((technology) => (
              <li key={technology} className="rounded-md border border-line-strong px-2 py-0.5 text-sm text-fg-muted">
                {technology}
              </li>
            ))}
          </ul>
          {project.role ? (
            <p className="mt-5 text-base leading-relaxed text-fg-muted">
              <span className="font-semibold text-fg">My part: </span>
              {project.role}
            </p>
          ) : null}
          {project.note ? <p className={cn('text-base leading-relaxed text-fg-muted', project.role ? 'mt-2' : 'mt-5')}>{project.note}</p> : null}
          <ProjectLinks project={project} github={github} className="mt-6" />
        </div>
      </div>

      <details className="group/details">
        <summary
          className={cn(
            'flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-base font-medium transition-colors focus-visible:-outline-offset-4 sm:px-8 [&::-webkit-details-marker]:hidden',
            reversed ? 'lg:px-10' : 'lg:px-7',
            demo ? 'bg-panel text-panel-fg hover:bg-panel-raised focus-visible:outline-iris' : 'border-t border-line hover:bg-sunken',
          )}
        >
          {demo ? 'Try the working demo' : 'See how it works'}
          <span className="sr-only"> for {project.name}</span>
          <ChevronDown aria-hidden="true" className="size-5 shrink-0 transition-transform duration-300 group-open/details:rotate-180" />
        </summary>

        <div className={cn('grid grid-cols-1 gap-x-14 gap-y-9 p-6 sm:p-8', reversed ? 'lg:p-10' : 'lg:px-7 lg:py-9', demo ? 'lg:grid-cols-[1fr_22rem]' : 'lg:grid-cols-2')}>
          {demo ? <ProjectDemo id={demo} projectId={project.id} /> : null}
          <div>
            <h4 className="text-lg font-semibold">The problem</h4>
            <p className="mt-2 text-base leading-relaxed text-pretty text-fg-muted">{project.problem}</p>
            {demo ? <HowItWorks project={project} className="mt-7" /> : null}
          </div>
          {demo ? null : <HowItWorks project={project} />}
        </div>
      </details>
    </article>
  );
}

function HowItWorks({ project, className }: { project: MajorProject; className?: string }) {
  return (
    <div className={className}>
      <h4 className="mb-3 text-lg font-semibold">How it works</h4>
      <Steps steps={project.steps} label={`How ${project.name} works`} />
    </div>
  );
}
