interface AvatarProps {
  src?: string | null
  name?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizeClasses: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'size-8 text-xs',
  sm: 'size-9 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
  xl: 'size-24 text-3xl sm:size-28',
}

export default function Avatar({ src, name = 'Orbit', size = 'md', className = '' }: AvatarProps) {
  const initial = (name.trim().slice(0, 1) || 'O').toUpperCase()

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--rp-accent-soft)] font-bold text-[var(--rp-accent-text)] ring-1 ring-[var(--rp-border)] select-none ${sizeClasses[size]} ${className}`}
    >
      {src ? (
        <img src={src} alt={name} className="size-full object-cover" loading="lazy" />
      ) : (
        <span aria-hidden="true">{initial}</span>
      )}
    </span>
  )
}
