---
name: camera
description: Use this skill whenever framing or animating a camera, directing attention with a pan, orbit, lens change or zoom, or debugging clipping and handoffs between shots.
---

# Direct the camera

Write down what must be readable at each beat and what may leave the frame. For a book, start on the paragraph, reveal the grip, clear the rising corner, let light cross the gold while the reader sees the whole binding, then land on the destination line. Let the eye arrive before the important action. Give it time to read.

## Block the shot

- Separate object pose, target, camera position, projection and final crop. Anchor the target in stable local coordinates. Transform it through the current parent matrix, including mirroring. Following the bounding box of a curling page makes the lens pump.
- Pick the viewpoint that reveals depth. A shallow oblique view shows thickness, a near-normal view makes letters readable. Back away and narrow the field of view together to limit apparent height differences. For vertical span H at perpendicular distance d, start with vertical FOV = 2 atan(H / (2d)). For a centered rectangle use H = max(height, width / aspect). Include projected depth, roll and safe margins in the final check.
- Project critical points after updating matrices. Check near and far planes, corners, ribbon, moving extremities and the whole background at the widest angle. Sample between poses to size a smooth envelope. Keep the receiver beyond the crop even during a pan.

## Shape the rhythm

Use elapsed time and explicit beats. Start the retreat before the occluder rises. Delay the pan until it has room. Let one axis settle before the other. During a hold, preserve the subject and let a small orbit or moving light reveal the finish. Design the return around what the user needs next.

For a cubic Bézier with endpoints P0, P3 and controls P1, P2, endpoint velocities are 3(P1 − P0)/duration and 3(P3 − P2)/duration. Match these across cuts meant to flow. For rest at both ends use 3t² − 2t³. For a CSS timing curve solve x(u) = elapsed fraction before reading y(u). Plot screen displacement per frame. A smooth parameter can still accelerate sharply near the lens. Avoid easing the same clock twice.

## Stress the transitions

- Scrub in both directions. Sample just before and after each beat, at maximum lift and during the final blend. Compare screen position, scale and velocity of the focal point. Check cadence at low and high refresh rates and after a suspended tab.
- Try wide and tall crops, 25% zoom, high pixel density and repeated resize during lift, hold and landing. Recompute viewport, projection, texture density and visible detail from live measurements. Keep the clock and grip. Invalidate stale snapshots and any pending handoff.
- Interrupt, reverse and retarget from the current pose and velocity. Test missing images, late fonts, reduced motion and unavailable rendering. Keep the destination usable. For a DOM handoff compare the projected crop with the live element on consecutive frames through the fade. Verify focus, scroll, sound and cleanup.
- Report the worst frame, viewport and direction checked. Distinguish measured projection from visual judgment.
