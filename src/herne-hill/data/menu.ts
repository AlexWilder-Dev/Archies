// Transcribed from the menus on archieshernehill.co.uk: Brunch (November
// 2026), Lunch, Dinner, the autumn Feasting menus, the Spring 2026 drinks
// list, Coffee, Desserts & Digestifs, and Kids. Names, descriptions and
// prices are kept as printed, including their spelling.

import { findIn, type FeastMenu, type Menu, type MenuItem, type MenuSection } from '../../shared/menu'

export type { Diet, FeastMenu, Menu, MenuItem, MenuSection } from '../../shared/menu'
export { DIET_KEY, itemPrice } from '../../shared/menu'

export const SERVICE_NOTE =
  'Please note a discretionary 12.5% service charge will be added to your bill. Please make the team aware of any dietary requirements or restrictions you may have.'

export const DIET_LINE = 'v = vegetarian, vg = vegan, gf = gluten free, gf* = gluten free option available'

const it = (id: string, name: string, price: string, desc?: string, diet?: MenuItem['diet'], extras?: string[]): MenuItem => ({
  id,
  name,
  price,
  ...(desc ? { desc } : {}),
  ...(diet ? { diet } : {}),
  ...(extras ? { extras } : {}),
})

// a glass and a bottle, or a bottle only
const wine = (id: string, name: string, where: string, glass: string | undefined, bottle: string): MenuItem => ({
  id,
  name,
  desc: where,
  descItalic: true,
  prices: [{ price: glass ?? '' }, { price: bottle }],
})

export const brunch: Menu = {
  id: 'brunch',
  title: 'Brunch',
  tab: 'Brunch',
  served: 'Served Mon–Thu 9am–2:45pm | Fri–Sat 9am–3:45pm | Sun 10am–3:45pm',
  food: true,
  sections: [
    {
      id: 'b-brunch',
      title: 'Brunch',
      items: [
        it('b-steak-eggs', 'Steak & Eggs', '19.5', 'Sliced Picanha steak, fried St Ewe eggs, salted French fries, chimichurri', ['gf']),
        it('b-full-colombian', 'The Full Colombian', '16', 'Chipotle-glazed bacon, grilled chorizo, corn arepa, fried St Ewe eggs, hash browns, roasted cherry tomatoes, avocado salsa, black beans, salsa verde', ['gf']),
        it('huevos-rancheros', 'Huevos Rancheros', '13', 'Fried egg, refried beans, corn ribs, smashed avocado, pico de gallo, corn tortillas, charred lime, crema, spring onions', ['v', 'gf'], ['+ grilled Iberian chorizo 4']),
        it('b-chilaquiles', 'Chilaquiles', '12.5', 'Corn tortilla chips tossed in smoky ranchero salsa, fried organic eggs, crumbled feta, crema, salsa verde', ['v'], ['+ grilled iberian chorizo 4', '+ sliced avocado 3']),
        it('breakfast-burrito', 'Breakfast Burrito', '14', 'Scrambled St Ewe eggs, house hash brown, grated cheddar, spinach, guacamole, smoky chipotle sauce, crema, tortilla wrap', ['v'], ['+streaky bacon 4']),
        it('b-divorciados', 'Huevos Divorciados', '12', 'Fried St Ewe eggs, served on corn tortillas with refried black beans, crumbled feta, ranchero salsa & salsa verde', ['v', 'gf'], ['+ grilled Iberian chorizo 4', '+ sliced avocado 3']),
        it('avocado-toast', 'Avocado Toast', '11', 'Avocado, salsa, radish, roasted cherry tomato, toasted pumpkin seeds, sourdough toast', ['vg', 'gf*'], ['+ poached St Ewe eggs 3', '+ grilled halloumi 4', '+ streaky bacon 4']),
        it('breakfast-bun', 'Archie’s Breakfast Bun', '10', 'Streaky bacon, hash brown, fried St Ewe egg, melted cheddar, spinach, chipotle ketchup, toasted brioche bun', ['v']),
      ],
    },
    {
      id: 'b-sides',
      title: 'Sides',
      items: [
        it('b-side-eggs', 'St Ewe free range eggs | Rockstar sourdough/seeded gluten free toast', '3'),
        it('b-side-four', 'Grilled Iberian chorizo | smashed avocado | streaky bacon | grilled halloumi | house hash browns', '4'),
        it('b-side-chipotle', 'smoky chipotle sauce', '2'),
      ],
    },
    {
      id: 'b-cocktails',
      title: 'Breakfast cocktails',
      items: [
        it('bloody-mary', 'Bloody Mary | Bloody Maria', '12', 'Ketel One Vodka or El Tequileno Blanco, tomato juice, Tajin, horseradish, hot sauce, Worcestershire sauce, olive brine, pickled chilli'),
        it('b-michelada', 'Michelada', '8', 'Sol lager, tomato, juice Tajin, horseradish, Tapatio, Worcestershire sauce, olive brine, pickled guindilla chilli'),
        it('b-mimosa', 'Mimosa', '8', 'Cremant de Bourgogne, fresh orange juice'),
      ],
    },
    {
      id: 'b-jugs',
      title: 'Cocktail jugs',
      note: '(serves 5-6)',
      items: [it('b-jug-bloody', 'Bloody Mary | Maria', '50'), it('b-jug-mimosa', 'Mimosa', '60')],
    },
    {
      id: 'b-juices',
      title: 'Juices',
      items: [
        it('b-green-juice', 'Green Juice', '6', 'Apple, spinach, kale, ginger, lemon'),
        it('b-orange-juice', 'Orange Juice', '4.5', 'Fresh orange juice'),
        it('b-apple-juice', 'Apple Juice', '4.0', 'Pressed apple juice'),
      ],
    },
  ],
}

