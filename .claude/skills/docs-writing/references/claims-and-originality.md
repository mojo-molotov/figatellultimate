# Check claims and originality

Use this review when planning an article, before publishing it and when translating or updating a passage. Keep working notes with the draft. Put attribution and material limits where readers encounter the claim.

## Build a record of the evidence

1. Start with the reader’s question. Apply the [source selection rubric](editorial-sources.md) before choosing evidence. Read the underlying source. A search snippet, generated summary or citation in a different article is a lead.
2. Split a sentence into separately checkable claims. For each, record the draft location, exact claim, author or organization, URL or repository path, date or revision, and the supporting section, table, test or passage. Include the population, units and conditions for figures. Record the calculation for derived numbers.
3. Choose a disposition for each claim. **Supported** means the cited material establishes the wording. **Qualify** means the evidence supports a narrower claim. Write that version and check it again. **Evidence needed** means the claim stays out of publishable copy. Record what would resolve it for the reviewer. Describe an inference as an inference and explain the reasoning.
4. Open each final citation and check that it supports the adjacent sentence. Attribute an idea even after paraphrasing it. Mark direct quotations, preserve their context and identify translated quotes. Never invent or complete missing titles, authors, URLs, dates, quotations or page numbers. Remove unsupported claims and their orphaned citations.

If sources conflict, compare dates, methods and scope. Explain material disagreements or leave the conclusion open. An unavailable source can be replaced only after reading an equivalent source and checking the claim again.

## Compose independently

Draft an outline from the reader’s decisions and the facts in the notes. Close the source prose, choose an example from the intended reader’s situation and write the explanation. Keep required command names, factual terms and necessary step order accurate.

From the repository root, compare each draft passage with the source excerpt it draws on. Use local plain text files outside the checkout for both, substituting their paths in this command.

```sh
node .claude/skills/backlog-authoring/scripts/similarity-check.mts --draft draft.txt --source source.txt
```

The check prints `FLAGGED` and exits 1 when the source contains at least a quarter of the draft’s distinct five-word sequences. Inspect the matches, account for necessary terms and attributed quotations, then rewrite copied prose and rerun the check. A command error leaves the review incomplete. Even an `OK` can miss a short phrase, a translation or a borrowed outline.

Compare the finished draft with each source, including sources in another language. Check the sequence of headings, transitions, examples, unusual analogies and distinctive phrases. Flag a matching progression of ideas or an unusual shared example even if the words differ. A synonym swap or literal translation leaves the problem in place.

Record the affected draft passage and source section. Rebuild the passage from the underlying evidence with a different example or organizing question. If the original words are essential, use a short attributed quotation where permitted. Check the license and any required credit before reusing text, code or illustrations. Omit material when permission is unclear. Compare again before removing the flag.

## Practice cases

| Draft or observation | Review decision |
| --- | --- |
| “Adding context improves every search.” The [local experiment](local-search-context.md#results) found one change from third to second place. | **Qualify.** “For the French query ‘Options du blog’, the blog guide moved from third to second. The first result stayed the same.” Keep the link by the claim. |
| A draft credits a customer with a quote and links to a product overview that contains no interview. | **Evidence needed.** Remove the quote. Request the interview record and permission to publish the attributed wording. |
| A tutorial repeats another author’s opening anecdote, unusual analogy and three headings in translation. | **Rewrite.** Identify the shared passages in review notes. Start with the reader’s failing example, explain the fix and show how to verify it. Credit the source for any borrowed insight. |
| Two migration guides use the same required command sequence. | **Keep the sequence** after testing it against the applicable version. Write the explanation and recovery example independently. |
