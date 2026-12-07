import ArticleCollection from '../../components/article/ArticleCollection';
import { articleCollections, buildMetadata } from '../../utils/seo';

const collection = articleCollections.tech;
const description =
  'Technical writing on TypeScript, Next.js, Rust, Git, and practical software engineering.';

export const metadata = buildMetadata({
  title: 'Technical essays on TypeScript, Next.js, Rust, and Git',
  description,
  pathname: collection.pathname,
});

export default function Tech() {
  return (
    <ArticleCollection
      collection={collection}
      description={description}
      introduction="Notes on software engineering, front-end architecture, tooling, and the odd language feature worth keeping."
    />
  );
}
