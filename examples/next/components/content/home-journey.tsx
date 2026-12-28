/** Example-only landing page. Keep prose and FAQ rendering on the server. */
import type { ReactNode } from 'react';
import { journey as en } from '../../messages/en';
import { journey as fr } from '../../messages/fr';
import { CallToAction } from './call-to-action';
import { Corsicamon } from './corsicamon';
import { HomeLogo } from './home-logo';
import { JourneyTracker } from './journey-tracker';

/**
 * Render the eight stages around the page's localized questions.
 *
 * @param props - The page language and its MDX questions.
 * @returns The home navigation and its sections.
 *
 * @example
 * <HomeJourney locale="en">Questions</HomeJourney>
 */
export function HomeJourney({
  locale,
  children,
}: {
  readonly locale: 'en' | 'fr';
  readonly children: ReactNode;
}): ReactNode {
  const copy = locale === 'en' ? en : fr;
  const docs = locale === 'en' ? '/en/docs' : '/docs';
  const href = docs + '/installation';
  const button = <CallToAction href={href}>{copy.action}</CallToAction>;

  // The skip link already owns #content.
  const paths = {
    start: '/installation',
    write: '/content',
    customize: '/interface',
    explore: '',
    deploy: '/deployment',
  } as const;

  const stages = (['start', 'write', 'customize', 'explore', 'deploy'] as const).map((id) => ({
    id,
    ...copy[id],
    body: (
      <>
        <p data-slot="mdx-p">{copy[id].text}</p>
        <a href={docs + paths[id]}>{copy[id].link}</a>
        {id === 'write' ? (
          <a href={locale === 'en' ? '/docs/content' : '/en/docs/content'}>{copy.write.other}</a>
        ) : null}
      </>
    ),
  }));

  return (
    <JourneyTracker
      menu={copy.menu}
      action={copy.action}
      href={href}
      steps={[
        {
          id: 'intro',
          label: copy.intro.label,
          body: (
            <>
              <HomeLogo />
              <h1 data-slot="mdx-h1">{copy.intro.title}</h1>
              <h2 data-slot="mdx-h2">{copy.intro.promise}</h2>
              <p data-slot="mdx-p">{copy.intro.pain}</p>
              <p data-slot="mdx-p">
                <strong>{copy.intro.solution}</strong>
              </p>
              {button}
              <small>{copy.hint}</small>
            </>
          ),
        },
        ...stages,
        { id: 'faq', ...copy.faq, body: children },
        {
          id: 'launch',
          ...copy.launch,
          body: (
            <>
              <Corsicamon who="castagna" size="big" mood="grinning">
                {copy.launch.text}
              </Corsicamon>
              {button}
            </>
          ),
        },
      ]}
    />
  );
}
