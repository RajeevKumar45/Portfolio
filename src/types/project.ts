export interface ProjectImage {
  /** Imported image module (keeps hashing and base paths correct). */
  src: string;
  /** Describe what the screenshot shows, not just the project name. */
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

/** Interactive demos live in src/components/demos/. */
export type DemoId = 'guard' | 'code' | 'qtc' | 'beacon' | 'contract' | 'typing';

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  /** Unique, URL-safe id. Also used as the anchor: #project-<id>. */
  id: string;
  name: string;
  /** One line: what it is. */
  summary: string;
  /** How it was made and where it runs, such as "Team project, Python SDK". */
  context?: string;
  /** What was wrong before this existed. Case studies only. */
  problem?: string;
  /** How it works, in order. Implemented behaviour only. */
  steps: string[];
  /** Your contribution. Required for team projects and work built on someone else's. */
  role?: string;
  /** Short scope or limitation note. */
  note?: string;
  technologies: string[];
  githubUrl: string;
  /** Deployed app, video, or guide. List only links that have been checked. */
  links: ProjectLink[];
  demo?: DemoId;
  image?: ProjectImage;
}

/** One of the projects at the top of the section. */
export interface MajorProject extends Project {
  /** Fields of work, such as "AI engineering, full-stack development". */
  category: string;
  /** Gets the "Featured" label and a larger title. */
  featured?: boolean;
  /** Three to five technical points. Each one must be true of the code. */
  highlights: string[];
  problem: string;
  image: ProjectImage;
}
