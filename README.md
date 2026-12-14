# Blog

[philp.io](https://philp.io) is a blog about software development, and other topics.

## Development and builds

Use Node 22.14.0 from `.nvmrc` (`nvm use`), a newer Node 22 release, or Node 24. Install the locked dependencies and start the development server:

```sh
npm ci
npm run dev
```

Run `npm run lint` before submitting changes. Use `npm run build` for a complete static export. The `static` and `build:cloudflare` scripts both call that command. It checks public photos for GPS coordinates, runs Next.js with webpack to generate the service worker, generates optimised images and checks the exported assets and precache entries. Cloudflare Pages publishes `out`.

Article navigation also caches the HTML of visited pages for offline reading. Photos are cached on demand. To check this locally, run `npm start` after building, open an article through an archive card, then reopen its URL offline in another tab.

## Article metadata

Every article and draft requires both `published` and `updated` as quoted ISO dates. Set both to the original publication date. When revising an article, change only `updated` to the revision date. The archive stays in publication order. The sitemap uses the latest revision for each collection. Photo-only articles show a photo count in place of a reading estimate.

Each static build worker indexes published posts once. Development uses a request-scoped index so changes appear on refresh. See [the publishing instructions](AGENTS.md) for recording Pangram results. Editing the body hides the badge until its verification is renewed.

## Scroll restoration

Home, Tech, Photography, and Misc render their complete article lists immediately. The archive is small and its metadata is already available at build time. Revealing ten cards at a time used to truncate the page during Back navigation: the browser clamped the saved position to the shorter list before the remaining cards appeared. Keep the full list height available so native Back, Forward, and reload restoration can work at every viewport size. Article links still disable prefetching, so displaying the archive does not download every article.

The article footer's “All writing” link points to `/#post-<slug>`, targeting the current article's card in the complete Home archive. After the jump, `ArchivePosition` removes the fragment from that history entry so Chrome restores the reader's later scroll position on Back. Test by following “All writing”, scrolling to a different post, opening it and pressing Back.

## Header navigation

Collection links come from `articleCollections` in `utils/seo.ts`. Add other page links inside `Navigation` in `components/header/Navigation.tsx`. Add header controls as children of `HeaderActions` in `components/header/Header.tsx`; `HeaderActionLink` and `HeaderActionButton` provide consistent styling, accessible labels, and native link/button behavior. The parent layouts use gaps and wrapping, so adding an item does not require changing neighboring items or calculating widths.

Put state and event handlers for an interactive control in its own client component, then render that component inside `HeaderActions`. Keep a control's initial markup stable across server rendering and hydration. `ThemeToggle` is the client component responsible for theme state; CSS selects its visible icon from the document's theme class, so its markup is present before JavaScript loads.

## Article images

Store each article's images in `public/articles/images/<article-slug>/`, matching the filename in `articles/` without `.mdx`. Reference them with absolute public URLs such as `![Tram](/articles/images/top-of-the-film-reel/tram.jpg)`. The sitemap links directly to these originals. Remove GPS metadata before committing photos and run `node scripts/check-photo-gps.mjs` to verify. The build creates the generated variants and service worker locally.

## Dependency maintenance

`.npmrc` enables `strict-peer-deps` so incompatible dependency combinations fail installation. Keep `package-lock.json` committed and use `npm ci` for repeatable builds. The unused `react-ga`, `react-markdown`, `rehype-shiki`, `autoprefixer`, and `@types/minimatch` packages have been removed, along with the obsolete `vscode-textmate` resolution.

The dependency upgrade retains these compatibility constraints:

| Package | Version | Reason |
| --- | --- | --- |
| TypeScript | 6.0.3 | `@typescript-eslint/typescript-estree` 8.71.1 requires TypeScript below 6.1.0. |
| ESLint | 9.39.5 | `eslint-plugin-react` 7.37.5 supports ESLint through the `^9.7` range, excluding ESLint 10. |
| `@types/node` | 22.20.5 | Types match the Node 22 deployment baseline in `.nvmrc`. |
| Linux native packages | Match their parent packages | SWC follows Next.js, Oxide follows Tailwind, and Sharp follows `sharp`. Lightning CSS stays at 1.32.0 because Tailwind 4.3.3 requires that version. |
| `tar` under `@vercel/container` | 7.5.22 | A scoped override supplies security fixes while Vercel 63.1.2's container dependency pins 7.5.11. Remove the override when the upstream dependency includes the fixes. |
| `serialize-javascript` under `@rollup/plugin-terser` | 7.1.5 | Workbox uses a plugin release that still requests 6.x. |
| `postcss-selector-parser` under `@tailwindcss/typography` | 6.1.6 | Typography pins 6.0.10. Remove the override when the plugin includes the fixes. |

Recheck these constraints when upgrading their parent packages. Validate with a clean install, lint, and the full Cloudflare build, then wait for the PR's Cloudflare check to succeed before treating the upgrade as deployment-ready.

## Tailwind sources

Tailwind scans the application, components, and offline-page TypeScript files. Article code fences are examples, so their class names must not generate production CSS. If an MDX article adds rendered JSX with utility classes, explicitly register those classes or that source in `styles/globals.css`.
