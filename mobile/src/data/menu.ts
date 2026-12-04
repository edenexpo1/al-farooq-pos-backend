export type MenuVariant = {
  key: string;
  label: string;
  diet: 'Veg' | 'Egg' | 'Non-Veg';
  half?: number;
  full?: number;
  price?: number;
};

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  description?: string;
  variants?: MenuVariant[];
  diet?: 'Veg' | 'Non-Veg' | 'Egg';
  hideVariantSelector?: boolean;
};

export type MenuCategory = {
  id: string;
  name: string;
  emoji: string;
};

export const categories: MenuCategory[] = [
  { id: 'all', name: 'All', emoji: '🍽️' },
  { id: 'rice', name: 'Rice', emoji: '🍚' },
  { id: 'noodles', name: 'Noodles', emoji: '🍜' },
  { id: 'soup', name: 'Soup', emoji: '🥣' },
  { id: 'dishes', name: 'Dishes', emoji: '🍲' },
  { id: 'chopsuey', name: 'Chopsuey', emoji: '🥘' },
  { id: 'springroll', name: 'Spring Roll', emoji: '🌯' },
  { id: 'kepsa', name: 'Kepsa', emoji: '🍗' },
  { id: 'drinks', name: 'Cold Drinks', emoji: '🥤' },
  { id: 'water', name: 'Water', emoji: '💧' },
];

