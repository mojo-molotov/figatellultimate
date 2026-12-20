# Real mobile device verification checklist

Lightweight manual verification steps to run before major releases on real mobile browsers alongside automated Playwright checks.

## Target viewports and browsers

- **iOS Safari** (small and standard iPhone widths, including dynamic address bar retraction).
- **Android Chrome** (standard phone width with software keyboard open on search/filter inputs).

## Checks

1. **Navigation & scroll restoration:** navigate between list, article, and back; verify scroll position resets cleanly on forward navigation and restores reliably on back navigation.
2. **Dynamic viewport height:** confirm sticky/fixed headers, drawers, and full-height interactive views stay stable when browser bars expand or retract.
3. **Horizontal overflow:** check dashboards, code blocks, tables, and long unbreakable URLs at narrow widths.
4. **Touch targets & drawers:** verify buttons, pagination controls, and mobile menus are easy to tap and trap/restore focus cleanly.
5. **Reduced motion & contrast:** verify legibility in both light and dark themes.
