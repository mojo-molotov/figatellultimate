/** Match examples/next/components/layout/github-icon.tsx in standalone reports without loading React. */
export const REPORT_GITHUB_LINK = `<a class="report-github" href="https://github.com/mojo-molotov/figatellultimate" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.53.1.72-.23.72-.5 0-.25-.01-1.08-.01-1.95-2.92.63-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.53-1.17-1.53-.95-.65.07-.64.07-.64 1.05.07 1.61 1.08 1.61 1.08.94 1.6 2.46 1.14 3.06.87.09-.68.37-1.14.67-1.4-2.33-.26-4.78-1.17-4.78-5.19 0-1.15.41-2.08 1.08-2.82-.11-.26-.47-1.33.1-2.78 0 0 .88-.28 2.89 1.08a10.1 10.1 0 0 1 5.26 0c2.01-1.36 2.89-1.08 2.89-1.08.57 1.45.21 2.52.1 2.78.67.74 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.71.97.71 1.95 0 1.41-.01 2.55-.01 2.9 0 .28.19.61.72.5A10.51 10.51 0 0 0 22.5 12C22.5 6.2 17.8 1.5 12 1.5Z" /></svg>
</a>`;

export const REPORT_FOOTER_STYLE = `
footer{display:flex;align-items:center;justify-content:space-between;gap:12px;color:var(--muted)}
.report-github{display:inline-flex;flex:none;align-items:center;justify-content:center;width:40px;height:40px;color:inherit}
.report-github:hover,.report-github:focus-visible{color:var(--accent,var(--link))}
`;
