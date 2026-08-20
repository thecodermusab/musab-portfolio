import type { ReactNode } from 'react';
import {
  HiOutlineLightBulb,
  HiOutlineExclamationTriangle,
  HiOutlineXCircle,
} from 'react-icons/hi2';

interface AlertProps {
  title?: string;
  children: ReactNode;
}

export function BlogTip({ title = 'Tip', children }: AlertProps) {
  return (
    <div className="blog-alert blog-alert-tip">
      <p className="blog-alert-title">
        <HiOutlineLightBulb aria-hidden="true" /> {title}
      </p>
      <div>{children}</div>
    </div>
  );
}

export function BlogWarn({ title = 'Warning', children }: AlertProps) {
  return (
    <div className="blog-alert blog-alert-warn">
      <p className="blog-alert-title">
        <HiOutlineExclamationTriangle aria-hidden="true" /> {title}
      </p>
      <div>{children}</div>
    </div>
  );
}

export function BlogDontDo({ title = "Don't Do This", children }: AlertProps) {
  return (
    <div className="blog-alert blog-alert-dont">
      <p className="blog-alert-title">
        <HiOutlineXCircle aria-hidden="true" /> {title}
      </p>
      <div>{children}</div>
    </div>
  );
}
