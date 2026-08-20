export interface BlogPostMeta {
  slug: string;
  title: string;
  desc: string;
}

export const posts: BlogPostMeta[] = [
  {
    slug: '/blogs/how-i-plan-before-i-build',
    title: 'How I Plan Before I Build',
    desc: 'How I break a project down before writing any code — and what I skip.',
  },
];
