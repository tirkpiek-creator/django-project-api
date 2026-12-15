import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, clearTokens, getApiBase, getTokens, saveTokens, setApiBase } from '../api/client'
import { INITIAL_CARDS, INITIAL_CATEGORIES, INITIAL_DISHES, INITIAL_ORDERS } from '../data/mockData'

const AppContext = createContext(null)

const DEMO_STORE_KEY = 'bp_demo_state_v1'
const CART_STORE_KEY = 'bp_cart_v1'
const USER_STORE_KEY = 'bp_user_v1'

function loadDemoState() {
  try {
    const raw = localStorage.getItem(DEMO_STORE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore corrupted state
  }
  return {
    categories: INITIAL_CATEGORIES,
    dishes: INITIAL_DISHES,
    cards: INITIAL_CARDS,
    orders: INITIAL_ORDERS,
  }
}

export function AppProvider({ children }) {
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem(USER_STORE_KEY)
    if (saved) {
      try {
        return JSON.parse(saved).mode || 'demo'
      } catch {
        return 'demo'
      }
    }
    return getTokens().access ? 'api' : 'demo'
  })

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_STORE_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [activePage, setActivePage] = useState('menu')
  const [cartOpen, setCartOpen] = useState(false)
  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem(CART_STORE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  const [demoData, setDemoData] = useState(loadDemoState)
  const [toast, setToast] = useState(null)
  const [apiBaseUrl, setApiBaseUrl] = useState(getApiBase)

  useEffect(() => {
    localStorage.setItem(CART_STORE_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(demoData))
  }, [demoData])

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORE_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(USER_STORE_KEY)
    }
  }, [user])

  const notify = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type })
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const updateApiBase = useCallback((url) => {
    setApiBase(url)
    setApiBaseUrl(getApiBase())
  }, [])

  const loginDemo = useCallback((username = 'alex.rivera', isStaff = true) => {
    setMode('demo')
    setUser({ username, isStaff, mode: 'demo' })
    setActivePage('menu')
    notify(`Signed in to Demo Mode as ${username}`)
  }, [notify])

  const loginApi = useCallback(async (username, password) => {
    const data = await api.login(username, password)
    saveTokens(data.access, data.refresh)
    let isStaff = false
    try {
      await api.adminListCategories()
      isStaff = true
    } catch {
      isStaff = false
    }
    setMode('api')
    setUser({ username, isStaff, mode: 'api' })
    setActivePage('menu')
    notify(`Welcome back, ${username}`)
  }, [notify])

  const registerApi = useCallback(async (payload) => {
    const data = await api.register(payload)
    saveTokens(data.access_token, data.refresh_token)
    setMode('api')
    setUser({ username: data.user?.username || payload.username, isStaff: false, mode: 'api' })
    setActivePage('menu')
    notify(`Account created for ${payload.username}`)
  }, [notify])

  const logout = useCallback(() => {
    clearTokens()
    setUser(null)
    setCartOpen(false)
    setActivePage('menu')
  }, [])

  const addToCart = useCallback((dish, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.dish.id === dish.id)
      if (existing) {
        return prev.map((item) =>
          item.dish.id === dish.id ? { ...item, quantity: item.quantity + qty } : item
        )
      }
      return [...prev, { dish, quantity: qty }]
    })
  }, [])

  const updateCartQty = useCallback((dishId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.dish.id === dishId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    )
  }, [])

  const removeFromCart = useCallback((dishId) => {
    setCart((prev) => prev.filter((item) => item.dish.id !== dishId))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const resetDemoData = useCallback(() => {
    const fresh = {
      categories: INITIAL_CATEGORIES,
      dishes: INITIAL_DISHES,
      cards: INITIAL_CARDS,
      orders: INITIAL_ORDERS,
    }
    setDemoData(fresh)
    notify('Demo data restored to defaults')
  }, [notify])

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <AppContext.Provider
      value={{
        mode,
        user,
        activePage,
        setActivePage,
        cartOpen,
        setCartOpen,
        cart,
        cartCount,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        demoData,
        setDemoData,
        resetDemoData,
        loginDemo,
        loginApi,
        registerApi,
        logout,
        toast,
        notify,
        apiBaseUrl,
        updateApiBase,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

export function formatMoney(val) {
  const num = Number(val || 0)
  return `$${num.toFixed(2)}`
}

export function resolveImageUrl(imgPath) {
  if (!imgPath) return null
  if (imgPath.includes('lh3.googleusercontent.com')) {
    return '/images/burger.jpg'
  }
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://') || imgPath.startsWith('data:')) {
    return imgPath
  }
  const base = getApiBase()
  if (imgPath.startsWith('/')) return `${base}${imgPath}`
  return `${base}/${imgPath}`
}
