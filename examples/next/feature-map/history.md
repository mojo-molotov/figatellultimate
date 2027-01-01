# Mobile history / Historique mobile

## Sub-features

Back restores the source position after tapping a link or button. Forward returns to the destination.

Le retour rétablit la position après un appui sur un lien ou un bouton. Le bouton suivant retrouve la destination.

## How to get to it (user POV)

On / scroll to the footer link or last action button. Tap, go Back, then Forward.

Sur /, atteignez le lien du pied de page ou le dernier bouton. Touchez-le, revenez puis repartez.

## Driving it with example:browse

[Run / Exécuter](README.md#checks--contrôles) `example:browse` · Mobile scroll after links, history and anchors

## Gotchas

After resizing, check each browser separately. In both Chromium and WebKit, Back must restore the position at the click and Forward must restore the reading position on the destination page, each within two pixels.

Après redimensionnement, testez chaque navigateur séparément. Dans Chromium comme dans WebKit, le retour doit rétablir la position au clic et la navigation vers l’avant doit retrouver la position de lecture sur la page de destination, à deux pixels près dans les deux cas.
