/**
 * React's `act` environment, set once for every test. It is on in happy-dom and Node, where the tests wrap their
 * updates in `act()` as Testing Library does. It is off in a real browser, where scrolling, transitions and images
 * update the page outside any `act()` and React would warn at each one, hundreds of times a run. Set in the scenario
 * and browser configurations, never by a test file.
 */
// Read through globalThis: the tooling is typed for Node, without the DOM's globals.
const browserNavigator: unknown = Reflect.get(globalThis, 'navigator');

const userAgent: unknown =
  typeof browserNavigator === 'object' && browserNavigator !== null
    ? Reflect.get(browserNavigator, 'userAgent')
    : undefined;

// eslint-disable-next-line no-restricted-syntax -- this setup runs in Node, happy-dom and real browsers, and tells them apart.
const inRealBrowser = 'window' in globalThis && typeof userAgent === 'string' && !userAgent.includes('HappyDOM');

Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', !inRealBrowser);
