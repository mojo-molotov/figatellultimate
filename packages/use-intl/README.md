# @figatellultimate/use-intl

Translate generated messages with typed keys and ICU arguments using use-intl.

TypeScript checks message keys and required arguments. Precompile messages to use the smaller browser formatter.

## Installation

```sh
pnpm add @figatellultimate/use-intl use-intl
```

Node.js 24 or later, ESM only.

## Usage

Run `figatellultimate build` to generate the message loader. This example uses the French listing message from the example site.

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
