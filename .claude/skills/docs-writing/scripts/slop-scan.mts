#!/usr/bin/env node
// Flags, in Markdown and MDX prose, the patterns of generated text that a machine can find (references/anti-slop.md):
// inflated and filler words, false ease, announcements, staged contrasts and reveals, questions answered at once,
// comparatives in threes, borrowed authority, negative definitions, trailing clauses that claim an importance, stiff
// verbs, the tics of addressing the reader (chains of "you can", piled-up possessives, the French « on »), colon chains,
// long sentences, paragraphs of sentences all the same length, runs of one-sentence paragraphs, two short sentences
// left on one line, em dashes, spatial references, pointers to other pages, vague link text, and headings that explain,
// ask, count, run long, start with a French infinitive or an English gerund, or use title case. An English heading may
// be an imperative: a tutorial's steps are.
//
// Each rule reads one line at a time, from closed lists of words and phrases: a fault spread over two lines, or written
// with a word the lists lack, is missed. The rules that stage a fact (reveals, questions answered at once, contrasts,
// borrowed authority, comparatives in threes, importance claimed at the end) are checked by
// `tooling/__tests__/slop-scan.test.ts`, each with sentences close to the fault that must pass; the older rules are not.
//
//   node slop-scan.mts <file-or-folder>... [--summary] [--strict] [--lang fr|en]
//
// Only prose is read: frontmatter, fenced code, inline code, JSX and HTML tags, `import`/`export` lines, URLs and link
// targets are skipped. Each file's language is its `en` path segment, else guessed from its common words; `--lang`
// forces it. A finding is a question for the writer, not a verdict: the exit code is 0 unless `--strict` is given and
// something is found.

import console from 'node:console';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import process from 'node:process';

const args = process.argv.slice(2);
const flag = (name: string): boolean => args.includes(`--${name}`);
const forcedLang = args.includes('--lang') ? args[args.indexOf('--lang') + 1] : undefined;
const targets = args.filter((arg, index) => !arg.startsWith('--') && args[index - 1] !== '--lang');

if (targets.length === 0) {
  console.error('Usage: node slop-scan.mts <file-or-folder>... [--summary] [--strict] [--lang fr|en]');
  process.exit(2);
}

