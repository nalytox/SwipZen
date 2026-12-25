export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

// Hover puts one more layer of paper on top.
const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800 active:bg-ink',
  secondary: 'bg-brand-200 text-ink hover:bg-brand-300 active:bg-brand-300',
  ghost: 'text-brand-700 hover:bg-brand-100 active:bg-brand-200 active:text-ink',
  danger: 'bg-reject text-white hover:brightness-90 active:brightness-80',
}

export function buttonClasses(variant: ButtonVariant): string {
  return `inline-flex min-h-12 items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold transition-colors ${VARIANTS[variant]}`
}
