import { useEffect, useRef, useState, type ComponentType, type SVGProps } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { emailHref, profileHandle, site } from '../../config/site';
import { cn } from '../../lib/cn';
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from '../icons/BrandIcons';
import { buttonClasses } from '../ui/button';
import { ExternalLink } from '../ui/ExternalLink';
import { ContactForm } from './ContactForm';

interface Channel {
  label: string;
  value: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const channels: Channel[] = [
  { label: 'LinkedIn', value: profileHandle(site.links.linkedin), href: site.links.linkedin, icon: LinkedInIcon },
  { label: 'GitHub', value: profileHandle(site.links.github), href: site.links.github, icon: GitHubIcon },
  { label: 'LeetCode', value: profileHandle(site.links.leetcode), href: site.links.leetcode, icon: LeetCodeIcon },
];

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="section bg-sunken">
      <div className="shell">
        <h2 id="contact-title" className="display max-w-[52rem] text-[2.5rem] sm:text-[3.5rem]">
          {site.contact.heading}
        </h2>
        <p className="mt-5 max-w-[42rem] text-lg leading-relaxed text-pretty text-fg-muted">{site.contact.description}</p>

        <div className="mt-12 grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-[1fr_24rem]">
          <ContactForm />

          <div className="min-w-0">
            <h3 className="text-lg font-semibold">Or email me directly</h3>
            <p className="mt-2 break-words">
              <ExternalLink href={emailHref} className="link">
                {site.email}
              </ExternalLink>
            </p>
            <div className="mt-4">
              <CopyEmailButton />
            </div>

            <h3 className="mt-10 text-lg font-semibold">Find me on</h3>
            <ul className="mt-3 border-b border-line-strong">
              {channels.map(({ label, value, href, icon: Icon }) => (
                <li key={label}>
                  <ExternalLink href={href} className="group flex min-h-14 items-center gap-3 border-t border-line-strong hover:text-accent">
                    <Icon aria-hidden="true" className="size-5 shrink-0" />
                    <span className="font-medium">{label}</span>
                    <span className="ml-auto truncate text-base text-fg-subtle">{value}</span>
                    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-fg-subtle group-hover:text-accent" />
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

type CopyState = 'idle' | 'copied' | 'failed';

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy approach.
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
}

function CopyEmailButton() {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onCopy = async () => {
    const copied = await copyText(site.email);
    setState(copied ? 'copied' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2500);
  };

  const label = state === 'copied' ? 'Address copied' : state === 'failed' ? 'Copy unavailable' : 'Copy address';

  return (
    <>
      <button type="button" onClick={onCopy} className={cn(buttonClasses('secondary'), 'min-w-[11rem]')}>
        {state === 'copied' ? <Check aria-hidden="true" className="text-emerald-700" /> : <Copy aria-hidden="true" />}
        {label}
      </button>
      <output aria-live="polite" data-copy-status="" className="sr-only">
        {state === 'copied'
          ? `${site.email} copied to clipboard.`
          : state === 'failed'
            ? `Copying is not available. The email address is ${site.email}.`
            : ''}
      </output>
    </>
  );
}
