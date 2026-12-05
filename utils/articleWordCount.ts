import { createProcessor } from '@mdx-js/mdx';
import type { Nodes } from 'mdast';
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

function proseText(node: Nodes): string {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  if (node.type === 'break') return '\n';
  if (!('children' in node)) return '';

  // Keep inline formatting within a word, and separate adjacent blocks of prose.
  return node.children.map(proseText).join(blockContainers.has(node.type) ? '\n' : '');
}

export function articleWordCount(content: string): number {
  return proseText(parser.parse(content)).match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
}
