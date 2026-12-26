export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

const BLOCK =
  'inline-flex min-h-15 cursor-pointer items-center justify-center gap-2 rounded-block px-6 py-1.5 text-center text-base font-semibold transition-[background-color]'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: `${BLOCK} bg-ink text-white hover:bg-ink/90 active:bg-ink/80`,
  secondary: `${BLOCK} bg-lilac-50 text-ink hover:bg-lilac-100 active:bg-lilac`,
  ghost: 'link inline-flex items-center gap-2 text-ink',
  danger: `${BLOCK} bg-danger text-white hover:bg-danger/90 active:bg-danger/90`,
}

export function buttonClasses(variant: ButtonVariant, disabled = false): string {
  if (!disabled) return VARIANTS[variant]
  return variant === 'ghost' ? 'link text-ink-muted' : `${BLOCK} bg-lilac-50 text-ink-muted`
}
