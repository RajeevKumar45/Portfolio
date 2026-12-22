import { Fragment } from 'react';
import { findProject } from '../../config/projects';
import { skillGroups, type SkillEvidence } from '../../config/skills';
import { ExternalLink } from '../ui/ExternalLink';

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section bg-sunken">
      <div className="shell">
        <h2 id="skills-title" className="display text-[2.5rem] sm:text-[3.5rem]">
          Skills
        </h2>
        <p className="mt-5 max-w-[42rem] text-lg leading-relaxed text-pretty text-fg-muted">
          Each row links to work where I used these.
        </p>
        <dl className="mt-12 border-b border-line-strong">
          {skillGroups.map((group) => (
            <div key={group.id} className="grid gap-x-12 gap-y-1.5 border-t border-line-strong py-5 lg:grid-cols-[15rem_1fr_20rem]">
              <dt className="text-lg font-semibold">{group.title}</dt>
              <dd className="text-lg leading-normal">{group.skills.join(', ')}</dd>
              <dd className="text-base text-fg-subtle lg:pt-0.5 lg:text-right">
                {group.evidence.map((item, index) => (
                  <Fragment key={'projectId' in item ? item.projectId : item.href}>
                    {index > 0 ? ', ' : null}
                    <Evidence item={item} />
                  </Fragment>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Evidence({ item }: { item: SkillEvidence }) {
  if ('href' in item) {
    return (
      <ExternalLink href={item.href} className="link">
        {item.label}
      </ExternalLink>
    );
  }
  const project = findProject(item.projectId);
  if (!project) return null;
  return (
    <a href={`#project-${project.id}`} className="link">
      {project.name}
    </a>
  );
}
