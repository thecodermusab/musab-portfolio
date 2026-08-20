import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FiExternalLink } from 'react-icons/fi';

export function BlogLink({
  href,
  children,
  external,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
}) {
  return (
    <a
      className="blog-link"
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
    >
      {children} {external && <FiExternalLink />}
    </a>
  );
}

export function BlogButton({
  href,
  onClick,
  children,
  icon,
}: {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  icon?: ReactNode;
}) {
  // An internal href has to route through react-router: a plain <a> would do a full
  // document navigation, re-downloading the bundle and replaying the loading screen.
  const isInternal = typeof href === 'string' && href.startsWith('/');

  if (isInternal) {
    return (
      <Link className="blog-button" to={href} onClick={onClick}>
        {icon} {children}
      </Link>
    );
  }

  const Tag = href ? 'a' : 'button';
  return (
    <Tag className="blog-button" href={href} onClick={onClick}>
      {icon} {children}
    </Tag>
  );
}

export function BlogButtonsContainer({
  children,
  direction = 'row',
}: {
  children: ReactNode;
  direction?: 'row' | 'column';
}) {
  return <div className={`blog-buttons-container blog-buttons-${direction}`}>{children}</div>;
}
