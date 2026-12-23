import { site } from './site';

/** Where a skill group was used: a project id from projects.ts, or an external link. */
export type SkillEvidence = { projectId: string } | { label: string; href: string };

export interface SkillGroup {
  id: string;
  title: string;
  skills: string[];
  evidence: SkillEvidence[];
}

/**
 * Only technologies found in code in the public repositories are listed here
 * (C++ is the LeetCode language). Add others once a project uses them.
 */
export const skillGroups: SkillGroup[] = [
  {
    id: 'languages',
    title: 'Languages',
    skills: ['Python', 'TypeScript', 'JavaScript', 'Kotlin', 'C', 'C++', 'SQL'],
    evidence: [
      { projectId: 'shapein3d' },
      { projectId: 'vigil' },
      { projectId: 'legacyguard' },
      { label: 'LeetCode', href: site.links.leetcode },
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    skills: ['FastAPI', 'Node.js', 'Express', 'REST APIs', 'WebSockets', 'JWT and OAuth'],
    evidence: [{ projectId: 'typeforge-ai' }, { projectId: 'talkbridge-ai' }],
  },
  {
    id: 'frontend',
    title: 'Frontend and mobile',
    skills: ['React', 'Next.js', 'Tailwind CSS', 'Vite', 'Streamlit', 'Jetpack Compose'],
    evidence: [{ projectId: 'codelens' }, { projectId: 'typeforge-ai' }, { projectId: 'vigil' }],
  },
  {
    id: 'ai',
    title: 'AI and data',
    skills: ['scikit-learn', 'pandas', 'Gemini API', 'Local models with Ollama'],
    evidence: [{ projectId: 'forgeweb' }, { projectId: 'same-heartbeat' }, { projectId: 'hidden-clause-finder' }],
  },
  {
    id: 'databases',
    title: 'Databases',
    skills: ['SQLite and full-text search', 'MongoDB', 'Cypher graph queries'],
    evidence: [{ projectId: 'medicine-explorer' }, { projectId: 'typeforge-ai' }],
  },
  {
    id: 'systems',
    title: 'Systems and security',
    skills: ['QNX 8.0', 'Bluetooth LE', 'Modbus', 'Signed commands', 'Least privilege', 'Data-flow analysis'],
    evidence: [{ projectId: 'legacyguard' }, { projectId: 'vigil' }, { projectId: 'codelens' }],
  },
  {
    id: 'tools',
    title: 'Testing and tools',
    skills: ['pytest', 'Hypothesis', 'GitHub Actions', 'Docker', 'Git'],
    evidence: [{ projectId: 'shapein3d' }, { projectId: 'medicine-explorer' }],
  },
];
