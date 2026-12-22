---
'@figatellultimate/next16': minor
'@figatellultimate/site': minor
'@figatellultimate/themes': patch
---

The link preview of a post written by several authors leads to the posts of them all, `/blog?authors=ada&authors=leo`, instead of the first author's page: `oEmbedOf` takes an `authorsUrl`, `oembedRoute` an `authorsUrlOf`. A paginated blog's root now shows its posts, filtered and paginated, on phones too, when its address filters or sorts them; its folders otherwise. Folder pages opened with an unrelated parameter show their pagination again.
