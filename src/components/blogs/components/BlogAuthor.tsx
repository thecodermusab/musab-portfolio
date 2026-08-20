import type { ReactNode } from 'react';

export function BlogAuthor({
  name = 'Musab Moahmed',
  avatar = '/images/profile/avatar.png',
  children,
}: {
  name?: string;
  avatar?: string;
  children: ReactNode;
}) {
  return (
    <div className="blog-author">
      <img className="blog-author-avatar" src={avatar} alt={name} width={40} height={40} />
      <div>
        <p className="blog-author-name">{name}</p>
        <p className="blog-author-reply">{children}</p>
      </div>
    </div>
  );
}
