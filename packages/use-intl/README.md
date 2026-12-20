# @figatellultimate/use-intl

The use-intl adapter of figatellultimate: translators typed by the generated messages, and messages precompiled for the browser.

A key that does not exist, or a missing ICU argument, is a type error.

## Installation

```sh
pnpm add @figatellultimate/use-intl use-intl
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { createTranslator } from '@figatellultimate/use-intl';

import { loadMessages } from '#figatellultimate/messages';

const t = createTranslator({ locale: 'fr', messages: await loadMessages('fr') });

t('ui.listing.total', { count: 3 }); // '3 articles'
```

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/use-intl` | `createTranslator` |
| `@figatellultimate/use-intl/react` | `useTranslations`, typed the same way |
| `@figatellultimate/use-intl/precompile` | Messages compiled on the server for the browser |
| `@figatellultimate/use-intl/format` | Formats a precompiled message in the browser, in a few hundred bytes (needs `icu-minify`) |

## License

MIT
