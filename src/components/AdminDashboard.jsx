import { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'
import { formatMoney, resolveImageUrl, useApp } from '../context/AppContext'
import { FALLBACK_DISH_IMAGE } from '../data/mockData'

export default function AdminDashboard() {
  const { mode, demoData, setDemoData, setActivePage, notify, resetDemoData } = useApp()

  const [section, setSection] = useState('overview')
  const [orders, setOrders] = useState([])
  const [dishes, setDishes] = useState([])
  const [categories, setCategories] = useState([])

  const [newCategoryName, setNewCategoryName] = useState('')
  const [editingCat, setEditingCat] = useState(null)
  const [editCatName, setEditCatName] = useState('')

  const [dishModalOpen, setDishModalOpen] = useState(false)
  const [editingDish, setEditingDish] = useState(null)
  const [dishForm, setDishForm] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    is_available: true,
    imgFile: null,
    imgPreview: '',
  })

  const loadAdminData = async () => {
    if (mode === 'demo') {
      setOrders(demoData.orders)
      setDishes(demoData.dishes)
      setCategories(demoData.categories)
      return
    }
    try {
      const [catsRes, dishesRes, ordersRes] = await Promise.all([
        api.adminListCategories(),
        api.adminListDishes(),
        api.adminListOrders(),
      ])
      setCategories(Array.isArray(catsRes) ? catsRes : catsRes.results || [])
      setDishes(Array.isArray(dishesRes) ? dishesRes : dishesRes.results || [])
      setOrders(Array.isArray(ordersRes) ? ordersRes : ordersRes.results || [])
    } catch (err) {
      notify(err.message || 'Admin access required (is_staff=True).', 'error')
    }
  }

  useEffect(() => {
    loadAdminData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, demoData.orders, demoData.dishes, demoData.categories])

  const categoryMap = useMemo(() => {
    const map = {}
    categories.forEach((c) => {
      map[c.id] = c.type_name
    })
    return map
  }, [categories])

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.is_paid || o.status === 'ready' || o.status === 'arriving')
        .reduce((sum, o) => sum + Number(o.total_price || 0), 0),
    [orders]
  )

  const activeDishCount = useMemo(
    () => dishes.filter((d) => d.is_available).length,
    [dishes]
  )

  const handleOrderStatusChange = async (order, nextStatus) => {
    if (mode === 'demo') {
      setDemoData((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)),
      }))
      notify(`Order #${order.id} updated to ${nextStatus}`)
      return
    }
    try {
      await api.adminUpdateOrder({ status: nextStatus })
      notify(`Updated order status to ${nextStatus}`)
      loadAdminData()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleDeleteOrder = async (order) => {
    if (mode === 'demo') {
      setDemoData((prev) => ({
        ...prev,
        orders: prev.orders.filter((o) => o.id !== order.id),
      }))
      notify(`Order #${order.id} deleted`)
      return
    }
    try {
      await api.adminDeleteOrder()
      loadAdminData()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleToggleDishAvailability = async (dish) => {
    if (mode === 'demo') {
      setDemoData((prev) => ({
        ...prev,
        dishes: prev.dishes.map((d) =>
          d.id === dish.id ? { ...d, is_available: !d.is_available } : d
        ),
      }))
      notify(`${dish.name} marked ${!dish.is_available ? 'available' : 'unavailable'}`)
      return
    }
    try {
      await api.adminUpdateDish({ is_available: !dish.is_available })
      loadAdminData()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const openAddDishModal = () => {
    setEditingDish(null)
    setDishForm({
      name: '',
      category: categories[0]?.id || '',
      price: '',
      description: '',
      is_available: true,
      imgFile: null,
      imgPreview: '',
    })
    setDishModalOpen(true)
  }

  const openEditDishModal = (dish) => {
    setEditingDish(dish)
    setDishForm({
      name: dish.name,
      category: dish.category,
      price: String(dish.price),
      description: dish.description || '',
      is_available: Boolean(dish.is_available),
      imgFile: null,
      imgPreview: resolveImageUrl(dish.img) || '',
    })
    setDishModalOpen(true)
  }

  const handleDishFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setDishForm((prev) => ({ ...prev, imgFile: file, imgPreview: String(reader.result || '') }))
    }
    reader.readAsDataURL(file)
  }

  const handleSaveDish = async (e) => {
    e.preventDefault()
    if (!dishForm.name.trim() || !dishForm.price) {
      notify('Dish name and price are required.', 'error')
      return
    }

    if (mode === 'demo') {
      if (editingDish) {
        setDemoData((prev) => ({
          ...prev,
          dishes: prev.dishes.map((d) =>
            d.id === editingDish.id
              ? {
                  ...d,
                  name: dishForm.name.trim(),
                  category: Number(dishForm.category),
                  price: Number(dishForm.price),
                  description: dishForm.description.trim(),
                  is_available: dishForm.is_available,
                  img: dishForm.imgPreview || d.img,
                }
              : d
          ),
        }))
        notify(`Updated ${dishForm.name.trim()}`)
      } else {
        const created = {
          id: Date.now(),
          name: dishForm.name.trim(),
          category: Number(dishForm.category) || categories[0]?.id || 1,
          price: Number(dishForm.price),
          description: dishForm.description.trim(),
          is_available: dishForm.is_available,
          img: dishForm.imgPreview || FALLBACK_DISH_IMAGE,
        }
        setDemoData((prev) => ({ ...prev, dishes: [created, ...prev.dishes] }))
        notify(`Created dish ${created.name}`)
      }
      setDishModalOpen(false)
      return
    }

    try {
      if (editingDish) {
        await api.adminUpdateDish({
          name: dishForm.name.trim(),
          category: Number(dishForm.category),
          price: Math.round(Number(dishForm.price)),
          description: dishForm.description.trim(),
          is_available: dishForm.is_available,
        })
      } else {
        const fd = new FormData()
        fd.append('name', dishForm.name.trim())
        fd.append('category', String(dishForm.category))
        fd.append('price', String(Math.round(Number(dishForm.price))))
        fd.append('description', dishForm.description.trim())
        fd.append('is_available', String(dishForm.is_available))
        if (dishForm.imgFile) fd.append('img', dishForm.imgFile)
        await api.adminCreateDish(fd)
      }
      setDishModalOpen(false)
      notify(editingDish ? 'Dish updated' : 'Dish created')
      loadAdminData()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleDeleteDish = async (dish) => {
    if (mode === 'demo') {
      setDemoData((prev) => ({
        ...prev,
        dishes: prev.dishes.filter((d) => d.id !== dish.id),
      }))
      notify(`Deleted ${dish.name}`)
      return
    }
    try {
      await api.adminDeleteDish()
      loadAdminData()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleAddCategory = async (e) => {
    e.preventDefault()
    const name = newCategoryName.trim()
    if (!name) return

    if (mode === 'demo') {
      const nextId = Math.max(0, ...categories.map((c) => c.id)) + 1
      setDemoData((prev) => ({
        ...prev,
        categories: [...prev.categories, { id: nextId, type_name: name }],
      }))
      setNewCategoryName('')
      notify(`Category "${name}" added`)
      return
    }

    try {
      await api.adminCreateCategory(name)
      setNewCategoryName('')
      notify(`Category "${name}" added`)
      loadAdminData()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleSaveCategoryEdit = async (cat) => {
    const trimmed = editCatName.trim()
    if (!trimmed) return
    if (mode === 'demo') {
      setDemoData((prev) => ({
        ...prev,
        categories: prev.categories.map((c) =>
          c.id === cat.id ? { ...c, type_name: trimmed } : c
        ),
      }))
      setEditingCat(null)
      notify(`Renamed category to "${trimmed}"`)
      return
    }
    try {
      await api.adminUpdateCategory({ type_name: trimmed })
      setEditingCat(null)
      loadAdminData()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleDeleteCategory = async (cat) => {
    if (mode === 'demo') {
      setDemoData((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== cat.id),
      }))
      notify(`Category "${cat.type_name}" deleted`)
      return
    }
    try {
      await api.adminDeleteCategory()
      loadAdminData()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const navItems = [
    { id: 'overview', icon: 'dashboard', label: 'Overview' },
    { id: 'orders', icon: 'receipt_long', label: 'Orders' },
    { id: 'dishes', icon: 'lunch_dining', label: 'Dishes' },
    { id: 'categories', icon: 'category', label: 'Categories' },
  ]

  const showOrders = section === 'overview' || section === 'orders'
  const showDishes = section === 'overview' || section === 'dishes'
  const showCategories = section === 'overview' || section === 'categories'

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-background">
      {/* Left Sidebar Navigation */}
      <aside className="w-full lg:w-64 shrink-0 bg-light-surface-container-lowest border-b lg:border-b-0 lg:border-r border-light-outline-variant p-5 flex flex-col justify-between gap-6">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActivePage('menu')}
              className="flex items-center gap-2.5 text-left"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary text-light-on-primary">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  restaurant
                </span>
              </span>
              <div>
                <span className="font-headline text-headline-sm text-light-on-surface block">
                  BistroPay
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  Staff Console
                </span>
              </div>
            </button>
          </div>

          <nav aria-label="Admin navigation" className="flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const active = section === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={
                    active
                      ? 'shrink-0 flex items-center gap-3 px-3.5 py-2.5 rounded-md bg-light-primary-container text-light-on-primary-container font-label text-label-lg'
                      : 'shrink-0 flex items-center gap-3 px-3.5 py-2.5 rounded-md text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-state-change'
                  }
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-2">
          {mode === 'demo' && (
            <button
              type="button"
              onClick={resetDemoData}
              className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-md bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface font-label text-label-sm transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                restart_alt
              </span>
              <span>Reset Demo Data</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActivePage('menu')}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-md border border-light-outline-variant text-light-on-surface hover:border-terracotta-accent font-label text-label-md transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-title-md text-terracotta-accent"
              aria-hidden="true"
            >
              arrow_back
            </span>
            <span>Back to Customer Menu</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 p-6 lg:p-8 flex flex-col gap-8 max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Restaurant Dashboard
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Manage live customer orders, kitchen menu items, and categories.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddDishModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container font-label text-label-lg transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>+ Add Dish</span>
          </button>
        </header>

        {/* Top Summary KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Total Orders
            </span>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {orders.length}
            </p>
          </article>
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">Revenue</span>
            <p className="font-headline text-headline-lg text-success tabular-nums">
              {formatMoney(totalRevenue)}
            </p>
          </article>
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Active Dishes
            </span>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {activeDishCount}
            </p>
          </article>
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Categories
            </span>
            <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {categories.length}
            </p>
          </article>
        </section>

        {/* Orders Management Table */}
        {showOrders && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-sm overflow-hidden">
            <header className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Orders Management
              </h2>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Live queue
              </span>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low/60">
                    <th className="px-6 py-3 font-label text-label-sm text-light-on-surface">
                      Order ID
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-light-on-surface">
                      Customer
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-light-on-surface">
                      Timestamp
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-light-on-surface">
                      Total
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-light-on-surface">
                      Payment
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-light-on-surface">
                      Status
                    </th>
                    <th className="px-6 py-3 font-label text-label-sm text-light-on-surface text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {orders.map((order, idx) => (
                    <tr key={order.id ?? idx}>
                      <td className="px-6 py-3.5 font-label text-label-md text-light-on-surface tabular-nums">
                        #{order.id ?? idx + 1}
                      </td>
                      <td className="px-6 py-3.5 font-body text-body-md text-light-on-surface">
                        {typeof order.user === 'number' ? `User #${order.user}` : `@${order.user}`}
                      </td>
                      <td className="px-6 py-3.5 font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {new Date(order.time).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-6 py-3.5 font-label text-label-md text-light-on-surface tabular-nums">
                        {formatMoney(order.total_price)}
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            order.is_paid
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {order.is_paid ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <select
                          aria-label={`Status for order ${order.id ?? idx + 1}`}
                          value={order.status}
                          onChange={(e) => handleOrderStatusChange(order, e.target.value)}
                          className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-1.5 text-body-sm text-light-on-surface focus:border-terracotta-accent focus:outline-none"
                        >
                          <option value="new">new</option>
                          <option value="preparing">preparing</option>
                          <option value="ready">ready</option>
                          <option value="arriving">arriving</option>
                          <option value="canceled">canceled</option>
                        </select>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(order)}
                          aria-label={`Delete order ${order.id ?? idx + 1}`}
                          className="w-8 h-8 rounded-md text-light-on-surface-variant hover:text-danger hover:bg-danger-container inline-flex items-center justify-center transition-colors duration-state-change"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Dishes & Categories Split */}
        {(showDishes || showCategories) && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {showDishes && (
              <section
                className={`${
                  showCategories ? 'xl:col-span-8' : 'xl:col-span-12'
                } bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-sm overflow-hidden`}
              >
                <header className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    Dishes Management
                  </h2>
                  <button
                    type="button"
                    onClick={openAddDishModal}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    + Add Dish
                  </button>
                </header>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-light-outline-variant bg-light-surface-container-low/60">
                        <th className="px-6 py-3 font-label text-label-sm text-light-on-surface">
                          Dish
                        </th>
                        <th className="px-6 py-3 font-label text-label-sm text-light-on-surface">
                          Category
                        </th>
                        <th className="px-6 py-3 font-label text-label-sm text-light-on-surface">
                          Price
                        </th>
                        <th className="px-6 py-3 font-label text-label-sm text-light-on-surface">
                          Available
                        </th>
                        <th className="px-6 py-3 font-label text-label-sm text-light-on-surface text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {dishes.map((dish) => (
                        <tr key={dish.id}>
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={resolveImageUrl(dish.img) || FALLBACK_DISH_IMAGE}
                                alt={dish.name}
                                className="w-10 h-10 rounded-md object-cover border border-light-outline-variant"
                              />
                              <span className="font-label text-label-md text-light-on-surface">
                                {dish.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-3.5 font-body text-body-sm text-light-on-surface-variant">
                            {categoryMap[dish.category] || `#${dish.category}`}
                          </td>
                          <td className="px-6 py-3.5 font-label text-label-md text-light-on-surface tabular-nums">
                            {formatMoney(dish.price)}
                          </td>
                          <td className="px-6 py-3.5">
                            <label className="inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(dish.is_available)}
                                onChange={() => handleToggleDishAvailability(dish)}
                                aria-label={`Toggle ${dish.name} availability`}
                                className="sr-only peer"
                              />
                              <span className="w-10 h-6 bg-light-surface-container-high rounded-full peer peer-checked:bg-success relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-light-surface-container-lowest after:rounded-full after:h-5 after:w-5 after:transition-transform peer-checked:after:translate-x-4" />
                            </label>
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditDishModal(dish)}
                                aria-label={`Edit ${dish.name}`}
                                className="w-8 h-8 rounded-md text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center"
                              >
                                <span
                                  className="material-symbols-outlined text-title-md"
                                  aria-hidden="true"
                                >
                                  edit
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDish(dish)}
                                aria-label={`Delete ${dish.name}`}
                                className="w-8 h-8 rounded-md text-light-on-surface-variant hover:text-danger hover:bg-danger-container inline-flex items-center justify-center"
                              >
                                <span
                                  className="material-symbols-outlined text-title-md"
                                  aria-hidden="true"
                                >
                                  delete
                                </span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {showCategories && (
              <section
                className={`${
                  showDishes ? 'xl:col-span-4' : 'xl:col-span-12'
                } bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-sm p-5 flex flex-col gap-4`}
              >
                <header className="flex items-center justify-between">
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    Categories
                  </h2>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {categories.length} total
                  </span>
                </header>

                <form className="flex items-center gap-2" onSubmit={handleAddCategory}>
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category name..."
                    className="flex-1 rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container font-label text-label-md shrink-0"
                  >
                    Add
                  </button>
                </form>

                <ul className="divide-y divide-light-outline-variant">
                  {categories.map((cat) => {
                    const count = dishes.filter((d) => String(d.category) === String(cat.id)).length
                    const isEditing = editingCat === cat.id
                    return (
                      <li key={cat.id} className="py-2.5 flex items-center justify-between gap-2">
                        {isEditing ? (
                          <div className="flex-1 flex items-center gap-2">
                            <input
                              type="text"
                              value={editCatName}
                              onChange={(e) => setEditCatName(e.target.value)}
                              className="flex-1 rounded-md border border-terracotta-accent px-2.5 py-1 text-body-sm focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveCategoryEdit(cat)}
                              className="px-2.5 py-1 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCat(null)}
                              className="px-2 py-1 rounded-md text-light-on-surface-variant font-label text-label-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <div>
                              <p className="font-label text-label-md text-light-on-surface">
                                {cat.type_name}
                              </p>
                              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                {count} {count === 1 ? 'dish' : 'dishes'}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCat(cat.id)
                                  setEditCatName(cat.type_name)
                                }}
                                aria-label={`Edit ${cat.type_name}`}
                                className="w-8 h-8 rounded-md text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low inline-flex items-center justify-center"
                              >
                                <span
                                  className="material-symbols-outlined text-body-lg"
                                  aria-hidden="true"
                                >
                                  edit
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat)}
                                aria-label={`Delete ${cat.type_name}`}
                                className="w-8 h-8 rounded-md text-light-on-surface-variant hover:text-danger hover:bg-danger-container inline-flex items-center justify-center"
                              >
                                <span
                                  className="material-symbols-outlined text-body-lg"
                                  aria-hidden="true"
                                >
                                  delete
                                </span>
                              </button>
                            </div>
                          </>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Add / Edit Dish Modal */}
      {dishModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-inverse-surface/40"
          onClick={() => setDishModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-xl w-full max-w-lg"
          >
            <header className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-light-outline-variant">
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  {editingDish ? 'Edit Dish' : 'Add New Dish'}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  {editingDish
                    ? 'Update item details in your menu catalog.'
                    : 'Publish a new item to the customer menu catalog.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDishModalOpen(false)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form className="px-6 py-5 flex flex-col gap-4" onSubmit={handleSaveDish}>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Dish Name</span>
                <input
                  type="text"
                  value={dishForm.name}
                  onChange={(e) => setDishForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Spicy Crispy Chicken Sandwich"
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2 text-body-md text-light-on-surface focus:border-terracotta-accent focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Category</span>
                  <select
                    value={dishForm.category}
                    onChange={(e) => setDishForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-body-md text-light-on-surface focus:border-terracotta-accent focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.type_name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Price ($)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={dishForm.price}
                    onChange={(e) => setDishForm((p) => ({ ...p, price: e.target.value }))}
                    placeholder="14.50"
                    className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-body-md text-light-on-surface tabular-nums focus:border-terracotta-accent focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Description</span>
                <textarea
                  rows={2}
                  value={dishForm.description}
                  onChange={(e) => setDishForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Short appetizing description..."
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2 text-body-md text-light-on-surface focus:border-terracotta-accent focus:outline-none"
                />
              </label>

              <label className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-low/50 p-4 text-center flex flex-col items-center gap-1 cursor-pointer hover:border-terracotta-accent transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleDishFileChange}
                  className="sr-only"
                />
                {dishForm.imgPreview ? (
                  <img
                    src={dishForm.imgPreview}
                    alt="Preview"
                    className="h-24 w-36 object-cover rounded-md mb-1"
                  />
                ) : (
                  <span
                    className="material-symbols-outlined text-headline-md text-light-on-surface-variant"
                    aria-hidden="true"
                  >
                    cloud_upload
                  </span>
                )}
                <span className="font-label text-label-md text-light-on-surface">
                  {dishForm.imgPreview ? 'Change dish photo' : 'Drop dish photo here or click to upload'}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  JPG or PNG, 4:3 recommended
                </span>
              </label>

              <label className="flex items-center justify-between pt-1 cursor-pointer">
                <span className="font-label text-label-md text-light-on-surface">
                  Available immediately (`is_available`)
                </span>
                <input
                  type="checkbox"
                  checked={dishForm.is_available}
                  onChange={(e) =>
                    setDishForm((p) => ({ ...p, is_available: e.target.checked }))
                  }
                  className="rounded text-light-primary focus:ring-terracotta-accent"
                />
              </label>

              <footer className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDishModalOpen(false)}
                  className="px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container font-label text-label-lg"
                >
                  {editingDish ? 'Save Changes' : 'Create Dish'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