export const lunch: Menu = {
  id: 'lunch',
  title: 'Lunch',
  tab: 'Lunch',
  served: 'Served from 12pm',
  food: true,
  sections: [
    {
      id: 'l-small',
      title: 'Small plates',
      items: [
        it('l-tortilla-chips', 'Tortilla chips', '6', '& guacamole', ['vg', 'gf']),
        it('l-choclitos', 'Choclitos', '7', 'Fried corn ribs, lime, tajin', ['vg', 'gf']),
        it('l-tuna-ceviche', 'Tuna Ceviche', '11', 'Raw Yellowfin tuna, aji amarillo tiger’s milk, red onion, chilli, avocado crema & corn tortilla crisps', ['gf']),
        it('l-crab-gratin', 'Chilean crab gratin', '13', 'White and brown Devon crab, baked with roasted peppers in a three-cheese sauce, served with Rockstar toasted sourdough'),
      ],
    },
    {
      id: 'l-burritos',
      title: 'Burritos',
      items: [
        it('l-california-burrito', 'California Burrito', '13', 'Mexican rice, lrefried black beans, lime slaw, pico de gallo salsa, grated cheddar, chipotle crema, sour cream, flour tortilla wrap', ['v', 'gf*'], ['+ chicken al pastor 3.5', '+ beef barbecoa 3.5']),
      ],
      footer: ['*Naked bowl option (no wrap)'],
    },
    {
      id: 'l-tacos',
      title: 'Tacos',
      note: '(Three corn tacos, served with lime wedges)',
      items: [
        it('l-pork-belly', 'Pork belly', '12', 'Pork belly, pineapple salsa, refried beans, cabbage slaw, crispy skin, white onion, coriander, chipotle mayo', ['gf']),
        it('l-beef-barbecoa', 'Beef barbecoa', '10', 'Slow cooked pulled beef, pineapple salsa, pink pickled onion', ['gf']),
        it('l-sweetcorn', 'Chargrilled sweetcorn', '9', 'Chargrilled sweetcorn, feta, refried beans, guacamole, pink pickled onion, toasted pumpkin seeds, aji amarillo mayo', ['v', 'gf']),
      ],
    },
    {
      id: 'l-share',
      title: 'To share',
      items: [it('l-asado', 'Asado board (to share)', '48', 'Chargrilled Picanha steak served pink, ½ Peruvian spiced chicken, cassava fries, corn ribs, house salsas: rocoto, chimichurri, aji amarillo', ['gf'])],
    },
    {
      id: 'l-big',
      title: 'Big plates',
      items: [
        it('l-plaice', 'Grilled Plaice with mango curry butter', '22', 'Grilled Plaice fillet, mango curry butter & charred spring onion tops, served with sautéed potatoes', ['gf']),
        it('l-pollo', 'Pollo a la Brasa', '19 | 35', 'Peruvian-style spiced half or whole roasted chicken, served with French fries & house salsas', ['gf']),
        it('l-fish-burger', 'Crispy Moqueca Fish Burger', '18', 'Crispy coconut & cassava seabass, lime slaw & moqueca sauce, served with skin on French fries'),
        it('l-squash', 'Roasted Squash & Quinoa Salad', '14', 'Piloncillo roasted kabocha squash, quinoa, charred corn, crispy kale, lime cashew crema', ['gf', 'vg']),
        {
          id: 'l-picanha',
          name: 'Grilled Picanha steak',
          prices: [
            { label: '200g', price: '19' },
            { label: '300g', price: '28' },
            { label: '600g', price: '49' },
          ],
          desc: 'Served with French fries, chimichurri & aji amarillo mayo',
          diet: ['gf'],
        },
      ],
    },
    {
      id: 'l-sides',
      title: 'Sides',
      items: [
        it('l-cassava', 'Cassava Chips', '6', 'Fried cassava chips, aji amarillo mayo', ['gf']),
        it('l-fries', 'French Fries', '4', 'Salted skin on French fries', ['gf', 'vg']),
        it('l-greens', 'Spring Greens', '4', 'Garlic & lemon oil', ['gf', 'vg']),
        it('l-salad', 'House Green Salad', '4', 'Butter lettuce, radish, chives, lemon dressing', ['gf', 'vg']),
        it('l-salsas', 'Salsas', '2 each (all salsas 5)', 'chimichurri | aji amarillo mayo | rocoto', ['v', 'gf']),
      ],
    },
  ],
}

