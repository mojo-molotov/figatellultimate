'use client';

/**
 * The previews on the home page's cards: one small scene per Corsicamon, loaded with the first unlocked card.
 *
 * Key design decisions:
 *     - Drawn with HTML and not from screenshots: they stay sharp at any size and speak the page's language. Their
 *       posts, table, palettes and layouts are the site's own.
 *     - Sized by the card (`cqmin`), so that a phone shows the same scene, arranged for its shape.
 *     - Two of them answer the reader, since that is what they show: the brand, and the React component. The others
 *       are pictures: the card's title and sentence say what they show, and assistive technologies skip them.
 */
import { THEME_SWATCHES, type SitePalette } from '@figatellultimate/themes';
import { MoonIcon, SunIcon, SwatchIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';
import { useState, type CSSProperties, type ReactNode } from 'react';

import { BRANDS, CARD_SCENES_COPY, NAPS, type CardScenesCopy, type ScenePost } from './home-card-scenes-copy';
import type { DialogueId } from './home-dialogue-state';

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
    ['maquis', 'Maquis', copy.posts.harbor],
    ['scandola', 'Scandola', copy.posts.chestnut],
    ['calanque', 'Calanque', copy.posts.coppa],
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
  const { accent, font, fontName, radius } = BRANDS[chosen] ?? BRANDS[0];

  const look: SceneStyle = {
    ...colorsOf('maquis', false),
    '--accent': accent,
    '--radius': `${String(radius)}em`,
    fontFamily: font,
  };

  return (
    <div data-slot="scene-brand">
      <div data-slot="brand-sheet">
        <div data-slot="brand-choices" role="group" aria-label={copy.brand.group}>
          {BRANDS.map((brand, index) => (
            <button
              key={brand.accent}
              type="button"
              aria-pressed={index === chosen}
              aria-label={copy.brand.names[index]}
              style={{ backgroundColor: brand.accent }}
              onClick={() => setChosen(index)}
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
      <Site copy={copy} colors={look} part="brand">
        <div data-slot="scene-words" aria-hidden="true">
          <strong>{copy.posts.fiadone.title}</strong>
          <p>{copy.posts.fiadone.summary}</p>
          <span data-slot="scene-button">{copy.read}</span>
        </div>
        <div data-slot="scene-row" aria-hidden="true">
          <Cover post={copy.posts.fiadone} />
          <Cover post={copy.posts.flour} />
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
  const { harvest } = copy.posts;

  const page = (
    <>
      <strong>{harvest.title}</strong>
      <p>{harvest.summary}</p>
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
              <strong>{copy.posts.harvest.title}</strong>
              <p>{copy.posts.harvest.summary}</p>
              <span data-slot="scene-button">{copy.read}</span>
            </div>
            <Cover post={copy.posts.harvest} />
          </div>
          {night ? <MoonIcon data-slot="scene-sky" /> : <SunIcon data-slot="scene-sky" />}
        </Site>
      ))}
    </div>
  );
}

function Layouts({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const { harbor, chestnut, harvest, fiadone, flour, coppa } = copy.posts;

  return (
    <div data-slot="scene-layouts" aria-hidden="true">
      <figure>
        <Site copy={copy} colors={colorsOf('maquis', false)} part="centered">
          <div data-slot="scene-column">
            <strong>{chestnut.title}</strong>
            <Cover post={chestnut} />
            <p>{chestnut.summary}</p>
            <p>{flour.summary}</p>
          </div>
        </Site>
        <figcaption>{copy.layouts.centered}</figcaption>
      </figure>
      <figure>
        <Site copy={copy} colors={colorsOf('maquis', false)} part="full">
          <div data-slot="scene-grid">
            {[harbor, chestnut, harvest, fiadone, flour, coppa].map((post) => (
              <span key={post.file}>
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
          <Cover post={copy.posts.flour} />
          <div data-slot="scene-words">
            <strong>{copy.posts.flour.title}</strong>
            <p>{copy.posts.flour.summary}</p>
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

function Naps({ copy }: { readonly copy: CardScenesCopy['chart'] }): ReactNode {
  const [day, setDay] = useState(0);

  return (
    <div data-slot="naps">
      <div data-slot="naps-days" role="group" aria-label={copy.title}>
        {copy.days.map((label, index) => (
          <button key={label} type="button" aria-pressed={index === day} onClick={() => setDay(index)}>
            {label}
          </button>
        ))}
      </div>
      <ul>
        {NAPS.map(({ id, naps }) => {
          const count = naps[day] ?? naps[0];

          return (
            <li key={id}>
              <b>{count}</b>
              <i style={{ '--naps': String(count) } as SceneStyle} aria-hidden="true" />
              <Image
                src={`/corsicamojis/${id}/mini/${count > 3 ? 'sleepy' : 'neutral'}.png`}
                alt={id === 'casu-martzu' ? 'Casu Martzu' : `${id.charAt(0).toUpperCase()}${id.slice(1)}`}
                width={40}
                height={40}
                draggable={false}
              />
            </li>
          );
        })}
      </ul>
      <small>{copy.unit}</small>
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
          <Naps copy={copy.chart} />
          <p>{copy.chart.after}</p>
        </div>
      </Site>
    </div>
  );
}

function Share({ copy }: { readonly copy: CardScenesCopy }): ReactNode {
  const { harbor } = copy.posts;
  const domain = 'figatellultimate.vercel.app';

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
          <Cover post={harbor} />
          <span>
            <b>{harbor.title}</b>
            {domain}
          </span>
        </div>
      </div>
      <div data-slot="share-chat">
        <small>Discord</small>
        <span>{copy.share.author}</span>
        <b>{harbor.title}</b>
        <p>{harbor.summary}</p>
        <Cover post={harbor} />
      </div>
    </div>
  );
}

const SCENES: Readonly<Record<DialogueId, (props: { readonly copy: CardScenesCopy }) => ReactNode>> = {
  figatellu: Themes,
  'donkey-sausage': Brand,
  castagna: Screens,
  'casu-martzu': Night,
  pietra: Layouts,
  coppa: Parts,
  fiadone: Component,
  prisuttu: Share,
};

/**
 * The preview of one card.
 *
 * @param props - The character who gives the card, and the page's language.
 * @returns The scene, filling its card's window.
 */
export default function CardScene({
  id,
  locale,
}: {
  readonly id: DialogueId;
  readonly locale: 'en' | 'fr';
}): ReactNode {
  const Scene = SCENES[id];

  return <Scene copy={CARD_SCENES_COPY[locale]} />;
}
