import type { PageMeta } from '../shared/page'

const AT = "Archie's Herne Hill"

export const PAGES: PageMeta[] = [
  {
    path: '/',
    title: "Archie's Herne Hill · All-day Latin American dining",
    description: 'Brunch, lunch, dinner and cocktails on Railton Road, a minute from Herne Hill station, overlooking Brockwell Park.',
  },
  {
    path: '/menu/',
    title: `Menus · ${AT}`,
    description: 'Brunch, lunch, dinner, feasting, drinks, dessert and kids’ menus at Archie’s Herne Hill, 319–321 Railton Road, SE24.',
  },
  {
    path: '/menu/brunch/',
    title: `Brunch menu · ${AT}`,
    description: 'Steak & eggs, The Full Colombian, huevos rancheros, chilaquiles and Bloody Marias on Railton Road, Herne Hill. From 9am, 10am on Sundays.',
  },
  {
    path: '/menu/lunch/',
    title: `Lunch menu · ${AT}`,
    description: 'Tacos, burritos, tuna ceviche, Chilean crab gratin, pollo a la brasa and grilled picanha for lunch at Archie’s Herne Hill.',
  },
  {
    path: '/menu/dinner/',
    title: `Dinner menu · ${AT}`,
    description: 'Dinner Wednesday to Saturday, 5:30–9:30pm: tacos, small plates, picanha steak, the asado board and pollo a la brasa at Archie’s Herne Hill.',
  },
  {
    path: '/menu/feasting/',
    title: `Feasting menus · ${AT}`,
    description: 'Two autumn feasting menus for private hire at Archie’s Herne Hill, £55pp and £65pp, in the private dining room or across the whole building.',
  },
  {
    path: '/menu/drinks/',
    title: `Drinks · ${AT}`,
    description: 'Seasonal cocktails, margaritas, mezcal and pisco, wine, beer and coffee at Archie’s Herne Hill, open until 10pm Wednesday to Saturday.',
  },
  {
    path: '/menu/dessert/',
    title: `Coffee, desserts & digestifs · ${AT}`,
    description: 'Burnt Basque cheesecake, churros, grilled pineapple and espresso martinis at Archie’s Herne Hill.',
  },
  {
    path: '/menu/kids/',
    title: `Kids menu · ${AT}`,
    description: 'Scrambled eggs, Mexican French toast, al pastor chicken bites and quesadillas for children at Archie’s Herne Hill.',
  },
  {
    path: '/menu/lunch-dinner/',
    title: `Dinner menu · ${AT}`,
    description: 'The lunch and dinner menu is now two menus at Archie’s Herne Hill.',
    hidden: true,
    redirect: '/menu/dinner/',
  },
  {
    path: '/private-hire/',
    title: `Private hire · ${AT}`,
    description: 'A private dining room for 20 with a mural and Brockwell Park views, or the whole building for 35 seated or 100 standing, with feasting menus from £55pp.',
  },
  {
    path: '/book/',
    title: `Book a table · ${AT}`,
    description: 'Book brunch, lunch or dinner at Archie’s Herne Hill. Walk-ins welcome in the lounge and at the outside tables.',
  },
]
