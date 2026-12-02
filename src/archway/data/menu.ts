// Transcribed from the menus page of archieslondon.co.uk (breakfast, lunch,
// drinks). Names, descriptions and prices are kept as printed there.

import { findIn, type Menu, type MenuItem } from '../../shared/menu'

export const DIET_LINE = 'v – vegetarian, vg – vegan, gf – gluten free, *gf – option'

const it = (id: string, name: string, price: string, desc?: string, diet?: MenuItem['diet'], extras?: string[]): MenuItem => ({
  id,
  name,
  price,
  ...(desc ? { desc } : {}),
  ...(diet ? { diet } : {}),
  ...(extras ? { extras } : {}),
})

export const breakfast: Menu = {
  id: 'breakfast',
  title: 'Breakfast',
  tab: 'Breakfast',
  served: '‘Til 3pm daily',
  food: true,
  sections: [
    {
      id: 'all-day-brunch',
      title: 'All day brunch',
      items: [
        it('granola', 'Apple & Blackberry Granola', '8.0', 'Cranberry and pumpkin seed granola served with fresh blackberries, blackberry labneh, and spiced apple compote.', ['v']),
        it('avocado-toast', 'Avocado Toast', '10.5', 'Avocado salsa, radish, slow-roasted cherry tomatoes, pumpkin seeds, pea shoots, served on sourdough toast.', ['vg', 'gf*'], ['+ poached eggs | bacon | halloumi 3.5']),
        it('french-toast', 'Spiced Apple & Blackberry Crumble French Toast', '13.0', 'French toast with blackberry compote, nut crumble, sliced apple, blackberry labneh, spiced piloncillo syrup, and fresh mint.', ['v']),
        it('mexican-burrito', 'Mexican Breakfast Burrito', '13.2', 'Hash brown, scrambled eggs, grated cheddar, spinach, guacamole, chipotle sauce, sour cream, wrapped in a tortilla.', ['v'], ['+ grilled chorizo 3.0', '+ streaky bacon 2.5']),
        it('english-burrito', 'Full English Breakfast Burrito', '13.5', 'Hash brown, scrambled eggs, streaky bacon, pork and leek sausage, grilled mushrooms, pico de gallo, chipotle ketchup, wrapped in a tortilla.'),
        it('huevos-rancheros', 'Huevos Rancheros', '13.5', 'Fried egg, refried black beans, charred corn ribs, smashed avocado, pico de gallo salsa, corn tortillas, burnt lime, sour cream, and spring onion.', ['v', 'gf'], ['+ grilled chorizo 3.0']),
        it('turkish-eggs', 'Turkish Eggs with Crispy Chilli Oil', '12.5', 'Poached organic eggs, whipped garlic yoghurt, aleppo pepper butter, urfa chilli crisp, sourdough toast', ['v'], ['+ crumbled feta 2.5', '+ grilled chorizo 3.0']),
        it('steak-and-eggs', 'Steak and Eggs', '17.5', 'Aberdeen Angus steak with fried organic eggs, thick-cut Koffman chips, dressed baby leaf salad, and chimichurri sauce.', ['gf']),
      ],
    },
    {
      id: 'breakfast-buns',
      title: 'Breakfast buns',
      items: [
        it('hec', 'HEC', '8.5', 'Smashed hash brown, fried egg, melted cheddar, spinach, chipotle ketchup, served in a toasted brioche bun.', ['v']),
        it('bec', 'BEC', '9.5', 'Streaky bacon, fried egg, melted cheddar, spinach, chipotle ketchup, served in a toasted brioche bun.'),
      ],
      footer: ['+ smashed hash brown 2.0 | + avocado salsa 2.5'],
    },
    {
      id: 'breakfast-plates',
      title: 'Breakfast plates',
      items: [
        it('half-breakfast', 'Half Breakfast', '11.5', 'Organic egg cooked any style, pork and leek sausage, smoky beans, smoked back bacon, slow roasted tomatoes, and sourdough toast.'),
        it('champions', 'Breakfast of Champions', '15.8', 'Organic eggs any style with smoky beans, pork and leek sausage, wilted spinach, smoked back bacon, grilled herby mushrooms, hash browns, slow roasted tomatoes, and sourdough toast.'),
        it('green-breakfast', 'Green Breakfast', '13.5', 'Hash browns, grilled herby mushrooms, smashed avocado, wilted spinach, slow-roasted tomatoes, smoky beans, beetroot chutney, and sourdough toast.', undefined, ['+ grilled halloumi 3.5', '+ eggs any style 2.5']),
      ],
    },
    {
      id: 'breakfast-sides',
      title: 'Sides',
      items: [
        it('sourdough', 'Sourdough toast', '2.5', undefined, ['vg']),
        it('fries-am', 'French fries', '4.0', undefined, ['gf', 'vg']),
        it('sides-four', 'Hash browns | Eggs any style | Grilled halloumi | Smashed avocado', '4.0'),
        it('streaky-bacon', 'Smoked streaky bacon', '4.0'),
        it('sausage', 'Pork & leek sausage', '3.5'),
        it('chilli-sauce', 'House chilli sauce', '2.0', undefined, ['gf', 'vg']),
        it('gf-toast', 'Gluten free toast', '3.0', undefined, ['gf']),
      ],
    },
    {
      id: 'kids',
      title: 'Kids',
      items: [
        it('kids-avo', 'Smashed Avo Toast', '7.5'),
        it('kids-eggs', 'Scrambled Eggs on Toast', '7.0'),
        it('kids-french-toast', 'French toast with blueberries & maple syrup', '8.0'),
        it('kids-goujons', 'Chicken goujons & fries', '7.0'),
        it('kids-burger', 'Cheeseburger & Fries', '8.5'),
      ],
    },
  ],
}

