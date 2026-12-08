#!/usr/bin/env node
// Flags, in Markdown and MDX prose, the patterns of generated text that a machine can find (references/anti-slop.md):
// inflated and filler words, false ease, announcements, staged contrasts, negative definitions, stiff verbs, colon
// chains, long sentences, em dashes, spatial references, pointers to other pages, vague link text, and headings that
// explain, ask, count, run long, start with a verb or a gerund, or use title case.
//
//   node slop-scan.mjs <file-or-folder>... [--summary] [--strict] [--lang fr|en]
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
const flag = (name) => args.includes(`--${name}`);
const forcedLang = args.includes('--lang') ? args[args.indexOf('--lang') + 1] : undefined;
const targets = args.filter((arg, index) => !arg.startsWith('--') && args[index - 1] !== '--lang');

if (targets.length === 0) {
  console.error('Usage: node slop-scan.mjs <file-or-folder>... [--summary] [--strict] [--lang fr|en]');
  process.exit(2);
}

/** A whole word or phrase, accents included, case ignored. */
const words = (list) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.join('|')})(?![\\p{L}\\p{N}])`, 'giu');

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
      'it(?:’s| is) not [^.;:]{1,60}?, it(?:’s| is)',
      'rather than',
    ]),
    hint: 'state what is the case',
  },
  {
    name: 'staged-contrast',
    lang: 'fr',
    re: words([
      'non seulement',
      'ce n’est pas (?:seulement |juste |qu’)?[^.;:]{1,60}?, c’est',
      'pas [^.;:]{1,40}?, mais',
      'plutôt que',
    ]),
    hint: 'dire ce qui est',
  },
  {
    name: 'negative-definition',
    lang: 'en',
    re: words(['never', 'nothing', 'no [\\p{L}-]+, no', 'none']),
    hint: 'say what happens; keep a negative only where the reader would assume the opposite',
  },
  {
    name: 'negative-definition',
    lang: 'fr',
    re: words(['jamais', 'rien ne', 'rien n’', 'ni [^,.;:]{1,40}?, ni', 'aucune?']),
    hint: 'dire ce qui se passe ; garder la négation là où le lecteur croirait l’inverse',
  },
  {
    name: 'stiff-verb',
    lang: 'en',
    re: words([
      'serves as',
      'functions as',
      'boasts?',
      'utiliz(?:e|es|ing)',
      'facilitat(?:e|es|ing)',
      'allows? you to',
      'enables? you to',
    ]),
    hint: 'is, has, uses, gives',
  },
  {
    name: 'stiff-verb',
    lang: 'fr',
    re: words(['fait office de', 'constitue', 'se veut', 'met à (?:votre )?disposition', 'vous permet de']),
    hint: 'est, a, donne, sert à',
  },
  {
    name: 'direct-address',
    lang: 'fr',
    re: /(?<![\p{L}])(?:vous|votre|vos)(?![\p{L}])|(?:^|[.!?:]\s+)[A-ZÉ]\p{Ll}+ez(?![\p{L}])/gu,
    hint: 'tournure neutre : l’outil ou la chose décrite pour sujet, un nom d’action pour une étape (« Installation »)',
  },
  {
    name: 'direct-address',
    lang: 'en',
    re: words(['you', 'your', 'yours', 'yourself']),
    hint: 'neutral phrasing: the tool or the thing described as the subject',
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
  { name: 'em-dash', lang: '*', re: /\s?—\s?/gu, hint: 'a colon, a comma pair, parentheses or a period' },
  { name: 'exclamation', lang: '*', re: /\p{L}[\s\u00a0\u202f]?!(?!\[)/gu, hint: 'none in documentation' },
];

const HEADING_RULES = [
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
  { name: 'heading-article', re: /^(?:(?:le|la|les)\s|l[’'])\p{L}/iu, hint: 'pas d’article en tête de titre' },
  { name: 'heading-question', re: /\?\s*$/u, hint: 'name the subject' },
  { name: 'heading-punctuation', re: /[.:!;]\s*$/u, hint: 'no trailing punctuation' },
  { name: 'heading-count', re: /^\d+\s+\p{L}+.*\b(?:ways|reasons|things|façons|raisons|choses)\b/iu, hint: 'no count' },
  {
    name: 'heading-verb',
    re: /^(?:\d+\.\s+)?(?:installer|ajouter|créer|configurer|lancer|définir|utiliser|générer|déployer|écrire|choisir|migrer|vérifier|monter|publier|traduire|filtrer|trier|démarrer|exécuter|install|add|create|configure|run|define|use|generate|deploy|write|set up|choose|migrate|publish|translate|start)\b/iu,
    hint: 'un nom d’action (« Installation », « Création d’une page ») ; an action noun ("Installation", "Page creation")',
  },
  { name: 'heading-long', re: /^(?:\S+\s+){7,}\S+/u, hint: 'one to five words; at most 60 characters' },
  { name: 'heading-emoji', re: /\p{Extended_Pictographic}/u, hint: 'no emoji' },
];

/** The files under a target: Markdown and MDX, outside dependencies and builds. */
function filesOf(target) {
  const stat = statSync(target);

  if (stat.isFile()) return ['.md', '.mdx'].includes(extname(target)) ? [target] : [];

  return readdirSync(target)
    .filter((name) => !['node_modules', '.next', 'dist', '.git'].includes(name))
    .flatMap((name) => filesOf(join(target, name)));
}

/** A line's prose: inline code, tags, URLs and link targets removed, `&nbsp;` read as the space it stands for. */
function proseOf(line) {
  return line
    .replaceAll('&nbsp;', '\u00a0')
    .replace(/`[^`]*`/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[*_]{1,2}/g, '');
}

