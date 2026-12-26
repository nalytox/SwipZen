import { useMediaQuery } from './useMediaQuery'

// The lg breakpoint.
export const useIsDesktop = () => useMediaQuery('(min-width: 64rem)')
