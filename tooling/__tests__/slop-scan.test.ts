/**
 * The docs-writing skill's scanner (`slop-scan.mts`), on its rules for sentences that stage a fact instead of saying
 * it: a reveal, a question answered at once, an authority nobody names, an importance claimed at the end.
 *
 * Key design decision: each language has ordinary sentences, close to the faulty ones, that must pass. A rule that
 * flags everything would catch the first half too, and a scanner that cries wolf is no longer read.
 *
 * Limitation: the older rules (inflation, headings, the shape of the sentences) are not tested here.
 */
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';

import { FileSystem } from '@japa/file-system';
import { afterEach, describe, expect, it } from 'vitest';

const SCANNER = join(import.meta.dirname, '..', '..', '.claude', 'skills', 'docs-writing', 'scripts', 'slop-scan.mts');

const project = new FileSystem(join(tmpdir(), `figatellultimate-slop-${String(process.pid)}`));

afterEach(() => project.cleanup());

/** The rules that flag a text, those on the shape of the paragraphs aside. */
async function rulesOn(text: string, lang: string): Promise<string[]> {
  await project.create('page.md', `${text}\n`);

  const output = execFileSync(process.execPath, [SCANNER, join(project.basePath, 'page.md'), '--lang', lang], {
    encoding: 'utf8',
  });

  const rules = [...output.matchAll(/page\.md:\d+\s+([\w-]+)/g)].map(([, rule = '']) => rule);

  return [...new Set(rules)].filter((rule) => rule !== 'two-sentence-line').sort();
}

describe('the scanner of generated prose', () => {
  it('flags em dashes in prose and leaves code samples alone @allure.label.tag:docs', async () => {
    expect(await rulesOn('The build passed \u2014 tests ran.', 'en')).toContain('em-dash');
    expect(await rulesOn('Use `a\u2014b`.\n\n```txt\na\u2014b\n```', 'en')).not.toContain('em-dash');
  });

  it.each([
    ['en', 'staged-reveal', 'Nobody talks about the cache.'],
    ['en', 'staged-reveal', "Here's where it gets interesting."],
    ['en', 'staged-reveal', 'Let that sink in.'],
    ['en', 'staged-question', 'The build is short. The biggest gain? The cache.'],
    ['en', 'staged-contrast', "The build isn't slow. It's waiting for the disk."],
    ['en', 'staged-contrast', 'You don’t have a speed problem. You have a cache problem.'],
    ['en', 'colon-reveal', 'The best part: the index stays small.'],
    ['en', 'borrowed-authority', 'Studies show that readers leave.'],
    ['en', 'trailing-importance', 'The index is built once, highlighting its importance.'],
    ['en', 'comparative-triad', 'Faster, smarter, cheaper.'],
    ['en', 'comparative-triad', 'Faster, smarter, cheaper'],
    ['en', 'staged-question', 'The team’s secret? Caching.'],
    ['en', 'filler', 'At the end of the day, the index is a file.'],
    ['en', 'stiff-verb', 'A filter has the ability to combine terms.'],
    ['en', 'negative-definition', 'No key. No login. A single file.'],
    ['fr', 'staged-reveal', 'Personne ne parle du cache.'],
    ['fr', 'staged-reveal', 'C’est là que tout change.'],
    ['fr', 'staged-question', 'Le build est court. Le plus gros gain ? Le cache.'],
    ['fr', 'staged-contrast', "Ce n'est pas un moteur. C'est une couche."],
    ['fr', 'colon-reveal', 'Le plus beau : l’index reste petit.'],
    ['fr', 'borrowed-authority', 'Les études montrent que les lecteurs partent.'],
    ['fr', 'borrowed-authority', 'Il est reconnu que les lecteurs partent.'],
    ['fr', 'trailing-importance', 'L’index est construit une fois, soulignant son importance.'],
    ['fr', 'comparative-triad', 'Le site est plus rapide, plus simple et plus sûr.'],
    ['fr', 'filler', 'Au final, l’index est un fichier.'],
    ['fr', 'stiff-verb', 'Un filtre a la capacité de combiner des termes.'],
    ['fr', 'negative-definition', 'Pas de clé, pas de compte.'],
  ])('flags, in %s, a %s: %s @allure.label.tag:docs', async (lang, rule, text) => {
    expect(await rulesOn(text, lang)).toContain(rule);
  });

  it.each([
    ['en', 'Most people read the first page of a list. The cache holds the others.'],
    ['en', 'Which part does the reader see first? The title.'],
    ['en', 'The build is slow? Turn on the cache.'],
    ['en', 'The cache? it stays.'],
    ['en', 'Think about it as a queue.'],
    ['en', 'Here is the part of the configuration that sets the locale.'],
    ['en', 'Run the linter, formatter and bundler.'],
    ['en', 'The roles are reader, writer and owner.'],
    ['en', 'The build failed? Read the log.'],
    ['en', 'The server crashes? Restart it.'],
    ['en', 'If the file isn’t there, it’s created.'],
    ['en', 'If it’s not set, it’s read from the environment.'],
    ['en', 'The output is sorted, reflecting the order of the files.'],
    ['en', 'This part matters when the locale changes.'],
    ['en', 'A page has three parts: the title, the text and the links.'],
    ['en', 'The index holds the headings, the highlighting classes and the links.'],
    ['en', 'Two studies measured this delay, and Nielsen’s gives one second.'],
    ['fr', 'La plupart des lecteurs ouvrent la première page. Le cache garde les autres.'],
    ['fr', 'Que voit d’abord le lecteur ? Le titre.'],
    ['fr', 'Le build est lent ? Activez le cache.'],
    ['fr', 'Le cache ? il reste.'],
    ['fr', 'La page est générée à l’heure où le build démarre.'],
    ['fr', 'Le build échoue ? Relancez-le.'],
    ['fr', 'La page s’affiche mal ? Videz le cache.'],
    ['fr', 'S’il n’est pas défini, c’est la valeur par défaut qui s’applique.'],
    ['fr', 'Le test échoue, confirmant la régression.'],
    ['fr', 'La vraie valeur : 42.'],
    ['fr', 'Une page a trois parties : le titre, le texte et les liens.'],
    ['fr', 'Le seul fichier : la configuration.'],
    ['fr', 'L’étude de Nielsen donne une seconde, mesurée sur des lecteurs.'],
    ['fr', 'Le schéma illustre la route, et la légende nomme les étapes.'],
  ])('leaves alone, in %s: %s @allure.label.tag:docs', async (lang, text) => {
    expect(await rulesOn(text, lang)).toEqual([]);
  });
});
