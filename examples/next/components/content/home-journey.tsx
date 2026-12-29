/** Example-only landing page. Keep prose and FAQ rendering on the server. */
import type { ReactNode } from 'react';
import { journey as en } from '../../messages/en';
import { journey as fr } from '../../messages/fr';
import { REPOSITORY_URL } from '../../site';
import { HomeAiReady } from './home-ai-ready';
import { HomeCtaStage } from './home-cta-stage';
import { HomeDialogue } from './home-dialogue';
import { HomeFinale } from './home-finale';
import { resolveFinaleYear } from './home-finale-state';
import { HomeIntercomFaq } from './home-intercom-faq';
import { HomeLogo } from './home-logo';
import { HomePlayground } from './home-playground';
import { HomeShowcase } from './home-showcase';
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
  const blog = locale === 'en' ? '/en/blog' : '/blog';
  const href = docs + '/installation';
  const year = resolveFinaleYear(process.env['NEXT_PUBLIC_BUILD_YEAR']);

  const { license } = copy;

  const terms = (
    <section data-slot="home-license" aria-labelledby="license-title">
      <div>
        <h3 data-slot="mdx-h3" id="license-title">
          {license.title}
        </h3>
        <p data-slot="mdx-p">{license.lead}</p>
        <h4 data-slot="mdx-h4">{license.needs}</h4>
        <ul data-slot="mdx-ul">
          {license.tools.map((tool) => (
            <li data-slot="mdx-li" key={tool}>
              {tool}
            </li>
          ))}
        </ul>
      </div>
      <div data-slot="license-card">
        <strong>{license.badge}</strong>
        <ul data-slot="mdx-ul">
          {license.benefits.map((benefit) => (
            <li data-slot="mdx-li" key={benefit}>
              {benefit}
            </li>
          ))}
        </ul>
        <a href={href}>{license.start}</a>
        <a href={REPOSITORY_URL}>{license.source}</a>
      </div>
    </section>
  );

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
        {id === 'customize' ? (
          <>
            <HomeDialogue copy={copy.dialogue} />
            <HomePlayground copy={copy.playground} locale={locale} href={href} />
          </>
        ) : null}
        {id === 'explore' ? (
          <>
            <HomeShowcase copy={copy.showcase} />
            <HomeAiReady copy={copy.aiReady} />
          </>
        ) : null}
        {id === 'deploy' ? terms : null}
      </>
    ),
  }));

  const finaleStepNumber = String(stages.length + 3).padStart(2, '0');

  return (
    <JourneyTracker
      menu={copy.menu}
      action={copy.action}
      href={href}
      music={copy.music}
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
              <HomeCtaStage href={href} action={copy.action} bubbles={copy.intro.bubbles} />
              <small>{copy.hint}</small>
            </>
          ),
        },
        ...stages,
        {
          id: 'faq',
          ...copy.faq,
          body: (
            <>
              <HomeIntercomFaq copy={copy.intercomFaq} />
              {children}
            </>
          ),
        },
        {
          id: 'launch',
          label: copy.launch.label,
          body: (
            <HomeFinale
              stepNumber={finaleStepNumber}
              copy={copy.launch}
              action={copy.action}
              href={href}
              docsHref={docs}
              blogHref={blog}
              year={year}
            />
          ),
        },
      ]}
    />
  );
}
