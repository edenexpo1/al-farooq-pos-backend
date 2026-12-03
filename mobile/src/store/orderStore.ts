import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type OrderType = 'dine-in' | 'takeaway' | 'delivery';
export type OrderStatus = 'active' | 'paid' | 'cancelled';
export type PaymentMethod = 'cash' | 'card' | 'upi';

export type OrderItem = {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  qty: number;
  variant?: string;
};

export type Order = {
  id: string;
  type: OrderType;
  tableId?: string;
  tableNumber?: number;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  items: OrderItem[];
  status: OrderStatus;
  paymentMethod?: PaymentMethod;
  discount: number;
  createdAt: number;
  paidAt?: number;
};

type OrderStore = {
  orders: Order[];
  activeOrderId: string | null;

  createOrder: (type: OrderType, params?: Partial<Order>) => string;
  addItem: (orderId: string, item: Omit<OrderItem, 'id'>) => void;
  updateItemQty: (orderId: string, itemId: string, qty: number) => void;
  removeItem: (orderId: string, itemId: string) => void;
  setDiscount: (orderId: string, discount: number) => void;
  payOrder: (orderId: string, method: PaymentMethod) => void;
  cancelOrder: (orderId: string) => void;
  setActiveOrder: (id: string | null) => void;
  getOrder: (id: string) => Order | undefined;
  getActiveOrders: () => Order[];
  getClosedOrders: () => Order[];
  getTableOrder: (tableId: string) => Order | undefined;
};

let _nextId = 1;
const genId = () => `ord-${Date.now()}-${_nextId++}`;

export const useOrderStore = create<OrderStore>()(
  persist(
    (set, get) => ({
      orders: [],
      activeOrderId: null,

      createOrder: (type, params = {}) => {
        const id = genId();
        const order: Order = {
          id,
          type,
          items: [],
          status: 'active',
          discount: 0,
          createdAt: Date.now(),
          ...params,
        };
        set(s => ({ orders: [...s.orders, order], activeOrderId: id }));
        return id;
      },

      addItem: (orderId, item) => {
        set(s => ({
          orders: s.orders.map(o => {
            if (o.id !== orderId) return o;
            const existing = o.items.find(i => i.menuItemId === item.menuItemId && i.variant === item.variant);
            if (existing) {
              return {
                ...o,
                items: o.items.map(i =>
                  i.menuItemId === item.menuItemId && i.variant === item.variant ? { ...i, qty: i.qty + item.qty } : i
                ),
              };
            }
            return { ...o, items: [...o.items, { ...item, id: `item-${Date.now()}` }] };
          }),
        }));
      },

      updateItemQty: (orderId, itemId, qty) => {
        set(s => ({
          orders: s.orders.map(o => {
            if (o.id !== orderId) return o;
            if (qty <= 0) {
              return { ...o, items: o.items.filter(i => i.id !== itemId) };
            }
            return { ...o, items: o.items.map(i => (i.id === itemId ? { ...i, qty } : i)) };
          }),
        }));
      },

      removeItem: (orderId, itemId) => {
        set(s => ({
          orders: s.orders.map(o =>
            o.id === orderId ? { ...o, items: o.items.filter(i => i.id !== itemId) } : o
          ),
        }));
      },

      setDiscount: (orderId, discount) => {
        set(s => ({
          orders: s.orders.map(o => (o.id === orderId ? { ...o, discount } : o)),
        }));
      },

      payOrder: (orderId, method) => {
        set(s => ({
          orders: s.orders.map(o =>
            o.id === orderId
              ? { ...o, status: 'paid', paymentMethod: method, paidAt: Date.now() }
              : o
          ),
          activeOrderId: s.activeOrderId === orderId ? null : s.activeOrderId,
        }));
      },

      cancelOrder: (orderId) => {
        set(s => ({
          orders: s.orders.map(o =>
            o.id === orderId ? { ...o, status: 'cancelled' } : o
          ),
          activeOrderId: s.activeOrderId === orderId ? null : s.activeOrderId,
        }));
      },

      setActiveOrder: (id) => set({ activeOrderId: id }),

      getOrder: (id) => get().orders.find(o => o.id === id),

      getActiveOrders: () => get().orders.filter(o => o.status === 'active'),

      getClosedOrders: () =>
        get().orders.filter(o => o.status === 'paid' || o.status === 'cancelled'),

      getTableOrder: (tableId) =>
        get().orders.find(o => o.tableId === tableId && o.status === 'active'),
    }),
    {
      name: 'al-farooq-orders',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export const calcSubtotal = (items: OrderItem[]) =>
  items.reduce((sum, i) => sum + i.price * i.qty, 0);

export const calcTotal = (items: OrderItem[], discount: number) =>
  Math.max(0, calcSubtotal(items) - discount);
