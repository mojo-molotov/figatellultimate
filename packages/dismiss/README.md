# @figatellultimate/dismiss

Keeps a popup closed after a tap on its own trigger. Internal, bundled into @figatellultimate/facets and @figatellultimate/search.

On a touch screen, a select closes when the tap is pressed and would open again when the tap is released as a click. The package is not published: the two packages using it bundle it at build time.

```ts
import { tapToClose, within } from '@figatellultimate/dismiss';

const dismissal = tapToClose();

// On the popup's outside press: whether it landed on the trigger.
dismissal.pressedOutside(within({ x: event.clientX, y: event.clientY }, trigger.getBoundingClientRect()), performance.now());

// On the trigger's click: the closing tap's own click is cancelled.
if (dismissal.click(performance.now())) event.preventDefault();
```
