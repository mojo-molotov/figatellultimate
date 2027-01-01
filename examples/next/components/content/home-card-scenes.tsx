'use client';

/**
 * The previews on the home page's cards: one small scene per card, loaded with the first unlocked card.
 *
 * Key design decisions:
 *     - Drawn with HTML and not from screenshots: they stay sharp at any size and speak the page's language. Their
 *       palettes and layouts are the site's own, their posts those of a made-up magazine, one a visitor would read.
 *     - Sized by the card (`cqmin`), so that a phone shows the same scene, arranged for its shape.
 *     - Three of them answer the reader, since that is what they show: the style, the React component, and the code
 *       block with its Markdown. The others
 *       are pictures: the card's title and sentence say what they show, and assistive technologies skip them.
 */
import { THEME_SWATCHES, type SitePalette } from '@figatellultimate/themes';
import { SwatchIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';
import { useState, type CSSProperties, type ReactNode } from 'react';

import { BRANDS, CARD_SCENES_COPY, VISITS, type CardScenesCopy, type ScenePost } from './home-card-scenes-copy';
import type { CardId } from './home-cards-state';

/** The same widths for every picture: the image service keeps few versions. */
const COVER_SIZES = '(min-width: 1024px) 384px, 256px';

type SceneStyle = CSSProperties & Readonly<Record<`--${string}`, string>>;

/** A site's colors under a palette, by day or by night. */
function colorsOf(palette: SitePalette, night: boolean): SceneStyle {
  const { light, dark, accent, nightAccent, bar } = THEME_SWATCHES[palette];

  return {
    '--page': night ? dark : light,
    '--ink': night ? '#f1efec' : '#17181a',
    '--accent': night ? nightAccent : accent,
    '--accent-ink': night ? dark : '#ffffff',
    '--bar': night ? dark : bar,
    ...(palette === 'calanque' ? { '--bar-accent': '#64c0f4' } : {}),
    '--bar-ink': night || palette === 'calanque' ? '#f1f4f6' : '#17181a',
  };
}

function Cover({ post }: { readonly post: ScenePost }): ReactNode {
  return (
    <Image
      data-slot="scene-cover"
      src={post.cover}
      alt=""
      width={512}
      height={512}
      sizes={COVER_SIZES}
      loading="eager"
      draggable={false}
    />
  );
}

/** A small page of the site: its bar, then what it shows. */
function Site({
  copy,
  colors,
  folded = false,
  part,
  children,
}: {
  readonly copy: CardScenesCopy;
  readonly colors: SceneStyle;
  /** Whether its menu is in a button, as on a phone. */
  readonly folded?: boolean;
  readonly part: string;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <div data-slot="scene-site" data-part={part} style={colors}>
      <div data-slot="scene-bar" aria-hidden="true">
        <Image src="/figatellultimate-logo-without-text.webp" alt="" width={48} height={48} draggable={false} />
        {folded ? null : (
          <>
            <span>{copy.nav.docs}</span>
            <b>{copy.nav.blog}</b>
          </>
        )}
        <i>
          {folded ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          ) : (
            <SwatchIcon />
          )}
        </i>
      </div>
      {children}
    </div>
  );
}

