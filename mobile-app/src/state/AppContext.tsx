import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { menuItems as localMenuItems, type MenuItem } from '@/data/menuItems';
import { api, ApiError, setAuthToken } from '@/services/api';
import type { AuthResult, AuthUser, CustomerAddress } from '@/services/auth';
import { readStorage, removeStorage, writeStorage } from '@/services/storage';

export type CartEntry = { menuItemId: string; quantity: number };
export type OrderItem = { name: string; price: number; quantity: number };
export type CustomerOrder = {
  id: string | number;
  orderCode: string;
  items: OrderItem[];
  total: number;
  status: string;
  statusHistory?: { status: string; changedAt: string; changedBy?: string }[];
  serviceType?: 'Pickup' | 'Delivery';
  address?: string | null;
  notes?: string | null;
  paymentStatus: 'Paid' | 'Unpaid';
  paymentMethod?: string | null;
  payerName?: string | null;
  createdAt: string;
};

type AppContextValue = {
  ready: boolean;
  user: AuthUser | null;
  menu: MenuItem[];
  menuError: string;
  cart: CartEntry[];
  orders: CustomerOrder[];
  ordersError: string;
  favoriteIds: string[];
  setSession: (session: AuthResult) => Promise<void>;
  signOut: () => Promise<void>;
  addToCart: (menuItemId: string) => void;
  setCartQuantity: (menuItemId: string, quantity: number) => void;
  removeFromCart: (menuItemId: string) => void;
  clearCart: () => void;
  toggleFavorite: (menuItemId: string) => Promise<void>;
  updateProfile: (changes: Partial<AuthUser> & Record<string, unknown>) => Promise<void>;
  placeOrder: (fulfillment: 'Pickup' | 'Delivery', address: string, notes: string) => Promise<CustomerOrder>;
  cancelOrder: (id: string) => Promise<CustomerOrder>;
  refreshOrders: () => Promise<void>;
  getOrder: (id: string) => Promise<CustomerOrder>;
  payOrder: (id: string, payload: Record<string, string>) => Promise<CustomerOrder>;
};

const localByName = new Map(localMenuItems.map((item) => [item.name.toLowerCase(), item]));
const AppContext = createContext<AppContextValue | null>(null);

