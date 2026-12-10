// The two restaurants, as the main site shows them: on the home page and the careers page
import { HOURS_ROWS as AW_HOURS, openStatus as awStatus } from '../archway/data/hours'
import { USUALLY as AW_USUALLY } from '../archway/data/facts'
import { site as aw } from '../archway/data/site'
import { HOURS_ROWS as HH_HOURS, openStatus as hhStatus } from '../herne-hill/data/hours'
import { USUALLY as HH_USUALLY } from '../herne-hill/data/facts'
import { site as hh } from '../herne-hill/data/site'
import type { PhotoName } from '../shared/media'
import type { SiteId } from '../shared/sites'
import type { LondonNow, OpenStatus } from '../shared/time'

export interface Venue {
  site: SiteId
  area: string
  postcode: string
  name: string
  line: string
  photo: PhotoName
  position: string
  window: PhotoName
  address: string
  nearby: string
  hours: readonly { days: string; hours: string }[]
  status: (now: LondonNow) => OpenStatus
  /** what the prerendered page says before the visitor's clock is known */
  usually: OpenStatus
  ground: string
  contact: string
}

export const VENUES: Venue[] = [
  {
    site: 'herne-hill',
    area: 'Herne Hill',
    postcode: 'SE24',
    name: 'Archie’s Herne Hill',
    line: 'All-day Latin American dining and cocktails on Railton Road, overlooking Brockwell Park',
    photo: 'shopfront-railton-road',
    position: '50% 40%',
    window: 'arched-roof-dining-room',
    address: hh.address.oneLine,
    nearby: hh.nearby,
    hours: HH_HOURS,
    status: hhStatus,
    usually: HH_USUALLY,
    ground: 'g-feast',
    contact: hh.email,
  },
  {
    site: 'archway',
    area: 'Archway',
    postcode: 'N19',
    name: 'Archie’s Archway',
    line: 'All-day brunch, coffee and cocktails on the corner of Highgate Hill',
    photo: 'aw-shopfront-green-awning',
    position: '50% 40%',
    window: 'aw-dining-room-hanging-plants',
    address: aw.address.oneLine,
    nearby: aw.nearby,
    hours: AW_HOURS,
    status: awStatus,
    usually: AW_USUALLY,
    ground: 'g-awgreen',
    contact: aw.phone,
  },
]
