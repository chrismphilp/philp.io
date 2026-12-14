import type { MetadataRoute } from 'next';
import { getPublishedPosts, postSlugFromPath, type PostMeta } from '../utils/mdxUtils';
import {
  articleCollections,
  buildAbsoluteUrl,
  getCategoryCollection,
  siteConfig,
} from '../utils/seo';

export const dynamic = 'force-static';

function latestChange(posts: PostMeta[]) {
  return posts.reduce<string | undefined>(
    (latest, { data }) => (!latest || data.lastModified > latest ? data.lastModified : latest),
    undefined,
  );
}

export default function sitemap(): MetadataRoute.Sitemap {
  const publishedPosts = getPublishedPosts();

  return [
    {
      url: buildAbsoluteUrl('/'),
      lastModified: latestChange(publishedPosts),
      changeFrequency: 'daily',
      images: [buildAbsoluteUrl(siteConfig.socialImage.url)],
      priority: 1,
    },
    ...Object.values(articleCollections).map(({ pathname }) => ({
      url: buildAbsoluteUrl(pathname),
      lastModified: latestChange(
        publishedPosts.filter(
          (post) => getCategoryCollection(post.data.category).pathname === pathname,
        ),
      ),
      changeFrequency: 'weekly' as const,
      images: [buildAbsoluteUrl(siteConfig.socialImage.url)],
      priority: 0.8,
    })),
    ...publishedPosts.map((post) => {
      const images = [
        ...new Set(
          post.images.filter((src) => !src.startsWith('data:')).map(buildAbsoluteUrl),
        ),
      ];

      return {
        url: buildAbsoluteUrl(`/articles/${postSlugFromPath(post.filePath)}`),
        lastModified: post.data.lastModified,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
        ...(images.length ? { images } : {}),
      };
    }),
  ];
}