/** The language of a file: its `en` folder, else the commoner of French and English small words. */
function languageOf(file, text) {
  if (forcedLang !== undefined) return forcedLang;

  if (file.split(sep).includes('en')) return 'en';

  const count = (re) => (text.match(re) ?? []).length;

  return count(/\s(?:le|la|les|des|une|est)\s/g) >= count(/\s(?:the|and|is|are|of)\s/g) ? 'fr' : 'en';
}

/** The prose lines of a file, with their line numbers; headings marked. */
function linesOf(text) {
  const lines = text.split('\n');
  const prose = [];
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
      continue;
    }

    if (fenced || /^\s*(import|export)\s/.test(raw) || /^\s*[<{})]/.test(raw)) continue;

    const heading = /^#{1,6}\s+(.*)$/.exec(raw);

    prose.push({ line: index + 1, heading: heading !== null, text: proseOf(heading?.[1] ?? raw) });
  }

  return prose;
}

/** Paragraphs of consecutive prose lines, for sentence-level checks. */
function paragraphsOf(prose) {
  const paragraphs = [];
  let current;

  for (const entry of prose) {
    if (entry.heading || entry.text.trim() === '' || entry.text.trim().startsWith('|')) {
      current = undefined;
      continue;
    }

    if (current === undefined || entry.line !== current.last + 1) {
      current = { line: entry.line, last: entry.line, text: entry.text };
      paragraphs.push(current);
    } else {
      current.text += ` ${entry.text}`;
      current.last = entry.line;
    }
  }

  return paragraphs;
}

const excerpt = (text, index, length) =>
  text
    .slice(Math.max(0, index - 30), index + length + 30)
    .replace(/\s+/g, ' ')
    .trim();

// Words in -ing that are nouns or adjectives, not a gerund heading a task: a troubleshooting page, an existing project.
const NOT_GERUNDS = /^(?:string|thing|nothing|something|troubleshooting|existing|missing|remaining|upcoming)\b/iu;

function scan(file) {
  const text = readFileSync(file, 'utf8');
  const lang = languageOf(file, text);
  const prose = linesOf(text);
  const findings = [];
  const add = (line, rule, quote, hint) => findings.push({ line, rule, quote, hint });

  for (const entry of prose) {
    if (entry.heading) {
      const heading = entry.text.trim();

      for (const rule of HEADING_RULES) if (rule.re.test(heading)) add(entry.line, rule.name, heading, rule.hint);

      if (lang === 'en' && /^\p{L}+ing\b/u.test(heading) && !NOT_GERUNDS.test(heading))
        add(
          entry.line,
          'heading-gerund',
          heading,
          'an action noun for a task ("Page creation"), a noun phrase for a concept',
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

  for (const paragraph of paragraphsOf(prose)) {
    const sentences = paragraph.text.split(/(?<=[.!?…])\s+(?=[\p{Lu}«"`(])/u);

    for (const sentence of sentences) {
      const length = sentence.split(/\s+/).filter((word) => /\p{L}/u.test(word)).length;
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

  return findings.sort((a, b) => a.line - b.line);
}

const files = targets.flatMap(filesOf);
const totals = new Map();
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
