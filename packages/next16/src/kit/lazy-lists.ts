'use client';

/**
 * The kit's lists (blog, sections, archive), each in a script of its own that only the pages showing it load. One route
 * serves every post and every list, and Next gives a route's pages the same scripts: imported directly, the filters,
 * the sort and the pagination would weigh on every post.
 *
 *     a page ── import '#kit/lists' ──┬── a bundler ──> lazy-lists.ts ── next/dynamic ──> the list's own script
 *                                     └── Node (a site's tests) ──> lists.ts ──> the list, at once
 *
 * Key design decisions:
 *     - `next/dynamic` without a `loading`: the list is still prerendered, and no Suspense boundary is added, so that a
 *       navigation keeps the page before on screen until the list is ready, where a boundary would show a blank.
 *     - Next's compiler announces the list's script in the page's HTML, which then loads with the others. It does so
 *       only for `next/dynamic` written without its extension, in a package it compiles: `withFigatellultimateNext`
 *       asks for that. Without the plugin, the list works once its script is asked for, a little later.
 *     - A condition of the package's `imports`, because Node cannot resolve `next/dynamic`: a site's tests, run outside
 *       Next, would fail on loading the kit. The condition is `module`, which bundlers announce and Node does not.
 *
 * Invariants, checked by the test each one names:
 *     - This module and `lists.ts` export the same names: `lazy-lists.test.ts`.
 *     - A list's page announces the list's script, and a post's page does not: the example's `verify.ts`.
 */
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

import type { NextArchiveListProps } from './archive-list.js';
import type { NextBlogFolderSectionsProps, NextBlogPostsProps } from './blog-views.js';
import type { NextSectionListProps } from './section-list.js';

/** `NextArchiveList`, in its own script. */
export const NextArchiveList: ComponentType<NextArchiveListProps> = dynamic(() =>
  import('./archive-list.js').then((module) => module.NextArchiveList),
);

/** `NextSectionList`, in its own script. */
export const NextSectionList: ComponentType<NextSectionListProps> = dynamic(() =>
  import('./section-list.js').then((module) => module.NextSectionList),
);

/** `NextBlogPosts`, in its own script. */
export const NextBlogPosts: ComponentType<NextBlogPostsProps> = dynamic(() =>
  import('./blog-views.js').then((module) => module.NextBlogPosts),
);

/** `NextBlogFolderSections`, in the same script as `NextBlogPosts`. */
export const NextBlogFolderSections: ComponentType<NextBlogFolderSectionsProps> = dynamic(() =>
  import('./blog-views.js').then((module) => module.NextBlogFolderSections),
);
