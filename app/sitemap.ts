import type { MetadataRoute } from 'next';
import { getPosts, sortPostsByDateDescending } from '../utils/mdxUtils';
import {
  articleCollections,
  buildAbsoluteUrl,
  getCategoryCollection,
  siteConfig,
} from '../utils/seo';

export const dynamic = 'force-static';

const markdownImagePattern = /!\[[^\]]*]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g;
const htmlImagePattern = /<img[^>]+src=["']([^"']+)["'][^>]*>/g;

const extractImageUrls = (content: string) => {
  const imageUrls = new Set<string>();

  for (const match of content.matchAll(markdownImagePattern)) {
    const src = match[1];

    if (!src || src.startsWith('data:')) {
      continue;
    }

    imageUrls.add(buildAbsoluteUrl(src));
  }

  for (const match of content.matchAll(htmlImagePattern)) {
    const src = match[1];

    if (!src || src.startsWith('data:')) {
      continue;
    }

    imageUrls.add(buildAbsoluteUrl(src));
  }

  return [...imageUrls];
};

export default function sitemap(): MetadataRoute.Sitemap {
  const publishedPosts = sortPostsByDateDescending(
    getPosts().filter((post) => !post.data.draft),
  );

  return [
    {
      url: buildAbsoluteUrl('/'),
      lastModified: publishedPosts[0]?.data.lastModified,
      changeFrequency: 'daily',
      images: [buildAbsoluteUrl(siteConfig.socialImage.url)],
      priority: 1,
    },
    ...Object.values(articleCollections).map(({ pathname }) => ({
      url: buildAbsoluteUrl(pathname),
      lastModified: publishedPosts.find(
        (post) => getCategoryCollection(post.data.category).pathname === pathname,
      )?.data.lastModified,
      changeFrequency: 'weekly' as const,
      images: [buildAbsoluteUrl(siteConfig.socialImage.url)],
      priority: 0.8,
    })),
    ...publishedPosts.map((post) => {
      const images = extractImageUrls(post.content);

      return {
        url: buildAbsoluteUrl(`/articles/${post.filePath.replace(/\.mdx?$/, '')}`),
        lastModified: post.data.lastModified,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
        ...(images.length ? { images } : {}),
      };
    }),
  ];
}
