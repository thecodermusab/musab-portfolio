import {
  forwardRef,
  useState,
  useId,
  cloneElement,
  isValidElement,
  type ReactNode,
  type ReactElement,
} from 'react';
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

    // aria-describedby does not inherit, so it has to sit on the focusable child
    // itself — on the wrapper it would never reach the control a screen reader lands on.
    const describedChild = isValidElement(children)
      ? cloneElement(children as ReactElement<{ 'aria-describedby'?: string }>, {
          'aria-describedby': bubbleId,
        })
      : children;

    return (
      <div
        ref={ref}
        className={`tooltip-wrapper ${className}`}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {describedChild}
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