function Themes({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const pages = [
    ['maquis', 'Maquis', copy.posts.aurora],
    ['scandola', 'Scandola', copy.posts.birds],
    ['calanque', 'Calanque', copy.posts.train],
  ] as const;

  return (
    <div data-slot="scene-themes" aria-hidden="true">
      {pages.map(([palette, name, post]) => (
        <Site key={palette} copy={copy} colors={colorsOf(palette, false)} part="leaf">
          <Cover post={post} />
          <div data-slot="scene-words">
            <strong>{post.title}</strong>
            <span data-slot="scene-button">{name}</span>
          </div>
        </Site>
      ))}
    </div>
  );
}

function Brand({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const [chosen, setChosen] = useState(0);
  const [touched, setTouched] = useState(false);
  const { accent, font, fontName, radius } = BRANDS[chosen] ?? BRANDS[0];

  const look: SceneStyle = {
    ...colorsOf('maquis', false),
    '--accent': accent,
    '--radius': `${String(radius)}em`,
    '--font': font,
  };

  return (
    <div data-slot="scene-brand">
      <div data-slot="brand-sheet">
        <div data-slot="brand-choices" role="group" aria-label={copy.brand.group}>
          {BRANDS.map((brand, index) => (
            <button
              key={brand.accent}
              type="button"
              data-pushy=""
              // The first style is shown: the one beside it asks for the first press.
              data-invite={!touched && index === 1 ? '' : undefined}
              aria-pressed={index === chosen}
              aria-label={copy.brand.names[index]}
              style={{ '--push': brand.accent } as SceneStyle}
              onClick={() => {
                setTouched(true);
                setChosen(index);
              }}
            />
          ))}
        </div>
        <dl style={look}>
          <div>
            <dt>{copy.brand.color}</dt>
            <dd>
              <i data-slot="brand-color" />
              {accent}
            </dd>
          </div>
          <div>
            <dt>{copy.brand.font}</dt>
            <dd>
              <b>Aa</b>
              {fontName}
            </dd>
          </div>
          <div>
            <dt>{copy.brand.corners}</dt>
            <dd>
              <i data-slot="brand-corner" />
              {String(Math.round(radius * 16))} px
            </dd>
          </div>
        </dl>
      </div>
      <Site copy={copy} colors={{ ...look, fontFamily: font }} part="brand">
        <div data-slot="scene-words" aria-hidden="true">
          <strong>{copy.posts.ski.title}</strong>
          <p>{copy.posts.ski.summary}</p>
          <span data-slot="scene-button">{copy.read}</span>
        </div>
        <div data-slot="scene-row" aria-hidden="true">
          <Cover post={copy.posts.ski} />
          <Cover post={copy.posts.lakes} />
        </div>
      </Site>
    </div>
  );
}

function Table({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  return (
    <div data-slot="scene-table">
      <table>
        <thead>
          <tr>
            {copy.table.head.map((cell) => (
              <th key={cell}>{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {copy.table.rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell) => (
                <td key={cell}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Screens({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const { reef } = copy.posts;

  const page = (
    <>
      <strong>{reef.title}</strong>
      <p>{reef.summary}</p>
      <Table copy={copy} />
    </>
  );

  return (
    <div data-slot="scene-screens" aria-hidden="true">
      <Site copy={copy} colors={colorsOf('calanque', false)} part="wide">
        <div data-slot="scene-words">{page}</div>
      </Site>
      <div data-slot="scene-phone">
        <Site copy={copy} colors={colorsOf('calanque', false)} part="narrow" folded>
          <div data-slot="scene-words">{page}</div>
          <i data-slot="scene-scrollbar" />
        </Site>
      </div>
    </div>
  );
}

function Night({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  return (
    <div data-slot="scene-night" aria-hidden="true">
      {[false, true].map((night) => (
        <Site key={String(night)} copy={copy} colors={colorsOf('scandola', night)} part={night ? 'night' : 'day'}>
          <div data-slot="scene-split">
            <div data-slot="scene-words">
              <strong>{copy.posts.lakes.title}</strong>
              <p>{copy.posts.lakes.summary}</p>
              <span data-slot="scene-button">{copy.read}</span>
            </div>
            <Cover post={copy.posts.lakes} />
          </div>
        </Site>
      ))}
    </div>
  );
}

function Layouts({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const { aurora, train, reef, ski, birds, lakes } = copy.posts;

  return (
    <div data-slot="scene-layouts" aria-hidden="true">
      <figure>
        <Site copy={copy} colors={colorsOf('maquis', false)} part="centered">
          <div data-slot="scene-column">
            <strong>{birds.title}</strong>
            <Cover post={birds} />
            <p>{birds.summary}</p>
            <p>{copy.layouts.text}</p>
          </div>
        </Site>
        <figcaption>{copy.layouts.centered}</figcaption>
      </figure>
      <figure>
        <Site copy={copy} colors={colorsOf('maquis', false)} part="full">
          <div data-slot="scene-grid">
            {[aurora, reef, ski, train, birds, lakes].map((post) => (
              <span key={post.cover}>
                <Cover post={post} />
                <b>{post.title}</b>
              </span>
            ))}
          </div>
        </Site>
        <figcaption>{copy.layouts.full}</figcaption>
      </figure>
    </div>
  );
}

function Parts({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  return (
    <div data-slot="scene-parts" aria-hidden="true">
      <Site copy={copy} colors={colorsOf('scandola', false)} part="parts">
        <div data-slot="scene-split">
          <Cover post={copy.posts.train} />
          <div data-slot="scene-words">
            <strong>{copy.posts.train.title}</strong>
            <p>{copy.posts.train.summary}</p>
          </div>
        </div>
        <div data-slot="parts-theirs">{copy.footer.theirs}</div>
      </Site>
      <div data-slot="parts-yours">
        <Image src="/corsicamojis/coppa/mini/smug.png" alt="" width={56} height={56} draggable={false} />
        <span>
          <b>{copy.footer.sign}</b>
          {copy.footer.note}
        </span>
        <em>{copy.footer.yours}</em>
      </div>
    </div>
  );
}

function Visits({ copy }: { readonly copy: CardScenesCopy['chart'] }): ReactNode {
  const [day, setDay] = useState<0 | 1>(0);
  const [asked, setAsked] = useState(false);

  return (
    <div data-slot="visits">
      <button
        type="button"
        data-pushy=""
        data-invite={asked ? undefined : ''}
        onClick={() => {
          setAsked(true);
          setDay(day === 0 ? 1 : 0);
        }}
      >
        {copy.asks[day]}
      </button>
      <ul>
        {VISITS.map(({ hour, visits }) => {
          const count = visits[day];

          return (
            <li key={hour}>
              <b>{count}</b>
              <i style={{ '--visits': String(count) } as SceneStyle} aria-hidden="true" />
              <span>{hour}&nbsp;h</span>
            </li>
          );
        })}
      </ul>
      <small role="status">{copy.units[day]}</small>
    </div>
  );
}

function Component({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  return (
    <div data-slot="scene-react">
      <Site copy={copy} colors={colorsOf('maquis', false)} part="react">
        <div data-slot="scene-words">
          <strong>{copy.chart.title}</strong>
          <p>{copy.chart.before}</p>
          <Visits copy={copy.chart} />
          <p>{copy.chart.after}</p>
        </div>
      </Site>
    </div>
  );
}

function Share({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const { aurora } = copy.posts;

  return (
    <div data-slot="scene-share" aria-hidden="true">
      <div data-slot="share-post">
        <div data-slot="share-who">
          <Image src="/authors/igor.jpeg" alt="" width={48} height={48} draggable={false} />
          <span>
            <b>{copy.share.author}</b>
            LinkedIn
          </span>
        </div>
        <p>{copy.share.message}</p>
        <div data-slot="share-link">
          <Cover post={aurora} />
          <span>
            <b>{aurora.title}</b>
            {copy.share.domain}
          </span>
        </div>
      </div>
      <div data-slot="share-chat">
        <small>Discord</small>
        <span>{copy.share.author}</span>
        <b>{aurora.title}</b>
        <p>{aurora.summary}</p>
        <Cover post={aurora} />
      </div>
    </div>
  );
}

/** The part of a title that a search found, as the reader sees it. */
function Found({ text, query }: { readonly text: string; readonly query: string }): ReactNode {
  const start = text.toLowerCase().indexOf(query);

  if (start === -1) return text;

  return (
    <>
      {text.slice(0, start)}
      <mark>{text.slice(start, start + query.length)}</mark>
      {text.slice(start + query.length)}
    </>
  );
}

function SearchBox({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const { lakes, reef } = copy.posts;

  return (
    <div data-slot="scene-bonus" aria-hidden="true">
      <div data-slot="bonus-sheet" data-part="search">
        <p data-slot="search-field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="m20 20-4.500-4.500M17 10.500a6.500 6.500 0 1 1-13 0 6.500 6.500 0 0 1 13 0Z" />
          </svg>
          <span>{copy.search.query}</span>
          <kbd>⌘K</kbd>
        </p>
        <div data-slot="search-hit" data-chosen="">
          <Cover post={lakes} />
          <span>
            <b>
              <Found text={lakes.title} query={copy.search.query} />
            </b>
            {lakes.summary}
          </span>
          <kbd>{copy.search.keys}</kbd>
        </div>
        <div data-slot="search-hit">
          <Cover post={reef} />
          <span>
            <b>{reef.title}</b>
            {reef.summary}
          </span>
        </div>
      </div>
    </div>
  );
}

/** A window of code: its file's name, then its lines, already colored. */
function CodeSheet({ file, children }: { readonly file: string; readonly children: ReactNode }): ReactNode {
  return (
    <div data-slot="scene-bonus" aria-hidden="true">
      <div data-slot="bonus-sheet" data-part="code">
        <p data-slot="code-file">{file}</p>
        <pre>{children}</pre>
      </div>
    </div>
  );
}

/** A code block as a reader sees it, then the Markdown it is written in. Both keep their room: the button stays put. */
function CodeBlock({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const [source, setSource] = useState(false);
  const [asked, setAsked] = useState(false);

  const lines = [
    <>
      <i>const</i> nights = <b>7</b>;
    </>,
    <>
      <i>const</i> cabin = <b>65</b>;
    </>,
    <>
      <i>const</i> total = nights * cabin;
    </>,
    ' ',
    <>
      console.log(<em>{'`€${total}`'}</em>);
    </>,
  ];

  return (
    <div data-slot="scene-bonus">
      <div data-slot="bonus-sheet" data-part="code">
        <div data-slot="code-bar">
          <p data-slot="code-file">{source ? 'lapland.mdx' : 'trip.ts'}</p>
          <button
            type="button"
            data-pushy=""
            data-invite={asked ? undefined : ''}
            onClick={() => {
              setAsked(true);
              setSource(!source);
            }}
          >
            {copy.code.asks[source ? 1 : 0]}
          </button>
        </div>
        <pre data-off={source ? '' : undefined}>
          {lines.map((line, index) => (
            <span key={index} data-marked={index === 2 ? '' : undefined}>
              {line}
            </span>
          ))}
        </pre>
        <pre data-off={source ? undefined : ''}>
          <span data-marked="">
            <u>```ts</u> <em>{'{"filename":"trip.ts","highlight":[3]}'}</em>
          </span>
          {lines.map((line, index) => (
            <span key={index}>{line}</span>
          ))}
          <span>
            <u>```</u>
          </span>
        </pre>
      </div>
    </div>
  );
}

function Feed({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const { train, birds, lakes } = copy.posts;

  return (
    <div data-slot="scene-bonus" aria-hidden="true">
      <div data-slot="bonus-sheet" data-part="feed">
        <p data-slot="feed-name">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <path d="M5 5a14 14 0 0 1 14 14M5 11.500a7.500 7.500 0 0 1 7.500 7.500M5.500 18.500h.01" />
          </svg>
          <b>{copy.feed.name}</b>
          <span>/feed.xml</span>
        </p>
        {[train, birds, lakes].map((post, index) => (
          <div key={post.cover} data-slot="feed-item" data-new={index === 0 ? '' : undefined}>
            <span>
              <b>{post.title}</b>
              {post.summary}
            </span>
            <small>{copy.feed.dates[index]}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

function DeadLink(): ReactNode {
  return (
    <CodeSheet file="$ figatellultimate build">
      <span>content/blog/lapland.mdx</span>
      <span data-marked="">
        {'  '}
        <u>▲</u> the link to <em>&quot;/blog/train&quot;</em>
      </span>
      <span data-marked="">{'    '}leads to no page of this site</span>
      <span>
        {'    '}→ did you mean <em>&quot;/blog/trains&quot;</em>?
      </span>
    </CodeSheet>
  );
}

function Sitemap({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const site = copy.share.domain;

  return (
    <CodeSheet file="sitemap.xml">
      <span>
        <i>&lt;url&gt;</i>
      </span>
      <span>
        {'  '}
        <i>&lt;loc&gt;</i>
        {site}/blog
        <i>&lt;/loc&gt;</i>
      </span>
      {['fr', 'en'].map((lang) => (
        <span key={lang} data-marked="">
          {'  '}
          <i>&lt;xhtml:link</i> hreflang=<em>&quot;{lang}&quot;</em> … <i>/&gt;</i>
        </span>
      ))}
      <span>
        {'  '}
        <i>&lt;lastmod&gt;</i>2026-03-12<i>&lt;/lastmod&gt;</i>
      </span>
      <span>
        <i>&lt;/url&gt;</i>
      </span>
    </CodeSheet>
  );
}

function Checked(): ReactNode {
  return (
    <CodeSheet file="$ figatellultimate build">
      <span>content/blog/lapland.mdx</span>
      <span data-marked="">
        {'  '}
        <u>✖</u> required frontmatter field
      </span>
      <span data-marked="">
        {'    '}
        <em>&quot;title&quot;</em> is missing
      </span>
      <span>
        {'    '}→ add <em>`title:`</em> to the frontmatter
      </span>
    </CodeSheet>
  );
}

function Markdown({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const { lakes, train, aurora } = copy.posts;

  return (
    <CodeSheet file="llms.txt">
      <span>
        <i># {copy.feed.name}</i>
      </span>
      <span> </span>
      <span>
        <i>## {copy.llms.heading}</i>
      </span>
      {[lakes, train, aurora].map(({ title, cover }, index) => (
        <span key={cover} data-marked={index === 0 ? '' : undefined}>
          - [{title}](<em>….md</em>)
        </span>
      ))}
    </CodeSheet>
  );
}

function Seo({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const { short, long, menu, results } = copy.seo;

  return (
    <div data-slot="scene-bonus" aria-hidden="true">
      <div data-slot="bonus-seo">
        <small>{menu}</small>
        <p data-slot="seo-menu">
          <span>{copy.nav.docs}</span>
          <b>{short}</b>
          <span>{copy.nav.blog}</span>
        </p>
        <small>{results}</small>
        <div data-slot="bonus-sheet" data-part="result">
          <span>{copy.share.domain}</span>
          <b>{long}</b>
          <p>{copy.posts.aurora.summary}</p>
        </div>
      </div>
    </div>
  );
}

const SCENES: Readonly<Record<CardId, (props: { readonly copy: CardScenesCopy }) => ReactNode>> = {
  figatellu: Themes,
  'donkey-sausage': Brand,
  castagna: Screens,
  'casu-martzu': Night,
  pietra: Layouts,
  coppa: Parts,
  fiadone: Component,
  prisuttu: Share,
  'figatellu-bonus': SearchBox,
  'donkey-sausage-bonus': CodeBlock,
  'castagna-bonus': Feed,
  'casu-martzu-bonus': DeadLink,
  'pietra-bonus': Sitemap,
  'coppa-bonus': Checked,
  'fiadone-bonus': Markdown,
  'prisuttu-bonus': Seo,
};

/**
 * The preview of one card.
 *
 * @param props - The card, and the page's language.
 * @returns The scene, filling its card's window.
 */
export default function CardScene({ id, locale }: { readonly id: CardId; readonly locale: 'en' | 'fr' }): ReactNode {
  const Scene = SCENES[id];

  return <Scene copy={CARD_SCENES_COPY[locale]} />;
}
