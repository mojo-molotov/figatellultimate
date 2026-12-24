# Real mobile device verification checklist

Lightweight manual verification steps to run before major releases on real mobile browsers alongside automated Playwright checks.

## On a simulated iPhone

On a Mac with Xcode, one command reads the site in iOS Safari as a person does: one swipe to the end of a page, a tap on what comes next, in both layouts and the dark theme. It checks that each page opens at its top, and says what to install when something is missing.

```sh
pnpm --filter figatellultimate-example-next example:build
(cd examples/next && pnpm exec next start)   # in another terminal
pnpm iphone:check
```

It refuses a server on this machine that serves another build than this checkout's. `--site <url>` reads another site, `--look Plein+Clair` another look, `--steps 15` walks longer. The walk is drawn at random: `--seed <number>`, printed with each result, plays the same one again. Leave the simulator alone meanwhile, a click in it counts as a touch.

## On a real phone

Brave and Chrome have no version for the simulator. When a fault shows on a phone only, with the same site running:

```sh
pnpm iphone:record
```

Open the address it prints on the phone, on the same Wi-Fi, and reproduce the fault. Ctrl+C then says where each page opened, and which ones the browser moved afterwards. Nothing is installed on the phone, and no cable is needed. It records scrolling, touches and the pages' addresses, on this Mac only (`.tmp/iphone-recordings/`). Anyone on the same Wi-Fi can open the address while it runs: it closes by itself after 30 minutes (`--minutes`).

## Target viewports and browsers

- **iOS Safari** (small and standard iPhone widths, including dynamic address bar retraction).
- **Android Chrome** (standard phone width with software keyboard open on search/filter inputs).

## Checks

1. **Navigation & scroll restoration:** navigate between list, article, and back; verify scroll position resets cleanly on forward navigation and restores reliably on back navigation.
2. **Dynamic viewport height:** confirm sticky/fixed headers, drawers, and full-height interactive views stay stable when browser bars expand or retract.
3. **Horizontal overflow:** check dashboards, code blocks, tables, and long unbreakable URLs at narrow widths.
4. **Touch targets & drawers:** verify buttons, pagination controls, and mobile menus are easy to tap and trap/restore focus cleanly.
5. **Reduced motion & contrast:** verify legibility in both light and dark themes.