export const lunch: Menu = {
  id: 'lunch',
  title: 'Lunch',
  tab: 'Lunch',
  served: 'From twelve o’clock',
  food: true,
  sections: [
    {
      id: 'sweets',
      title: 'Sweets',
      items: [
        it('pastry', 'Pastry', '3.2', 'Pastel de nata'),
        it('cheesecake', 'Cheesecake', '7.5', 'Burnt Basque cheesecake slice, raspberry coulis', ['v']),
      ],
    },
    {
      id: 'lunch-mains',
      title: 'Lunch',
      items: [
        it('smash-burger', 'Cheese Smash Burger', '12.5', 'Smashed beef chuck patty with lollo rosso lettuce, sliced tomato, cucumber pickles, melted American cheese, mustard aioli, served in a toasted brioche bun.', undefined, ['+ french fries 2.5', '+ streaky bacon 3.0']),
        it('california-burrito', 'California Burrito', '13.0', 'Mexican rice, fresh slaw, refried black beans, pico de gallo salsa, grated cheddar, chipotle sauce, sour cream, wrapped in a flour tortilla.', ['v'], ['+ Grilled chicken 3.5', '+ French fries 2.5']),
        it('steak-club', 'Steak Club Sandwich', '15.5', 'Aberdeen Angus steak with caramelised onions, sliced tomato, rocket, aioli, and mustard, served in toasted focaccia.', undefined, ['+ french fries 2.5']),
        it('chicken-wrap', 'Lebanese Chicken Wrap', '11.5', 'Grilled chicken with fresh slaw, lettuce, pickled Turkish chilli, garlic aioli, chilli sauce, wrapped in a flour tortilla.', undefined, ['+ French fries 2.5']),
      ],
    },
    {
      id: 'salads',
      title: 'Salads',
      items: [
        it('halloumi-salad', 'Hot Honey Halloumi Salad', '13.5', 'Hot honey-glazed halloumi, Greek salad, beetroot tzatziki, spiced crispy chickpeas', ['gf', 'vg'], ['+ grilled chorizo 3.0']),
        it('vietnamese-salad', 'Vietnamese Salad', '12.5', 'Chinese cabbage, carrot, chilli, roasted cashews, crispy wonton, fried shallots, mint, basil, and chilli lime dressing.', ['vg', 'gf'], ['+ shredded chicken thigh 3.5']),
      ],
    },
  ],
}

