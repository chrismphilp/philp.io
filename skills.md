# Repository skills

## Pangram check before publishing

Check the final text whenever a new article or a revision to published prose goes live. This applies to files in `articles/` with `draft: false` or with the `draft` field omitted. For `draft: true`, run the check when the draft is ready to publish.

1. Use a Pangram report for the exact final text, or run a new check through the signed-in dashboard in Chrome or the Pangram MCP. Submit the reader-visible article body, including headings, link text and captions. Strip frontmatter, MDX markup and site navigation. [Pangram dashboard](https://www.pangram.com/dashboard) · [Pangram MCP](https://mcp.pangram.com/mcp)
2. Read the overall document verdict and the **Human** percentage. Pangram counts AI-assisted text separately. Record the reported human percentage as a number in `pangramHumanPercent` in the article’s frontmatter.
3. A `Human Written` verdict at `100` uses the standard fox tooltip. If Pangram reports `100` and qualifies the verdict because the text is short, copy the exact verdict into `pangramShortTextVerdict`, for example `Possibly human`. Remove an old qualification when it no longer applies. Scores below `100` leave the fox hidden. [Short-text example](articles/using-pangram.mdx)
4. If one route fails, try the other. If a score is still unavailable, clear any stale badge fields and report the outstanding check before publishing.
