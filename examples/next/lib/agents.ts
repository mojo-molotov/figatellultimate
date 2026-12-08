/**
 * What the site offers AI agents (ARD): the agent skill teaching figatellultimate, served directly from
 * `public/skills/use-figatellultimate/SKILL.md` (checked against the code by `tooling/__tests__/skills.test.ts`) and
 * listed in the site's ARD catalog (`/.well-known/ard.json`).
 */
import { agentCatalogOf, type AgentCatalog } from '@figatellultimate/site';

import { site } from '../site';

/** Where the site serves the skill. */
export const SKILL_URL = '/skills/use-figatellultimate/SKILL.md';

/**
 * The site's agent catalog: its skill, an agentic resource as ARD describes them.
 *
 * @returns The manifest both `/.well-known/ard.json` and `/.well-known/ai-catalog.json` serve.
 */
export const agentCatalog = (): AgentCatalog =>
  agentCatalogOf({
    site,
    resources: [
      {
        name: 'skills:use-figatellultimate',
        displayName: 'Use figatellultimate',
        type: 'application/agent-skills+md',
        url: SKILL_URL,
        description:
          'Create, build and maintain a typed MDX site with figatellultimate: scaffolding, configuration, content, CLI diagnostics, generated code, messages, Next.js, search, faceted listings and llms.txt.',
        tags: ['figatellultimate', 'mdx', 'nextjs', 'content', 'i18n'],
        representativeQueries: [
          'Create a figatellultimate site with a blog in French and English',
          'Add an English translation to my figatellultimate site',
          'Fix the errors figatellultimate build reports',
          'Add a blog collection with categories and tags',
          'Serve every figatellultimate page from one Next.js route',
        ],
      },
    ],
  });
