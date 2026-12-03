export type MenuItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  description?: string;
};

export type MenuCategory = {
  id: string;
  name: string;
  emoji: string;
};

export const categories: MenuCategory[] = [
  { id: 'all', name: 'All', emoji: '🍽️' },
  { id: 'biryani', name: 'Biryani', emoji: '🍚' },
  { id: 'karahi', name: 'Karahi', emoji: '🍲' },
  { id: 'bbq', name: 'BBQ', emoji: '🔥' },
  { id: 'naan', name: 'Naan', emoji: '🫓' },
  { id: 'drinks', name: 'Drinks', emoji: '🥤' },
  { id: 'desserts', name: 'Desserts', emoji: '🍮' },
];

export const menuItems: MenuItem[] = [
  // Biryani
  { id: 'b1', name: 'Chicken Biryani', price: 320, category: 'biryani' },
  { id: 'b2', name: 'Mutton Biryani', price: 450, category: 'biryani' },
  { id: 'b3', name: 'Beef Biryani', price: 380, category: 'biryani' },
  { id: 'b4', name: 'Prawn Biryani', price: 520, category: 'biryani' },
  { id: 'b5', name: 'Veg Biryani', price: 220, category: 'biryani' },

  // Karahi
  { id: 'k1', name: 'Chicken Karahi', price: 680, category: 'karahi' },
  { id: 'k2', name: 'Mutton Karahi', price: 950, category: 'karahi' },
  { id: 'k3', name: 'Beef Karahi', price: 780, category: 'karahi' },
  { id: 'k4', name: 'Kata Kat', price: 550, category: 'karahi' },
  { id: 'k5', name: 'Handi Chicken', price: 720, category: 'karahi' },

  // BBQ
  { id: 'bbq1', name: 'Seekh Kebab (6 pcs)', price: 280, category: 'bbq' },
  { id: 'bbq2', name: 'Chicken Tikka (4 pcs)', price: 320, category: 'bbq' },
  { id: 'bbq3', name: 'Reshmi Kebab (4 pcs)', price: 300, category: 'bbq' },
  { id: 'bbq4', name: 'Boti Kebab (6 pcs)', price: 350, category: 'bbq' },
  { id: 'bbq5', name: 'BBQ Platter', price: 980, category: 'bbq' },

  // Naan
  { id: 'n1', name: 'Plain Naan', price: 25, category: 'naan' },
  { id: 'n2', name: 'Butter Naan', price: 35, category: 'naan' },
  { id: 'n3', name: 'Garlic Naan', price: 45, category: 'naan' },
  { id: 'n4', name: 'Peshwari Naan', price: 55, category: 'naan' },
  { id: 'n5', name: 'Tandoori Roti', price: 20, category: 'naan' },

  // Drinks
  { id: 'd1', name: 'Mango Lassi', price: 120, category: 'drinks' },
  { id: 'd2', name: 'Soft Drink', price: 80, category: 'drinks' },
  { id: 'd3', name: 'Fresh Juice', price: 150, category: 'drinks' },
  { id: 'd4', name: 'Mineral Water', price: 50, category: 'drinks' },
  { id: 'd5', name: 'Kashmiri Chai', price: 100, category: 'drinks' },

  // Desserts
  { id: 'ds1', name: 'Gulab Jamun (2 pcs)', price: 80, category: 'desserts' },
  { id: 'ds2', name: 'Kheer', price: 120, category: 'desserts' },
  { id: 'ds3', name: 'Zarda', price: 150, category: 'desserts' },
  { id: 'ds4', name: 'Phirni', price: 130, category: 'desserts' },
  { id: 'ds5', name: 'Ice Cream', price: 90, category: 'desserts' },
];
