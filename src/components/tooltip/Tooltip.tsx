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
  /** ReactNode rather than string so a tooltip can carry a title and a
   *  supporting line, not just one run of text. */
  text: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  /** 'card' is the light two-line panel; 'dark' the plain bubble. */
  variant?: 'dark' | 'card';
  children: ReactNode;
  className?: string;
}

const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  ({ text, position = 'top', variant = 'dark', children, className = '' }, ref) => {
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
          className={`tooltip-bubble tooltip-${position} tooltip-${variant}${
            visible ? ' tooltip-visible' : ''
          }`}
        >
          {text}
        </span>
      </div>
    );
  },
);

Tooltip.displayName = 'Tooltip';

export default Tooltip;
