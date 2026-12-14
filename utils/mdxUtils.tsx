import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { cache } from 'react';
import { z } from 'zod';
import { ArticleData, ArticleType } from '../components/types';
import { articleStats } from './articleStats';

const ARTICLES_PATH = path.join(process.cwd(), 'articles');
export const QUOTES_PATH = path.join(process.cwd(), 'app/quotes');

export type PostMeta = {
  data: ArticleData;
  filePath: string;
};

export type PostData = PostMeta & {
  content: string;
  images: string[];
};

export const postSlugFromPath = (filePath: string) => filePath.replace(/\.mdx?$/, '');

// Retain confirmed checks without public links only while their article bodies match.
const verifiedWithoutReport: Record<string, string> = {
  'ufc-eye-pokes.mdx': '870284572491acfa6dd8726053f9042efa05ac85ba2da14a98567808302fe16c',
};

const FrontmatterSchema = z
  .object({
    title: z.string(),
    description: z
      .string()
      .nullable()
      .transform((val) => val ?? ''),
    published: z.iso.date(),
    updated: z.iso.date().optional(),
    category: z.enum(ArticleType),
    draft: z.boolean().optional().default(false),
    pangramHistoryUrl: z
      .url()
      .regex(
        /^https:\/\/(?:www\.)?pangram\.com\/history\/[\w-]+\/?(?:[?#].*)?$/i,
        'Expected a Pangram history report',
      )
      .optional(),
    pangramBodySha256: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
  })
  .transform((post) => ({ ...post, updated: post.updated ?? post.published }))
  .refine(({ published, updated }) => updated >= published, {
    message: 'Update date must be on or after publication',
    path: ['updated'],
  });

function parsePost(filePath: string, source: string): PostData {
  const { content, data } = matter(source);
  const { pangramHistoryUrl, pangramBodySha256, ...post } = FrontmatterSchema.parse(data);
  const expectedHash = pangramHistoryUrl ? pangramBodySha256 : verifiedWithoutReport[filePath];
  const pangramVerified = Boolean(
    expectedHash && createHash('sha256').update(content.trim()).digest('hex') === expectedHash,
  );
  if (!pangramVerified && (pangramHistoryUrl || pangramBodySha256 || expectedHash)) {
    console.warn(
      `Pangram badge hidden for ${filePath}. Recheck the article body before publishing.`,
    );
  }

  const { wordCount, readingLabel, images } = articleStats(content);
  return {
    content,
    images,
    data: {
      ...post,
      pangramVerified,
      pangramHistoryUrl: pangramVerified ? pangramHistoryUrl : undefined,
      wordCount,
      readingLabel,
    },
    filePath,
  };
}

function buildIndex() {
  const posts = fs
    .readdirSync(ARTICLES_PATH)
    .filter((file) => /\.mdx?$/.test(file))
    .map((file) => parsePost(file, fs.readFileSync(path.join(ARTICLES_PATH, file), 'utf8')))
    .filter((post) => !post.data.draft)
    .sort(
      (a, b) =>
        b.data.published.localeCompare(a.data.published) ||
        a.filePath.localeCompare(b.filePath),
    );
  const metadata = posts.map(({ data, filePath }) => ({ data, filePath }));
  const positions = new Map(posts.map(({ filePath }, i) => [postSlugFromPath(filePath), i]));
  return { posts, metadata, positions };
}

// Share a single index within a static build worker. Dev requests must see edits.
let buildIndexCache: ReturnType<typeof buildIndex> | undefined;
const requestIndex = cache(buildIndex);
function getIndex() {
  if (process.env.NODE_ENV !== 'production') return requestIndex();
  return (buildIndexCache ??= buildIndex());
}

export const getPublishedPosts = () => getIndex().posts;
export const getPublishedPostMetadata = () => getIndex().metadata;

export function getPublishedPostBySlug(slug: string): PostData | null {
  const { posts, positions } = getIndex();
  const index = positions.get(slug);
  return index === undefined ? null : posts[index];
}

export function getAdjacentPublishedPosts(slug: string) {
  const { metadata, positions } = getIndex();
  const index = positions.get(slug);
  if (index === undefined) return { older: null, newer: null };
  return { older: metadata[index + 1] ?? null, newer: metadata[index - 1] ?? null };
}
