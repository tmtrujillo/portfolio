// Renders short Markdown from frontmatter (a case study's `context`) with the
// same processor Astro uses for content files, so links, lists and bold text
// look the same as in the body.
import { createMarkdownProcessor, type MarkdownProcessor } from '@astrojs/markdown-remark';

let processor: Promise<MarkdownProcessor> | undefined;

export async function renderContext(markdown: string): Promise<string> {
  processor ??= createMarkdownProcessor();
  const { code } = await (await processor).render(markdown);
  return code;
}
