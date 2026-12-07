import type { MDXComponents } from 'mdx/types';

// Global MDX component map. Figure/interactive placeholders are wired in app/ during assembly.
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...components };
}
