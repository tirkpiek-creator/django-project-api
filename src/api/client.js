const STORAGE_KEYS = {
  ACCESS: 'bp_access_token',
  REFRESH: 'bp_refresh_token',
  API_BASE: 'bp_api_base',
}

export function getApiBase() {
  return localStorage.getItem(STORAGE_KEYS.API_BASE) ?? ''
}

export function setApiBase(url) {
  const cleaned = (url || '').trim().replace(/\/+$/, '')
  if (!cleaned) {
    localStorage.removeItem(STORAGE_KEYS.API_BASE)
  } else {
    localStorage.setItem(STORAGE_KEYS.API_BASE, cleaned)
  }
}

export function getTokens() {
  return {
    access: localStorage.getItem(STORAGE_KEYS.ACCESS) || '',
    refresh: localStorage.getItem(STORAGE_KEYS.REFRESH) || '',
  }
}

export function saveTokens(access, refresh) {
  if (access) localStorage.setItem(STORAGE_KEYS.ACCESS, access)
  if (refresh) localStorage.setItem(STORAGE_KEYS.REFRESH, refresh)
}

export function clearTokens() {
  localStorage.removeItem(STORAGE_KEYS.ACCESS)
  localStorage.removeItem(STORAGE_KEYS.REFRESH)
}

function extractErrorMessage(data, fallback, status) {
  if (!data) return fallback
  if (typeof data === 'string') {
    if (data.includes('<html') || data.includes('<!DOCTYPE')) {
      if (status === 500) {
        return 'Backend returned HTTP 500 Internal Server Error. Check Railway migrations, database, and server logs.'
      }
      return fallback
    }
    return data
  }
  if (data.detail) return String(data.detail)
  if (data.message) return String(data.message)
  if (typeof data === 'object') {
    const firstKey = Object.keys(data)[0]
    if (firstKey) {
      const val = data[firstKey]
      if (Array.isArray(val)) return `${firstKey}: ${val[0]}`
      if (typeof val === 'string') return `${firstKey}: ${val}`
    }
  }
  return fallback
}

async function parseBody(res) {
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) {
    return res.json().catch(() => null)
  }
  return res.text().catch(() => null)
}

let refreshPromise = null

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise
  const { refresh } = getTokens()
  if (!refresh) return null

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${getApiBase()}/refresh-token/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      })
      if (!res.ok) {
        clearTokens()
        return null
      }
      const data = await res.json()
      saveTokens(data.access, data.refresh || refresh)
      return data.access
    } catch {
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, auth = true, isFormData = false, _retried = false } = options
  const headers = { ...(options.headers || {}) }

  if (!isFormData && body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  if (auth) {
    const { access } = getTokens()
    if (access) headers.Authorization = `Bearer ${access}`
  }

  const res = await fetch(`${getApiBase()}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  })

  if (res.status === 401 && auth && !_retried) {
    const newAccess = await refreshAccessToken()
    if (newAccess) {
      return apiRequest(path, { ...options, _retried: true })
    }
  }

  const data = await parseBody(res)
  if (!res.ok) {
    const err = new Error(extractErrorMessage(data, `Request failed (${res.status})`, res.status))
    err.status = res.status
    err.data = data
    throw err
  }

  return data
}

export async function fetchAllPages(path) {
  const first = await apiRequest(path)
  if (Array.isArray(first)) return first
  const items = [...(first.results || [])]
  let nextUrl = first.next
  let guard = 0
  while (nextUrl && guard < 20) {
    guard += 1
    try {
      const parsed = new URL(nextUrl, window.location.origin)
      const nextPath = `${parsed.pathname}${parsed.search}`
      const pageData = await apiRequest(nextPath)
      items.push(...(pageData.results || []))
      nextUrl = pageData.next
    } catch {
      break
    }
  }
  return items
}

export const api = {
  login: (username, password) =>
    apiRequest('/token/', { method: 'POST', auth: false, body: { username, password } }),

  register: (payload) =>
    apiRequest('/api/register/', { method: 'POST', auth: false, body: payload }),

  verifyToken: (token) =>
    apiRequest('/verify-token/', { method: 'POST', auth: false, body: { token } }),

  getCategories: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v))
    })
    const query = qs.toString()
    return apiRequest(`/api/categories/${query ? `?${query}` : ''}`)
  },

  getAllCategories: () => fetchAllPages('/api/categories/'),

  getDishes: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v))
    })
    const query = qs.toString()
    return apiRequest(`/api/dishes/${query ? `?${query}` : ''}`)
  },

  getDishDetail: (id) => apiRequest(`/api/dishes/${id}/`),

  getOrders: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v))
    })
    const query = qs.toString()
    return apiRequest(`/api/orders/${query ? `?${query}` : ''}`)
  },

  getOrderDetail: (id) => apiRequest(`/api/orders/${id}/`),

  createOrder: (items) => apiRequest('/api/orders/', { method: 'POST', body: { items } }),

  cancelOrder: (id) => apiRequest(`/api/orders/${id}/cancel/`, { method: 'POST', body: {} }),

  payOrder: (orderId, cardId) =>
    apiRequest(`/api/orders/${orderId}/pay/${cardId}/`, { method: 'POST', body: {} }),

  getCards: (page = 1) => apiRequest(`/api/card/ListAPIView?page=${page}`),

  getAllCards: () => fetchAllPages('/api/card/ListAPIView'),

  createCard: (card_number, balans) =>
    apiRequest('/api/card/ListAPIView', { method: 'POST', body: { card_number, balans } }),

  topupCard: (cardId, amount) =>
    apiRequest(`/api/cards/${cardId}/topup/`, { method: 'POST', body: { amount } }),

  adminListCategories: () => apiRequest('/api/admin/category/list/'),
  adminCreateCategory: (type_name) =>
    apiRequest('/api/admin/category/create/', { method: 'POST', body: { type_name } }),
  adminListDishes: () => apiRequest('/api/admin/dish/list/'),
  adminCreateDish: (formData) =>
    apiRequest('/api/admin/dish/create/', { method: 'POST', body: formData, isFormData: true }),
  adminListOrders: () => apiRequest('/api/admin/Order/1/status'),
  adminUpdateOrder: (payload) =>
    apiRequest('/api/admin/order/update/', { method: 'PATCH', body: payload }),
  adminDeleteOrder: () => apiRequest('/api/admin/order/delete/', { method: 'DELETE' }),
  adminUpdateDish: (payload) =>
    apiRequest('/api/admin/dish/update/', { method: 'PATCH', body: payload }),
  adminDeleteDish: () => apiRequest('/api/admin/dish/delete/', { method: 'DELETE' }),
  adminUpdateCategory: (payload) =>
    apiRequest('/api/admin/category/update/', { method: 'PATCH', body: payload }),
  adminDeleteCategory: () => apiRequest('/api/admin/category/delete/', { method: 'DELETE' }),
}
