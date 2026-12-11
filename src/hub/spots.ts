import { spotsFor } from '../shared/spots'
import { CONTENT } from './content'

/** the main site's photo spots, with any photos changed in the content (see shared/spots.ts) */
export const spot = spotsFor('hub', CONTENT.photos)
