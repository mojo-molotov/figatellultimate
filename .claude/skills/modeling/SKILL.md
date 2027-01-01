---
name: modeling
description: Use this skill whenever depicting a physical object in 2D, isometric or 3D views, choosing materials or simulating how it is made, held, lit and deformed.
---

# Modeling a physical object

Start with the action the viewer should believe. For a book closing under a thumb, sketch a section through the hinge before drawing the cover. For a still icon, choose the moment and the smallest size at which the action must read.

## Research the craft

- Find complementary evidence. Compare a maker’s process or conservation diagram with photographs of the same kind of object from front, back, end and grazing angles. Look for an open or partly assembled example. Follow adjacent vocabulary, including the names artisans use in their own language. Record sources, visible facts and inferred dimensions separately.
- Follow leather into leatherwork, skiving, folded edges, saddle stitching, blind tooling and gilding. Locate where a skin wraps a rigid core and where it must flex. Follow wood into cabinetmaking, board thickness, joinery, end grain and saw direction. Compare wax, varnish and resin under a moving highlight. Grain should continue along a board and change at a cut.
- Research decoration as its own subject. Trace a symbol to its historical context, verify a formula and its hypotheses, check the script and reading direction. Choose a motif with a reason to be there. Translate observations into original geometry and marks.

## Assemble it in fabrication order

1. Pick a unit and a shared origin. Draw the load-bearing parts, then fasteners, skins, edge treatments and tooling. Give each part a thickness, attachment, range of motion and exposed faces. Derive matching dimensions and seams from shared points. Check the silhouette with decoration switched off.
2. Trace the force from finger, grip or tool to the support. Mark where friction holds, where a joint rotates, where fibers resist stretch and where slack collects. Move a rigid part as a unit. Bend a sheet by integrating its tangent over fixed lengths. Release the grip and let gravity, damping and collision settle the free end. Try the opposite hand.
3. Put detail where it lives. A relief that changes the silhouette needs depth. A stamp can use a height field. Use one scale for a die, its fasteners and the central art. Extend borders, repeat stitches and add complete secondary motifs only where measured clearance permits. Keep grain stable between frames.
4. Place a light and a receiving surface. Check contact shadows under weight, softer cast shadows as parts lift, occlusion inside joints and the different highlight widths of metal, polished wood and rough leather. Rotate the light separately to detect baked highlights.

## Prove the construction

In 2D, project the same section and anchors onto layers. Use parallel axes for isometry, draw returns at exposed edges and switch occlusion when parts cross. In 3D, orbit below and behind the object. Inspect the middle of the action edge-on. Look for daylight through a seam, intersecting solids, a mirrored inscription or a floating hand. Compare paired lengths in object space before judging perspective. Repeat at minimum and maximum zoom, changing zoom both ways mid-action. Report which views were inspected and which dimensions remain estimates.

### Check seams and transferred deformation

When a fix stabilizes one dimension or seam, ask where the displacement went and remeasure neighboring rigid parts, exposed overhangs, hidden undersides, and support contact in object coordinates, across both directions, the mid-action pose, and mesh handoffs.

- **Centered hinges and `C¹` seams**: center attached parts on their hinge/spine, distinguish a narrow inner crease from a rolling outer spine, and bridge rigid neighbors with zero-slope (`C¹`) tangent profiles (`smooth` / `sin²`) plus matched grain and specular so seams never read as flat rectangular bands or shift brightness in motion.
- **Screen-matched scale**: check proportions against the actual object rendered on screen (not a separate export with a different count), and label any deliberate exaggeration.
- **Material-derived edges**: derive secondary physical surfaces (cut edges, overhangs, undersides) from a theme-aware material palette in both light and dark themes; never repurpose UI accent CSS tokens for physical edges or rims.
