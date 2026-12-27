# Diagnosing depth and motion

Use the symptom to choose a small experiment. These examples apply to a CSS transform, a canvas or a 3D renderer. They can be used with a timeline scrubber, a browser recording or a few instrumented frames.

| Symptom | Isolate one variable | What would distinguish the causes? |
| --- | --- | --- |
| An object slides away from its support | Freeze the camera and mark the attachment point on both pieces | Separation in world coordinates suggests different pivots or deformation. If only a screen overlay drifts, check projection, viewport origin and pixel ratio. |
| A solid object looks paper thin | Inspect its silhouette almost edge-on against a contrasting background | A border painted on a face shrinks with that face. A physical side becomes visible and occludes what lies behind it. |
| The reverse reads backward | Temporarily mark each side with a different letter and an arrow | Compare the source texture, the mesh from each side and the final composite. Locate the first unintended reflection before changing UVs or winding. |
| A turn looks weightless | Hold the viewpoint still and compare the driven point with the free edge during acceleration and release | A rigid part should preserve distances. A flexible part can lag and settle. More bend everywhere can hide which part is being held. |
| A single frame flashes | Compare the last rendered frame with the first live frame in the affected region | Check duplicate layers, stale textures, transparency, scroll position and subpixel alignment. If the artifact is visible only in a recording, check capture order and timestamps. |
| Motion changes with refresh rate | Compare the same elapsed time at two frame rates and after a long frame | Look for a per-frame increment or a spring that overshoots with a large time step. A simulated clock checks the model. A device trace checks delivery. |

## Compose a still

- **Hierarchy.** Put the real title, longest label, primary action and one representative graphic in place first. Look at a thumbnail, then at reading size. If a decorative glow or badge wins attention, reduce its area or contrast before increasing the title. Remove each decoration in turn. Keep it when it clarifies grouping, depth, identity or state.
- **Spacing.** Mark shared edges and baselines on a temporary capture. Compare the gap inside a group with the gap to its neighbor. Check actual ink bounds as well as layout boxes. Transparent padding in an icon can make equal boxes look unequal. Fix a shared asset or alignment rule at its source. Verify the opposite edge and a second label before accepting an optical offset.
- **Shape and light.** Read the silhouette at the smallest size. Decide what overlaps, what touches and where the light comes from. Contact shadows stay attached. Larger separation softens the shadow. In perspective, check parallel edges against the same vanishing point. Inspect gradients against both backgrounds for halos and seams. Remove temporary guides before judging.
- **Type and color.** Check actual loaded fonts, weight, line lengths and wraps. Try accents, a long translation, numbers, a missing image and a multi-code-point emoji. Compare light, dark and forced colors. Hide color temporarily to see whether labels and shapes still convey state. Test contrast separately.
- **Interaction.** Try keyboard focus, touch and pointer on the visible mark after resizing. Include a short window, enlarged text and one pixel on each side of a layout change. Verify nearby controls and the empty state too.

## Check the handoff

Write down the intended destination first. A normal article link may start at the top. A fragment targets its heading. History may restore a previous position. A selected item in a panel may require scrolling only that panel. Record who owns each scroll offset.

1. Compare live content, the temporary copy, the rasterized texture and the projected result separately. Use the same landmarks in CSS pixels. Record viewport, panel edges, scroll offsets, device pixel ratio, image crop and camera pose. Convert buffer pixels to CSS pixels once. A centered texture can still be wrong inside an offset panel.
2. Keep the current gesture alive through reflow. Measure the new visible region after sticky bars and side panels move. Update aspect, buffer and projection together. Keep the physical proportions of the object. Pair each asynchronous image with the route, layout and crop that produced it. Ignore obsolete results, including an old request for the same route.
3. Drive scroll, framing and scale from one elapsed clock. For a diagonal approach, draw the start, two control points and end in the same coordinate system. Offset the controls from the straight line to bend the path. Ease time separately. Inspect the whole arc for exposed edges, reversals and abrupt speed changes.
4. Before fading, read back the actual scroll, projected landmark, visible bounds and current image. Check again on the next rendered frame and through the fade. A new resize or late font can invalidate a previous match. Restore opacity, retarget from the current pose and repeat. Use a tolerance tied to display rounding. On failure release locks and show the live destination.
5. Interrupt twice. Change zoom during the longest jump and again just as the first blend starts. Reverse direction, then try a short move, a deep link and Back. Test a delayed image and reduced motion. Report separately which tests changed CSS dimensions, pixel density, native browser zoom or pinch scale.

## Pooled meshes and depth offsets

- Initialize lazily pooled meshes hidden (`visible = false`) and only attach sub-meshes used by their role, so first-activation frames cannot flash default unit geometry at `z = 0`.
- When coplanar or near-coplanar layers converge in Z at transition start or end, assign a strict monotonic `polygonOffset` hierarchy across every layer from front to back rather than offsetting only one layer.
- Verify real-GPU captures on first-activation frames, final settling frames, and 1:1 seam crops in both light and dark themes — mid-motion stills alone miss 1–2 frame flashes.

## A useful handoff

Write down the starting state, gesture, expected relationship, first discrepancy and evidence. Include the build, viewport, input and rendering mode when they affect reproduction. A short sequence of ordered stills can explain occlusion. Playback at normal speed helps judge pacing. A static image alone cannot establish either smoothness or sound sync.

Example: “During the return, the logo reads correctly in the texture and backward in the final frame. Reproduce in the reverse direction at the midpoint. The next check is the parent transform.” This gives another reviewer a concrete hypothesis even if they use different tools.

Keep temporary labels, debug cameras and deterministic seeds local to the investigation. Compare again with the production materials, normal timing and unforced inputs.
