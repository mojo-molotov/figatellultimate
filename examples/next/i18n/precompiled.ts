/** Precompiled message loader and key-typed compiler shared by `i18n/request.ts` and `lib/routes.ts`. */
import { createPrecompiled } from '@figatellultimate/use-intl/precompile';

import { loadMessages } from '#figatellultimate/messages';

export const { precompiledMessages, requestMessages, compiledFor } = createPrecompiled(loadMessages);
