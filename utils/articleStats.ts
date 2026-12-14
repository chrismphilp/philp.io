import { createProcessor } from '@mdx-js/mdx';
import type { Nodes } from 'mdast';
import readingTime from 'reading-time';
import remarkGfm from 'remark-gfm';

const parser = createProcessor({ remarkPlugins: [remarkGfm] });
const blockContainers = new Set([
  'root',
  'blockquote',
  'list',
  'listItem',
  'table',
  'tableRow',
  'mdxJsxFlowElement',
]);

export function articleStats(content: string) {
  const images: string[] = [];

  function proseText(node: Nodes): string {
    if (node.type === 'image') images.push(node.url);
    if (
      (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') &&
      node.name === 'img'
    ) {
      for (const attr of node.attributes) {
        if (
          attr.type === 'mdxJsxAttribute' &&
          attr.name === 'src' &&
          typeof attr.value === 'string'
        ) {
          images.push(attr.value);
        }
      }
    }
    if (node.type === 'text' || node.type === 'inlineCode') return node.value;
    if (node.type === 'break') return '\n';
    if (!('children' in node)) return '';

    // Keep inline formatting within a word, and separate adjacent blocks of prose.
    return node.children.map(proseText).join(blockContainers.has(node.type) ? '\n' : '');
  }

  const prose = proseText(parser.parse(content));
  const wordCount = prose.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  const readingLabel =
    !wordCount && images.length
      ? `${images.length} ${images.length === 1 ? 'photo' : 'photos'}`
      : readingTime(prose).text;

  return { wordCount, readingLabel, images };
}
