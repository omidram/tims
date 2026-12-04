import type { ReactNode } from "react";

export function Svg({ children, size = 20 }: { children: ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const Icons = {
  grid: (
    <Svg>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
    </Svg>
  ),
  clipboard: (
    <Svg>
      <rect x="6" y="4" width="12" height="16" rx="2" />
      <path d="M9 4.5h6v2.2H9zM8.5 11h7M8.5 15h5" />
    </Svg>
  ),
  flag: (
    <Svg>
      <path d="M6 4v16M6 5h9l-1.4 3.2L15 11.5H6" />
    </Svg>
  ),
  map: (
    <Svg>
      <path d="M9 5.5 4.5 7v11.5L9 17l6 2 4.5-1.6V6.2L15 4.5 9 5.5z" />
      <path d="M9 5.5V17M15 4.5v12.5" />
    </Svg>
  ),
  layers: (
    <Svg>
      <path d="M12 4 4 8l8 4 8-4-8-4z" />
      <path d="m4 12 8 4 8-4" />
      <path d="m4 16 8 4 8-4" />
    </Svg>
  ),
  file: (
    <Svg>
      <path d="M7 3.5h6l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z" />
      <path d="M13 3.5V8h4M8 13h8M8 17h5" />
    </Svg>
  ),
  users: (
    <Svg>
      <circle cx="9" cy="9" r="3" />
      <path d="M4.5 18.5a4.5 4.5 0 0 1 9 0" />
      <circle cx="16.5" cy="9.5" r="2.2" />
      <path d="M16 13.2a3.8 3.8 0 0 1 3.5 3.3" />
    </Svg>
  ),
  chart: (
    <Svg>
      <path d="M4 19h16M7 16v-4M12 16V7M17 16v-6" />
    </Svg>
  ),
  bell: (
    <Svg>
      <path d="M6 16V10a6 6 0 1 1 12 0v6l1.2 2H4.8L6 16zM10 19a2 2 0 0 0 4 0" />
    </Svg>
  ),
  search: (
    <Svg>
      <circle cx="11" cy="11" r="6" />
      <path d="m16 16 3.5 3.5" />
    </Svg>
  ),
  menu: (
    <Svg>
      <path d="M4 7h16M4 12h16M4 17h12" />
    </Svg>
  ),
  close: (
    <Svg>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  ),
  chevron: (
    <Svg size={16}>
      <path d="m9 6 6 6-6 6" />
    </Svg>
  ),
};
