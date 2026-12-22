import { useId } from 'react'

interface BrandLogoProps {
  className?: string
}

export default function BrandLogo({ className = 'size-9' }: BrandLogoProps) {
  const uid = useId()
  const bgId = `${uid}-bg`
  const ringId = `${uid}-ring`

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 rounded-[28%] shadow-[0_6px_16px_rgba(37,99,235,0.28)] ${className}`}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="55%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id={ringId} x1="12" y1="48" x2="52" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="50%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#c4b5fd" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${bgId})`} />
      <rect x="1" y="1" width="62" height="62" rx="17" stroke="white" strokeOpacity="0.18" strokeWidth="2" />
      <circle cx="32" cy="32" r="10.5" fill="white" />
      <ellipse
        cx="32"
        cy="32"
        rx="23"
        ry="9.5"
        transform="rotate(-28 32 32)"
        stroke={`url(#${ringId})`}
        strokeWidth="3.75"
        strokeLinecap="round"
      />
      <circle cx="49.5" cy="22.5" r="4.5" fill="#ffffff" />
      <circle cx="49.5" cy="22.5" r="2.2" fill="#38bdf8" />
    </svg>
  )
}