/** A whole word or phrase, accents included, case ignored. */
const words = (list: readonly string[]): RegExp =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.join('|')})(?![\\p{L}\\p{N}])`, 'giu');

/** The comparatives a sales line strings in threes ("Faster, smarter, cheaper."), and none of the nouns in -er. */
const COMPARATIVE =
  '(?:better|bigger|cheaper|cleaner|clearer|easier|faster|fewer|greater|harder|healthier|higher|leaner|lighter|longer|' +
  'lower|newer|quicker|richer|safer|sharper|shorter|simpler|slimmer|smaller|smarter|smoother|sooner|stronger|tighter)';

const RULES = [
  {
    name: 'inflation',
    lang: 'en',
    re: words([
      'powerful',
      'robust',
      'seamless(?:ly)?',
      'blazing(?:ly)?(?: fast)?',
      'cutting[- ]edge',
      'state[- ]of[- ]the[- ]art',
      'best[- ]in[- ]class',
      'world[- ]class',
      'next[- ]generation',
      'revolutionary',
      'game[- ]chang(?:ing|er)',
      'effortless(?:ly)?',
      'elegant(?:ly)?',
      'delightful',
      'magical',
      'comprehensive',
      'holistic',
      'vibrant',
      'pivotal',
      'crucial',
      'plays? an? (?:key|vital|crucial|central|pivotal) role',
      'a testament to',
      'stands as',
      'underscores?',
      'showcas(?:e|es|ing)',
      'unlock(?:s|ing)?',
      'empower(?:s|ing)?',
      'elevat(?:e|es|ing)',
      'supercharg(?:e|ed|es)',
      'streamlin(?:e|ed|es)',
      'leverag(?:e|es|ing)',
      'harness(?:es|ing)?',
      'delv(?:e|es|ing)',
      'tapestry',
      'landscape',
      'journey',
    ]),
    hint: 'replace the claim by the fact that would justify it',
  },
  {
    name: 'inflation',
    lang: 'fr',
    re: words([
      'puissante?s?',
      'robustes?',
      'fluides?',
      'performante?s?',
      'intuiti(?:f|ve|fs|ves)',
      'révolutionnaires?',
      'de pointe',
      'incontournables?',
      'ultimes?',
      'sans effort',
      'sans friction',
      'véritables?',
      'un atout',
      'joue un rôle (?:clé|crucial|essentiel|central|majeur)',
      'témoigne de',
      's’impose comme',
      'offrir une expérience',
      'une expérience (?:fluide|optimale|unique)',
      'sublimer',
      'booster',
      'au cœur de',
    ]),
    hint: 'remplacer l’éloge par le fait qui le justifierait',
  },
  {
    name: 'filler',
    lang: 'en',
    re: words([
      'really',
      'actually',
      'truly',
      'very',
      'quite',
      'basically',
      'essentially',
      'fundamentally',
      'literally',
      'obviously',
      'clearly',
      'of course',
      'indeed',
      'in fact',
      'honestly',
      'at the end of the day',
      'at its core',
      'when it comes to',
      'going forward',
      'in today’s',
    ]),
    hint: 'delete',
  },
  {
    name: 'filler',
    lang: 'fr',
    re: words([
      'vraiment',
      'réellement',
      'véritablement',
      'tout à fait',
      'en effet',
      'bien sûr',
      'évidemment',
      'clairement',
      'totalement',
      'parfaitement',
      'littéralement',
      'absolument',
      'honnêtement',
      'au final',
      'au bout du compte',
      'en fin de compte',
      'force est de constater',
      'quand il s’agit de',
      'lorsqu’il s’agit de',
    ]),
    hint: 'supprimer',
  },
  {
    name: 'false-ease',
    lang: 'en',
    re: words(['simply', 'just', 'easily', 'easy', 'effortless', 'all you need(?: to do)? is', 'it’s that simple']),
    hint: 'false for the reader who is stuck; give the steps',
  },
  {
    name: 'false-ease',
    lang: 'fr',
    re: words([
      'simplement',
      'il suffit d[e’]',
      'facilement',
      'faciles?',
      'en quelques (?:clics|minutes|secondes|lignes)',
      'en un clin d’œil',
    ]),
    hint: 'faux pour le lecteur bloqué ; donner les étapes',
  },
  {
    name: 'announcement',
    lang: 'en',
    re: words([
      'in this (?:guide|page|section|tutorial|article)',
      'this (?:guide|page|section) (?:will|explains|shows|covers|describes)',
      'we will (?:see|look|explore|cover)',
      'let’s (?:dive|look|see|explore|get started)',
      'it(?:’s| is) worth (?:noting|mentioning)',
      'it(?:’s| is) important to (?:note|remember|understand)',
      'note that',
      'keep in mind',
      'as (?:mentioned|discussed|noted|seen) (?:above|earlier|before)',
      'here’s the thing',
      'welcome to',
      'in (?:summary|conclusion|short)',
    ]),
    hint: 'delete the announcement, keep the statement',
  },
  {
    name: 'announcement',
    lang: 'fr',
    re: words([
      'dans (?:ce|cette) (?:guide|page|section|tutoriel|article)',
      'cette (?:page|section) (?:présente|explique|montre|décrit)',
      'nous allons (?:voir|découvrir|explorer)',
      'il est (?:important|essentiel|crucial) de (?:noter|souligner|comprendre|rappeler)',
      'il convient de (?:noter|souligner)',
      'notez que',
      'à noter',
      'comme (?:vu|mentionné|indiqué) (?:plus haut|précédemment|ci-dessus)',
      'bienvenue',
      'en (?:résumé|somme|bref|conclusion)',
      'dans un monde où',
    ]),
    hint: 'supprimer l’annonce, garder l’énoncé',
  },
  {
    name: 'staged-contrast',
    lang: 'en',
    re: words([
      'not (?:just|only|merely) [^.;:]{1,60}?,? but',
      // Not after a condition: "If the file isn't there, it's created." says what happens.
      '(?<!(?<![\\p{L}])(?:if|when|unless|whether) [^.;:!?]{0,60})(?:it|this|that)(?:’s| is) not [^.;:]{1,60}?[,.] it(?:’s| is)',
      '(?<!(?<![\\p{L}])(?:if|when|unless|whether) [^.;:!?]{0,60})isn’t [^.;:]{1,60}?[,.] it’s',
      'you don’t have an? [^.;:]{1,40}? problem',
      'rather than',
    ]),
    hint: 'state what is the case',
  },
  {
    name: 'staged-contrast',
    lang: 'fr',
    re: words([
      'non seulement',
      '(?<!(?<![\\p{L}])(?:si|s’|quand|lorsque?|lorsqu’) ?[^.;:!?]{0,60})(?:ce|il|elle) n’est pas (?:seulement |juste |qu’)?[^.;:]{1,60}?[,.] c’est',
      'vous n’avez pas un problème d[e’]',
      'pas [^.;:]{1,40}?, mais',
      'plutôt que',
    ]),
    hint: 'dire ce qui est',
  },
  {
    name: 'staged-reveal',
    lang: 'en',
    re: words([
      'most people (?:miss|overlook|forget|get wrong)',
      '(?:nobody|no one) (?:talks about|tells you|mentions|realizes)',
      'here(?:’s| is) (?:the (?:kicker|catch|twist|secret)|where it gets|what i mean)',
      'let me be (?:clear|honest)',
      'the (?:uncomfortable|hard|simple|honest|ugly) truth',
      'let that sink in',
      'read that again',
      // At a sentence's end only: "Think about it as a queue" says how to see a thing.
      'think about it(?=[.!…])',
      'plot twist',
      'what if i told you',
      'this (?:distinction|detail|part) matters(?=[.!…])',
      'matters more than (?:it|you)',
      'this changes everything',
      'this is where (?:people|most) (?:get stuck|go wrong|struggle)',
    ]),
    hint: 'the sentence sells the next one: delete it, say the thing',
  },
  {
    name: 'staged-reveal',
    lang: 'fr',
    re: words([
      '(?:personne|nul) ne (?:parle|vous (?:parle|dit)|mentionne)',
      'ce que (?:personne|la plupart des gens)',
      'la plupart des gens (?:ignorent|oublient|ratent)',
      'le (?:vrai )?secret,? c’est',
      'c’est là que (?:tout|ça|cela) (?:change|devient)',
      'la vérité,? c’est',
      'soyons (?:clairs|honnêtes|francs)',
      'relisez (?:bien )?cette phrase',
      'laissez(?:-vous)? (?:infuser|décanter)',
      'et si je vous disais',
      'et c’est là toute',
      'ce détail (?:compte|change tout)',
      'cela change tout',
      'ça change tout',
    ]),
    hint: 'la phrase vend la suivante : la supprimer, dire la chose',
  },
  {
    // A question of a few words, without a verb, answered by the writer at once: « Le résultat ? Un site plus rapide. »
    // Case is read: the answer starts with a capital, which `\p{Lu}` would no longer mean under the `i` flag. A question
    // with a verb is a real one, which a troubleshooting page asks: "The build is slow? Turn on the cache."
    name: 'staged-question',
    lang: 'en',
    re: /(?<=^\s*|[.!?…]\s+)(?:[Aa]nd )?[Tt]he (?!(?:[\p{L}’-]+ )*(?:is|are|was|were|has|have|had|does|do|did|can|will|won’t|isn’t|doesn’t|fails?|breaks?|stays?|looks?|seems?)\b)(?:[\p{L}’-]+ ){0,3}[\p{L}’-]+\?\s+(?=(?:The|A|An|Its|Their|Our|One|No)\b|\p{Lu}\p{L}*[.!])/gu,
    hint: 'one plain sentence',
  },
  {
    name: 'staged-question',
    lang: 'fr',
    re: /(?<=^\s*|[.!?…]\s+)(?:[Ee]t )?(?:[Ll]e |[Ll]a |[Ll]es |[Ll]’)(?!(?:[\p{L}’]+ )*(?:est|sont|était|a|ont|fait|peut|reste|plante|semble|marche)(?![\p{L}’]))(?:[\p{L}’]+ ){0,3}[\p{L}’]+[\s\u00a0\u202f]?\?\s+(?=(?:Le|La|Les|L’|Un|Une|Des|Son|Sa|Ses|Leur|Aucun|Aucune)(?![\p{L}])|\p{Lu}\p{L}*[.!])/gu,
    hint: 'une seule phrase, affirmative',
  },
  {
    name: 'colon-reveal',
    lang: 'en',
    re: words([
      'the (?:best|real|only|clever|hard|fun|key) (?:[\\p{L}-]+ )?(?:part|advantage|trick|reason|benefit|detail|problem|difference):',
    ]),
    hint: 'a plain sentence; a colon is for a list, a label or a quotation',
  },
  {
    name: 'colon-reveal',
    lang: 'fr',
    // The same closed list of nouns as in English: « La vraie valeur : 42. » is a label; « Le plus beau : » needs none.
    re: words([
      '(?:le|la) (?:(?:vraie?|meilleure?) (?:partie|avantage|astuce|raison|intérêt|différence|problème|secret)|plus (?:beau|belle|fort)(?: (?:partie|avantage|astuce|raison|intérêt|différence|problème|secret))?)[\\s\\u00a0\\u202f]?:',
    ]),
    hint: 'une phrase simple ; les deux-points servent une liste, une étiquette ou une citation',
  },
  {
    name: 'borrowed-authority',
    lang: 'en',
    re: words([
      'experts (?:agree|say|recommend|believe)',
      '(?:studies|research|surveys) (?:shows?|suggests?|proves?)',
      'many (?:argue|believe|consider)',
      'widely (?:regarded|considered|recognized|accepted)',
    ]),
    hint: 'name the source and what it found, or cut',
  },
  {
    name: 'borrowed-authority',
    lang: 'fr',
    re: words([
      'les (?:experts|spécialistes) (?:s’accordent|recommandent|estiment|le disent)',
      '(?:des|les|plusieurs|de nombreuses) études (?:montrent|prouvent|suggèrent)',
      'beaucoup (?:pensent|estiment|considèrent)',
      'largement (?:reconnue?s?|admise?s?|considérée?s?)',
      'tout le monde (?:sait|s’accorde)',
      'il est (?:généralement )?(?:reconnu|admis) que',
    ]),
    hint: 'nommer la source et ce qu’elle a trouvé, ou supprimer',
  },
  {
    name: 'trailing-importance',
    lang: 'en',
    re: /, (?:thus |thereby )?(?:highlighting|underscoring|showcasing|cementing)(?= (?:the|its|their|how|a|an)\b)/giu,
    hint: 'a consequence the reader can check, or nothing',
  },
  {
    name: 'trailing-importance',
    lang: 'fr',
    re: /, (?:ainsi )?(?:soulignant|témoignant)(?= (?:ainsi |la |le |les |l’|son |sa |ses |leur |de |d’|à quel |combien ))/giu,
    hint: 'une conséquence que le lecteur peut vérifier, ou rien',
  },
  {
    name: 'comparative-triad',
    lang: 'en',
    // Three comparatives from a list: any word in -er would take "the linter, formatter and bundler" for one.
    re: new RegExp(
      `(?<!\\p{L})${COMPARATIVE}, ${COMPARATIVE},? (?:and )?(?:more \\p{L}+|${COMPARATIVE})(?!\\p{L})(?=[.!]|\\s*$)`,
      'giu',
    ),
    hint: 'the one that is measured',
  },
  {
    name: 'comparative-triad',
    lang: 'fr',
    re: words(['plus \\p{L}+, plus \\p{L}+(?:,| et) plus']),
    hint: 'celui qui est mesuré',
  },
  {
    name: 'negative-definition',
    lang: 'en',
    re: words(['never', 'nothing', 'no [\\p{L}-]+[,.] no', 'none']),
    hint: 'say what happens; keep a negative only where the reader would assume the opposite',
  },
  {
    name: 'negative-definition',
    lang: 'fr',
    re: words([
      'jamais',
      'rien ne',
      'rien n’',
      'ni [^,.;:]{1,40}?, ni',
      'pas d[e’] ?[^,.;:]{1,30}?[,.] pas d[e’]',
      'aucune?',
    ]),
    hint: 'dire ce qui se passe ; garder la négation là où le lecteur croirait l’inverse',
  },
  {
    name: 'stiff-verb',
    lang: 'en',
    re: words([
      'serves as',
      'functions as',
      '(?:has|have) the ability to',
      'boasts?',
      'utiliz(?:e|es|ing)',
      'facilitat(?:e|es|ing)',
      'allows? you to',
      'enables? you to',
      'lets you',
    ]),
    hint: 'is, has, uses, gives',
  },
  {
    name: 'stiff-verb',
    lang: 'fr',
    re: words([
      'fait office de',
      'constitue',
      'se veut',
      'met à (?:votre )?disposition',
      'vous permet de',
      'a la capacité de',
    ]),
    hint: 'est, a, donne, sert à',
  },
  {
    name: 'impersonal-on',
    lang: 'fr',
    re: /(?<![\p{L}’'-])(?:l’)?on(?=[\s\u00a0]+(?:ne |n’|peut|doit|a |obtient|écrit|ajoute|trouve|voit|lance|utilise|définit|crée|passe|garde|fait|dit|met))/giu,
    hint: '« vous » là où le lecteur agit, sinon la chose décrite pour sujet',
  },
  {
    name: 'spatial-reference',
    lang: 'fr',
    re: words(['ci-dessous', 'ci-dessus', 'ci-après', 'plus haut', 'plus bas', 'suivant :', 'suivante :']),
    hint: 'le code ou la liste suit : le montrer, ou nommer la section',
  },
  {
    name: 'spatial-reference',
    lang: 'en',
    re: words(['below', 'above', 'earlier on this page', 'later on this page']),
    hint: 'show what follows, or name the section',
  },
  {
    name: 'distant-pointer',
    lang: 'fr',
    re: words([
      'pour en savoir plus',
      'le détail est dans',
      'détails dans',
      'voir aussi',
      'consulter',
      'consultez',
      'se reporter à',
      'reportez-vous',
    ]),
    hint: 'un lien sur le mot qui nomme la cible, ou rien : la page suivante est dans la barre latérale',
  },
  {
    name: 'distant-pointer',
    lang: 'en',
    re: words([
      'for more (?:details|information)',
      'learn more',
      'read more',
      'details in',
      'refer to',
      'see also',
      'see the',
    ]),
    hint: 'a link on the word naming the target, or nothing: the next page is in the sidebar',
  },
  {
    name: 'vague-link',
    lang: '*',
    re: words(['cliquez ici', 'click here', 'this link', 'ce lien']),
    hint: 'link text names the target',
  },
  { name: 'em-dash', lang: '*', re: /\s?\u2014\s?/gu, hint: 'a colon, a comma pair, parentheses or a period' },
  { name: 'exclamation', lang: '*', re: /\p{L}[\s\u00a0\u202f]?!(?!\[)/gu, hint: 'none in documentation' },
];

interface HeadingRule {
  readonly name: string;
  /** Both languages when absent. */
  readonly lang?: string;
  readonly re: RegExp;
  readonly hint: string;
}

interface Line {
  readonly line: number;
  readonly text: string;
  readonly heading?: boolean;
  /** A code block or a component, which parts the paragraphs around it. */
  readonly separator?: boolean;
}

interface Paragraph {
  readonly line: number;
  last: number;
  text: string;
  readonly run: number;
  readonly quoted: boolean;
}

interface Finding {
  readonly line: number;
  readonly rule: string;
  readonly quote: string;
  readonly hint: string;
}

const HEADING_RULES: readonly HeadingRule[] = [
  {
    name: 'heading-explainer',
    re: /^(?:how|what|where|why|when|who)\b(?!.*\?$)/iu,
    hint: 'a noun phrase: an action noun for a task ("Installation")',
  },
  {
    name: 'heading-explainer',
    re: /^(?:comment|ce que|ce qu’|où |pourquoi|quand )/iu,
    hint: 'un groupe nominal : un nom d’action pour une tâche (« Installation »)',
  },
  {
    name: 'heading-article',
    lang: 'fr',
    re: /^(?:(?:le|la|les)\s|l[’'])\p{L}/iu,
    hint: 'pas d’article en tête de titre',
  },
  { name: 'heading-question', re: /\?\s*$/u, hint: 'name the subject' },
  { name: 'heading-punctuation', re: /[.:!;]\s*$/u, hint: 'no trailing punctuation' },
  { name: 'heading-count', re: /^\d+\s+\p{L}+.*\b(?:ways|reasons|things|façons|raisons|choses)\b/iu, hint: 'no count' },
  {
    name: 'heading-verb',
    lang: 'fr',
    re: /^(?:\d+\.\s+)?(?:installer|ajouter|créer|configurer|lancer|définir|utiliser|générer|déployer|écrire|choisir|migrer|vérifier|monter|publier|traduire|filtrer|trier|démarrer|exécuter)\b/iu,
    hint: 'un nom d’action (« Installation », « Création d’une page »)',
  },
  { name: 'heading-long', re: /^(?:\S+\s+){7,}\S+/u, hint: 'one to five words; at most 60 characters' },
  { name: 'heading-emoji', re: /\p{Extended_Pictographic}/u, hint: 'no emoji' },
];

/** The files under a target: Markdown and MDX, outside dependencies and builds. */
function filesOf(target: string): string[] {
  const stat = statSync(target);

  if (stat.isFile()) return ['.md', '.mdx'].includes(extname(target)) ? [target] : [];

  return readdirSync(target)
    .filter((name) => !['node_modules', '.next', 'dist', '.git'].includes(name))
    .flatMap((name) => filesOf(join(target, name)));
}

/** A line's prose, its straight apostrophes curled as the rules write them: inline code as a one-letter word (so sentences still split and count it), tags, URLs and link targets
 * removed, `&nbsp;` read as the space it stands for. */
function proseOf(line: string): string {
  return line
    .replaceAll('&nbsp;', '\u00a0')
    .replace(/`[^`]*`/g, ' X ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[*_]{1,2}/g, '')
    .replace(/(?<=\p{L})'(?=\p{L})/gu, '’');
}

/** The language of a file: its `en` folder, else the commoner of French and English small words. */
function languageOf(file: string, text: string): string {
  if (forcedLang !== undefined) return forcedLang;

  if (file.split(sep).includes('en')) return 'en';

  const count = (re: RegExp): number => (text.match(re) ?? []).length;

  return count(/\s(?:le|la|les|des|une|est)\s/g) >= count(/\s(?:the|and|is|are|of)\s/g) ? 'fr' : 'en';
}

/** The prose lines of a file, with their line numbers; headings marked. */
function linesOf(text: string): Line[] {
  const lines = text.split('\n');
  const prose: Line[] = [];
  let fenced = false;
  let start = 0;

  if (lines[0]?.trim() === '---') {
    const end = lines.indexOf('---', 1);

    start = end === -1 ? 0 : end + 1;
  }

  for (let index = start; index < lines.length; index += 1) {
    const raw = lines[index] ?? '';

    if (/^\s*(```|~~~)/.test(raw)) {
      fenced = !fenced;
      prose.push({ line: index + 1, separator: true, text: '' });
      continue;
    }

    if (fenced || /^\s*(import|export)\s/.test(raw)) continue;

    if (/^\s*[<{})]/.test(raw)) {
      prose.push({ line: index + 1, separator: true, text: '' });
      continue;
    }

    const heading = /^#{1,6}\s+(.*)$/.exec(raw);

    prose.push({ line: index + 1, heading: heading !== null, text: proseOf(heading?.[1] ?? raw) });
  }

  return prose;
}

/**
 * Paragraphs of consecutive prose lines, for sentence-level checks. Paragraphs between two headings, code blocks or
 * components share a `run`: only blank lines part them.
 */
function paragraphsOf(prose: readonly Line[]): Paragraph[] {
  const paragraphs: Paragraph[] = [];
  let current: Paragraph | undefined;
  let run = 0;

  for (const entry of prose) {
    if (
      entry.heading ||
      entry.separator ||
      entry.text.trim().startsWith('|') ||
      /^\s*([-*+]|\d+\.)\s/.test(entry.text)
    ) {
      current = undefined;
      run += 1;
      continue;
    }

    if (entry.text.trim() === '') {
      current = undefined;
      continue;
    }

    const quoted = entry.text.trimStart().startsWith('>');

    if (current === undefined || entry.line !== current.last + 1) {
      // A blockquote, a callout among them, stands apart from the paragraphs around it.
      if (paragraphs.at(-1)?.quoted !== quoted) run += 1;

      current = { line: entry.line, last: entry.line, text: entry.text, run, quoted };
      paragraphs.push(current);
    } else {
      current.text += ` ${entry.text}`;
      current.last = entry.line;
    }
  }

  return paragraphs;
}

const excerpt = (text: string, index: number, length: number): string =>
  text
    .slice(Math.max(0, index - 30), index + length + 30)
    .replace(/\s+/g, ' ')
    .trim();

// Words in -ing that are nouns or adjectives, not a gerund heading a task: a troubleshooting page, an existing project.
const NOT_GERUNDS =
  /^(?:string|thing|nothing|something|troubleshooting|existing|missing|remaining|upcoming|heading|setting)s?\b/iu;

/** Lines a page with questions may run without one: past it, the reader goes a long way with no use case. */
const QUESTION_GAP = 150;

function scan(file: string): Finding[] {
  const text = readFileSync(file, 'utf8');
  const lang = languageOf(file, text);
  const prose = linesOf(text);
  const findings: Finding[] = [];
  const add = (line: number, rule: string, quote: string, hint: string): void => {
    findings.push({ line, rule, quote, hint });
  };

  for (const entry of prose) {
    if (entry.heading) {
      const heading = entry.text.trim();

      for (const rule of HEADING_RULES)
        if ((rule.lang ?? lang) === lang && rule.re.test(heading)) add(entry.line, rule.name, heading, rule.hint);

      if (lang === 'en' && /^\p{L}+ing\b/u.test(heading) && !NOT_GERUNDS.test(heading))
        add(
          entry.line,
          'heading-gerund',
          heading,
          'an imperative for a tutorial’s step ("Create a page"), a noun phrase for a concept',
        );

      const capitalized = heading.split(/\s+/).filter((word) => /^\p{Lu}\p{Ll}/u.test(word));

      if (lang === 'en' && heading.split(/\s+/).length >= 3 && capitalized.length >= 3)
        add(entry.line, 'heading-title-case', heading, 'sentence case');
    }

    for (const rule of RULES) {
      if (rule.lang !== '*' && rule.lang !== lang) continue;

      for (const match of entry.text.matchAll(rule.re))
        add(entry.line, rule.name, excerpt(entry.text, match.index, match[0].length), rule.hint);
    }
  }

  const paragraphs = paragraphsOf(prose);
  // A sentence may open in lowercase (a project's name); an abbreviation's period ends none.
  const sentencesOf = (paragraph: Paragraph): string[] =>
    paragraph.text.split(/(?<=[.!?…])(?<!\b(?:e\.g|i\.e|etc|cf|vs|ex|p)\.)\s+(?=[\p{L}«"`(X])/u);
  const lengthOf = (sentence: string): number => sentence.split(/\s+/).filter((word) => /\p{L}/u.test(word)).length;
  const youCan = lang === 'fr' ? /(?<![\p{L}])vous pouvez(?![\p{L}])/giu : /(?<![\p{L}])you can(?![\p{L}])/giu;
  const yours = lang === 'fr' ? /(?<![\p{L}])(?:votre|vos)(?![\p{L}])/giu : /(?<![\p{L}])your(?![\p{L}])/giu;

  // Three one-sentence paragraphs in a row read as a list of slogans: group the sentences into a paragraph.
  for (let index = 0; index + 2 < paragraphs.length; index += 1) {
    const trio = paragraphs.slice(index, index + 3);
    const [first] = trio;

    if (
      first !== undefined &&
      trio.every((paragraph) => paragraph.run === first.run && sentencesOf(paragraph).length === 1)
    ) {
      add(first.line, 'short-paragraphs', excerpt(first.text, 0, 60), 'group these one-sentence paragraphs');
      index += 2;
    }
  }

  for (const paragraph of paragraphs) {
    const sentences = sentencesOf(paragraph);
    const lengths = sentences.map(lengthOf);
    const chains = (paragraph.text.match(youCan) ?? []).length;

    // A paragraph of two short sentences on one line: the first ends its line with two spaces (`<br />`).
    if (
      !paragraph.quoted &&
      paragraph.last === paragraph.line &&
      lengths.length === 2 &&
      Math.max(...lengths) <= 20 &&
      (lengths[0] ?? 0) > 1
    )
      add(
        paragraph.line,
        'two-sentence-line',
        excerpt(paragraph.text, 0, 60),
        'break the line after the first sentence',
      );

    if (chains >= 2)
      add(
        paragraph.line,
        'address-chain',
        `${String(chains)} × ${lang === 'fr' ? 'vous pouvez' : 'you can'}`,
        lang === 'fr' ? 'l’impératif, ou la chose pour sujet' : 'the imperative, or the thing as the subject',
      );

    // Four sentences or more within a few words of one another: a metronome, generated rather than written.
    if (lengths.length >= 4) {
      const mean = lengths.reduce((sum, length) => sum + length, 0) / lengths.length;
      const spread = Math.sqrt(lengths.reduce((sum, length) => sum + (length - mean) ** 2, 0) / lengths.length);

      if (spread / mean < 0.15)
        add(
          paragraph.line,
          'uniform-sentences',
          `lengths ${lengths.join(', ')}`,
          'join two related sentences with a connective, or let one run longer',
        );
    }

    for (const sentence of sentences) {
      const length = lengthOf(sentence);
      const possessives = (sentence.match(yours) ?? []).length;

      if (possessives >= 3)
        add(
          paragraph.line,
          'possessive-chain',
          excerpt(sentence, 0, 60),
          lang === 'fr' ? 'un article suffit le plus souvent' : 'an article is usually enough',
        );
      const colons = (sentence.match(/:(?=[\s\u00a0])/g) ?? []).length;

      if (length > 35)
        add(paragraph.line, 'long-sentence', `${String(length)} words: ${excerpt(sentence, 0, 60)}`, 'split it');

      if (colons >= 2) add(paragraph.line, 'colon-chain', excerpt(sentence, 0, 90), 'choose the relation, or split');
    }

    const colons = (paragraph.text.match(/:(?=[\s\u00a0])/g) ?? []).length;

    if (colons >= 3 && sentences.length > 1)
      add(
        paragraph.line,
        'colon-chain',
        `${String(colons)} colons in one paragraph`,
        'one colon per paragraph at most',
      );
  }

  // A page whose Corsicamons ask questions keeps its rhythm: a long stretch with none is a gap a use case could fill.
  const lines = text.split('\n');
  const questions = lines.flatMap((line, index) => (/<Corsicamon\b.*size="mini"/.test(line) ? [index] : []));

  if (questions.length > 0) {
    const recap = lines.flatMap((line, index) => (/<Corsicamon\b.*size="big"/.test(line) ? [index] : [])).at(-1);
    const stops = [0, ...questions, recap ?? lines.length];

    for (const [index, from] of stops.slice(0, -1).entries()) {
      const gap = (stops[index + 1] ?? from) - from;

      if (gap > QUESTION_GAP)
        add(
          from + 1,
          'question-gap',
          `${String(gap)} lines without a question`,
          'a use case of the reader’s own site in one of these sections (references/mascots.md)',
        );
    }
  }

  return findings.sort((a, b) => a.line - b.line);
}

const files = targets.flatMap(filesOf);
const totals = new Map<string, number>();
let count = 0;

for (const file of files) {
  const findings = scan(file);

  count += findings.length;

  for (const finding of findings) totals.set(finding.rule, (totals.get(finding.rule) ?? 0) + 1);

  if (findings.length === 0) continue;

  const name = relative(process.cwd(), file);

  if (flag('summary')) {
    console.log(`${name}: ${String(findings.length)}`);
    continue;
  }

  for (const { line, rule, quote, hint } of findings)
    console.log(`${name}:${String(line)}  ${rule}  “${quote}”  → ${hint}`);
}

console.log(
  `\n${String(count)} findings in ${String(files.length)} files` +
    (totals.size === 0
      ? ''
      : `: ${[...totals]
          .sort((a, b) => b[1] - a[1])
          .map(([rule, n]) => `${rule} ${String(n)}`)
          .join(', ')}`),
);

if (flag('strict') && count > 0) process.exit(1);
