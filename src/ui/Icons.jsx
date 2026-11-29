import React from 'react';

// Line icons drawn as SVG so every symbol on the site is crisp and consistent.
const Svg = ({ children, size = 18, className = '', strokeWidth = 1.8, ...rest }) => (
  <svg
    className={`ico ${className}`}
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
    {...rest}
  >
    {children}
  </svg>
);

export const ChevronLeft = (p) => (
  <Svg {...p}>
    <path d="M15 5l-7 7 7 7" />
  </Svg>
);
export const ChevronRight = (p) => (
  <Svg {...p}>
    <path d="M9 5l7 7-7 7" />
  </Svg>
);
export const ChevronDown = (p) => (
  <Svg {...p}>
    <path d="M5 9l7 7 7-7" />
  </Svg>
);
export const ChevronUp = (p) => (
  <Svg {...p}>
    <path d="M5 15l7-7 7 7" />
  </Svg>
);
// Opens something new (another page, a PDF, an outside site): an arrow rising inside a circle.
export const ArrowCircle = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M8.5 15.5l7-7" />
    <path d="M10 8.5h5.5V14" />
  </Svg>
);

// Time of day
export const Sun = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </Svg>
);
export const CloudSun = (p) => (
  <Svg {...p}>
    <path d="M9 4.5v1.2M4.6 6.6l.9.9M3 11h1.2M13.4 6.6l-.9.9" />
    <path d="M6.2 11a3 3 0 0 1 5.6-1.4" />
    <path d="M8.5 19.5h9a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 8.5 19.5z" />
  </Svg>
);
export const Sunset = (p) => (
  <Svg {...p}>
    <path d="M7 15a5 5 0 0 1 10 0" />
    <path d="M2.5 15h19M5 19h14" />
    <path d="M12 3.5v4M9.5 6l2.5 2.5L14.5 6M4.6 9.6l1.4 1.4M19.4 9.6L18 11" />
  </Svg>
);
export const Moon = (p) => (
  <Svg {...p}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </Svg>
);
export const MoonStars = (p) => (
  <Svg {...p}>
    <path d="M17 15.5A7 7 0 0 1 8.5 7a7 7 0 1 0 8.5 8.5z" />
    <path d="M17.5 3.5v3M16 5h3M20.5 9v2M19.5 10h2" />
  </Svg>
);

// Seasons
export const Flower = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="10" r="2.2" />
    <path d="M12 7.8a2.6 2.6 0 1 1 2.4-3.6M14.2 10a2.6 2.6 0 1 1 1.4 3.9M12 12.2a2.6 2.6 0 1 1-2.4 3.6M9.8 10a2.6 2.6 0 1 1-1.4-3.9" />
    <path d="M12 12.5V21M12 18c-1.5-1.8-3.5-2-5-1.5M12 17c1.4-1.4 3-1.6 4.5-1.2" />
  </Svg>
);
export const Rain = (p) => (
  <Svg {...p}>
    <path d="M7 15.5h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.4A3.4 3.4 0 0 0 7 15.5z" />
    <path d="M8.5 18.5l-1 2M12.5 18.5l-1 2M16.5 18.5l-1 2" />
  </Svg>
);
export const Leaf = (p) => (
  <Svg {...p}>
    <path d="M5 19c0-8 5.5-13.5 14.5-14-.3 9.2-6 14.5-14 14z" />
    <path d="M5 19c3-4.2 6-7 9.5-9" />
  </Svg>
);
export const Snowflake = (p) => (
  <Svg {...p}>
    <path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6" />
    <path d="M9.5 4.5L12 6.5l2.5-2M9.5 19.5L12 17.5l2.5 2M4.6 10.4l2.9.5-.8 2.9M19.4 13.6l-2.9-.5.8-2.9M6.7 10.1l.8 2.9M17.3 13.9l-.8-2.9" />
  </Svg>
);

export const Menu = (p) => (
  <Svg {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
);
export const Close = (p) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);
