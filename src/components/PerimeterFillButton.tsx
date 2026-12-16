import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Builds an SVG path starting strictly at the bottom-left corner of the element
 * (aligned with standard bottom underline positioning) and tracing counter-clockwise
 * smoothly around all 4px rounded corners back to the origin.
 */
function buildBottomLeftPerimeterPath(w: number, h: number, radius: number): string {
  const inset = 0.75;
  const x0 = inset;
  const y0 = inset;
  const x1 = w - inset;
  const y1 = h - inset;

  if (radius <= 0) {
    return `M ${x0} ${y1} L ${x1} ${y1} L ${x1} ${y0} L ${x0} ${y0} Z`;
  }

  const r = Math.min(radius, Math.max(1, (Math.min(w, h) - inset * 2) / 2));

  return [
    `M ${x0 + r} ${y1}`,
    `H ${x1 - r}`,
    `A ${r} ${r} 0 0 0 ${x1} ${y1 - r}`,
    `V ${y0 + r}`,
    `A ${r} ${r} 0 0 0 ${x1 - r} ${y0}`,
    `H ${x0 + r}`,
    `A ${r} ${r} 0 0 0 ${x0} ${y0 + r}`,
    `V ${y1 - r}`,
    `A ${r} ${r} 0 0 0 ${x0 + r} ${y1}`,
    'Z',
  ].join(' ');
}

interface PerimeterFillButtonProps {
  as?: 'button' | 'a';
  type?: 'button' | 'submit';
  href?: string;
  active: boolean;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  onMouseEnter?: () => void;
  inactiveUnderline?: boolean;
  radius?: number;
  roundedClass?: string;
  className?: string;
  inactiveClassName?: string;
  fillClassName?: string;
  ariaLabel?: string;
  ariaPressed?: boolean;
  ariaCurrent?: 'location' | 'page' | undefined;
  children: ReactNode;
}

export function PerimeterFillButton({
  as = 'button',
  type = 'button',
  href,
  active,
  onClick,
  onMouseEnter,
  inactiveUnderline = false,
  radius = 4,
  roundedClass = 'rounded-[4px]',
  className = '',
  inactiveClassName = 'border border-[#E5E2DC] bg-white hover:border-[#0F233C]/40',
  fillClassName = 'bg-[#0F233C]',
  ariaLabel,
  ariaPressed,
  ariaCurrent,
  children,
}: PerimeterFillButtonProps) {
  const elRef = useRef<HTMLElement | null>(null);
  const [dims, setDims] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      setDims((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const sharedClass = [
    `relative inline-flex items-center justify-center ${roundedClass} transition-colors`,
    active
      ? 'perimeter-btn--active border border-transparent bg-transparent'
      : `${inactiveUnderline ? 'nav-link-underline border border-transparent' : inactiveClassName}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const innerContent = (
    <>
      {active && (
        <span
          aria-hidden="true"
          className={`perimeter-fill-bg pointer-events-none absolute inset-0 ${roundedClass} ${fillClassName}`}
        />
      )}

      {active && dims.w > 12 && dims.h > 12 && (
        <svg
          width={dims.w}
          height={dims.h}
          viewBox={`0 0 ${dims.w} ${dims.h}`}
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-visible"
        >
          <path
            d={buildBottomLeftPerimeterPath(dims.w, dims.h, radius)}
            stroke="#0F233C"
            strokeWidth={1.5}
            pathLength={100}
            className="perimeter-trace-path"
          />
        </svg>
      )}

      <span
        className={`relative z-20 flex h-full w-full items-center ${
          active ? 'perimeter-content-active' : 'text-[#181A1F]'
        }`}
      >
        {children}
      </span>
    </>
  );

  if (as === 'a') {
    return (
      <a
        ref={(node) => {
          elRef.current = node;
        }}
        href={href}
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        aria-label={ariaLabel}
        aria-current={ariaCurrent}
        data-active={active ? 'true' : 'false'}
        className={sharedClass}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      ref={(node) => {
        elRef.current = node;
      }}
      type={type}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      data-active={active ? 'true' : 'false'}
      className={sharedClass}
    >
      {innerContent}
    </button>
  );
}
