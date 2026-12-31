'use client';

/**
 * The home page's interactive parts, each in a script of its own. `lib/site.tsx` gives the same components to every
 * page's MDX: imported directly, the TV, the music and the dialogues reached the documentation and the blog too, some
 * 20 kB of gzipped JavaScript that only the home page uses.
 *
 * They are still rendered on the server: the page's text is in its HTML, and reads without JavaScript.
 */
import dynamic from 'next/dynamic';

export const JourneyTracker = dynamic(() => import('./journey-tracker').then((parts) => parts.JourneyTracker));
export const HomeHeroTv = dynamic(() => import('./home-hero-tv').then((parts) => parts.HomeHeroTv));
export const HomeCtaStage = dynamic(() => import('./home-cta-stage').then((parts) => parts.HomeCtaStage));
export const HomeShowcase = dynamic(() => import('./home-showcase').then((parts) => parts.HomeShowcase));
export const HomeAiReady = dynamic(() => import('./home-ai-ready').then((parts) => parts.HomeAiReady));
export const HomePrompts = dynamic(() => import('./home-prompts').then((parts) => parts.HomePrompts));
export const HomeFinale = dynamic(() => import('./home-finale').then((parts) => parts.HomeFinale));