export const dinner: Menu = {
  id: 'dinner',
  title: 'Dinner',
  tab: 'Dinner',
  served: 'Wed–Sat 5:30–9:30pm',
  food: true,
  sections: [
    {
      id: 'd-aperitifs',
      title: 'Aperitifs',
      items: [
        it('d-two-sip', 'Two-Sip Martini', '6.9', 'A half sized dirty vodka martini.'),
        it('d-comienzo', 'El Comieñzo', '6.5', 'A miniature Tommy’s Margarita.'),
        it('d-negronita', 'Negronita', '6.9', 'A half sized classic Negroni.'),
      ],
    },
    {
      id: 'd-snacks',
      title: 'Snacks',
      items: [it('d-olives', 'Green olives', '4'), it('d-corn', 'Toasted salted corn', '3'), it('d-totopos', 'Totopos chips & guacamole', '6')],
    },
    {
      id: 'd-tacos',
      title: 'Tacos',
      items: [
        it('pork-belly-tacos', 'Pork Belly', '12', 'Pork belly, crispy pork skin, pineapple salsa, refried beans, cabbage slaw, chipotle mayo', ['gf']),
        it('d-sweetcorn', 'Chargrilled Sweetcorn', '9', 'Chargrilled sweetcorn, feta, refried beans, pink pickles, toasted pumpkin seeds, aji amarillo mayo', ['gf']),
        it('d-barbacoa', 'Beef Barbacoa', '11.5', 'Slow cooked pulled beef, pineapple salsa, pink pickled onion', ['gf']),
      ],
    },
    {
      id: 'd-small',
      title: 'Small plates',
      items: [
        it('d-crab-gratin', 'Chilean Crab Gratin', '13', 'White and brown Devon crab, baked with roasted pepper in a three-cheese sauce, served with Rockstar toasted sourdough'),
        it('tuna-ceviche', 'Tuna Ceviche', '11', 'Yellowfin tuna, aji amarillo tiger’s milk, red onion, chilli, avocado crema, corn tortilla crisps', ['gf']),
        it('choclitos', 'Choclitos', '8.5', 'Fried corn ribs, Tajin, lime', ['vg', 'gf']),
      ],
    },
    {
      id: 'd-large',
      title: 'Large plates',
      items: [
        {
          id: 'grilled-picanha',
          name: 'Picanha Steak',
          prices: [
            { label: '200g', price: '19' },
            { label: '300g', price: '28' },
            { label: '600g', price: '49' },
          ],
          desc: 'Served with French fries, chimichurri & aji amarillo mayo',
          diet: ['gf'],
        },
        it('d-fish', 'Crispy Coconut & Cassava Fish', '22', 'Crispy coconut & cassava seabass, lime slaw & moqueca sauce, served with salted French fries'),
        it('d-asado', 'Asado Board (for two to share)', '48', '300g Picanha steak, ½ Peruvian spiced Pollo a la Brasa chicken, cassava fries, corn ribs, house salsas', ['gf']),
        it('pollo-a-la-brasa', 'Pollo a la Brasa', '19 | 35', 'Peruvian-style spiced half or whole roasted chicken, served with French fries and house salsas'),
        it('d-plaice', 'Grilled Plaice with Mango Curry Butter', '22', 'Grilled Plaice fillet, mango curry butter & charred spring onion tops, served with sautéed potatoes', ['gf']),
        it('d-squash', 'Roasted Squash & Quinoa Salad', '15', 'Piloncillo roasted Kabocha squash, quinoa, charred cord, crispy kale, lime & cashew crema', ['gf', 'vg']),
      ],
    },
    {
      id: 'd-sides',
      title: 'Sides',
      items: [
        it('d-salsas', 'Trio of house salsas', '5', undefined, ['gf']),
        it('d-cassava', 'Cassava chips with aji amarillo mayo', '6', undefined, ['gf']),
        it('d-fries', 'Skin on French fries', '4.5', undefined, ['gf', 'vg']),
        it('d-salad', 'House green salad', '4', undefined, ['gf', 'vg']),
        it('d-hispi', 'Hispi cabbage with garlic & lemon', '4.5', undefined, ['gf', 'vg']),
      ],
    },
  ],
}

