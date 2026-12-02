import type { PageMeta } from '../shared/page'

const AT = "Archie's Archway"

export const PAGES: PageMeta[] = [
  {
    path: '/',
    title: "Archie's Archway · Brunch, coffee and plants on Highgate Hill",
    description: 'A neighbourhood restaurant, plant shop and event space at 36 Highgate Hill, a few minutes from Archway station. Brunch, lunch, coffee and cocktails, seven days a week.',
  },
  {
    path: '/menu/',
    title: `Menus · ${AT}`,
    description: 'Breakfast and all-day brunch until 3pm, lunch from twelve, coffee, smoothies and cocktails at Archie’s Archway, 36 Highgate Hill, N19.',
  },
  {
    path: '/menu/breakfast/',
    title: `Breakfast & brunch menu · ${AT}`,
    description: 'Turkish eggs, huevos rancheros, breakfast burritos, French toast and a full breakfast, served until 3pm every day at Archie’s Archway.',
  },
  {
    path: '/menu/lunch/',
    title: `Lunch menu · ${AT}`,
    description: 'Smash burgers, a steak club sandwich, California burritos and salads, from twelve o’clock at Archie’s Archway on Highgate Hill.',
  },
  {
    path: '/menu/drinks/',
    title: `Drinks · ${AT}`,
    description: 'Coffee, Kokoa hot chocolate, Canton tea, house juices, smoothies, spritzes and spicy margaritas at Archie’s Archway.',
  },
  {
    path: '/private-hire/',
    title: `Private hire & supper clubs · ${AT}`,
    description: 'Hire the whole restaurant on Highgate Hill, Monday to Sunday: up to 35 seated or 60 standing, with a separate cocktail bar, a commercial kitchen and a music system.',
  },
  {
    path: '/book/',
    title: `Book a table · ${AT}`,
    description: 'Book breakfast, brunch or lunch at Archie’s Archway, 36 Highgate Hill. Open from 8am on weekdays and 9am at weekends.',
  },
]
