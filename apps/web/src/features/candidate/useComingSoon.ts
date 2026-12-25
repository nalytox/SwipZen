import { useToast } from '../../composables/useToast'

// For the actions whose endpoint does not exist yet.
export function useComingSoon() {
  const { show } = useToast()
  return () => {
    show('Disponible pronto')
  }
}
