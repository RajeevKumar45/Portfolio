import { ArrowUp } from 'lucide-react';
import { emailHref, site } from '../../config/site';
import { ExternalLink } from '../ui/ExternalLink';

// Evaluated when the page loads, so the copyright year is always current.
const year = new Date().getFullYear();

const links = [
  { label: 'GitHub', href: site.links.github },
  { label: 'LinkedIn', href: site.links.linkedin },
  { label: 'LeetCode', href: site.links.leetcode },
  { label: 'Email', href: emailHref },
];

export function Footer() {
  return (
    <footer className="border-t border-line-strong">
      <div className="shell flex flex-col gap-x-10 gap-y-3 py-8 text-base text-fg-muted lg:flex-row lg:items-center">
        <p className="lg:mr-auto">
          © {year} {site.name}
        </p>
        <ul className="flex flex-wrap gap-x-7">
          {links.map((link) => (
            <li key={link.label}>
              <ExternalLink href={link.href} className="link inline-flex min-h-11 items-center hover:text-fg">
                {link.label}
              </ExternalLink>
            </li>
          ))}
        </ul>
        <a href="#home" className="link inline-flex min-h-11 items-center gap-1.5 self-start hover:text-fg lg:self-auto">
          Back to top
          <ArrowUp aria-hidden="true" className="size-4" />
        </a>
      </div>
    </footer>
  );
}
