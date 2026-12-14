import ArchivePosition from '../components/article/ArchivePosition';
import StructuredData from '../components/seo/StructuredData';
import ArticleList from '../components/article/ArticleList';
import { getPublishedPostMetadata } from '../utils/mdxUtils';
import { buildHomeSchema, buildMetadata } from '../utils/seo';

const homeDescription =
  'Essays and articles by Christopher Philp on software, science, ethics, language, books, and everyday life.';

export const metadata = buildMetadata({
  title: 'Essays on software, science, ethics, and books',
  description: homeDescription,
  pathname: '/',
});

export default function Homepage() {
  const posts = getPublishedPostMetadata();

  return (
    <section className="pb-16 relative">
      <StructuredData data={buildHomeSchema(posts)} />
      <ArchivePosition />

      <header className="mb-12 pt-6 md:pt-10 max-w-3xl">
        <p className="text-xs tracking-[0.3em] uppercase text-accent-dark mb-4">
          Recent Writing
        </p>
        <h1 className="text-4xl md:text-5xl font-light tracking-tight text-primary leading-tight">
          Essays on software, science, ethics, and the rest.
        </h1>
      </header>

      <div className="asymmetric-element">
        <ArticleList posts={posts} />
      </div>
    </section>
  );
}
