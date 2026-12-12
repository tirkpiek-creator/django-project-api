import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { formatMoney, useApp } from '../context/AppContext'

const STATUS_BADGE = {
  new: 'bg-info-container text-on-info-container',
  preparing: 'bg-warning-container text-on-warning-container',
  ready: 'bg-success-container text-on-success-container',
  arriving: 'bg-info-container text-on-info-container',
  canceled: 'bg-danger-container text-on-danger-container',
}

function formatOrderTime(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export default function OrdersPage() {
  const { mode, demoData, setDemoData, setActivePage, notify } = useApp()

  const [orders, setOrders] = useState([])
  const [cards, setCards] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [ordering, setOrdering] = useState('-time')
  const [page, setPage] = useState(1)
  const [hasNext, setHasNext] = useState(false)
  const [hasPrev, setHasPrev] = useState(false)
  const [loading, setLoading] = useState(false)

  const [expandedMap, setExpandedMap] = useState({})
  const [detailCache, setDetailCache] = useState({})
  const [payModalOrder, setPayModalOrder] = useState(null)
  const [selectedCardId, setSelectedCardId] = useState(null)
  const [paying, setPaying] = useState(false)

  const loadOrders = async () => {
    if (mode === 'demo') {
      const q = search.trim().toLowerCase()
      let list = [...demoData.orders]
      if (statusFilter !== 'all') {
        list = list.filter((o) => o.status === statusFilter)
      }
      if (q) {
        list = list.filter(
          (o) =>
            String(o.id).includes(q) ||
            (o.items || []).some((it) => it.dish?.name?.toLowerCase().includes(q))
        )
      }
      list.sort((a, b) => {
        if (ordering === 'total_price') return Number(a.total_price) - Number(b.total_price)
        if (ordering === 'status') return a.status.localeCompare(b.status)
        return new Date(b.time).getTime() - new Date(a.time).getTime()
      })
      setOrders(list)
      setCards(demoData.cards)
      if (demoData.cards.length > 0 && !selectedCardId) {
        setSelectedCardId(demoData.cards[0].id)
      }
      return
    }

    setLoading(true)
    try {
      const [ordersRes, cardsList] = await Promise.all([
        api.getOrders({
          status: statusFilter === 'all' ? '' : statusFilter,
          search: search.trim(),
          ordering: ordering === '-time' ? 'time' : ordering,
          page,
        }),
        api.getAllCards().catch(() => []),
      ])
      setOrders(ordersRes.results || [])
      setHasNext(Boolean(ordersRes.next))
      setHasPrev(Boolean(ordersRes.previous))
      setCards(cardsList)
      if (cardsList.length > 0 && !selectedCardId) {
        setSelectedCardId(cardsList[0].id)
      }
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, demoData.orders, demoData.cards, statusFilter, search, ordering, page])

  const toggleExpand = async (order, key) => {
    const nextOpen = !expandedMap[key]
    setExpandedMap((prev) => ({ ...prev, [key]: nextOpen }))
    if (nextOpen && mode === 'api' && order.id && !detailCache[order.id]) {
      try {
        const detail = await api.getOrderDetail(order.id)
        setDetailCache((prev) => ({ ...prev, [order.id]: detail }))
      } catch (err) {
        notify(err.message, 'error')
      }
    }
  }

  const handleCancelOrder = async (order) => {
    if (mode === 'demo') {
      setDemoData((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === order.id ? { ...o, status: 'canceled' } : o
        ),
      }))
      notify(`Order #${order.id} canceled`)
      return
    }
    if (!order.id) {
      notify('Order ID is not exposed by list endpoint; open or configure Order_Serializer id.', 'error')
      return
    }
    try {
      await api.cancelOrder(order.id)
      notify(`Order #${order.id} canceled`)
      loadOrders()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleConfirmPay = async () => {
    if (!payModalOrder || !selectedCardId) return

    if (mode === 'demo') {
      const card = demoData.cards.find((c) => c.id === selectedCardId)
      if (!card) return
      const balance = Number(card.balans)
      const total = Number(payModalOrder.total_price)
      if (balance < total) {
        notify('Insufficient card balance. Please top up your card.', 'error')
        return
      }
      setDemoData((prev) => ({
        ...prev,
        cards: prev.cards.map((c) =>
          c.id === card.id ? { ...c, balans: (Number(c.balans) - total).toFixed(2) } : c
        ),
        orders: prev.orders.map((o) =>
          o.id === payModalOrder.id ? { ...o, is_paid: true, status: 'ready' } : o
        ),
      }))
      setPayModalOrder(null)
      notify(`Payment successful for Order #${payModalOrder.id}!`)
      return
    }

    if (!payModalOrder.id) {
      notify('Order ID is missing on list response.', 'error')
      return
    }
    setPaying(true)
    try {
      await api.payOrder(payModalOrder.id, selectedCardId)
      setPayModalOrder(null)
      notify(`Order #${payModalOrder.id} paid successfully!`)
      loadOrders()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setPaying(false)
    }
  }

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'new', label: 'New' },
    { id: 'preparing', label: 'Preparing' },
    { id: 'ready', label: 'Ready' },
    { id: 'arriving', label: 'Arriving' },
    { id: 'canceled', label: 'Canceled' },
  ]

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">My Orders</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Track live preparation status and pay for pending orders with your wallet cards.
          </p>
        </div>
      </div>

      {/* Status Filter Tabs + Search & Sort */}
      <section className="flex flex-col gap-4">
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Order status filter"
        >
          {tabs.map((tab) => {
            const active = statusFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatusFilter(tab.id)
                  setPage(1)
                }}
                className={
                  active
                    ? 'shrink-0 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md'
                    : 'shrink-0 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface font-label text-label-md'
                }
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative flex items-center">
            <span
              className="absolute left-3.5 text-light-on-surface-variant pointer-events-none"
              aria-hidden="true"
            >
              <span className="material-symbols-outlined text-title-md">search</span>
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search by order # or dish name..."
              className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-4">
            <select
              aria-label="Sort orders"
              value={ordering}
              onChange={(e) => {
                setOrdering(e.target.value)
                setPage(1)
              }}
              className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-md text-light-on-surface focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none"
            >
              <option value="-time">Sort: Newest</option>
              <option value="total_price">Sort: Price</option>
              <option value="status">Sort: Status</option>
            </select>
          </div>
        </div>
      </section>

      {/* Order List Cards */}
      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-display-md text-light-on-surface-variant">
            receipt_long
          </span>
          <h2 className="font-headline text-headline-sm text-light-on-surface">No orders yet</h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Explore the menu and place your first order.
          </p>
          <button
            type="button"
            onClick={() => setActivePage('menu')}
            className="mt-1 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            Browse Menu
          </button>
        </div>
      ) : (
        <section className="flex flex-col gap-4">
          {orders.map((order, idx) => {
            const key = order.id ?? `order-${idx}`
            const isExpanded = expandedMap[key] ?? (idx === 0 && order.status === 'new')
            const items = order.items || detailCache[order.id]?.items || []
            const canAct = order.status === 'new' && !order.is_paid
            const isCanceled = order.status === 'canceled'

            return (
              <article
                key={key}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 sm:p-6 shadow-sm flex flex-col gap-4"
              >
                <header className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-headline text-headline-sm text-light-on-surface tabular-nums">
                      Order {order.id ? `#${order.id}` : `#${idx + 1}`}
                    </h2>
                    <span
                      className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                        STATUS_BADGE[order.status] || 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      {order.status}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                        order.is_paid
                          ? 'bg-success-container text-on-success-container'
                          : isCanceled
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {order.is_paid ? 'Paid' : 'Unpaid'}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {formatOrderTime(order.time)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`font-headline text-headline-sm tabular-nums ${
                        isCanceled
                          ? 'text-light-on-surface-variant line-through'
                          : 'text-light-on-surface'
                      }`}
                    >
                      {formatMoney(order.total_price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleExpand(order, key)}
                      aria-expanded={isExpanded}
                      aria-label="Toggle ordered dishes"
                      className="w-8 h-8 rounded-md hover:bg-light-surface-container-low inline-flex items-center justify-center text-light-on-surface-variant"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {isExpanded ? 'expand_less' : 'expand_more'}
                      </span>
                    </button>
                  </div>
                </header>

                {isExpanded && (
                  <div className="rounded-md bg-light-surface-container-low/60 border border-light-outline-variant px-4 py-3 flex flex-col gap-2">
                    {items.length === 0 ? (
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {mode === 'api' && !order.id
                          ? 'Item details require order ID in API serializer.'
                          : 'No line items available.'}
                      </span>
                    ) : (
                      items.map((item, i) => (
                        <div key={item.id ?? i} className="flex items-center justify-between text-body-md">
                          <span className="font-body text-body-md text-light-on-surface">
                            {item.quantity} × {item.dish?.name || `Dish #${item.dish}`}
                          </span>
                          <span className="font-body text-body-md text-light-on-surface tabular-nums">
                            {formatMoney(Number(item.price) * item.quantity)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {canAct && (
                  <footer className="pt-1 flex flex-wrap items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order)}
                      className="px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-danger text-danger hover:bg-danger-container font-label text-label-lg transition-colors duration-state-change"
                    >
                      Cancel Order
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPayModalOrder(order)
                        if (cards.length > 0 && !selectedCardId) {
                          setSelectedCardId(cards[0].id)
                        }
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container font-label text-label-lg transition-colors duration-state-change"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        credit_card
                      </span>
                      <span>Pay with Card</span>
                    </button>
                  </footer>
                )}
              </article>
            )
          })}
        </section>
      )}

      {mode === 'api' && (hasPrev || hasNext) && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40 font-label text-label-md"
          >
            Previous
          </button>
          <span className="font-label text-label-md tabular-nums">Page {page}</span>
          <button
            type="button"
            disabled={!hasNext}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest disabled:opacity-40 font-label text-label-md"
          >
            Next
          </button>
        </div>
      )}

      {/* Pay for Order Modal */}
      {payModalOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-inverse-surface/40"
          onClick={() => setPayModalOrder(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-xl w-full max-w-md"
          >
            <header className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-light-outline-variant">
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Pay for Order <span className="tabular-nums">#{payModalOrder.id}</span>
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Choose a digital wallet card to complete payment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayModalOrder(null)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <div className="px-6 py-5 flex flex-col gap-4">
              <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant px-4 py-3 flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Order Total
                </span>
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {formatMoney(payModalOrder.total_price)}
                </span>
              </div>

              {cards.length === 0 ? (
                <div className="p-4 rounded-md bg-warning-container text-on-warning-container flex flex-col gap-2">
                  <p className="font-body text-body-sm">
                    You have no saved wallet cards yet. Add a card first to pay.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setPayModalOrder(null)
                      setActivePage('wallet')
                    }}
                    className="self-start font-label text-label-md underline"
                  >
                    Go to My Cards
                  </button>
                </div>
              ) : (
                <fieldset className="flex flex-col gap-2.5">
                  <legend className="font-label text-label-md text-light-on-surface mb-1">
                    Select Saved Payment Card
                  </legend>
                  {cards.map((card) => {
                    const selected = selectedCardId === card.id
                    return (
                      <label
                        key={card.id}
                        className={`flex items-center justify-between gap-3 p-3.5 rounded-md border cursor-pointer transition-colors duration-state-change ${
                          selected
                            ? 'border-terracotta-accent bg-light-primary-container/40'
                            : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-terracotta-accent'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment-card"
                            checked={selected}
                            onChange={() => setSelectedCardId(card.id)}
                            className="text-light-primary focus:ring-terracotta-accent"
                          />
                          <div>
                            <p className="font-label text-label-lg text-light-on-surface tabular-nums">
                              {card.card_number}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                              {card.label || 'Wallet Card'}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-headline text-title-md tabular-nums ${
                            Number(card.balans) >= Number(payModalOrder.total_price)
                              ? 'text-success'
                              : 'text-danger'
                          }`}
                        >
                          {formatMoney(card.balans)}
                        </span>
                      </label>
                    )
                  })}
                </fieldset>
              )}
            </div>

            <footer className="flex items-center justify-end gap-3 px-6 pb-6 pt-3">
              <button
                type="button"
                onClick={() => setPayModalOrder(null)}
                className="px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={paying || cards.length === 0 || !selectedCardId}
                onClick={handleConfirmPay}
                className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container disabled:opacity-50 font-label text-label-lg transition-colors duration-state-change"
              >
                {paying ? 'Processing...' : 'Confirm Payment'}
              </button>
            </footer>
          </div>
        </div>
      )}
    </main>
  )
}
