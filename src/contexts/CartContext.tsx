import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { ShippingDestination } from '@/lib/shippingRates';

interface CartItem {
  id: string;
  name: string;
  title: string | null;
  price: number;
  currency: string;
  image_url: string | null;
  quantity: number;
  // Chosen option for multi-option works, e.g. '23 × 30 cm fine art print' or
  // 'Framed original'. Null/absent for single-option items. The cart id is
  // unique per option, so the same work in two sizes stays two line items.
  variant?: string | null;
  // International shipping tier for this line: paper and small flat
  // items ship "flat", objects and framed pieces ship "parcel"
  // (src/lib/shippingRates.ts). Absent on carts saved before
  // 2026-12-19, which read as "flat".
  shippingClass?: 'flat' | 'parcel';
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: Omit<CartItem, 'quantity'> }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'LOAD_CART'; payload: CartItem[] };

interface CartContextType {
  state: CartState;
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  // Region used to preview shipping in the drawer and on the cart
  // page. Defaults to the United States so the drawer total already
  // includes an estimated shipping charge; the final charge is
  // recomputed server-side from the PayPal shipping address.
  destination: ShippingDestination;
  setDestination: (destination: ShippingDestination) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingItem = state.items.find(item => item.id === action.payload.id);
      
      if (existingItem) {
        const updatedItems = state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
        return calculateTotals(updatedItems);
      } else {
        const updatedItems = [...state.items, { ...action.payload, quantity: 1 }];
        return calculateTotals(updatedItems);
      }
    }
    
    case 'REMOVE_ITEM': {
      const updatedItems = state.items.filter(item => item.id !== action.payload);
      return calculateTotals(updatedItems);
    }
    
    case 'UPDATE_QUANTITY': {
      if (action.payload.quantity <= 0) {
        const updatedItems = state.items.filter(item => item.id !== action.payload.id);
        return calculateTotals(updatedItems);
      } else {
        const updatedItems = state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        );
        return calculateTotals(updatedItems);
      }
    }
    
    case 'CLEAR_CART':
      return { items: [], total: 0, itemCount: 0 };
    
    case 'LOAD_CART':
      return calculateTotals(action.payload);
    
    default:
      return state;
  }
};

const calculateTotals = (items: CartItem[]): CartState => {
  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { items, total, itemCount };
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [], total: 0, itemCount: 0 });
  const [cartOpen, setCartOpen] = React.useState(false);
  const [destination, setDestinationState] = React.useState<ShippingDestination>(() => {
    try {
      return localStorage.getItem('shippingDestination') === 'international'
        ? 'international'
        : 'us';
    } catch {
      return 'us';
    }
  });
  const setDestination = (next: ShippingDestination) => {
    setDestinationState(next);
    try {
      localStorage.setItem('shippingDestination', next);
    } catch {
      // Preview region only; storage failure is harmless.
    }
  };

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const cartItems = JSON.parse(savedCart);
        dispatch({ type: 'LOAD_CART', payload: cartItems });
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state.items));
  }, [state.items]);

  const addItem = (item: Omit<CartItem, 'quantity'>) => {
    dispatch({ type: 'ADD_ITEM', payload: item });
    // Add-to-cart feedback (owner decision, Dec 2026): on desktop the cart
    // drawer slides in; on mobile nothing pops — the header count simply
    // goes up. The breakpoint is the site's own (useIsMobile: 768px).
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
      setCartOpen(true);
    }
  };

  const removeItem = (id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  };

  const updateQuantity = (id: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const openCart = () => setCartOpen(true);
  const closeCart = () => setCartOpen(false);

  return (
    <CartContext.Provider value={{ state, addItem, removeItem, updateQuantity, clearCart, cartOpen, openCart, closeCart, destination, setDestination }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};