import { AppProvider, useApp } from './context/AppContext'
import AuthPage from './components/AuthPage'
import Navbar from './components/Navbar'
import MenuPage from './components/MenuPage'
import OrdersPage from './components/OrdersPage'
import WalletPage from './components/WalletPage'
import CartDrawer from './components/CartDrawer'
import AdminDashboard from './components/AdminDashboard'

function ToastBanner() {
  const { toast } = useApp()
  if (!toast) return null

  const isError = toast.type === 'error'
  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-md shadow-lg border flex items-center gap-2.5 ${
        isError
          ? 'bg-danger-container border-danger/30 text-on-danger-container'
          : 'bg-light-inverse-surface border-light-outline-variant/20 text-light-inverse-on-surface'
      }`}
    >
      <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
        {isError ? 'error' : 'check_circle'}
      </span>
      <span className="font-label text-label-md">{toast.message}</span>
    </div>
  )
}

function AppShell() {
  const { user, activePage } = useApp()

  if (!user) {
    return (
      <>
        <AuthPage />
        <ToastBanner />
      </>
    )
  }

  if (activePage === 'admin') {
    return (
      <>
        <AdminDashboard />
        <ToastBanner />
      </>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {activePage === 'menu' && <MenuPage />}
      {activePage === 'orders' && <OrdersPage />}
      {activePage === 'wallet' && <WalletPage />}
      <CartDrawer />
      <ToastBanner />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}
