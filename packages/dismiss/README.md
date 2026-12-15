# @figatellultimate/dismiss

Keeps a popup closed: after a tap on its own trigger, and once its page is left. Internal, bundled into @figatellultimate/facets, @figatellultimate/search and @figatellultimate/ui.

On a touch screen, a select closes when the tap is pressed and would open again when the tap is released as a click. React keeps a page hidden with its state under `<Activity>` (Next.js with Cache Components): a menu left open would be open again on the page’s return. The package is not published: the packages using it bundle it at build time.

```ts
import { tapToClose, within } from '@figatellultimate/dismiss';

const dismissal = tapToClose();

// On the popup's outside press: whether it landed on the trigger.
dismissal.pressedOutside(within({ x: event.clientX, y: event.clientY }, trigger.getBoundingClientRect()), performance.now());

// On the trigger's click: the closing tap's own click is cancelled.
if (dismissal.click(performance.now())) event.preventDefault();
```

In React, for a Radix root:

```tsx
import { usePopupState } from '@figatellultimate/dismiss/react';

const popup = usePopupState(props);

<Popover.Root {...props} {...popup} />;
```
