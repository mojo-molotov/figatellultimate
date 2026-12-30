---
"@figatellultimate/core": patch
"@figatellultimate/content-collections": patch
"@figatellultimate/cli": patch
---

Warn about missing anchors in links within a page and between content pages. The check reads literal JSX links and accepts named anchors and IDs that contain percent escapes. The build suggests nearby IDs and skips pages whose anchors depend on component output.
