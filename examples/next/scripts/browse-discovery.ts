import type { AcceptanceSuite } from './acceptance.ts';
import type { RegisterBrowseScenario } from './browse-scenarios.ts';

/** Checks discovery behavior against the running example. */
export function checkDiscovery(base: string, scenario: RegisterBrowseScenario, check: AcceptanceSuite['check']): void {
  // What the site exposes to LLMs at its public URLs, through the proxy: each llms.txt, and a page's Markdown at its
  // URL with `.md` in either locale; a page left out has none.
  scenario('Discovery', 'Markdown, llms.txt and agent manifest', async () => {
    const served = async (path: string): Promise<{ status: number; type: string; text: string }> => {
      const response = await fetch(`${base}${path}`);

      return { status: response.status, type: response.headers.get('content-type') ?? '', text: await response.text() };
    };

    const [llms, english, markdown, englishMarkdown, left] = await Promise.all([
      served('/llms.txt'),
      served('/en/llms.txt'),
      served('/docs/installation.md'),
      served('/en/docs/cli.md'),
      served('/docs.md'),
    ]);

    check(
      llms.status === 200 &&
        llms.type.startsWith('text/plain') &&
        llms.text.startsWith('# ') &&
        llms.text.includes('/docs/installation.md'),
      `/llms.txt: ${String(llms.status)} ${llms.type}`,
    );
    check(
      english.status === 200 && english.text.includes('/en/docs/cli.md'),
      `/en/llms.txt: ${String(english.status)}`,
    );
    check(
      markdown.status === 200 &&
        markdown.type.startsWith('text/markdown') &&
        markdown.text.startsWith('# Installation'),
      `/docs/installation.md: ${String(markdown.status)} ${markdown.type}`,
    );
    check(
      englishMarkdown.status === 200 && englishMarkdown.text.startsWith('# '),
      `/en/docs/cli.md: ${String(englishMarkdown.status)}`,
    );
    check(left.status === 404, `/docs.md: ${String(left.status)}, the page left out of llms.txt`);

    // What the site offers agents, at its public URLs: the ARD manifest at both well-known paths, and the skill it
    // lists, never taken for a page's Markdown by the proxy.
    const [ard, catalog, skill] = await Promise.all([
      served('/.well-known/ard.json'),
      served('/.well-known/ai-catalog.json'),
      served('/skills/use-figatellultimate/SKILL.md'),
    ]);

    check(
      ard.status === 200 &&
        ard.type.startsWith('application/ai-catalog+json') &&
        ard.text.includes('application/agent-skills+md'),
      `/.well-known/ard.json: ${String(ard.status)} ${ard.type}`,
    );
    check(
      catalog.status === 200 && catalog.text === ard.text,
      `/.well-known/ai-catalog.json: ${String(catalog.status)}`,
    );
    check(
      skill.status === 200 &&
        skill.type.startsWith('text/markdown') &&
        skill.text.startsWith('---\nname: use-figatellultimate'),
      `/skills/use-figatellultimate/SKILL.md: ${String(skill.status)} ${skill.type}`,
    );
  });
}
