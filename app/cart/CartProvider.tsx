"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

// One line per product. quantity is always a positive whole number.
export type CartItem = {
  productId: string;
  quantity: number;
};

type Cart = {
  items: CartItem[];
  // False until the saved cart has been read, so pages can tell
  // "not read yet" apart from "empty".
  loaded: boolean;
  // Goes up by one on every add, so the badge knows when to animate.
  addCount: number;
  addItem: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const storageKey = "knas-och-krisp-cart";

const CartContext = createContext<Cart | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  // Saving waits until the saved cart is loaded, so an empty cart never overwrites it.
  const [loaded, setLoaded] = useState(false);
  const [addCount, setAddCount] = useState(0);

  // localStorage only exists in the browser, so the cart is read after the first render.
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setItems(JSON.parse(saved));
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(storageKey, JSON.stringify(items));
    }
  }, [items, loaded]);

  // Adding a product that is already in the cart adds to its quantity.
  function addItem(productId: string, quantity = 1) {
    setAddCount((count) => count + 1);
    setItems((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (!existing) {
        return [...current, { productId, quantity }];
      }
      return current.map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity + quantity }
          : item,
      );
    });
  }

  // Only a positive whole number is a quantity. Anything else is ignored.
  function setQuantity(productId: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      return;
    }
    setItems((current) =>
      current.map((item) =>
        item.productId === productId ? { ...item, quantity } : item,
      ),
    );
  }

  function removeItem(productId: string) {
    setItems((current) =>
      current.filter((item) => item.productId !== productId),
    );
  }

  function clearCart() {
    setItems([]);
  }

  return (
    <CartContext
      value={{
        items,
        loaded,
        addCount,
        addItem,
        setQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) {
    throw new Error("useCart must be used inside <CartProvider>.");
  }
  return cart;
}