// Printed on their own sheet: "Available in main dining room hire or
// private dining room"
export const feast1: FeastMenu = {
  id: 'feast-1',
  kicker: 'Autumn',
  title: 'Feasting Menu 1',
  price: '£55pp',
  pp: 55,
  starters: [
    { id: 'f1-totopos', name: 'Corn Totopos', desc: 'fresh house guacamole', diet: ['vg', 'gf'] },
    { id: 'f1-choclitos', name: 'Choclitos', desc: 'fried corn ribs, lime, tajin', diet: ['vg', 'gf'] },
    { id: 'f1-tacos', name: 'Beef barbecoa tacos', desc: 'Slow cooked pulled beef, pineapple salsa, pink pickled onion', diet: ['gf'] },
  ],
  mains: [
    { id: 'f1-pollo', name: 'Pollo a la Brasa', desc: '24 hour-marinated spiced whole roast chicken', diet: ['gf'] },
    { id: 'f1-picanha', name: 'Picanha steak (600g)', desc: 'grilled Aberdeen Angus rump cap,', diet: ['gf'] },
    { id: 'f1-fish', name: 'Crispy Coconut & Cassava Fish', desc: 'Coconut & cassava crumbed seabass, lime slaw & moqueca sauce', diet: ['gf'] },
  ],
  sidesLead: 'All served with a selection of sides:',
  sides: ['French fries', 'gilled hispi cabbage', 'trio of house salsas'],
}

export const feast2: FeastMenu = {
  id: 'feast-2',
  kicker: 'Autumn',
  title: 'Feasting Menu 2',
  price: '£65pp',
  pp: 65,
  starters: [
    { id: 'f2-totopos', name: 'Corn Totopos', desc: 'fresh house guacamole', diet: ['vg', 'gf'] },
    { id: 'f2-choclitos', name: 'Choclitos', desc: 'Fried corn ribs, lime, tajin', diet: ['vg', 'gf'] },
    { id: 'f2-tacos', name: 'Pork Belly Tacos', desc: 'Pork belly, crispy pork skin, pineapple salsa, refried beans, cabbage slaw, chipotle', diet: ['gf'] },
    { id: 'f2-ceviche', name: 'Tuna Ceviche', desc: 'Yellowfin tuna, aji amarillo tiger’s milk, red onion, chilli, avocado crema, corn tortilla crisps', diet: ['gf'] },
  ],
  mains: [
    { id: 'f2-picanha', name: 'Picanha steak (600g)', desc: 'grilled Aberdeen Angus rump cap', diet: ['gf'] },
    { id: 'f2-plaice', name: 'Grilled Plaice with Mango Curry Butter', desc: 'Grilled Plaice fillet, mango curry butter & charred spring onion tops, served with sautéed potatoes' },
    { id: 'f2-pollo', name: 'Pollo a la Brasa', desc: '24 hour-marinated spiced whole roast chicken', diet: ['gf'] },
    { id: 'f2-squash', name: 'Roasted Squash & Quinoa Salad', desc: 'Piloncillo roasted Kabocha squash, quinoa, charred cord, crispy kale, lime & cashew crema', diet: ['gf', 'vg'] },
  ],
  sidesLead: 'All served with a selection of sides:',
  sides: ['sautéed potatoes', 'French fries', 'hispi cabbage', 'trio of house salsas'],
  dessert: [{ id: 'f2-churros', name: 'Churros', desc: 'spiced dark chocolate dipping sauce', diet: ['v'] }],
}

