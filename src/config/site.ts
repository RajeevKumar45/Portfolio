/**
 * Personal details, copy, and links used across the portfolio.
 * This file is also read by vite.config.ts to generate the page's SEO and
 * social-sharing tags, so keep it free of browser-only code.
 */
export const site = {
  name: 'Rajeev Kumar',
  initials: 'RK',
  headline: 'Computer Science Engineering student and software developer',
  email: 'rajeevkumar642006@gmail.com',
  githubUsername: 'rajeevkumar-05',

  links: {
    github: 'https://github.com/rajeevkumar-05',
    linkedin: 'https://www.linkedin.com/in/rajeev-kumar-88a1252a3/',
    leetcode: 'https://leetcode.com/u/rmml71URiv/',
  },

  seo: {
    title: 'Rajeev Kumar | Software Developer Portfolio',
    description:
      'Rajeev Kumar is an engineering student who builds practical AI, full-stack and systems software. See selected projects, with working demos to try in your browser.',
    imageAlt: 'Rajeev Kumar. I build software for problems where correctness matters.',
    themeColor: '#f5f4fa',
  },

  hero: {
    headline: 'I build software for problems where correctness matters.',
    intro:
      "I'm Rajeev Kumar, a computer science engineering student in Bengaluru. I build practical AI tools, full-stack apps and systems software, and I plan the architecture before I write the code.",
    demosHeading: 'Try how they work, right here',
  },

  about: [
    "I'm studying Computer Science Engineering at BMS Institute of Technology & Management. I like problems with a clear right answer that is hard to guarantee: geometry that must come out the same on every computer, rescue commands nobody can fake, and backends that handle personal data safely.",
    'I prefer building complete systems to following tutorials, and I like to understand why a design works before I ship it. Several of these projects started at hackathons, and some were built with teammates.',
    'Next, I want to go deeper into robotics, starting from sensors and signal processing.',
  ],

  education: {
    degree: 'Bachelor of Engineering in Computer Science Engineering',
    institution: 'BMS Institute of Technology & Management',
    location: 'Bengaluru, Karnataka, India',
  },

  contact: {
    heading: "Have a problem that has to be solved right? Let's talk.",
    description: "I'm open to roles in AI, full-stack and software engineering, to collaborations, and to good questions about any of these projects.",
    /**
     * Formspree endpoint that delivers form messages to your inbox, e.g.
     * 'https://formspree.io/f/abcdwxyz'. Create a free form at formspree.io
     * with your email and paste its endpoint here. It is public by design.
     * While this is null, "Send Message" opens a pre-filled Gmail draft instead.
     */
    formEndpoint: null as string | null,
  },
} as const;

/**
 * Gmail "compose" link addressed to you. Unlike mailto:, it works on computers
 * without a desktop mail app; Gmail asks visitors to sign in if needed.
 */
export function composeEmailHref(subject?: string, body?: string): string {
  const params = new URLSearchParams({ view: 'cm', fs: '1', to: site.email });
  if (subject) params.set('su', subject);
  if (body) params.set('body', body);
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export const emailHref = composeEmailHref();

/** Last path segment of a profile URL, e.g. "rajeev-kumar-88a1252a3". */
export function profileHandle(url: string): string {
  return url.replace(/\/+$/, '').split('/').pop() ?? url;
}
