import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useShopStore = create(
  persist(
    (set, get) => ({
      cart: [],
      notice: '',
      addToCart: (product) => {
        const existing = get().cart.find((item) => item.id === product.id)
        const cart = existing
          ? get().cart.map((item) =>
              item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
            )
          : [...get().cart, { ...product, quantity: 1 }]
        set({ cart, notice: `${product.name} 장바구니에 담았어요.` })
        window.setTimeout(() => set({ notice: '' }), 2600)
      },
      setQuantity: (id, quantity) =>
        set((state) => ({
          cart:
            quantity < 1
              ? state.cart.filter((item) => item.id !== id)
              : state.cart.map((item) => (item.id === id ? { ...item, quantity } : item)),
        })),
      removeFromCart: (id) =>
        set((state) => ({ cart: state.cart.filter((item) => item.id !== id) })),
      clearCart: () => set({ cart: [] }),
    }),
    {
      name: 'robo-room-demo',
      partialize: ({ cart }) => ({ cart }),
    },
  ),
)