export const FEASTS = [feast1, feast2]

function feastSections(f: FeastMenu): MenuSection[] {
  const s: MenuSection[] = [
    { id: `${f.id}-start`, title: `${f.title} · ${f.price}`, note: 'To start', items: f.starters },
    { id: `${f.id}-mains`, note: 'To follow', items: f.mains, footer: [f.sidesLead, f.sides.join(' | ')] },
  ]
  if (f.dessert) s.push({ id: `${f.id}-dessert`, note: 'To finish', items: f.dessert })
  return s
}

export const feasting: Menu = {
  id: 'feasting',
  title: 'Feasting',
  tab: 'Feasting',
  served: 'Available in main dining room hire or private dining room · £55pp and £65pp',
  food: true,
  sections: [...feastSections(feast1), ...feastSections(feast2)],
}

export const drinks: Menu = {
  id: 'drinks',
  title: 'Drinks',
  tab: 'Drinks',
  served: 'Archie’s Cocktail and Drinks list · Spring 2026',
  food: false,
  sections: [
    {
      id: 'seasonal-cocktails',
      title: 'Seasonal Cocktails',
      items: [
        { ...it('painkiller', 'Painkiller', '13', 'Havana club rum, Planteray pineapple rum, Cream of coconut, orange, pineapple.'), note: 'A more grown-up version of a classic Piña Colada. Tropical, fruity but not overly sweet. Served over ice.' },
        { ...it('ugo-spritz', '‘Ugo Spritz', '13', 'St Germain Elderflower liqueur, prosecco, mint, cucumber, grapefruit Jarritos.'), note: 'A light and refreshing Spring spritz. A south American update on the Hugo. Served over ice.' },
        {
          ...it('gilda-martini', 'Gilda Martini', '15', 'Chase Potato vodka, Noilly prat, olive brine', undefined, ['(Also available as a classic dirty martini without the Gilda)']),
          note: 'A dirty vodka martini served with a classic Basque Pintxo of Anchovy, pickled Guindilla chill and olives. Served straight up.',
        },
        { ...it('rhubarb-ramble', 'Rhubarb Ramble', '13', 'Agnes Arber gin, Briottet Crème de Mure, rhubarb syrup, lime.'), note: 'Fruit-forward and easy drinking. The perfect drink to enjoy in the sun. Served over ice.' },
      ],
    },
    {
      id: 'house-classics',
      title: 'House Classics',
      items: [
        it('picante', 'Picante', '13', 'House jalapeno and coriander infused tequila, Briottet triple sec, agave syrup, Tajin, lime.'),
        it('tommys-margarita', 'Tommy’s Margarita', '13', 'El Tequileño Reposado, lavender, agave, lime.'),
        it('mezcalero', 'Mezcalero', '13', 'Quiquiriquí mezcal, Briottet triple sec, grapefruit, ginger, lime.'),
        it('pisco-sour', 'Pisco Sour', '13', 'El Gobernador pisco, Angostura, agave, lime, egg white.'),
        it('paloma', 'Paloma', '13', 'El Tequileño Blanco, Ancho Reyes, Grapefruit, Jarritos Grapefruit soda, lime, agave, salt.'),
      ],
    },
    {
      id: 'non-alcoholic',
      title: 'Non Alcoholic',
      items: [
        it('pentire-paloma', 'Pentire Paloma', '10', 'Pentire Coastal Spritz, Grapefruit, Jarritos Grapefruit soda, lime, agave, salt.'),
        it('pentire-picante', 'Pentire Picante', '10', 'Pentire Adrift, agave, lime, jalapeño, salt'),
      ],
    },
    {
      id: 'white',
      title: 'White wine',
      columns: ['175ml', 'Bottle'],
      items: [
        wine('les-genets', 'Les Genets Colombard Blend', '2023, Cotes de Gascogne, France', '8', '32'),
        wine('reinosa-blanco', 'Marques de Reinosa, Rioja blanco', '2023, La Rioja, Spain', '8.5', '34'),
        wine('trajarinho', 'Trajarinho Vinho Verde', '2023, Portugal', '9.5', '36'),
        wine('domaine-marce', 'Domaine de Marce, Sauvignon Blanc', '2023, Touraine, Loire, France', '10.5', '40'),
        wine('fram', 'FRAM Chardonnay', '2023, Robertson, South Africa', '12', '44'),
        wine('la-poda', 'La Poda Albarino', '2023, Rias Baixas, Spain', '13', '48'),
      ],
    },
    {
      id: 'rose',
      title: 'Rose',
      columns: ['175ml', 'Bottle'],
      items: [wine('recital', 'Recital Rose, Domaine Gavoty', '2023, Cotes de Provence, France', '9.5', '42')],
    },
    {
      id: 'red',
      title: 'Red',
      columns: ['175ml', 'Bottle'],
      items: [
        wine('de-chansac', 'De Chansac, Carignan', '2023, Pays d’Herault, France', '8', '32'),
        wine('reinosa-crianza', 'Marques de Reinsoa, Rioja Crianza', '2020, Spain', '8.5', '34'),
        wine('raza', 'Raza Malbec Reserva', '2022, Famatina Valley, Argentina', '9.5', '36'),
        wine('montepulciano', 'Montepulciano d’Abruzzo', '2021, Piandimare, Italy', '12', '44'),
        wine('pavette', 'Pavette Pinot Noir', '2020, Central Coast, California', '13', '48'),
      ],
    },
    {
      id: 'sparkling',
      title: 'Sparkling',
      columns: ['125ml', 'Bottle'],
      items: [
        wine('valento', 'Valento Prosecco', 'Extra dry, Italy', '8', '38'),
        wine('cremant', 'Crémant de Bourgogne', 'Dufouleur Pere et Fils, France', '9.5', '46'),
        wine('nyetimber', 'Nyetimber Classic Cuvee', 'Brut, West Sussex, Uk', '15', '85'),
      ],
    },
    {
      id: 'draught',
      title: 'Beers and Ciders',
      note: 'Draught',
      items: [it('brixton', 'Brixton Reliance Pale Ale', '3.9 / 7.5'), it('cruzcampo', 'Cruzcampo', '3.6 / 7')],
    },
    {
      id: 'bottled',
      note: 'Bottled',
      items: [
        it('modelo', 'Modelo Especial', '5.9'),
        it('sol', 'Sol', '5.9'),
        it('pacifico', 'Pacifico Clara', '5.9'),
        it('daura', 'Daura Damn gluten free', '5.9'),
        it('aspall', 'Aspall Cyder', '5.9'),
        it('brooklyn-na', 'Brooklyn Special Effects N.A.', '4.9'),
        it('lazer-crush', 'Beavertown Lazer Crush N.A.', '4.9'),
      ],
    },
    {
      id: 'soft',
      title: 'Soft Drinks',
      items: [
        it('coca-cola', 'Coca Cola', '4.4'),
        it('diet-coke', 'Diet Coke', '4.2'),
        it('coke-zero', 'Coke Zero', '4.2'),
        it('jarritos-pineapple', 'Jarritos pineapple', '4.9'),
        it('jarritos-grapefruit', 'Jarritos grapefruit', '4.9'),
        it('jarritos-mango', 'Jarritos mango', '4.9'),
        it('fs-lemonade', 'Franklin and Sons lemonade', '3.2'),
        it('gingerella', 'Karma drinks Gingerella', '4.5'),
        it('belu-sparkling', 'Belu sparkling mineral water', '3 / 4.5'),
        it('belu-still', 'Belu still mineral water', '3 / 4.5'),
      ],
    },
    {
      id: 'juices',
      title: 'Juices',
      items: [
        it('house-green-juice', 'House green juice', '6', 'Apple, lemon, spinach, kale, ginger'),
        it('fresh-oj', 'Fresh orange juice', '4.5'),
        it('apple-juice', 'Apple juice', '4'),
        it('pineapple-juice', 'Pineapple juice', '4'),
        it('tomato-juice', 'Tomato juice', '4'),
      ],
    },
    {
      id: 'hot',
      title: 'Hot Drinks',
      items: [
        it('espresso', 'Espresso', '3'),
        it('macchiato', 'Macchiato', '3.2'),
        it('double-espresso', 'Double Espresso', '3.4'),
        it('double-macchiato', 'Double Macchiato', '3.6'),
        it('latte', 'Latte', '4.2'),
        it('mocha', 'Mocha', '4.6'),
        it('cappuccino', 'Cappuccino', '4.2'),
        it('flat-white', 'Flat white', '4'),
        it('americano', 'Americano / Long black', '3.6'),
        it('canton-teas', 'Canton Teas', '3.5', 'English breakfast, Earl Grey, Green Tea, Peppermint, Berry and Hibiscus'),
        it('kokoa', 'Kokoa 58% single origin Hot Chocolate', '4.2'),
        it('matcha-latte', 'Matcha Latte', '4.4'),
        it('chai-latte', 'Chai Latte', '4.4'),
        it('dirty-chai', 'Dirty Chai', '4.6'),
        it('syrup', 'Add a flavoured syrup to your drink', '+ 0.30', 'Caramel or Vanilla.'),
        it('alt-milk', 'Alternative milks available', '+ 0.4', 'Oat, Almond.'),
      ],
      footer: ['Most of our coffees come as a two-shot standard, please let us know if you would like one shot instead'],
    },
  ],
}

