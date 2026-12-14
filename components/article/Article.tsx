import type { ArticleData } from '../types';
import { formatDate } from '../../utils/dateUtils';
import type { BreadcrumbItem } from '../../utils/seo';
import BreadcrumbTrail from '../seo/BreadcrumbTrail';
import ArticleNavigation, { type ArticleNavItem } from './ArticleNavigation';
import PangramBadge from './PangramBadge';

type ArticleProps = {
  frontMatter: ArticleData & { slug: string };
  breadcrumbs: BreadcrumbItem[];
  children: React.ReactNode;
  previousPost?: ArticleNavItem | null;
  nextPost?: ArticleNavItem | null;
};

const Article = ({
  frontMatter,
  breadcrumbs,
  children,
  previousPost,
  nextPost,
}: ArticleProps) => {
  return (
    <div className="article-shell w-full pt-4">
      <div className="article-shell-inner mx-auto flex w-full flex-col md:items-center md:pt-6 lg:items-start">
        {/* LHS Metadata Column */}
        <aside className="hidden lg:sticky lg:top-24 lg:mb-0 lg:block lg:w-40 lg:flex-shrink-0">
          <div className="border-r-[1.5px] border-accent-subtle/60 py-1 pr-6 text-right">
            <time
              dateTime={frontMatter.published}
              className="block text-sm text-secondary font-light tracking-[0.2em] uppercase"
            >
              {formatDate(frontMatter.published)}
            </time>
            {frontMatter.category && (
              <span className="mt-2 block text-[10px] font-medium tracking-widest text-secondary uppercase">
                {frontMatter.category}
              </span>
            )}
            <span className="mt-4 block text-xs tracking-widest text-secondary uppercase">
              {frontMatter.readingLabel}
            </span>
          </div>
        </aside>

        {/* Main Content */}
        <article className="prose dark:prose-invert w-full min-w-0 max-w-full text-sm sm:max-w-[65ch] sm:text-base md:prose-lg md:max-w-[75ch] lg:prose-xl lg:max-w-none">
          <header className="mb-10 border-b border-accent-subtle pb-8 not-prose">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-y-4 [&>nav]:mb-0 sm:[&>nav]:col-span-full">
              <BreadcrumbTrail items={breadcrumbs} />
              <h1 className="col-span-full row-start-2 min-w-0 wrap-anywhere text-4xl sm:col-span-1 md:text-5xl font-light tracking-tight text-primary leading-tight">
                {frontMatter.title}
              </h1>
              {frontMatter.pangramVerified && (
                <PangramBadge
                  wordCount={frontMatter.wordCount}
                  historyUrl={frontMatter.pangramHistoryUrl}
                />
              )}
            </div>
            <div className="mt-3 text-sm tracking-wide text-secondary lg:hidden">
              <time dateTime={frontMatter.published}>{formatDate(frontMatter.published)}</time>
              {' — '}
              {frontMatter.readingLabel}
            </div>
            {frontMatter.description && (
              <p className="mt-4 w-full max-w-full text-base text-secondary leading-relaxed md:max-w-3xl md:text-lg">
                {frontMatter.description}
              </p>
            )}
          </header>
          <section className="text-justify [&>*:first-child]:mt-0">{children}</section>

          <ArticleNavigation
            currentPostSlug={frontMatter.slug}
            previousPost={previousPost}
            nextPost={nextPost}
          />
        </article>

        <div className="hidden lg:block lg:w-40 lg:flex-shrink-0" aria-hidden="true" />
      </div>
    </div>
  );
};

export default Article;
