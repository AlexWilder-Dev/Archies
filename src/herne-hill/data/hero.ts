import type { PhotoName } from '../../shared/media'
import type { Mode } from '../lib/mode'

/** The home page photograph and line for each time of day. */
export const HERO: Record<Mode, { photo: PhotoName; position: string; line: string }> = {
  day: { photo: 'brunch-table-burger-huevos', position: '50% 62%', line: 'Brunch, lunch and coffee, every day' },
  evening: { photo: 'steak-over-flames', position: '50% 40%', line: 'Dinner from the grill, cocktails at the bar' },
}

/** It fills the screen at every width (the photo's own shape sets how wide a file it asks for, see fillSizes). */
export const HERO_SIZES = '100vw'
