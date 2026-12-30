import { CafeInfo, MenuAddOn, MenuItem, ParkingRecord } from '../types';

export const DEFAULT_CAFE_INFO: CafeInfo = {
  name: 'Azzulle Café & Restaurant',
  subtitle: 'Continental & Coffee',
  tagline: 'Every cup we pour and every plate we serve is made with love, just for you.',
  location: 'Surya Vihar Entrance, Near DAV College, Jalandhar, Punjab, India',
  phone: '+91 78890 57979',
  whatsappNumber: '919914994135',
  hours: 'Open Daily · 10:00 AM – 9:30 PM',
  instagram: '@azzulle.cafe',
  gstPercent: 5,
  currency: '₹',
  tableCount: 12,
};

const HOT_ADDONS: MenuAddOn[] = [
  { label: 'Vanilla', price: 49 },
  { label: 'Caramel', price: 49 },
  { label: 'Hazelnut', price: 49 },
  { label: 'Extra Shot', price: 49 },
];

const ICED_ADDONS: MenuAddOn[] = [
  { label: 'Vanilla', price: 49 },
  { label: 'Chocolate', price: 49 },
  { label: 'Hazelnut', price: 49 },
  { label: 'Caramel', price: 49 },
];

const PASTA_OPTIONS = ['Spaghetti', 'Farfalle', 'Penne', 'Mix'];

const PIZZA_ADDONS_7: MenuAddOn[] = [{ label: 'Cheese Burst (7")', price: 50 }];
const PIZZA_ADDONS_10: MenuAddOn[] = [{ label: 'Cheese Burst (10")', price: 100 }];

export const CATEGORY_ORDER = [
  'Hot Drinks',
  'Tea',
  'Iced Coffee',
  'Signature Shakes',
  'Mocktails',
  'Gourmet Burgers',
  'Salads',
  'Handcrafted Pizzas',
  'Gourmet Sandwiches',
  'Italian Pasta',
  'Garlic Breads',
  'Meri Maggi',
  'Fries & Sides',
  'Nachos',
  'Multigrain Wraps',
  'Exotic Signature Snacks',
  'The Sweet Spot',
];

export const MENU_GROUPS: { group: string; subtitle: string; categories: string[]; accentImage?: string }[] = [
  {
    group: 'Coffee & Tea',
    subtitle: 'Handcrafted espresso, soothing brews & chilled signatures',
    categories: ['Hot Drinks', 'Tea', 'Iced Coffee'],
    accentImage: '/images/coffee-signature.jpg',
  },
  {
    group: 'Shakes, Burgers & More',
    subtitle: 'Thick indulgent shakes, vibrant mocktails & crisp burgers',
    categories: ['Signature Shakes', 'Mocktails', 'Gourmet Burgers', 'Salads'],
  },
  {
    group: 'Pizza, Pasta & Comfort',
    subtitle: 'Artisan wood-fired pizzas, creamy pastas & classic Maggi',
    categories: ['Handcrafted Pizzas', 'Gourmet Sandwiches', 'Italian Pasta', 'Garlic Breads', 'Meri Maggi'],
  },
  {
    group: 'Bites & Sweets',
    subtitle: 'Loaded fries, exotic nibbles & warm signature desserts',
    categories: ['Fries & Sides', 'Nachos', 'Multigrain Wraps', 'Exotic Signature Snacks', 'The Sweet Spot'],
  },
];

