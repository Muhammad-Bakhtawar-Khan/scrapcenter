import type { SVGProps } from 'react'

const paths: Record<string, React.ReactNode> = {
  arrow: (
    <>
      <path d="M4 12h15M13 5l7 7-7 7" />
    </>
  ),
  northeast: (
    <>
      <path d="M5 19 19 5M5 5h14v14" />
    </>
  ),
  chevron: <path d="m7 10 5 5 5-5" />,
  pin: (
    <>
      <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  recycle: (
    <>
      <path d="m8 5 3-3 4 7M7 8l1-3 4 1M18 10l4 1-4 7h-7M17 8l1 2-3 2M8 20l-4 1-3-7 4-6M9 17l-1 3-3-2" />
    </>
  ),
  metal: (
    <>
      <path d="m3 8 9-5 9 5-9 5-9-5Zm0 0v8l9 5 9-5V8M12 13v8M7 6l10 5" />
    </>
  ),
  copper: (
    <>
      <ellipse cx="12" cy="12" rx="9" ry="6" transform="rotate(-35 12 12)" />
      <ellipse cx="12" cy="12" rx="5.5" ry="3" transform="rotate(-35 12 12)" />
      <path d="m5 17-2 4m15-13 3-5" />
    </>
  ),
  aluminium: (
    <>
      <path d="m4 9 4-6h8l4 6-3 11H7L4 9ZM4 9h16M8 3l2 6m6-6-2 6M8 13h8m-7 3h6" />
    </>
  ),
  electronics: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="1" />
      <path d="M8 21h8m-4-4v4M7 8h5m-5 4h9" />
    </>
  ),
  battery: (
    <>
      <rect x="3" y="6" width="18" height="15" rx="2" />
      <path d="M7 6V3h3v3m4 0V3h3v3M6 13h5m-2.5-2.5v5M15 13h3" />
    </>
  ),
  paper: (
    <>
      <path d="m3 7 9-4 9 4-9 4-9-4Zm0 5 9 4 9-4M3 17l9 4 9-4" />
    </>
  ),
  factory: (
    <>
      <path d="M3 21V10l6 3V8l6 4V3h4l2 18H3ZM6 17h2m3 0h2m3 0h2" />
    </>
  ),
  truck: (
    <>
      <path d="M2 5h12v12H2V5Zm12 5h5l3 4v3h-8" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </>
  ),
  home: (
    <>
      <path d="m2 11 10-8 10 8M5 9v12h14V9M9 21v-8h6v8" />
    </>
  ),
  leaf: (
    <>
      <path d="M20 3C10 2 3 7 4 14s15 8 16-11Z M4 21l11-12" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  shield: (
    <>
      <path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  scale: (
    <>
      <path d="M12 3v17M6 21h12M3 7h18M6 7l-4 8h8L6 7Zm12 0-4 8h8l-4-8Z" />
    </>
  ),
  chat: <path d="M21 11.5a9 9 0 0 1-13.5 7.8L3 21l1.7-4.5A9 9 0 1 1 21 11.5Z" />,
  phone: <path d="m7 3 3 5-3 3a15 15 0 0 0 6 6l3-3 5 3c-2 9-20-3-18-11l4-3Z" />,
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  camera: (
    <>
      <path d="M3 7h4l2-3h6l2 3h4v14H3V7Z" />
      <circle cx="12" cy="13" r="4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
}

export function Icon({
  name,
  className = 'size-5',
  ...props
}: SVGProps<SVGSVGElement> & { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {paths[name] ?? paths.leaf}
    </svg>
  )
}
