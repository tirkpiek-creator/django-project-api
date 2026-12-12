import { useState } from 'react'
import { api } from '../api/client'
import { formatMoney, resolveImageUrl, useApp } from '../context/AppContext'
import { FALLBACK_DISH_IMAGE } from '../data/mockData'

export default function CartDrawer() {
  const {
    mode,
    user,
    cart,
    cartCount,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    setDemoData,
    setActivePage,
    notify,
  } = useApp()

  const [submitting, setSubmitting] = useState(false)

  if (!cartOpen) return null

  const subtotal = cart.reduce((sum, item) => sum + Number(item.dish.price) * item.quantity, 0)
  const total = subtotal

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return

    if (mode === 'demo') {
      const nextId = Math.floor(1043 + Math.random() * 900)
      const newOrder = {
        id: nextId,
        user: user?.username || 'alex.rivera',
        status: 'new',
        is_paid: false,
        total_price: total,
        time: new Date().toISOString(),
        items: cart.map((item, idx) => ({
          id: idx + 1,
          dish: item.dish,
          quantity: item.quantity,
          price: Number(item.dish.price),
        })),
      }
      setDemoData((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
      }))
      clearCart()
      setCartOpen(false)
      setActivePage('orders')
      notify(`Order #${nextId} placed! Complete payment using your wallet card.`)
      return
    }

    setSubmitting(true)
    try {
      const items = cart.map((item) => ({ dish: item.dish.id, quantity: item.quantity }))
      await api.createOrder(items)
      clearCart()
      setCartOpen(false)
      setActivePage('orders')
      notify('Order placed successfully!')
    } catch (err) {
      notify(err.message || 'Failed to place order', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-light-inverse-surface/40"
      onClick={() => setCartOpen(false)}
    >
      <aside
        aria-label="Shopping Cart"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-light-surface-container-lowest border-l border-light-outline-variant shadow-2xl flex flex-col justify-between animate-drawer-enter"
      >
        {/* Drawer Header */}
        <header className="px-6 py-5 border-b border-light-outline-variant flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <h1 className="font-headline text-headline-md text-light-on-surface">Your Cart</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm tabular-nums">
              {cartCount} {cartCount === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="w-8 h-8 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8 py-12 gap-4">
            <div className="w-20 h-20 rounded-full bg-light-primary-container flex items-center justify-center text-terracotta-accent">
              <span className="material-symbols-outlined text-display-md" aria-hidden="true">
                shopping_bag
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Your cart is empty
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Add freshly prepared dishes from our menu to start your order.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false)
                setActivePage('menu')
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container font-label text-label-lg transition-colors duration-state-change"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
              {cart.map(({ dish, quantity }) => (
                <div
                  key={dish.id}
                  className="flex items-start gap-3.5 pb-4 border-b border-light-outline-variant"
                >
                  <img
                    src={resolveImageUrl(dish.img) || FALLBACK_DISH_IMAGE}
                    alt={dish.name}
                    className="w-16 h-16 rounded-md object-cover shrink-0 border border-light-outline-variant"
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-headline text-title-md text-light-on-surface">
                        {dish.name}
                      </h2>
                      <span className="font-headline text-title-md text-light-on-surface tabular-nums shrink-0">
                        {formatMoney(Number(dish.price) * quantity)}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {formatMoney(dish.price)} each
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center gap-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => updateCartQty(dish.id, -1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 rounded-sm hover:bg-light-surface-container-low inline-flex items-center justify-center text-light-on-surface"
                        >
                          <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                            remove
                          </span>
                        </button>
                        <span className="font-label text-label-md text-light-on-surface tabular-nums min-w-[16px] text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(dish.id, 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 rounded-sm hover:bg-light-surface-container-low inline-flex items-center justify-center text-light-on-surface"
                        >
                          <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                            add
                          </span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(dish.id)}
                        className="text-light-on-surface-variant hover:text-danger font-label text-label-sm transition-colors duration-state-change"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <footer className="p-6 border-t border-light-outline-variant bg-light-surface-container-low/50 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Subtotal
                  </span>
                  <span className="font-body text-body-md text-light-on-surface tabular-nums">
                    {formatMoney(subtotal)}
                  </span>
                </div>
                <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between">
                  <span className="font-headline text-title-md text-light-on-surface">Total</span>
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    {formatMoney(total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handlePlaceOrder}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container disabled:opacity-60 transition-colors duration-state-change font-label text-label-lg"
              >
                {submitting ? 'Placing Order...' : `Place Order · ${formatMoney(total)}`}
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
