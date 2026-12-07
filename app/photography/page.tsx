import ArticleCollection from '../../components/article/ArticleCollection';
import { articleCollections, buildMetadata } from '../../utils/seo';

const collection = articleCollections.photography;
const description = 'Travel photography by Christopher Philp.';

export const metadata = buildMetadata({
  ...collection,
  description,
});

export default function Photography() {
  return <ArticleCollection collection={collection} description={description} />;
}
