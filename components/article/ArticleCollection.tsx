import { getPublishedPostMetadata, sortPostsByDateDescending } from '../../utils/mdxUtils';
import {
  buildBreadcrumbSchema,
  buildCollectionBreadcrumbs,
  buildCollectionSchema,
  getCategoryCollection,
} from '../../utils/seo';
import BreadcrumbTrail from '../seo/BreadcrumbTrail';
import StructuredData from '../seo/StructuredData';
import ArticleList from './ArticleList';

type Props = {
  collection: ReturnType<typeof getCategoryCollection>;
  description: string;
  introduction?: string;
};

export default function ArticleCollection({ collection, description, introduction }: Props) {
  const { title, pathname } = collection;
  const breadcrumbs = buildCollectionBreadcrumbs(title, pathname);
  const posts = sortPostsByDateDescending(
    getPublishedPostMetadata().filter(
      (post) => getCategoryCollection(post.data.category).pathname === pathname,
    ),
  );

  return (
    <section className="pb-32 relative">
      <StructuredData data={buildBreadcrumbSchema(breadcrumbs)} />
      <StructuredData data={buildCollectionSchema({ title, description, pathname, posts })} />
      <header className="mb-12 pt-6 md:pt-10 max-w-3xl">
        <BreadcrumbTrail items={breadcrumbs} />
        <h1 className="text-4xl md:text-5xl font-light tracking-tight text-primary leading-tight">
          {title}
        </h1>
        {introduction && (
          <p className="mt-4 text-base md:text-lg text-secondary leading-relaxed">
            {introduction}
          </p>
        )}
      </header>
      <div className="asymmetric-element">
        <ArticleList posts={posts} />
      </div>
    </section>
  );
}
