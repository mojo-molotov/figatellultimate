# @figatellultimate/codegen

Generate typed TypeScript modules from analyzed figatellultimate content.

The CLI runs this step during `figatellultimate build`. Use `emit` directly to control where the build writes collection getters, URLs and navigation.

## Installation

```sh
pnpm add -D @figatellultimate/codegen
```

Node.js 24 or later, ESM only.

## Usage

Install the example’s file writer with `pnpm add -D @figatellultimate/fs-node`. Set `outputDirectory` to the generated module directory.

```ts
import { emit } from '@figatellultimate/codegen';
import { createNodeFileWriter } from '@figatellultimate/fs-node';

// `config` is the project's configuration, `assembly` what `loadContent` of @figatellultimate/core returned.
const result = await createNodeFileWriter(outputDirectory).commit(emit({ config, assembly, outputDirectory }));
```

## License

MIT
