import { forwardRef, useState, useId, type ReactNode } from 'react';
import './Tooltip.css';

interface TooltipProps {
  text: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  children: ReactNode;
  className?: string;
}

const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  ({ text, position = 'top', children, className = '' }, ref) => {
    const [visible, setVisible] = useState(false);
    const bubbleId = useId();

    const show = () => setVisible(true);
    const hide = () => setVisible(false);

    return (
      <div
        ref={ref}
        className={`tooltip-wrapper ${className}`}
        aria-describedby={bubbleId}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {children}
        <span
          id={bubbleId}
          role="tooltip"
          className={`tooltip-bubble tooltip-${position}${visible ? ' tooltip-visible' : ''}`}
        >
          {text}
        </span>
      </div>
    );
  },
);

Tooltip.displayName = 'Tooltip';

export default Tooltip;
