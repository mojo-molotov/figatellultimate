/** External GitHub users, once in first-seen order. Bot logins and arbitrary Markdown are not handles. */
export function externalHandles(logins: readonly string[]): string[] {
  const handles = new Map<string, string>();

  for (const login of logins) {
    const key = login.toLowerCase();

    if (key !== 'mojo-molotov' && /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(login) && !handles.has(key))
      handles.set(key, `@${login}`);
  }

  return [...handles.values()];
}

/** Only Git-parsed trailer lines qualify. A mention in commit prose does not confer credit. */
export function creditedHandles(trailers: string): string[] {
  return externalHandles(
    trailers.split(/\r?\n/).flatMap((line) => {
      const match = /^(?:Reviewed|Suggested|Reported)-by:\s+@(\S+)\s*$/i.exec(line);

      return match?.[1] ?? [];
    }),
  );
}
