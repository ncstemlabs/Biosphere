import type { ReactNode } from 'react';

export type IconName =
  | 'grass'
  | 'rabbit'
  | 'fox'
  | 'play'
  | 'pause'
  | 'reset'
  | 'sun'
  | 'moon'
  | 'thermometer'
  | 'droplet'
  | 'plus'
  | 'minus'
  | 'close'
  | 'arrow-right'
  | 'arrow-up-right'
  | 'check'
  | 'clock'
  | 'info'
  | 'chevron-down'
  | 'book'
  | 'flask'
  | 'target'
  | 'eye'
  | 'chart'
  | 'layers'
  | 'lightbulb'
  | 'leaf';

const PATHS: Record<IconName, ReactNode> = {
  grass: (
    <>
      <path d="M12 20v-7" />
      <path d="M12 14C11.7 10.8 9.8 8.6 6.6 7.6c.1 3 2 5.4 5.4 6.4Z" />
      <path d="M12 17c.2-3.2 2-5.7 5.2-7.1 0 3.2-1.8 5.8-5.2 7.1Z" />
      <path d="M7.5 20h9" />
    </>
  ),
  rabbit: (
    <>
      <path d="M8.2 9.4C6.8 8 5.5 5.2 6.4 3.2c1.7.3 3 2.7 3.3 4.6" />
      <path d="M11.5 8.1c.1-2 1-4.8 2.8-5.6 1.1 1.6.3 4.5-.8 6.2" />
      <path d="M5.8 13.3c0-3 2.3-5.1 5.3-5.1 3.4 0 5.9 2.4 5.9 5.7 0 3.2-2.2 5.4-5.7 5.4-3.6 0-5.5-2.4-5.5-6Z" />
      <path d="M15.8 13.5c1-.1 1.8-.5 2.2-1.2" />
      <circle cx="8.6" cy="13.3" r="0.75" fill="currentColor" stroke="none" />
    </>
  ),
  fox: (
    <>
      <path d="M4 6l4 2.5h8L20 6l-1.3 9.2L12 21l-6.7-5.8L4 6Z" />
      <path d="M8 11.5h.01M16 11.5h.01" />
      <path d="M10.5 16.2 12 17.5l1.5-1.3" />
    </>
  ),
  play: (
    <path
      d="M8.2 5.4c0-.8.9-1.3 1.6-.9l9.3 6.6c.6.4.6 1.4 0 1.8l-9.3 6.6c-.7.4-1.6-.1-1.6-.9V5.4Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  pause: (
    <>
      <rect x="6.5" y="5" width="4" height="14" rx="1.3" fill="currentColor" stroke="none" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.3" fill="currentColor" stroke="none" />
    </>
  ),
  reset: (
    <>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4" />
      <path d="M4.5 4.5v4.2h4.2" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
    </>
  ),
  moon: <path d="M20 15.2A8.2 8.2 0 0 1 8.8 4 8.2 8.2 0 1 0 20 15.2Z" />,
  thermometer: (
    <>
      <path d="M10 13.8V6a2 2 0 1 1 4 0v7.8a4 4 0 1 1-4 0Z" />
      <path d="M12 10v6" />
    </>
  ),
  droplet: (
    <path d="M12 3.5c3.2 3.7 5.5 6.4 5.5 9.5a5.5 5.5 0 0 1-11 0c0-3.1 2.3-5.8 5.5-9.5Z" />
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  'arrow-right': <path d="M5 12h14M13 6l6 6-6 6" />,
  'arrow-up-right': <path d="M7 17 17 7M8 7h9v9" />,
  check: <path d="m5 12.5 4.2 4.2L19 7" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5" />
      <circle cx="12" cy="8" r="0.85" fill="currentColor" stroke="none" />
    </>
  ),
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  book: (
    <>
      <path d="M12 6.5C10 4.8 7.2 4.4 4 5v13c3.2-.6 6-.2 8 1.5 2-1.7 4.8-2.1 8-1.5V5c-3.2-.6-6-.2-8 1.5Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  flask: (
    <>
      <path d="M9 3h6M10 3v6.2L5.2 17a2.5 2.5 0 0 0 2.2 3.7h9.2a2.5 2.5 0 0 0 2.2-3.7L14 9.2V3" />
      <path d="M7.5 15h9" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.7" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V5M4 19h16" />
      <path d="M7.5 15.5 11 11l3 2.5 4.5-6" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3.5 12.5 8.5 4.7 8.5-4.7" />
      <path d="m3.5 16.8 8.5 4.7 8.5-4.7" />
    </>
  ),
  lightbulb: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M8.5 14.5A6 6 0 1 1 15.5 14.5c-.8.6-1.3 1.5-1.3 2.5h-4.4c0-1-.5-1.9-1.3-2.5Z" />
    </>
  ),
  leaf: (
    <path d="M20 4C11 4 5 8.5 5 15.5c0 1.5.5 3 1.3 4.1C8 16 11 13.5 15 12c-3.4 2.2-6 5-7.6 9 1 .5 2.1.7 3.3.7C17.5 21.7 20 14 20 4Z" />
  ),
};

interface IconProps {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function Icon({ name, size = 18, strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="10" fill="var(--brand-bg)" />
      <path
        d="M8.6 20.6C8.6 13.8 13.8 9.6 23.4 9.6c0 8.4-4.6 13.6-11.5 13.6-1.9 0-3.3-1-3.3-2.6Z"
        fill="var(--brand-leaf)"
      />
      <path
        d="M10 20.4c3.2-4.4 6.8-6.9 11.4-8.8"
        stroke="var(--brand-vein)"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
