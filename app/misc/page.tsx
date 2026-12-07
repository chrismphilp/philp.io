import ArticleCollection from '../../components/article/ArticleCollection';
import { articleCollections, buildMetadata } from '../../utils/seo';

const collection = articleCollections.misc;
const description =
  'Essays on books, science, ethics, family, film, and the non-technical side of philp.io.';

export const metadata = buildMetadata({
  title: 'Essays on books, science, ethics, film, and family',
  description,
  pathname: collection.pathname,
});

export default function Misc() {
  return (
    <ArticleCollection
      collection={collection}
      description={description}
      introduction="Writing on the things that sit outside the technical pile: books, science, family, ethics, and everything else."
    />
  );
}
