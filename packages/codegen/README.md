# @figatellultimate/codegen

The code generator of figatellultimate: turns the analyzed content into the typed modules of .figatellultimate/.

The modules hold the collection getters, the URLs, the navigation, the taxonomies and the messages' types. `figatellultimate build` runs it; a project calls it directly only to drive the generation itself.

## Installation

```sh
pnpm add -D @figatellultimate/codegen
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { emit } from '@figatellultimate/codegen';
import { createNodeFileWriter } from '@figatellultimate/fs-node';

// `config` is the project's configuration, `assembly` what `loadContent` of @figatellultimate/core returned.
const result = await createNodeFileWriter(outputDirectory).commit(emit({ config, assembly, outputDirectory }));
```

## License

MIT