export const dessert: Menu = {
  id: 'dessert',
  title: 'Coffee, Desserts & Digestifs',
  tab: 'Dessert',
  served: 'After lunch and dinner',
  food: true,
  sections: [
    {
      id: 'ds-desserts',
      title: 'Desserts',
      items: [
        it('ds-pineapple', 'Grilled Pineapple', '6', '& coconut ice cream', ['vg']),
        it('ds-cheesecake', 'Burnt Basque Cheesecake', '7', 'macerated strawberries, lime', ['v']),
        it('ds-churros', 'Churros', '7', 'Mexican dark chocolate dipping sauce', ['v']),
      ],
    },
    {
      id: 'ds-digestif',
      title: 'Digestif',
      items: [it('ds-espresso-martini', 'Espresso Martini', '12', 'Black Cow Vodka, Mr Black’s Cold Brew coffee liqueur, Climpson & Sons espresso, demerara sugar')],
    },
    {
      id: 'ds-coffee',
      title: 'Coffee & tea',
      items: [
        it('ds-americano', 'Americano, Long Black', '3.4'),
        it('ds-teas', 'Canton Loose Leaf Teas', '3.8', 'Green Boost, Berry & Hibiscus, Peppermint, English Breakfast, Earl Grey'),
      ],
    },
  ],
}

