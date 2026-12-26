import { useMediaQuery } from './useMediaQuery'

// In a shorter screen the image of the company would push the buttons of the card under the menu.
export const useHasRoomForImage = () => useMediaQuery('(min-height: 640px)')
