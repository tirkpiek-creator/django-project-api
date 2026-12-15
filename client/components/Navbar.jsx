import { useApp } from '../context/AppContext'

export default function Navbar() {
  const { user, mode, activePage, setActivePage, cartCount, setCartOpen, logout } = useApp()

  const initials = (user?.username || 'BP')
    .split(/[.\s_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('')

  const navItems = [
    { id: 'menu', label: 'Menu' },
    { id: 'orders', label: 'My Orders' },
    { id: 'wallet', label: 'My Cards' },
  ]

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 sm:gap-8">
          <button
            type="button"
            onClick={() => setActivePage('menu')}
            className="flex items-center gap-2.5 shrink-0 text-left focus:outline-none"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                restaurant
              </span>
            </span>
            <span className="font-headline text-headline-sm text-light-on-surface">BistroPay</span>
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = activePage === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePage(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={
                    active
                      ? 'px-3.5 py-2 rounded-md bg-light-primary-container text-light-on-primary-container font-label text-label-lg'
                      : 'px-3.5 py-2 rounded-md text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-state-change'
                  }
                >
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <span
            className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-sm font-label ${
              mode === 'demo'
                ? 'bg-warning-container text-on-warning-container'
                : 'bg-success-container text-on-success-container'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                mode === 'demo' ? 'bg-warning' : 'bg-success'
              }`}
            />
            {mode === 'demo' ? 'Demo Mode' : 'Live API'}
          </span>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open Cart with ${cartCount} items`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-terracotta-accent transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-title-md text-terracotta-accent"
              aria-hidden="true"
            >
              shopping_bag
            </span>
            <span className="font-label text-label-lg hidden sm:inline">Cart</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary tabular-nums font-label text-label-sm">
              {cartCount}
            </span>
          </button>

          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-light-outline-variant">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-light-surface-container-low">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm">
                {initials}
              </span>
              <span className="font-label text-label-md text-light-on-surface max-w-[120px] truncate">
                {user?.username}
              </span>
            </div>

            {(user?.isStaff || mode === 'demo') && (
              <button
                type="button"
                onClick={() => setActivePage('admin')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  admin_panel_settings
                </span>
                <span>Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              aria-label="Sign Out"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-outline-variant text-light-on-surface-variant hover:text-danger hover:border-danger/40 hover:bg-danger-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                logout
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden border-t border-light-outline-variant px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto bg-light-surface-container-lowest">
        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const active = activePage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                className={
                  active
                    ? 'px-3 py-1.5 rounded-md bg-light-primary-container text-light-on-primary-container font-label text-label-md shrink-0'
                    : 'px-3 py-1.5 rounded-md text-light-on-surface-variant font-label text-label-md shrink-0'
                }
              >
                {item.label}
              </button>
            )
          })}
          {(user?.isStaff || mode === 'demo') && (
            <button
              type="button"
              onClick={() => setActivePage('admin')}
              className="px-3 py-1.5 rounded-md text-light-on-surface-variant font-label text-label-md shrink-0"
            >
              Admin
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={logout}
          className="px-2.5 py-1.5 rounded-md text-danger font-label text-label-sm shrink-0"
        >
          Sign Out
        </button>
      </div>
    </header>
  )
}
