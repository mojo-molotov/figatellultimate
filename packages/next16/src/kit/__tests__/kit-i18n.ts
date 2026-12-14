// The kit tests' translator and message compiler: each gives its key back, so that a text shown is the key asked for.

export const testTranslator = (key: string): string => key;

export const testCompiler = <K extends string>(key: K): { readonly key: K; readonly message: string } => ({
  key,
  message: '',
});
