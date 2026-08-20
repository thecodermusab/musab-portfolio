export interface BlogPostMeta {
  slug: string;
  title: string;
  desc: string;
}

export const posts: BlogPostMeta[] = [
  {
    slug: '/blogs/how-i-plan-before-i-build',
    title: 'How I Plan Before I Build',
    desc: 'A short test post that exercises every component in this blog system.',
  },
];
