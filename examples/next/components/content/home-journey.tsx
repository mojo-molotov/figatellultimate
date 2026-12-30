/** Example-only landing page. Keep prose and FAQ rendering on the server. */
import type { ReactNode } from 'react';
import { journey as en } from '../../messages/en';
import { journey as fr } from '../../messages/fr';
import { CallToAction } from './call-to-action';
import { HomeAiReady } from './home-ai-ready';
import { HomeCtaStage } from './home-cta-stage';
import { HomeDialogue } from './home-dialogue';
import { HomeFinale } from './home-finale';
import { resolveFinaleYear, resolveLaunchYear } from './home-finale-state';
import { HomeHeroTv } from './home-hero-tv';
import { HomePrompts } from './home-prompts';
import { HomeShowcase } from './home-showcase';
import { JourneyTracker } from './journey-tracker';

/**
 * Render the five stages around the page's localized questions.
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
  // The page has one goal, the site installed on the reader's computer: all its links lead there.
  const href = locale === 'en' ? '/en/docs/installation' : '/docs/installation';
  const year = resolveFinaleYear(process.env['NEXT_PUBLIC_BUILD_YEAR']);
  const launchYear = resolveLaunchYear(process.env['NEXT_PUBLIC_BUILD_YEAR'], process.env['NEXT_PUBLIC_BUILD_MONTH']);

  const steps = [
    {
      id: 'intro',
      label: copy.intro.label,
      body: (
        <div data-slot="home-hero">
          <HomeHeroTv copy={copy.intro.tv} />
          <div data-slot="home-hero-copy">
            <h1 data-slot="mdx-h1">{copy.intro.title}</h1>
            <h2 data-slot="mdx-h2">{copy.intro.promise}</h2>
            <HomeCtaStage href={href} action={copy.action} bubbles={copy.intro.bubbles} />
            <small>{copy.hint}</small>
          </div>
        </div>
      ),
    },
    {
      id: 'customize',
      ...copy.customize,
      body: (
        <>
          <HomeDialogue copy={copy.dialogue} />
          <HomeShowcase copy={copy.showcase} />
        </>
      ),
    },
    {
      id: 'ai',
      label: copy.aiReady.eyebrow,
      body: (
        <>
          <HomeAiReady copy={copy.aiReady} />
          <HomePrompts copy={copy.prompts} locale={locale} />
          <CallToAction href={href}>{copy.action}</CallToAction>
        </>
      ),
    },
    {
      id: 'faq',
      ...copy.faq,
      body: children,
    },
  ];

  const finaleStepNumber = String(steps.length + 1).padStart(2, '0');

  return (
    <JourneyTracker
      menu={copy.menu}
      action={copy.action}
      search={copy.search}
      appearance={copy.appearance}
      href={href}
      music={copy.music}
      steps={[
        ...steps,
        {
          id: 'launch',
          label: copy.launch.label,
          body: (
            <HomeFinale
              stepNumber={finaleStepNumber}
              copy={copy.launch}
              action={copy.action}
              href={href}
              year={year}
              launchYear={launchYear}
            />
          ),
        },
      ]}
    />
  );
}