export const menuItems: MenuItem[] = [
  // Rice
  {
    id: 'AF001',
    name: 'Fried Rice',
    category: 'rice',
    price: 90,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 90, full: 160 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 100, full: 180 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 110, full: 200 },
    ],
  },
  {
    id: 'AF002',
    name: 'Schezwan Fried Rice',
    category: 'rice',
    price: 100,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 100, full: 180 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 110, full: 200 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 120, full: 220 },
    ],
  },
  {
    id: 'AF003',
    name: 'Triple Schezwan Rice',
    category: 'rice',
    price: 140,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 140, full: 250 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 155, full: 275 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 170, full: 300 },
    ],
  },
  {
    id: 'AF004',
    name: 'Hong Kong Fried Rice',
    category: 'rice',
    price: 110,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 110, full: 200 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 120, full: 220 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 130, full: 240 },
    ],
  },
  {
    id: 'AF005',
    name: 'Singapore Fried Rice',
    category: 'rice',
    price: 110,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 110, full: 200 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 120, full: 220 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 130, full: 240 },
    ],
  },
  {
    id: 'AF006',
    name: 'Burnt Garlic Fried Rice',
    category: 'rice',
    price: 110,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 110, full: 200 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 120, full: 220 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 130, full: 240 },
    ],
  },
  {
    id: 'AF007',
    name: 'Combination Rice',
    category: 'rice',
    price: 110,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 110, full: 200 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 120, full: 220 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 130, full: 240 },
    ],
  },
  {
    id: 'AF008',
    name: 'Manchurian Rice',
    category: 'rice',
    price: 130,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 130, full: 240 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 160, full: 280 },
    ],
  },

  // Noodles
  {
    id: 'AF009',
    name: 'Hakka Noodles',
    category: 'noodles',
    price: 90,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 90, full: 160 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 100, full: 180 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 110, full: 200 },
    ],
  },
  {
    id: 'AF010',
    name: 'Schezwan Noodles',
    category: 'noodles',
    price: 100,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 100, full: 180 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 110, full: 200 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 120, full: 220 },
    ],
  },
  {
    id: 'AF011',
    name: 'Triple Schezwan Noodles',
    category: 'noodles',
    price: 140,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 140, full: 250 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 155, full: 275 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 170, full: 300 },
    ],
  },
  {
    id: 'AF012',
    name: 'Hong Kong Noodles',
    category: 'noodles',
    price: 110,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 110, full: 200 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 120, full: 220 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 130, full: 240 },
    ],
  },
  {
    id: 'AF013',
    name: 'Singapore Noodles',
    category: 'noodles',
    price: 110,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 110, full: 200 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 120, full: 220 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 130, full: 240 },
    ],
  },
  {
    id: 'AF014',
    name: 'Manchurian Noodles',
    category: 'noodles',
    price: 130,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 130, full: 240 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 160, full: 280 },
    ],
  },

  // Soup
  {
    id: 'AF015',
    name: 'Manchow Soup',
    category: 'soup',
    price: 70,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 70, full: 130 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 90, full: 160 },
    ],
  },
  {
    id: 'AF016',
    name: 'Hot & Sour Soup',
    category: 'soup',
    price: 70,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 70, full: 130 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 90, full: 160 },
    ],
  },
  {
    id: 'AF017',
    name: 'Sweet Corn Soup',
    category: 'soup',
    price: 70,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 70, full: 130 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 90, full: 160 },
    ],
  },
  {
    id: 'AF018',
    name: 'Lemon Coriander Soup',
    category: 'soup',
    price: 70,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 70, full: 130 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 90, full: 160 },
    ],
  },

  // Dishes
  {
    id: 'AF020',
    name: 'Manchurian',
    category: 'dishes',
    price: 100,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 100, full: 180 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 120, full: 210 },
    ],
  },
  {
    id: 'AF021',
    name: 'Chilly',
    category: 'dishes',
    price: 100,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 100, full: 180 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 120, full: 210 },
    ],
  },
  {
    id: 'AF022',
    name: 'Schezwan',
    category: 'dishes',
    price: 100,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 100, full: 180 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 120, full: 210 },
    ],
  },
  {
    id: 'AF023',
    name: 'Garlic',
    category: 'dishes',
    price: 100,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 100, full: 180 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 120, full: 210 },
    ],
  },
  {
    id: 'AF024',
    name: 'Ginger',
    category: 'dishes',
    price: 100,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 100, full: 180 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 120, full: 210 },
    ],
  },
  {
    id: 'AF042',
    name: 'Hong Kong',
    category: 'dishes',
    price: 100,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 100, full: 180 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 120, full: 210 },
    ],
  },
  {
    id: 'AF043',
    name: 'Sweet & Sour',
    category: 'dishes',
    price: 100,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 100, full: 180 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 120, full: 210 },
    ],
  },
  {
    id: 'AF044',
    name: 'Crispy',
    category: 'dishes',
    price: 100,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 100, full: 180 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 120, full: 210 },
    ],
  },
  {
    id: 'AF045',
    name: 'Bhel',
    category: 'dishes',
    price: 60,
    diet: 'Veg',
    hideVariantSelector: true,
  },
  {
    id: 'AF046',
    name: 'Paneer Chilly',
    category: 'dishes',
    price: 130,
    diet: 'Veg',
    variants: [{ key: 'paneer', label: 'Paneer', diet: 'Veg', half: 130, full: 230 }],
    hideVariantSelector: true,
  },
  {
    id: 'AF047',
    name: 'Paneer Crispy',
    category: 'dishes',
    price: 130,
    diet: 'Veg',
    variants: [{ key: 'paneer', label: 'Paneer', diet: 'Veg', half: 130, full: 230 }],
    hideVariantSelector: true,
  },
  {
    id: 'AF048',
    name: 'Lollypop Fry',
    category: 'dishes',
    price: 150,
    diet: 'Non-Veg',
    variants: [{ key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 150, full: 270 }],
    hideVariantSelector: true,
  },
  {
    id: 'AF049',
    name: 'Lollypop',
    category: 'dishes',
    price: 140,
    diet: 'Non-Veg',
    variants: [{ key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 140, full: 250 }],
    hideVariantSelector: true,
  },
  {
    id: 'AF050',
    name: 'Lollypop Crispy',
    category: 'dishes',
    price: 150,
    diet: 'Non-Veg',
    variants: [{ key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 150, full: 270 }],
    hideVariantSelector: true,
  },

  // Chopsuey
  {
    id: 'AF051',
    name: 'American Chopsuey',
    category: 'chopsuey',
    price: 140,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 140, full: 250 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 160, full: 290 },
    ],
  },
  {
    id: 'AF052',
    name: 'Chinese Chopsuey',
    category: 'chopsuey',
    price: 140,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 140, full: 250 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 160, full: 290 },
    ],
  },
  {
    id: 'AF053',
    name: 'Schezwan Chopsuey',
    category: 'chopsuey',
    price: 150,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 150, full: 270 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 170, full: 310 },
    ],
  },

  // Spring Roll
  {
    id: 'AF054',
    name: 'Spring Roll',
    category: 'springroll',
    price: 80,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', price: 80 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', price: 100 },
    ],
  },
  {
    id: 'AF055',
    name: 'Schezwan Roll',
    category: 'springroll',
    price: 90,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', price: 90 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', price: 110 },
    ],
  },

  // Kepsa
  {
    id: 'AF025',
    name: 'Tandoori Kepsa',
    category: 'kepsa',
    price: 220,
    diet: 'Non-Veg',
    variants: [{ key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 220, full: 420 }],
    hideVariantSelector: true,
  },
  {
    id: 'AF026',
    name: 'Lollypop Kepsa',
    category: 'kepsa',
    price: 200,
    diet: 'Non-Veg',
    variants: [{ key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 200, full: 380 }],
    hideVariantSelector: true,
  },
  {
    id: 'AF027',
    name: 'Chilly Kepsa',
    category: 'kepsa',
    price: 200,
    diet: 'Non-Veg',
    variants: [{ key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 200, full: 380 }],
    hideVariantSelector: true,
  },
  {
    id: 'AF028',
    name: 'Singapore Special Kepsa',
    category: 'kepsa',
    price: 240,
    diet: 'Non-Veg',
    variants: [{ key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 240, full: 450 }],
    hideVariantSelector: true,
  },
  {
    id: 'AF056',
    name: 'Schezwan Special Kepsa',
    category: 'kepsa',
    price: 240,
    diet: 'Non-Veg',
    variants: [{ key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 240, full: 450 }],
    hideVariantSelector: true,
  },

  // Cold Drinks
  { id: 'AF029', name: 'Cold Drink (₹10)', price: 10, category: 'drinks', diet: 'Veg', hideVariantSelector: true },
  { id: 'AF030', name: 'Cold Drink (₹20)', price: 20, category: 'drinks', diet: 'Veg', hideVariantSelector: true },
  { id: 'AF031', name: 'Cold Drink (₹30)', price: 30, category: 'drinks', diet: 'Veg', hideVariantSelector: true },
  { id: 'AF032', name: 'Cold Drink (₹40)', price: 40, category: 'drinks', diet: 'Veg', hideVariantSelector: true },

  // Water
  { id: 'AF040', name: 'Mineral Water (1L)', price: 20, category: 'water', diet: 'Veg', hideVariantSelector: true },
  { id: 'AF041', name: 'Mineral Water (500ml)', price: 10, category: 'water', diet: 'Veg', hideVariantSelector: true },
];
