import type { PhotoName } from '../../shared/media'
import type { Mode } from '../lib/mode'
import { spot } from './spots'

const day = spot('home_morning')
const evening = spot('home_evening')

/** The home page photograph and line for each time of day (the photos are editable spots). */
export const HERO: Record<Mode, { photo: PhotoName; position: string; line: string }> = {
  day: { photo: day.name!, position: day.position ?? '50% 50%', line: 'Brunch, lunch and coffee, every day' },
  evening: { photo: evening.name!, position: evening.position ?? '50% 50%', line: 'Dinner from the grill, cocktails at the bar' },
}

/** It fills the screen at every width (the photo's own shape sets how wide a file it asks for, see fillSizes). */
export const HERO_SIZES = '100vw'
