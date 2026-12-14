# Article publishing

## Pangram check before publishing

Check the final text whenever a new article or a revision to published prose goes live. This applies to files in `articles/` with `draft: false` or with the `draft` field omitted. For `draft: true`, run the check when the draft is ready to publish.

1. Use a Pangram report for the exact final text, or run a new check through the signed-in dashboard in Chrome or the Pangram MCP. Submit the reader-visible article body, including headings, link text and captions. Strip frontmatter, MDX markup and site navigation. [Pangram dashboard](https://www.pangram.com/dashboard) · [Pangram MCP](https://mcp.pangram.com/mcp)
2. Read the document verdict and the **Human** percentage. For a 100% human result, including a qualified short-text result, save the **Share → Public link** URL as `pangramHistoryUrl` in that article’s frontmatter and check that it opens signed out. Record the SHA-256 of the trimmed MDX body without frontmatter alongside the URL as `pangramBodySha256`. If the confirmed report stays private, record that hash in `verifiedWithoutReport`. [Example](articles/using-pangram.mdx) · [Checks without public links](utils/mdxUtils.tsx)
3. The blog counts the article’s prose. Below 150 words the fox reads `100% likely human - short text`. At 150 words or more it reads `100% human written`. [Pangram’s short-text cutoff](https://www.pangram.com/research/model-card/pangram-4-1)
4. If one route fails, try the other. If the result is unavailable or the human percentage is below 100, clear any stale report URL or saved body hash and flag the outcome before publishing.
