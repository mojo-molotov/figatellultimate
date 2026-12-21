/** Extract visible issue text before identifying headings and acceptance criteria. */
export function withoutIssueComments(body: string): string {
  const parts: string[] = [];
  let cursor = 0;

  // Keep the text on each side separate so removing a comment cannot create a heading or another delimiter.
  for (;;) {
    const start = body.indexOf('<!--', cursor);

    if (start === -1) {
      parts.push(body.slice(cursor));
      break;
    }

    parts.push(body.slice(cursor, start));
    const end = body.indexOf('-->', start + 4);

    if (end === -1) break;

    cursor = end + 3;
  }

  return parts.join(' ');
}