export const drinks: Menu = {
  id: 'drinks',
  title: 'Drinks',
  tab: 'Drinks',
  served: 'Coffee, juice, cocktails, beer and wine',
  food: false,
  sections: [
    {
      id: 'cocktails-fizz',
      title: 'Cocktails | Fizz',
      items: [
        it('mimosa', 'Mimosa', '8.0', 'Prosecco, freshly squeezed orange juice'),
        it('bloody-mary', 'Bloody | Virgin Mary', '12.0 | 6.0', '*Vodka, tomato juice, horseradish, Tapatio hot sauce, Worcestershire sauce, olive brine (*Virgin Mary served without vodka)'),
        it('spicy-margarita', 'Spicy Margarita', '13.0', 'House infused jalapeño and corriander El Tequileno tequila, triple sec, lime, agave, Tajin'),
        it('pentire-margarita', 'Pentire Margarita (non alc)', '9.0', 'Pentire Adrift, lime, agave, Tajin'),
        it('aperol-spritz', 'Aperol Spritz', '11.0', 'Aperol, prosecco, soda, orange'),
        it('hugo-spritz', 'Hugo Spritz', '12.0', 'St Germain, elderflower liquor, prosecco, soda, mint'),
      ],
    },
    {
      id: 'coffee',
      title: 'Coffee',
      items: [
        it('double-espresso', 'Double Espresso', '3.4'),
        it('americano', 'Americano', '3.6'),
        it('latte', 'Latte', '4.2 | 4.5'),
        it('cappuccino', 'Cappuccino', '4.2 | 4.5'),
        it('mocha', 'Mocha', '4.6'),
        it('chai', 'Chai Latte | Dirty Chai', '4.2 | 4.6'),
        it('iced-latte', 'Iced Latte', '4.4'),
        it('iced-mocha', 'Iced Mocha', '4.8'),
        it('iced-flat-white', 'Iced Flat White', '4.2'),
        it('iced-tea', 'Iced Earl Grey & Peach tea', '4.0'),
        it('iced-matcha', 'Iced Matcha', '4.4'),
        it('iced-chai', 'Iced Chai | Dirty Chai', '4.4 | 4.8'),
      ],
    },
    {
      id: 'hot-chocolate',
      title: 'Hot chocolate',
      items: [it('kokoa', 'By Kokoa Collection', '4.2', 'São Tomé chocolate 58%', ['vg'])],
    },
    {
      id: 'tea',
      title: 'Tea',
      items: [it('canton', 'By Canton Tea Co.', 'Cup 3.8 | Pot 4.0', 'English Breakfast, Earl Grey, Triple Mint, Green Boost, Camomile flower')],
    },
    {
      id: 'house-juice',
      title: 'House juice',
      items: [
        it('clean-green', 'Clean green', '6.0', 'Apple, kale, spinach, mint, ginger, lime'),
        it('apple-juice', 'Pressed apple juice', '3.8'),
        it('orange-juice', 'Fresh squeezed orange juice', '4.5'),
      ],
    },
    {
      id: 'smoothies',
      title: 'Smoothies',
      items: [
        it('green-goddess', 'Green Goddess', '7.5', 'spinach, cucumber, apple, pineapple, banana, fresh mint'),
        it('berry-bliss', 'Berry Bliss', '7.8', 'Strawberries, blueberries, raspberries, banana, yoghurt, milk, honey, chia seeds'),
      ],
    },
    {
      id: 'soft-drinks',
      title: 'Soft drinks',
      items: [
        it('lemonaid', 'LemonAID', '4.0', 'Passion Fruit | Lime | Blood Orange | Ginger'),
        it('poppi', 'Poppi', '4.5', 'Raspberry & Rose | Lemon & Lime | Wild Berry'),
        it('coca-cola', 'Coca Cola', '4.2', 'Classic | Diet | Zero'),
        it('belu', 'Belu Mineral Water', 'Sml 3.0 | Lrg 4.5', 'Still or Sparkling'),
        it('franklin', 'Franklin & Sons', '3.5', 'Lemonade | Tonic water | Soda water'),
      ],
    },
    {
      id: 'beer',
      title: 'Beer',
      items: [
        it('peroni', 'Peroni Nastro Azzurra (5%)', '5.5'),
        it('modelo', 'Modelo Especial (4.4%)', '5.5'),
        it('brooklyn', 'Brooklyn Special Effects (0.4%)', '4.9'),
        it('aspalls', 'Aspalls Suffolk Cyder (5.5%)', '5.5'),
        it('daura', 'Daura Damn Gluten Free (5.4)', '5.5'),
      ],
    },
    {
      id: 'white-wine',
      title: 'White wine',
      items: [
        it('les-genets', 'Les Genets Colombard Sauvignon Blanc, France', '8.0 | 32.0'),
        it('trajarinho', 'Trajarinho Vinho Verde, Portugal', '36.0'),
      ],
    },
    {
      id: 'rose',
      title: 'Provence rosé',
      items: [it('recital', 'Recital Cote de Provence, France', '9.5 | 42.0')],
    },
    {
      id: 'red-wine',
      title: 'Red wine',
      items: [
        it('de-chansac', 'De Chansac ‘Old Vine’Carignan, France', '8.0 | 32.0'),
        it('raza', 'Raza Malbec Reserva, Argentina', '36.0'),
      ],
    },
    {
      id: 'fizz',
      title: 'Fizz',
      items: [
        it('valento', 'N.V Valento Prosecco, Italy', '8.0 | 38.0'),
        it('cremant', 'N.V Cremant de Bourgogne Brut, France', '9.5 | 46.0'),
      ],
    },
  ],
}

export const MENUS: Menu[] = [breakfast, lunch, drinks]

export function findItem(id: string): MenuItem | undefined {
  return findIn(MENUS, id)
}
