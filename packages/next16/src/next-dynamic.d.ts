/** `next/dynamic`, which Next's compiler only recognizes without its extension and Node's resolution only finds with it. */
declare module 'next/dynamic' {
  import type dynamicModule from 'next/dynamic.js';

  const dynamic: typeof dynamicModule.default;

  export default dynamic;
}