export const kids: Menu = {
  id: 'kids',
  title: 'Kids Menu',
  tab: 'Kids',
  served: 'Morning, noon and night',
  food: true,
  sections: [
    {
      id: 'k-morning',
      title: 'Morning',
      items: [
        it('k-eggs', 'Scrambled Eggs on Toast', '6.5', 'Free range St Ewe scrambled eggs, sourdough toast', ['v']),
        it('k-french-toast', 'Mexican French Toast', '5.5', 'Fluffy Mexican French Toast, cinnamon & spiced panela syrup', ['v'], ['+ bacon 2.5']),
        it('k-avocado', 'Avocado Toast', '6.5', 'Smashed avocado, sourdough toast', ['vg']),
      ],
    },
    {
      id: 'k-noon',
      title: 'Noon | Night',
      items: [it('k-chicken', 'Al Pastor Chicken Bites & Fries', '6.9', 'Sweet and tangy al pastor chicken bites, skin on salted French fries')],
    },
    {
      id: 'k-quesadilla',
      title: 'Quesadilla',
      note: 'Toasted filled tortilla triangles with avocado dipping sauce',
      items: [it('k-q-bean', 'black bean & cheese', '6.5', undefined, ['v']), it('k-q-chicken', 'chicken & cheese', '7.5'), it('k-q-squash', 'squash & cheese', '5.5', undefined, ['v'])],
    },
  ],
}

export const MENUS: Menu[] = [brunch, lunch, dinner, feasting, drinks, dessert, kids]

export function findItem(id: string): MenuItem | undefined {
  return findIn(MENUS, id)
}
