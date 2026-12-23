import { ArrowDown } from 'lucide-react';
import { portrait } from '../../config/portrait';
import { site } from '../../config/site';
import { GitHubIcon, LinkedInIcon } from '../icons/BrandIcons';
import { buttonClasses } from '../ui/button';
import { ExternalLink } from '../ui/ExternalLink';

/** Shortcuts to the demos, in page order. */
const demoLinks = [
  { projectId: 'legacyguard', action: 'Attack a medical freezer', project: 'LegacyGuard' },
  { projectId: 'codelens', action: 'Stop an SQL injection', project: 'CodeLens' },
  { projectId: 'same-heartbeat', action: 'Make two heart formulas disagree', project: 'Same Heartbeat' },
  { projectId: 'vigil', action: 'Send a call for help in 5 bytes', project: 'Vigil' },
  { projectId: 'hidden-clause-finder', action: 'Follow a hidden contract trap', project: 'Hidden Clause Finder' },
  { projectId: 'typeforge-ai', action: 'Test your typing speed', project: 'TypeForge AI' },
];

export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="pt-28 sm:pt-36 lg:pt-40">
      <div className="shell">
        <div className="grid grid-cols-1 items-end gap-x-16 gap-y-12 lg:grid-cols-[1fr_22rem] xl:grid-cols-[1fr_24rem]">
          <div className="min-w-0">
            <h1 id="hero-title" className="display text-[2.625rem] sm:text-[4rem] xl:text-[4.75rem]">
              {site.hero.headline}
            </h1>
            <p className="mt-7 max-w-[40rem] text-lg leading-relaxed text-pretty text-fg-muted sm:text-xl sm:leading-relaxed">
              {site.hero.intro}
            </p>
            <div className="mt-9 flex flex-wrap gap-2.5">
              <a href="#projects" className={buttonClasses('primary')}>
                See the projects
                <ArrowDown aria-hidden="true" />
              </a>
              <ExternalLink href={site.links.github} className={buttonClasses('secondary')}>
                <GitHubIcon />
                GitHub
              </ExternalLink>
              <ExternalLink href={site.links.linkedin} className={buttonClasses('secondary')}>
                <LinkedInIcon />
                LinkedIn
              </ExternalLink>
            </div>
          </div>
          <img
            src={portrait.large}
            srcSet={`${portrait.small} 400w, ${portrait.large} 596w`}
            sizes="(min-width: 80rem) 24rem, (min-width: 64rem) 22rem, 18rem"
            alt={portrait.alt}
            width={portrait.width}
            height={portrait.height}
            fetchPriority="high"
            decoding="async"
            data-hero-portrait=""
            className="block h-auto w-full max-w-[18rem] rounded-[0.875rem] bg-sunken lg:max-w-none"
          />
        </div>

        <nav aria-labelledby="demo-links-title" className="mt-16 lg:mt-20">
          <h2 id="demo-links-title" className="text-lg font-semibold">
            {site.hero.demosHeading}
          </h2>
          <ul className="mt-5 grid grid-cols-1 border-b border-line-strong sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3">
            {demoLinks.map((link) => (
              <li key={link.projectId}>
                <a
                  href={`#project-${link.projectId}`}
                  className="group block h-full border-t border-line-strong py-4 transition-colors hover:border-accent"
                >
                  <span className="block text-lg leading-snug font-[560] text-balance group-hover:text-accent">{link.action}</span>
                  <span className="mt-1 block text-base text-fg-subtle">{link.project}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
