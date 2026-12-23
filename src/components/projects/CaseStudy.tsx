import type { ComponentType } from 'react';
import type { GitHubState } from '../../hooks/useGitHubRepos';
import type { DemoId, Project } from '../../types/project';
import { BeaconDemo } from '../demos/BeaconDemo';
import { CodeDemo } from '../demos/CodeDemo';
import { ContractDemo } from '../demos/ContractDemo';
import { GuardDemo } from '../demos/GuardDemo';
import { QtcDemo } from '../demos/QtcDemo';
import { TypingDemo } from '../demos/TypingDemo';
import { ProjectLinks } from './ProjectLinks';
import { Steps } from './Steps';

const demos: Record<DemoId, ComponentType> = {
  guard: GuardDemo,
  code: CodeDemo,
  qtc: QtcDemo,
  beacon: BeaconDemo,
  contract: ContractDemo,
  typing: TypingDemo,
};

export function CaseStudy({ project, github }: { project: Project; github: GitHubState }) {
  const Demo = project.demo ? demos[project.demo] : null;
  const titleId = `project-${project.id}-title`;

  return (
    <article id={`project-${project.id}`} aria-labelledby={titleId} data-project-id={project.id} className="border-t border-line-strong pt-10 lg:pt-14">
      <header className="grid gap-x-16 gap-y-4 lg:grid-cols-[1fr_24rem] lg:items-end">
        <div>
          <h3 id={titleId} className="display text-[2.25rem] sm:text-[3rem]">
            {project.name}
          </h3>
          <p className="mt-3 max-w-[44rem] text-lg leading-normal text-pretty sm:text-xl">{project.summary}</p>
        </div>
        <p className="text-base text-fg-subtle lg:text-right">{project.context}</p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-x-16 gap-y-10 lg:mt-10 lg:grid-cols-[1fr_24rem]">
        <div className="min-w-0 space-y-6">
          {Demo ? <Demo /> : null}
          {project.image ? (
            <figure>
              <img
                src={project.image.src}
                alt={project.image.alt}
                width={project.image.width}
                height={project.image.height}
                loading="lazy"
                decoding="async"
                className="h-auto w-full rounded-[0.875rem] border border-line bg-sunken"
              />
              {project.image.caption ? <figcaption className="mt-2.5 text-sm text-fg-subtle">{project.image.caption}</figcaption> : null}
            </figure>
          ) : null}
        </div>

        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          {project.problem ? (
            <>
              <h4 className="text-lg font-semibold">The problem</h4>
              <p className="mt-2 text-base leading-relaxed text-pretty text-fg-muted">{project.problem}</p>
            </>
          ) : null}
          <h4 className="mt-7 mb-3 text-lg font-semibold">How it works</h4>
          <Steps steps={project.steps} label={`How ${project.name} works`} />
          {project.role ? (
            <>
              <h4 className="mt-7 text-lg font-semibold">My part</h4>
              <p className="mt-2 text-base leading-relaxed text-pretty text-fg-muted">{project.role}</p>
            </>
          ) : null}
          <p className="mt-7 text-base text-fg-muted">
            <span className="font-semibold text-fg">Built with </span>
            {project.technologies.join(', ')}
          </p>
          {project.note ? <p className="mt-3 text-sm leading-relaxed text-fg-subtle">{project.note}</p> : null}
          <ProjectLinks project={project} github={github} className="mt-6" />
        </div>
      </div>
    </article>
  );
}
