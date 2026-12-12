import { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'
import { formatMoney, resolveImageUrl, useApp } from '../context/AppContext'
import { FALLBACK_DISH_IMAGE } from '../data/mockData'

export default function MenuPage() {
  const { mode, demoData, cart, addToCart, updateCartQty, notify } = useApp()

  const [categories, setCategories] = useState([])
  const [dishes, setDishes] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [hasNext, setHasNext] = useState(false)
  const [hasPrev, setHasPrev] = useState(false)
  const [loading, setLoading] = useState(false)

  const [selectedCategory, setSelectedCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [ordering, setOrdering] = useState('name')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const [detailDish, setDetailDish] = useState(null)
  const [modalQty, setModalQty] = useState(1)

  const pageSize = mode === 'api' ? 5 : 6

  // Load categories
  useEffect(() => {
    if (mode === 'demo') {
      setCategories(demoData.categories)
      return
    }
    let active = true
    api
      .getAllCategories()
      .then((cats) => {
        if (active) setCategories(cats)
      })
      .catch((err) => notify(err.message, 'error'))
    return () => {
      active = false
    }
  }, [mode, demoData.categories, notify])

  // Load dishes
  useEffect(() => {
    if (mode === 'demo') {
      const q = search.trim().toLowerCase()
      let filtered = demoData.dishes.filter((d) => d.is_available)
      if (selectedCategory !== 'all') {
        filtered = filtered.filter((d) => String(d.category) === String(selectedCategory))
      }
      if (q) {
        filtered = filtered.filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            (d.description || '').toLowerCase().includes(q)
        )
      }
      if (minPrice !== '') {
        filtered = filtered.filter((d) => Number(d.price) >= Number(minPrice))
      }
      if (maxPrice !== '') {
        filtered = filtered.filter((d) => Number(d.price) <= Number(maxPrice))
      }
      filtered = [...filtered].sort((a, b) => {
        if (ordering === 'name') return a.name.localeCompare(b.name)
        if (ordering === '-name') return b.name.localeCompare(a.name)
        if (ordering === 'price') return Number(a.price) - Number(b.price)
        return 0
      })
      const start = (page - 1) * pageSize
      const paged = filtered.slice(start, start + pageSize)
      setDishes(paged)
      setTotalCount(filtered.length)
      setHasPrev(page > 1)
      setHasNext(start + pageSize < filtered.length)
      return
    }

    let active = true
    setLoading(true)
    api
      .getDishes({
        category: selectedCategory === 'all' ? '' : selectedCategory,
        search: search.trim(),
        ordering,
        min_price: minPrice,
        max_price: maxPrice,
        page,
      })
      .then((res) => {
        if (!active) return
        setDishes(res.results || [])
        setTotalCount(res.count || 0)
        setHasNext(Boolean(res.next))
        setHasPrev(Boolean(res.previous))
      })
      .catch((err) => {
        if (active) notify(err.message, 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [mode, demoData.dishes, selectedCategory, search, ordering, minPrice, maxPrice, page, pageSize, notify])

  const categoryMap = useMemo(() => {
    const map = {}
    categories.forEach((c) => {
      map[c.id] = c.type_name
    })
    return map
  }, [categories])

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const rangeStart = totalCount === 0 ? 0 : (page - 1) * pageSize + 1
  const rangeEnd = Math.min(totalCount, page * pageSize)

  const openModal = (dish) => {
    setDetailDish(dish)
    setModalQty(1)
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      {/* Page Title & Search/Filter Toolbar */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">Today&apos;s Menu</h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Prepared to order from our wood-fired kitchen.
            </p>
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            Showing {rangeStart}–{rangeEnd} of {totalCount} dishes
          </span>
        </div>

        {/* Search, Sort & Price Range Bar */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <label className="md:col-span-5 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Search</span>
            <div className="relative flex items-center">
              <span className="absolute left-3 text-light-on-surface-variant pointer-events-none" aria-hidden="true">
                <span className="material-symbols-outlined text-title-md">search</span>
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search by dish name or description..."
                className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none"
              />
            </div>
          </label>

          <label className="md:col-span-3 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Sort By</span>
            <select
              value={ordering}
              onChange={(e) => {
                setOrdering(e.target.value)
                setPage(1)
              }}
              className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-body-md text-light-on-surface focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none"
            >
              <option value="name">Name A–Z</option>
              <option value="-name">Name Z–A</option>
              <option value="price">Price Low–High</option>
            </select>
          </label>

          <div className="md:col-span-4 grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">Min Price ($)</span>
              <input
                type="number"
                min="0"
                step="0.50"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value)
                  setPage(1)
                }}
                placeholder="0.00"
                className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-body-md text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">Max Price ($)</span>
              <input
                type="number"
                min="0"
                step="0.50"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value)
                  setPage(1)
                }}
                placeholder="50.00"
                className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-body-md text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Horizontal Scrollable Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Dish categories">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => {
              setSelectedCategory('all')
              setPage(1)
            }}
            className={
              selectedCategory === 'all'
                ? 'shrink-0 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md'
                : 'shrink-0 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface hover:border-terracotta-accent font-label text-label-md transition-colors duration-state-change'
            }
          >
            All
          </button>
          {categories.map((cat) => {
            const active = String(selectedCategory) === String(cat.id)
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(cat.id)
                  setPage(1)
                }}
                className={
                  active
                    ? 'shrink-0 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md'
                    : 'shrink-0 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface hover:border-terracotta-accent font-label text-label-md transition-colors duration-state-change'
                }
              >
                {cat.type_name}
              </button>
            )
          })}
        </div>
      </section>

      {/* 3-Column Responsive Dish Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant animate-pulse"
            />
          ))}
        </div>
      ) : dishes.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-display-md text-light-on-surface-variant">
            restaurant_menu
          </span>
          <h2 className="font-headline text-headline-sm text-light-on-surface">No dishes found</h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Try clearing your search or adjusting the category and price filters.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {dishes.map((dish) => {
            const inCartItem = cart.find((item) => item.dish.id === dish.id)
            const catName = categoryMap[dish.category] || 'Menu'
            const imgSrc = resolveImageUrl(dish.img) || FALLBACK_DISH_IMAGE

            return (
              <article
                key={dish.id}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-state-change flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => openModal(dish)}
                    className="w-full text-left focus:outline-none"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-light-surface-container-low">
                      <img src={imgSrc} alt={dish.name} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-light-surface-container-lowest/95 text-light-on-surface border border-light-outline-variant font-label text-label-sm">
                        {catName}
                      </span>
                    </div>
                    <div className="p-5 pb-3 flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="font-headline text-headline-sm text-light-on-surface">
                          {dish.name}
                        </h2>
                        <span className="font-headline text-title-md text-light-on-surface tabular-nums shrink-0">
                          {formatMoney(dish.price)}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2 text-pretty">
                        {dish.description || 'Prepared fresh to order.'}
                      </p>
                    </div>
                  </button>
                </div>

                <footer className="px-5 pb-5 pt-2">
                  {inCartItem ? (
                    <div className="w-full flex items-center justify-between rounded-md bg-light-primary-container border border-terracotta-accent/30 px-2 py-1.5">
                      <button
                        type="button"
                        onClick={() => updateCartQty(dish.id, -1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 rounded-sm bg-light-surface-container-lowest text-light-on-primary-container hover:bg-light-primary hover:text-light-on-primary inline-flex items-center justify-center transition-colors duration-state-change"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          remove
                        </span>
                      </button>
                      <span className="font-label text-label-lg text-light-on-primary-container tabular-nums">
                        {inCartItem.quantity} in cart
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(dish.id, 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 rounded-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container inline-flex items-center justify-center transition-colors duration-state-change"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          add
                        </span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(dish, 1)
                        notify(`Added ${dish.name} to cart`)
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container transition-colors duration-state-change font-label text-label-lg"
                    >
                      + Add to Cart
                    </button>
                  )}
                </footer>
              </article>
            )
          })}
        </section>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <nav aria-label="Pagination" className="pt-4 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface disabled:text-light-on-surface-variant disabled:cursor-not-allowed hover:border-terracotta-accent font-label text-label-md transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_left
            </span>
            <span>Previous</span>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setPage(num)}
              aria-current={page === num ? 'page' : undefined}
              className={
                page === num
                  ? 'w-9 h-9 rounded-md bg-light-primary text-light-on-primary font-label text-label-md tabular-nums'
                  : 'w-9 h-9 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-terracotta-accent font-label text-label-md tabular-nums transition-colors duration-state-change'
              }
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => setPage((p) => p + 1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface disabled:text-light-on-surface-variant disabled:cursor-not-allowed hover:border-terracotta-accent font-label text-label-md transition-colors duration-state-change"
          >
            <span>Next</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </nav>
      )}

      {/* Dish Detail Modal */}
      {detailDish && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-inverse-surface/40"
          onClick={() => setDetailDish(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-xl overflow-hidden w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-light-surface-container-low">
              <img
                src={resolveImageUrl(detailDish.img) || FALLBACK_DISH_IMAGE}
                alt={detailDish.name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setDetailDish(null)}
                aria-label="Close dialog"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-light-surface-container-lowest/95 text-light-on-surface shadow-sm inline-flex items-center justify-center hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm mb-2">
                    {categoryMap[detailDish.category] || 'Menu'}
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {detailDish.name}
                  </h2>
                </div>
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {formatMoney(detailDish.price)}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {detailDish.description || 'Prepared fresh to order.'}
              </p>
              <div className="pt-2 flex items-center justify-between gap-4 border-t border-light-outline-variant">
                <div className="inline-flex items-center gap-3 rounded-md border border-light-outline-variant px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 rounded-sm hover:bg-light-surface-container-low inline-flex items-center justify-center text-light-on-surface"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      remove
                    </span>
                  </button>
                  <span className="font-label text-label-lg text-light-on-surface tabular-nums min-w-[20px] text-center">
                    {modalQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-8 h-8 rounded-sm hover:bg-light-surface-container-low inline-flex items-center justify-center text-light-on-surface"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      add
                    </span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(detailDish, modalQty)
                    notify(`Added ${modalQty} × ${detailDish.name} to cart`)
                    setDetailDish(null)
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container transition-colors duration-state-change font-label text-label-lg"
                >
                  Add to Cart · {formatMoney(Number(detailDish.price) * modalQty)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