export const INITIAL_MENU: MenuItem[] = [
  // === HOT DRINKS ===
  { id: 'hd-1', name: 'Signature Espresso', description: 'Bold, rich house espresso with a smooth finish', category: 'Hot Drinks', group: 'Coffee & Tea', price: 109, addOns: HOT_ADDONS, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'hd-2', name: 'Doppio', description: 'A double shot of espresso for a stronger kick', category: 'Hot Drinks', group: 'Coffee & Tea', price: 149, addOns: HOT_ADDONS, isVeg: true, isAvailable: true },
  { id: 'hd-3', name: 'Americano', description: 'Espresso lengthened with hot water, clean and bold', category: 'Hot Drinks', group: 'Coffee & Tea', price: 149, addOns: HOT_ADDONS, isVeg: true, isAvailable: true },
  { id: 'hd-4', name: 'Flat White', description: 'Espresso with silky, velvety steamed milk', category: 'Hot Drinks', group: 'Coffee & Tea', price: 149, addOns: HOT_ADDONS, isVeg: true, isAvailable: true },
  { id: 'hd-5', name: 'Affogato', description: 'Hot espresso poured over a scoop of ice cream', category: 'Hot Drinks', group: 'Coffee & Tea', price: 149, addOns: HOT_ADDONS, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'hd-6', name: 'Cortado', description: 'Espresso and warm milk in balance, smooth and strong', category: 'Hot Drinks', group: 'Coffee & Tea', price: 149, addOns: HOT_ADDONS, isVeg: true, isAvailable: true },
  { id: 'hd-7', name: 'The Classic Cappuccino', description: 'Espresso, steamed milk and a cloud of foam', category: 'Hot Drinks', group: 'Coffee & Tea', price: 179, addOns: HOT_ADDONS, isVeg: true, isSignature: true, isAvailable: true, image: '/images/coffee-signature.jpg' },
  { id: 'hd-8', name: 'Café Mocha', description: 'Espresso meets rich chocolate and steamed milk', category: 'Hot Drinks', group: 'Coffee & Tea', price: 199, addOns: HOT_ADDONS, isVeg: true, isAvailable: true },
  { id: 'hd-9', name: 'Caramel Macchiato', description: 'Espresso and milk layered with sweet caramel', category: 'Hot Drinks', group: 'Coffee & Tea', price: 199, addOns: HOT_ADDONS, isVeg: true, isAvailable: true },
  { id: 'hd-10', name: 'Café Latte', description: 'Smooth espresso with creamy steamed milk', category: 'Hot Drinks', group: 'Coffee & Tea', price: 199, addOns: HOT_ADDONS, isVeg: true, isAvailable: true },
  { id: 'hd-11', name: 'Irish Cream Delight', description: 'Coffee with a creamy Irish-cream flavour', category: 'Hot Drinks', group: 'Coffee & Tea', price: 199, addOns: HOT_ADDONS, isVeg: true, isAvailable: true },
  { id: 'hd-12', name: 'Hot Chocolate', description: 'Thick, comforting chocolate served piping hot', category: 'Hot Drinks', group: 'Coffee & Tea', price: 199, addOns: HOT_ADDONS, isVeg: true, isAvailable: true },
  { id: 'hd-13', name: 'White Chocolate', description: 'Silky, sweet and creamy white chocolate drink', category: 'Hot Drinks', group: 'Coffee & Tea', price: 199, addOns: HOT_ADDONS, isVeg: true, isAvailable: true },
  { id: 'hd-14', name: 'Matcha', description: 'Whisked Japanese green tea with steamed milk', category: 'Hot Drinks', group: 'Coffee & Tea', price: 289, addOns: HOT_ADDONS, isVeg: true, isSignature: true, isAvailable: true },

  // === TEA ===
  { id: 'tea-1', name: 'Classic Indian Tea', description: 'Strong, milky and comforting, just like home', category: 'Tea', group: 'Coffee & Tea', price: 99, isVeg: true, isAvailable: true },
  { id: 'tea-2', name: 'Masala Chai', description: 'Indian tea simmered with warming spices', category: 'Tea', group: 'Coffee & Tea', price: 119, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'tea-3', name: 'Kahwa Tea', description: 'Fragrant Kashmiri green tea with whole spices', category: 'Tea', group: 'Coffee & Tea', price: 129, isVeg: true, isAvailable: true },

  // === ICED COFFEE ===
  { id: 'ic-1', name: 'Cold Brew', description: 'Coffee steeped slowly for a smooth, mellow sip', category: 'Iced Coffee', group: 'Coffee & Tea', price: 149, addOns: ICED_ADDONS, isVeg: true, isAvailable: true },
  { id: 'ic-2', name: 'Classic Cold Coffee', description: 'Creamy chilled coffee blended with milk', category: 'Iced Coffee', group: 'Coffee & Tea', price: 179, addOns: ICED_ADDONS, isVeg: true, isAvailable: true },
  { id: 'ic-3', name: 'Iced Latte', description: 'Espresso and cold milk poured over ice', category: 'Iced Coffee', group: 'Coffee & Tea', price: 179, addOns: ICED_ADDONS, isVeg: true, isAvailable: true },
  { id: 'ic-4', name: 'Iced Americano', description: 'Espresso over ice, crisp and bold', category: 'Iced Coffee', group: 'Coffee & Tea', price: 179, addOns: ICED_ADDONS, isVeg: true, isAvailable: true },
  { id: 'ic-5', name: 'Classic Frappe', description: 'Blended coffee, frothy and refreshing', category: 'Iced Coffee', group: 'Coffee & Tea', price: 199, addOns: ICED_ADDONS, isVeg: true, isAvailable: true },
  { id: 'ic-6', name: 'Dark Frappe', description: 'A bolder, chocolatey frappe for coffee lovers', category: 'Iced Coffee', group: 'Coffee & Tea', price: 209, addOns: ICED_ADDONS, isVeg: true, isAvailable: true },
  { id: 'ic-7', name: 'Vietnamese Cold Coffee', description: 'Strong coffee with a sweet, creamy twist', category: 'Iced Coffee', group: 'Coffee & Tea', price: 209, addOns: ICED_ADDONS, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'ic-8', name: 'Devil’s Café Special', description: 'Our signature iced coffee, rich and indulgent', category: 'Iced Coffee', group: 'Coffee & Tea', price: 209, addOns: ICED_ADDONS, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'ic-9', name: 'Strawberry Matcha', description: 'Matcha with sweet strawberry, served cold', category: 'Iced Coffee', group: 'Coffee & Tea', price: 299, addOns: ICED_ADDONS, isVeg: true, isSignature: true, isAvailable: true },

  // === SIGNATURE SHAKES ===
  { id: 'sh-1', name: 'Vanilla Dream Shake', description: 'Classic vanilla, thick, creamy and smooth', category: 'Signature Shakes', group: 'Shakes, Burgers & More', price: 199, isVeg: true, isAvailable: true },
  { id: 'sh-2', name: 'Chocolate Indulgence', description: 'A rich shake for true chocolate lovers', category: 'Signature Shakes', group: 'Shakes, Burgers & More', price: 199, isVeg: true, isAvailable: true },
  { id: 'sh-3', name: 'Banana Bliss Shake', description: 'Fresh banana blended into a creamy shake', category: 'Signature Shakes', group: 'Shakes, Burgers & More', price: 199, isVeg: true, isAvailable: true },
  { id: 'sh-4', name: 'Mango Magic Shake', description: 'Sweet mango blended with cold, creamy milk', category: 'Signature Shakes', group: 'Shakes, Burgers & More', price: 199, isVeg: true, isAvailable: true },
  { id: 'sh-5', name: 'Red Velvet Shake', description: 'Soft red velvet flavour with a creamy finish', category: 'Signature Shakes', group: 'Shakes, Burgers & More', price: 219, isVeg: true, isAvailable: true },
  { id: 'sh-6', name: 'Brownie Blast Shake', description: 'Chocolate shake blended with brownie pieces', category: 'Signature Shakes', group: 'Shakes, Burgers & More', price: 219, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'sh-7', name: 'KitKat Crunch Shake', description: 'Creamy shake with crunchy KitKat bits', category: 'Signature Shakes', group: 'Shakes, Burgers & More', price: 219, isVeg: true, isAvailable: true },
  { id: 'sh-8', name: 'Oreo Overload Shake', description: 'Cookies-and-cream shake packed with Oreo', category: 'Signature Shakes', group: 'Shakes, Burgers & More', price: 219, isVeg: true, isAvailable: true },

  // === MOCKTAILS ===
  { id: 'mk-1', name: 'Fresh Lime Soda', description: 'Zesty lime and fizzy soda, sweet or salted', category: 'Mocktails', group: 'Shakes, Burgers & More', price: 129, optionLabel: 'Style', options: ['Sweet', 'Salted', 'Sweet & Salted'], isVeg: true, isAvailable: true },
  { id: 'mk-2', name: 'Classic Ice Tea', description: 'Chilled tea with a refreshing lemony note', category: 'Mocktails', group: 'Shakes, Burgers & More', price: 139, isVeg: true, isAvailable: true },
  { id: 'mk-3', name: 'Mint Mojito', description: 'Fresh mint, lime and fizz, cool and crisp', category: 'Mocktails', group: 'Shakes, Burgers & More', price: 149, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'mk-4', name: 'Cool Blue', description: 'A bright blue, citrusy summer cooler', category: 'Mocktails', group: 'Shakes, Burgers & More', price: 149, isVeg: true, isAvailable: true },
  { id: 'mk-5', name: 'Café Special Coke', description: 'Our house twist on a chilled cola', category: 'Mocktails', group: 'Shakes, Burgers & More', price: 149, isVeg: true, isAvailable: true },
  { id: 'mk-6', name: 'Strawberry Mojito', description: 'Mint and lime lifted with sweet strawberry', category: 'Mocktails', group: 'Shakes, Burgers & More', price: 159, isVeg: true, isAvailable: true },
  { id: 'mk-7', name: 'Watermelon Mojito', description: 'Juicy watermelon with mint and lime', category: 'Mocktails', group: 'Shakes, Burgers & More', price: 159, isVeg: true, isAvailable: true },

  // === GOURMET BURGERS ===
  { id: 'bg-1', name: 'Crispy Aloo Tikki Burger', description: 'Crunchy potato patty with fresh veggies and sauce', category: 'Gourmet Burgers', group: 'Shakes, Burgers & More', price: 99, isVeg: true, isAvailable: true },
  { id: 'bg-2', name: 'Veggie Delight Burger', description: 'Veggie patty with crisp salad and sauces', category: 'Gourmet Burgers', group: 'Shakes, Burgers & More', price: 129, isVeg: true, isAvailable: true },
  { id: 'bg-3', name: 'Spicy Paneer Crunch Burger', description: 'Crispy paneer patty with a fiery kick', category: 'Gourmet Burgers', group: 'Shakes, Burgers & More', price: 149, isVeg: true, isAvailable: true },
  { id: 'bg-4', name: 'Signature Café Burger', description: 'Our house special, stacked with flavour', category: 'Gourmet Burgers', group: 'Shakes, Burgers & More', price: 149, isVeg: true, isSignature: true, isAvailable: true },

  // === SALADS ===
  { id: 'sl-1', name: 'Green Mix Salad', description: 'Crisp, fresh greens with a light dressing', category: 'Salads', group: 'Shakes, Burgers & More', price: 199, isVeg: true, isAvailable: true },
  { id: 'sl-2', name: 'Protein Salad', description: 'A filling mix of greens and protein-rich toppings', category: 'Salads', group: 'Shakes, Burgers & More', price: 249, isVeg: true, isAvailable: true },
  { id: 'sl-3', name: 'Gym Lover Salad', description: 'Hearty, protein-packed bowl for fitness lovers', category: 'Salads', group: 'Shakes, Burgers & More', price: 269, isVeg: true, isSignature: true, isAvailable: true },

  // === HANDCRAFTED PIZZAS ===
  { id: 'pz-1', name: 'Classic Margherita', description: 'Loaded with cheese', category: 'Handcrafted Pizzas', group: 'Pizza, Pasta & Comfort', price: 199, variants: [{ label: '7 Inch', price: 199 }, { label: '10 Inch', price: 299 }], addOns: [...PIZZA_ADDONS_7, ...PIZZA_ADDONS_10], isVeg: true, isAvailable: true },
  { id: 'pz-2', name: 'Mexican Green Pizza', description: 'Bell pepper, black olive, broccoli, tomato, jalapeño, cottage cheese', category: 'Handcrafted Pizzas', group: 'Pizza, Pasta & Comfort', price: 249, variants: [{ label: '7 Inch', price: 249 }, { label: '10 Inch', price: 349 }], addOns: [...PIZZA_ADDONS_7, ...PIZZA_ADDONS_10], isVeg: true, isAvailable: true },
  { id: 'pz-3', name: 'Tandoori Paneer Tikka Pizza', description: 'Onion, capsicum, tandoori paneer, red paprika', category: 'Handcrafted Pizzas', group: 'Pizza, Pasta & Comfort', price: 249, variants: [{ label: '7 Inch', price: 249 }, { label: '10 Inch', price: 349 }], addOns: [...PIZZA_ADDONS_7, ...PIZZA_ADDONS_10], isVeg: true, isSignature: true, isAvailable: true },
  { id: 'pz-4', name: 'Farmhouse Feast Pizza', description: 'Onion, capsicum, tomato, sweet corn, mushroom', category: 'Handcrafted Pizzas', group: 'Pizza, Pasta & Comfort', price: 249, variants: [{ label: '7 Inch', price: 249 }, { label: '10 Inch', price: 349 }], addOns: [...PIZZA_ADDONS_7, ...PIZZA_ADDONS_10], isVeg: true, isAvailable: true },
  { id: 'pz-5', name: 'Signature Café Special Pizza', description: 'Onion, bell pepper, black olive, baby corn, pineapple, red paprika', category: 'Handcrafted Pizzas', group: 'Pizza, Pasta & Comfort', price: 279, variants: [{ label: '7 Inch', price: 279 }, { label: '10 Inch', price: 379 }], addOns: [...PIZZA_ADDONS_7, ...PIZZA_ADDONS_10], isVeg: true, isSignature: true, isAvailable: true },

  // === GOURMET SANDWICHES ===
  { id: 'sw-1', name: 'Classic Veggie Sandwich', description: 'Fresh veggies layered in toasted bread', category: 'Gourmet Sandwiches', group: 'Pizza, Pasta & Comfort', price: 129, variants: [{ label: 'Half', price: 129 }, { label: 'Full', price: 179 }], isVeg: true, isAvailable: true },
  { id: 'sw-2', name: 'Cheesy Corn Melt', description: 'Sweet corn and melted cheese, toasted golden', category: 'Gourmet Sandwiches', group: 'Pizza, Pasta & Comfort', price: 129, variants: [{ label: 'Half', price: 129 }, { label: 'Full', price: 179 }], isVeg: true, isAvailable: true },
  { id: 'sw-3', name: 'Cheesy Mushroom Sandwich', description: 'Sautéed mushrooms with gooey melted cheese', category: 'Gourmet Sandwiches', group: 'Pizza, Pasta & Comfort', price: 129, variants: [{ label: 'Half', price: 129 }, { label: 'Full', price: 179 }], isVeg: true, isAvailable: true },
  { id: 'sw-4', name: 'Tandoori Paneer Sandwich', description: 'Smoky tandoori paneer with crunchy veggies', category: 'Gourmet Sandwiches', group: 'Pizza, Pasta & Comfort', price: 149, variants: [{ label: 'Half', price: 149 }, { label: 'Full', price: 199 }], isVeg: true, isAvailable: true },
  { id: 'sw-5', name: 'Signature Café Special Sandwich', description: 'Our house special, generously loaded', category: 'Gourmet Sandwiches', group: 'Pizza, Pasta & Comfort', price: 249, isVeg: true, isSignature: true, isAvailable: true },

  // === ITALIAN PASTA ===
  { id: 'pa-1', name: 'Creamy White Sauce', description: 'Rich, silky and cheesy comfort', category: 'Italian Pasta', group: 'Pizza, Pasta & Comfort', price: 249, optionLabel: 'Choose Pasta', options: PASTA_OPTIONS, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'pa-2', name: 'Tangy Red Sauce', description: 'Tomato sauce with herbs and a zesty tang', category: 'Italian Pasta', group: 'Pizza, Pasta & Comfort', price: 249, optionLabel: 'Choose Pasta', options: PASTA_OPTIONS, isVeg: true, isAvailable: true },
  { id: 'pa-3', name: 'Classic Mix Sauce', description: 'The best of both, creamy white meets tangy red', category: 'Italian Pasta', group: 'Pizza, Pasta & Comfort', price: 279, optionLabel: 'Choose Pasta', options: PASTA_OPTIONS, isVeg: true, isSignature: true, isAvailable: true },

  // === GARLIC BREADS ===
  { id: 'gb-1', name: 'Classic Garlic Bread', description: 'Toasted bread with garlic butter', category: 'Garlic Breads', group: 'Pizza, Pasta & Comfort', price: 139, isVeg: true, isAvailable: true },
  { id: 'gb-2', name: 'Cheesy Stuffed Garlic Bread', description: 'Garlic bread stuffed with melted cheese', category: 'Garlic Breads', group: 'Pizza, Pasta & Comfort', price: 179, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'gb-3', name: 'Tandoori Paneer Garlic Bread', description: 'Garlic bread topped with tandoori paneer', category: 'Garlic Breads', group: 'Pizza, Pasta & Comfort', price: 199, isVeg: true, isAvailable: true },

  // === MERI MAGGI ===
  { id: 'mg-1', name: 'Classic Maggi', description: 'The all-time favourite, hot and masaledar', category: 'Meri Maggi', group: 'Pizza, Pasta & Comfort', price: 99, isVeg: true, isAvailable: true },
  { id: 'mg-2', name: 'Cheesy Maggi', description: 'Classic Maggi finished with melted cheese', category: 'Meri Maggi', group: 'Pizza, Pasta & Comfort', price: 119, isVeg: true, isAvailable: true },
  { id: 'mg-3', name: 'Veggie Deluxe Maggi', description: 'Maggi tossed with colourful veggies', category: 'Meri Maggi', group: 'Pizza, Pasta & Comfort', price: 149, isVeg: true, isAvailable: true },

  // === FRIES & SIDES ===
  { id: 'fr-1', name: 'Classic Salted Fries', description: 'Golden, crisp and lightly salted', category: 'Fries & Sides', group: 'Bites & Sweets', price: 149, isVeg: true, isAvailable: true },
  { id: 'fr-2', name: 'Peri Peri Fries', description: 'Crispy fries tossed in spicy peri peri seasoning', category: 'Fries & Sides', group: 'Bites & Sweets', price: 179, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'fr-3', name: 'Potato Wedges', description: 'Thick-cut, crispy outside and fluffy inside', category: 'Fries & Sides', group: 'Bites & Sweets', price: 199, isVeg: true, isAvailable: true },
  { id: 'fr-4', name: 'Cheesy Loaded Fries', description: 'Crisp fries smothered in melted cheese', category: 'Fries & Sides', group: 'Bites & Sweets', price: 209, isVeg: true, isAvailable: true },
  { id: 'fr-5', name: 'Fully Loaded Fries', description: 'Fries piled high with cheese and toppings', category: 'Fries & Sides', group: 'Bites & Sweets', price: 229, isVeg: true, isAvailable: true },

  // === NACHOS ===
  { id: 'nc-1', name: 'Nachos with Salsa', description: 'Crunchy nacho chips with tangy salsa', category: 'Nachos', group: 'Bites & Sweets', price: 149, isVeg: true, isAvailable: true },
  { id: 'nc-2', name: 'Cheesy Baked Nachos', description: 'Nachos baked under a layer of melted cheese', category: 'Nachos', group: 'Bites & Sweets', price: 189, isVeg: true, isAvailable: true },
  { id: 'nc-3', name: 'Cheesy Loaded Nachos', description: 'Loaded with cheese, salsa and toppings', category: 'Nachos', group: 'Bites & Sweets', price: 229, isVeg: true, isSignature: true, isAvailable: true },

  // === MULTIGRAIN WRAPS ===
  { id: 'wr-1', name: 'Garden Veggie Wrap', description: 'Fresh garden veggies in a multigrain wrap', category: 'Multigrain Wraps', group: 'Bites & Sweets', price: 159, isVeg: true, isAvailable: true },
  { id: 'wr-2', name: 'Cheesy Delight Wrap', description: 'Gooey cheese in a soft multigrain wrap', category: 'Multigrain Wraps', group: 'Bites & Sweets', price: 189, isVeg: true, isAvailable: true },
  { id: 'wr-3', name: 'Tandoori Paneer Wrap', description: 'Smoky paneer rolled in a multigrain wrap', category: 'Multigrain Wraps', group: 'Bites & Sweets', price: 199, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'wr-4', name: 'Mexican Paneer Wrap', description: 'Spiced Mexican-style paneer wrap', category: 'Multigrain Wraps', group: 'Bites & Sweets', price: 209, isVeg: true, isAvailable: true },

  // === EXOTIC SIGNATURE SNACKS ===
  { id: 'es-1', name: 'Crispy Dispy Rolls', description: 'Crunchy golden rolls with a savoury filling', category: 'Exotic Signature Snacks', group: 'Bites & Sweets', price: 249, isVeg: true, isAvailable: true },
  { id: 'es-2', name: 'Cheesy Balls', description: 'Crisp outside, gooey cheese inside', category: 'Exotic Signature Snacks', group: 'Bites & Sweets', price: 249, isVeg: true, isAvailable: true },
  { id: 'es-3', name: 'Crispy Nuggets', description: 'Golden, crunchy bite-sized nuggets', category: 'Exotic Signature Snacks', group: 'Bites & Sweets', price: 249, isVeg: true, isAvailable: true },
  { id: 'es-4', name: 'Cheese Corn Roll', description: 'Crispy roll stuffed with cheese and sweet corn', category: 'Exotic Signature Snacks', group: 'Bites & Sweets', price: 299, isVeg: true, isAvailable: true },
  { id: 'es-5', name: 'Spicy Paneer Bites', description: 'Spiced paneer, crisp-fried and addictive', category: 'Exotic Signature Snacks', group: 'Bites & Sweets', price: 349, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'es-6', name: 'Veg Bullets', description: 'Crunchy, spicy veggie bites', category: 'Exotic Signature Snacks', group: 'Bites & Sweets', price: 349, isVeg: true, isAvailable: true },
  { id: 'es-7', name: 'Cigar Rolls', description: 'Long, crispy rolls with a flavourful filling', category: 'Exotic Signature Snacks', group: 'Bites & Sweets', price: 399, isVeg: true, isSignature: true, isAvailable: true },

  // === THE SWEET SPOT ===
  { id: 'ds-1', name: 'Tutti Frutti Delight', description: 'A light, fruity dessert with a sweet, colourful touch', category: 'The Sweet Spot', group: 'Bites & Sweets', price: 199, isVeg: true, isAvailable: true },
  { id: 'ds-2', name: 'Choco Lava', description: 'Warm chocolate cake with a molten centre', category: 'The Sweet Spot', group: 'Bites & Sweets', price: 219, isVeg: true, isSignature: true, isAvailable: true },
  { id: 'ds-3', name: 'Sizzling Brownie & Ice Cream', description: 'Hot brownie served sizzling with cold ice cream', category: 'The Sweet Spot', group: 'Bites & Sweets', price: 249, isVeg: true, isSignature: true, isAvailable: true },
];

export const INITIAL_PARKING_RECORDS: ParkingRecord[] = [
  {
    id: 'PRK-101',
    vehicleNumber: 'PB 08 EN 4412',
    mobileNumber: '+91 98140 55210',
    ownerName: 'Rohan Sharma',
    vehicleType: 'SUV',
    slotNumber: 'P-03',
    tableNumber: 'T04',
    notes: 'Black Creta · Near front gate',
    createdAt: new Date(Date.now() - 28 * 60000).toISOString(),
    status: 'Parked',
  },
  {
    id: 'PRK-102',
    vehicleNumber: 'PB 08 DK 9081',
    mobileNumber: '+91 98765 21044',
    ownerName: 'Mehak Kaur',
    vehicleType: 'Car',
    slotNumber: 'P-07',
    tableNumber: 'T02',
    notes: 'White Swift · Key with valet',
    createdAt: new Date(Date.now() - 12 * 60000).toISOString(),
    status: 'Parked',
  },
];
