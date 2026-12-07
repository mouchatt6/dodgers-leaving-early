import createMDX from '@next/mdx';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
};

const withMDX = createMDX({
  options: {
    // String plugin names keep the config serializable for Turbopack.
    remarkPlugins: [['remark-gfm'], ['remark-math']],
    rehypePlugins: [['rehype-katex', { strict: false }]],
  },
});

export default withMDX(nextConfig);
