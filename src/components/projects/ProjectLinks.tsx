import { ArrowUpRight } from 'lucide-react';
import { site } from '../../config/site';
import { getRepoInsight, type GitHubState } from '../../hooks/useGitHubRepos';
import { formatDate } from '../../lib/format';
import type { Project } from '../../types/project';
import { GitHubIcon } from '../icons/BrandIcons';
import { buttonClasses } from '../ui/button';
import { ExternalLink } from '../ui/ExternalLink';

/** Live app, video, and source links, with the last-updated date from GitHub when available. */
export function ProjectLinks({ project, github, className }: { project: Project; github: GitHubState; className?: string }) {
  const insight = getRepoInsight(project.githubUrl, true, github, site.githubUsername);
  const updated = formatDate(insight.repo?.pushedAt);

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-2.5">
        {project.links.map((link, index) => (
          <ExternalLink key={link.href} href={link.href} className={buttonClasses(index === 0 ? 'primary' : 'secondary')}>
            {link.label}
            <span className="sr-only"> for {project.name}</span>
            <ArrowUpRight aria-hidden="true" />
          </ExternalLink>
        ))}
        {insight.availability === 'available' ? (
          <ExternalLink href={project.githubUrl} className={buttonClasses(project.links.length > 0 ? 'secondary' : 'primary')}>
            <GitHubIcon />
            GitHub
            <span className="sr-only"> repository for {project.name}</span>
          </ExternalLink>
        ) : null}
      </div>
      {updated ? <p data-repo-updated="" className="mt-3 text-sm text-fg-subtle">Code last updated {updated}</p> : null}
    </div>
  );
}
