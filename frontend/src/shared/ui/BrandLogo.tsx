export function BrandLogo({
  className,
  alt = '9G MÉDIA',
}: {
  className?: string
  alt?: string
}) {
  return (
    <img
      src="/brand/logo-9g.png"
      alt={alt}
      width={48}
      height={48}
      className={className}
      onError={(event) => {
        const img = event.currentTarget
        if (img.src.includes('logo-9g.svg')) return
        img.src = '/brand/logo-9g.svg'
      }}
    />
  )
}