function normalizeMenu(rows: any[]): MenuItem[] {
  return rows.map((row) => {
    const local = localByName.get(String(row.name || '').toLowerCase());
    const picture = typeof row.picture === 'string' ? row.picture.trim() : '';
    return {
      id: String(row.id),
      name: String(row.name || local?.name || 'Dish'),
      description: String(row.description || local?.description || ''),
      price: Number(row.price || local?.price || 0),
      category: row.category || local?.category || 'Side dishes',
      available: row.available === undefined ? true : Boolean(row.available),
      image: picture ? { uri: picture } : local?.image,
    };
  });
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>(localMenuItems);
  const [menuError, setMenuError] = useState('');
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [ordersError, setOrdersError] = useState('');
  const [guestFavorites, setGuestFavorites] = useState<string[]>([]);

  const refreshOrders = useCallback(async () => {
    if (!user) return;
    try {
      const rows = await api.get<CustomerOrder[]>('/api/orders');
      setOrders(rows);
      setOrdersError('');
    } catch (error) {
      setOrdersError(error instanceof Error ? error.message : 'Orders could not be loaded.');
      if (error instanceof ApiError && error.status === 401) {
        setAuthToken(null);
        setUser(null);
        await removeStorage('kuro-neko-token');
        await removeStorage('kuro-neko-user');
      }
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const [savedToken, savedUser, savedCart] = await Promise.all([
          readStorage('kuro-neko-token'),
          readStorage('kuro-neko-user'),
          readStorage('kuro-neko-cart'),
        ]);
        if (!active) return;
        if (savedToken) setAuthToken(savedToken);
        if (savedUser) {
          try { setUser(JSON.parse(savedUser) as AuthUser); } catch { await removeStorage('kuro-neko-user'); }
        }
        if (savedCart) {
          try { setCart(JSON.parse(savedCart) as CartEntry[]); } catch { await removeStorage('kuro-neko-cart'); }
        }
        const rows = await api.get<any[]>('/api/menu');
        if (active) {
          setMenu(normalizeMenu(rows));
          setMenuError('');
        }
      } catch (error) {
        if (active) setMenuError(error instanceof Error ? error.message : 'Menu could not be loaded. Showing saved menu items.');
      } finally {
        if (active) setReady(true);
      }
    }
    void initialize();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready && user) void refreshOrders();
  }, [ready, user?.id, refreshOrders]);

  const persistCart = useCallback((next: CartEntry[]) => {
    setCart(next);
    void writeStorage('kuro-neko-cart', JSON.stringify(next));
  }, []);

  const setSession = useCallback(async (session: AuthResult) => {
    setAuthToken(session.token);
    await Promise.all([
      writeStorage('kuro-neko-token', session.token),
      writeStorage('kuro-neko-user', JSON.stringify(session.user)),
    ]);
    setUser(session.user);
    setOrdersError('');
    try {
      const rows = await api.get<CustomerOrder[]>('/api/orders');
      setOrders(rows);
    } catch (error) {
      setOrdersError(error instanceof Error ? error.message : 'Orders could not be loaded.');
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthToken(null);
    setUser(null);
    setOrders([]);
    setOrdersError('');
    await Promise.all([removeStorage('kuro-neko-token'), removeStorage('kuro-neko-user')]);
  }, []);

  const addToCart = useCallback((menuItemId: string) => {
    const existing = cart.find((item) => item.menuItemId === menuItemId);
    persistCart(existing
      ? cart.map((item) => item.menuItemId === menuItemId ? { ...item, quantity: item.quantity + 1 } : item)
      : [...cart, { menuItemId, quantity: 1 }]);
  }, [cart, persistCart]);

  const setCartQuantity = useCallback((menuItemId: string, quantity: number) => {
    if (quantity < 1) {
      persistCart(cart.filter((item) => item.menuItemId !== menuItemId));
      return;
    }
    persistCart(cart.map((item) => item.menuItemId === menuItemId ? { ...item, quantity } : item));
  }, [cart, persistCart]);

  const removeFromCart = useCallback((menuItemId: string) => {
    persistCart(cart.filter((item) => item.menuItemId !== menuItemId));
  }, [cart, persistCart]);

  const clearCart = useCallback(() => persistCart([]), [persistCart]);

  const updateProfile = useCallback(async (changes: Partial<AuthUser> & Record<string, unknown>) => {
    if (!user) throw new Error('Sign in to update your profile.');
    const updated = await api.put<AuthUser>(`/api/profile/${encodeURIComponent(String(user.id))}`, changes);
    setUser(updated);
    await writeStorage('kuro-neko-user', JSON.stringify(updated));
  }, [user]);

  const toggleFavorite = useCallback(async (menuItemId: string) => {
    if (!user) {
      setGuestFavorites((current) => current.includes(menuItemId) ? current.filter((id) => id !== menuItemId) : [...current, menuItemId]);
      return;
    }
    const current = (user.favoriteMenuIds || []).map(String);
    const favoriteMenuIds = current.includes(menuItemId) ? current.filter((id) => id !== menuItemId) : [...current, menuItemId];
    await updateProfile({ favoriteMenuIds });
  }, [updateProfile, user]);

  const placeOrder = useCallback(async (fulfillment: 'Pickup' | 'Delivery', address: string, notes: string) => {
    if (!user) throw new Error('Please sign in before placing an order.');
    const items = cart.flatMap((entry) => {
      const dish = menu.find((item) => item.id === entry.menuItemId);
      return dish ? [{ name: dish.name, price: dish.price, quantity: entry.quantity }] : [];
    });
    if (!items.length) throw new Error('Your cart is empty.');
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await api.post<CustomerOrder>('/api/orders', {
      items,
      total,
      serviceType: fulfillment,
      address: fulfillment === 'Delivery' ? address : '',
      notes,
    });
    setOrders((current) => [order, ...current.filter((item) => String(item.id) !== String(order.id))]);
    setOrdersError('');
    clearCart();
    return order;
  }, [cart, clearCart, menu, user]);

  const getOrder = useCallback((id: string) => api.get<CustomerOrder>(`/api/orders/${encodeURIComponent(id)}`), []);
  const cancelOrder = useCallback(async (id: string) => {
    const updated = await api.put<CustomerOrder>(`/api/orders/${encodeURIComponent(id)}/cancel`, {});
    setOrders((current) => current.map((order) => String(order.id) === String(updated.id) ? updated : order));
    return updated;
  }, []);
  const payOrder = useCallback((id: string, payload: Record<string, string>) => api.put<CustomerOrder>(`/api/orders/${encodeURIComponent(id)}/payment`, payload), []);

  const value = useMemo<AppContextValue>(() => ({
    ready, user, menu, menuError, cart, orders, ordersError,
    favoriteIds: (user?.favoriteMenuIds || guestFavorites).map(String),
    setSession, signOut, addToCart, setCartQuantity, removeFromCart, clearCart,
    toggleFavorite, updateProfile, placeOrder, cancelOrder, refreshOrders, getOrder, payOrder,
  }), [ready, user, menu, menuError, cart, orders, ordersError, guestFavorites, setSession, signOut, addToCart, setCartQuantity, removeFromCart, clearCart, toggleFavorite, updateProfile, placeOrder, cancelOrder, refreshOrders, getOrder, payOrder]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider.');
  return value;
}

export type { CustomerAddress };
