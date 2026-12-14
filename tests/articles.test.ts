import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';
import { articleStats } from '../utils/articleStats';
import { formatDate } from '../utils/dateUtils';
import {
  getAdjacentPublishedPosts,
  getPublishedPostBySlug,
  getPublishedPostMetadata,
  parsePost,
  postSlugFromPath,
} from '../utils/mdxUtils';

const article = (body: string, fields = '') => `---
title: Example
date: '2026-12-06'
category: Misc
description: An example
${fields}
---

${body}
`;

test('only the checked body can display a public Pangram report', (t) => {
  t.mock.method(console, 'warn', () => {});
  const text = 'An article with a [link](/).';
  const url = 'https://www.pangram.com/history/example';
  const hash = createHash('sha256').update(text).digest('hex');
  const fields = `pangramHistoryUrl: ${url}\npangramBodySha256: ${hash}`;
  const checked = parsePost('example.mdx', article(text, fields)).data;
  assert.equal(checked.pangramVerified, true);
  assert.equal(checked.pangramHistoryUrl, url);

  for (const source of [
    article(text + ' More.', fields),
    article(text, `pangramHistoryUrl: ${url}`),
  ]) {
    const stale = parsePost('example.mdx', source).data;
    assert.equal(stale.pangramVerified, false);
    assert.equal(stale.pangramHistoryUrl, undefined);
  }
});

test('private verification expires on edits too', (t) => {
  t.mock.method(console, 'warn', () => {});
  const name = 'ufc-eye-pokes.mdx';
  const source = fs.readFileSync('articles/' + name, 'utf8');
  assert.equal(parsePost(name, source).data.pangramVerified, true);
  assert.equal(parsePost(name, source + 'Changed.').data.pangramVerified, false);
});

test('photo counts ignore code examples and image alt text', () => {
  const gallery =
    '![First photo](/a.jpg)\n\n<img src="/b.jpg" alt="Second" />\n\n```md\n![](/c.jpg)\n```';
  assert.deepEqual(articleStats(gallery), {
    images: ['/a.jpg', '/b.jpg'],
    readingLabel: '2 photos',
    wordCount: 0,
  });
  assert.equal(articleStats('![A photo](/a.jpg)').readingLabel, '1 photo');
  assert.equal(articleStats('A [short](https://example.org) article.').wordCount, 3);
});

test('publication and modification dates are independent', () => {
  assert.equal(formatDate('2026-12-06'), '2026.12.06');
  assert.equal(formatDate(new Date('2026-12-06T00:00Z')), '2026.12.06');
  const updated = parsePost('example.mdx', article('Text', "updated: '2026-12-07'"));
  assert.equal(updated.data.lastModified, '2026-12-07T00:00:00.000Z');
  assert.equal(updated.data.date, '2026-12-06');
  assert.throws(() => parsePost('example.mdx', article('Text', "updated: '2026-12-01'")));
});

test('article navigation reuses the published index at every position', (t) => {
  const read = t.mock.method(fs, 'readFileSync');
  const posts = getPublishedPostMetadata();
  assert.ok(posts.length > 0);
  const readsAfterIndex = read.mock.callCount();
  posts.forEach(({ filePath, data }, index) => {
    const slug = postSlugFromPath(filePath);
    assert.equal(data.draft, false);
    assert.equal(getPublishedPostBySlug(slug)?.filePath, filePath);
    assert.deepEqual(getAdjacentPublishedPosts(slug), {
      newer: posts[index - 1] ?? null,
      older: posts[index + 1] ?? null,
    });
  });
  assert.equal(getPublishedPostBySlug('not-a-post'), null);
  assert.equal(read.mock.callCount(), readsAfterIndex);
});
