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
  diet?: 'Veg' | 'Non-Veg';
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
  { id: 'gravy', name: 'Gravy', emoji: '🍲' },
  { id: 'bbq', name: 'BBQ', emoji: '🔥' },
  { id: 'naan', name: 'Naan', emoji: '🫓' },
  { id: 'drinks', name: 'Drinks', emoji: '🥤' },
  { id: 'desserts', name: 'Desserts', emoji: '🍮' },
];

export const menuItems: MenuItem[] = [
  // Rice
  {
    id: 'r1',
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
    id: 'r2',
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

  // Noodles
  {
    id: 'n1',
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

  // Soup
  {
    id: 's1',
    name: 'Manchow Soup',
    category: 'soup',
    price: 70,
    diet: 'Veg',
    variants: [
      { key: 'veg', label: 'Veg', diet: 'Veg', half: 70, full: 130 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 90, full: 160 },
    ],
  },

  // Gravy
  {
    id: 'g1',
    name: 'Chilli Gravy',
    category: 'gravy',
    price: 130,
    diet: 'Veg',
    variants: [
      { key: 'paneer', label: 'Paneer', diet: 'Veg', half: 130, full: 230 },
      { key: 'egg', label: 'Egg', diet: 'Egg', half: 120, full: 210 },
      { key: 'chicken', label: 'Chicken', diet: 'Non-Veg', half: 140, full: 250 },
    ],
  },

  // BBQ
  { id: 'bbq1', name: 'Seekh Kebab (6 pcs)', price: 280, category: 'bbq', diet: 'Non-Veg' },
  { id: 'bbq2', name: 'Chicken Tikka (4 pcs)', price: 320, category: 'bbq', diet: 'Non-Veg' },
  { id: 'bbq3', name: 'Reshmi Kebab (4 pcs)', price: 300, category: 'bbq', diet: 'Non-Veg' },

  // Naan
  { id: 'nd1', name: 'Plain Naan', price: 25, category: 'naan', diet: 'Veg' },
  { id: 'nd2', name: 'Butter Naan', price: 35, category: 'naan', diet: 'Veg' },
  { id: 'nd3', name: 'Garlic Naan', price: 45, category: 'naan', diet: 'Veg' },
  { id: 'nd4', name: 'Peshwari Naan', price: 55, category: 'naan', diet: 'Veg' },

  // Drinks
  { id: 'd1', name: 'Mango Lassi', price: 120, category: 'drinks', diet: 'Veg' },
  { id: 'd2', name: 'Soft Drink', price: 80, category: 'drinks', diet: 'Veg' },
  { id: 'd3', name: 'Fresh Juice', price: 150, category: 'drinks', diet: 'Veg' },
  { id: 'd4', name: 'Mineral Water', price: 50, category: 'drinks', diet: 'Veg' },

  // Desserts
  { id: 'ds1', name: 'Gulab Jamun (2 pcs)', price: 80, category: 'desserts', diet: 'Veg' },
  { id: 'ds2', name: 'Kheer', price: 120, category: 'desserts', diet: 'Veg' },
  { id: 'ds3', name: 'Ice Cream', price: 90, category: 'desserts', diet: 'Veg' },
];
