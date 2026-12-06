'use client';

/** Localized runtime error boundary delegating to `NextErrorPage` (labels provided by `siteKit.LocaleLayout`). */
import { NextErrorPage, type NextErrorPageProps } from '@figatellultimate/next16/kit';
import type { ReactNode } from 'react';

export default function LocaleError(props: NextErrorPageProps): ReactNode {
  return <NextErrorPage {...props} />;
}
