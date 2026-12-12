import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { AUTH_HERO_IMAGE } from '../data/mockData'

export default function AuthPage() {
  const { loginDemo, loginApi, registerApi, apiBaseUrl, updateApiBase } = useApp()
  const [authMode, setAuthMode] = useState('signin')
  const [showApiConfig, setShowApiConfig] = useState(false)
  const [baseInput, setBaseInput] = useState(apiBaseUrl)

  const [username, setUsername] = useState('r')
  const [password, setPassword] = useState('1')

  const [regUsername, setRegUsername] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regConfirm, setRegConfirm] = useState('')

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const handleSignIn = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    const errs = {}
    if (!username.trim()) errs.username = 'Username is required.'
    if (!password) errs.password = 'Password is required.'
    setFieldErrors(errs)
    if (Object.keys(errs).length > 0) return

    setLoading(true)
    try {
      await loginApi(username.trim(), password)
    } catch (err) {
      setErrorMsg(
        err.message ||
          'Unable to connect to the API server. Make sure Django is running or try Demo Mode below.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    const errs = {}
    if (regUsername.trim().length < 3) errs.regUsername = 'Choose a username with at least 3 characters.'
    if (!regEmail.includes('@')) errs.regEmail = 'Enter a valid email address.'
    if (regPassword.length < 8) errs.regPassword = 'Password must be at least 8 characters.'
    if (!regConfirm || regConfirm !== regPassword) errs.regConfirm = 'Passwords do not match.'
    setFieldErrors(errs)
    if (Object.keys(errs).length > 0) return

    setLoading(true)
    try {
      await registerApi({
        username: regUsername.trim(),
        email: regEmail.trim(),
        password: regPassword,
        confirm_password: regConfirm,
      })
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  const saveBaseUrl = () => {
    updateApiBase(baseInput)
    setShowApiConfig(false)
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Split: Appetizing Dish Photography */}
      <section className="relative hidden lg:flex flex-col justify-between p-10 overflow-hidden bg-light-inverse-surface">
        <img
          src={AUTH_HERO_IMAGE}
          alt="Freshly prepared sourdough pizza, artisan burger, and herbs on a sunlit bistro table"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-light-inverse-surface/95 via-light-inverse-surface/40 to-light-inverse-surface/70" />

        <header className="relative z-10 flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-primary text-light-on-primary">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              restaurant
            </span>
          </span>
          <span className="font-headline text-headline-md text-light-on-primary">BistroPay</span>
        </header>

        <div className="relative z-10 max-w-md flex flex-col gap-3">
          <h1 className="font-headline text-display-md text-light-on-primary text-balance">
            Crafted fresh, paid in a tap.
          </h1>
          <p className="font-body text-body-lg text-light-inverse-on-surface/90 text-pretty">
            Browse seasonal dishes, track your kitchen status live, and pay effortlessly with your
            BistroPay digital wallet.
          </p>
        </div>
      </section>

      {/* Right Split: Auth Card */}
      <main className="min-h-screen flex flex-col items-center justify-center p-6 sm:p-10 bg-light-background">
        <div className="w-full max-w-md flex flex-col gap-6">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                restaurant
              </span>
            </span>
            <span className="font-headline text-headline-md text-light-on-surface">BistroPay</span>
          </div>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 sm:p-8 shadow-sm flex flex-col gap-6">
            <header className="flex flex-col gap-1.5">
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                {authMode === 'signin' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {authMode === 'signin'
                  ? 'Sign in to order dishes and manage your wallet cards.'
                  : 'Join BistroPay for fast ordering and digital wallet rewards.'}
              </p>
            </header>

            {/* Mode Toggle Tabs */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-1 p-1 rounded-md bg-light-surface-container-low border border-light-outline-variant"
            >
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'signin'}
                onClick={() => {
                  setAuthMode('signin')
                  setErrorMsg('')
                  setFieldErrors({})
                }}
                className={
                  authMode === 'signin'
                    ? 'py-2 px-3 rounded-sm bg-light-surface-container-lowest text-light-on-surface shadow-sm transition-colors duration-state-change font-label text-label-lg'
                    : 'py-2 px-3 rounded-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change font-label text-label-lg'
                }
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'register'}
                onClick={() => {
                  setAuthMode('register')
                  setErrorMsg('')
                  setFieldErrors({})
                }}
                className={
                  authMode === 'register'
                    ? 'py-2 px-3 rounded-sm bg-light-surface-container-lowest text-light-on-surface shadow-sm transition-colors duration-state-change font-label text-label-lg'
                    : 'py-2 px-3 rounded-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change font-label text-label-lg'
                }
              >
                Create Account
              </button>
            </div>

            {errorMsg && (
              <div
                className="flex items-start gap-2.5 p-3 rounded-md bg-danger-container border border-danger/30 text-on-danger-container"
                role="alert"
              >
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  error
                </span>
                <span className="font-body text-body-sm">{errorMsg}</span>
              </div>
            )}

            {authMode === 'signin' ? (
              <form onSubmit={handleSignIn} className="flex flex-col gap-4" noValidate>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Username</span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    className={`w-full rounded-md bg-light-surface-container-lowest border px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none ${
                      fieldErrors.username ? 'border-danger' : 'border-light-outline-variant'
                    }`}
                  />
                  {fieldErrors.username && (
                    <span className="font-body text-body-sm text-danger">{fieldErrors.username}</span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface">Password</span>
                    <button
                      type="button"
                      onClick={() => setShowApiConfig((v) => !v)}
                      className="font-label text-label-sm text-light-primary hover:underline"
                    >
                      API Server Settings
                    </button>
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`w-full rounded-md bg-light-surface-container-lowest border px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none ${
                      fieldErrors.password ? 'border-danger' : 'border-light-outline-variant'
                    }`}
                  />
                  {fieldErrors.password && (
                    <span className="font-body text-body-sm text-danger">{fieldErrors.password}</span>
                  )}
                </label>

                {showApiConfig && (
                  <div className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                    <span className="font-label text-label-sm text-light-on-surface">
                      Backend API Base URL (blank = Vite proxy to https://project-drf-production.up.railway.app)
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={baseInput}
                        onChange={(e) => setBaseInput(e.target.value)}
                        placeholder="https://project-drf-production.up.railway.app"
                        className="flex-1 rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-1.5 text-body-sm focus:border-terracotta-accent focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={saveBaseUrl}
                        className="px-3 py-1.5 rounded-md bg-light-secondary text-light-on-secondary font-label text-label-sm"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container disabled:opacity-60 transition-colors duration-state-change font-label text-label-lg"
                >
                  {loading ? 'Signing in...' : 'Sign In with API'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="flex flex-col gap-4" noValidate>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Username</span>
                  <input
                    type="text"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="e.g. alex.rivera"
                    className={`w-full rounded-md bg-light-surface-container-lowest border px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none ${
                      fieldErrors.regUsername ? 'border-danger' : 'border-light-outline-variant'
                    }`}
                  />
                  {fieldErrors.regUsername && (
                    <span className="font-body text-body-sm text-danger">
                      {fieldErrors.regUsername}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Email</span>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`w-full rounded-md bg-light-surface-container-lowest border px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none ${
                      fieldErrors.regEmail ? 'border-danger' : 'border-light-outline-variant'
                    }`}
                  />
                  {fieldErrors.regEmail && (
                    <span className="font-body text-body-sm text-danger">{fieldErrors.regEmail}</span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Password</span>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className={`w-full rounded-md bg-light-surface-container-lowest border px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none ${
                      fieldErrors.regPassword ? 'border-danger' : 'border-light-outline-variant'
                    }`}
                  />
                  {fieldErrors.regPassword && (
                    <span className="font-body text-body-sm text-danger">
                      {fieldErrors.regPassword}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Confirm Password
                  </span>
                  <input
                    type="password"
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    placeholder="Re-enter your password"
                    className={`w-full rounded-md bg-light-surface-container-lowest border px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none ${
                      fieldErrors.regConfirm ? 'border-danger' : 'border-light-outline-variant'
                    }`}
                  />
                  {fieldErrors.regConfirm && (
                    <span className="font-body text-body-sm text-danger">
                      {fieldErrors.regConfirm}
                    </span>
                  )}
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container disabled:opacity-60 transition-colors duration-state-change font-label text-label-lg"
                >
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>
              </form>
            )}

            <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant">
                <span>Preview full UI without running backend?</span>
              </div>
              <button
                type="button"
                onClick={() => loginDemo('alex.rivera', true)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-terracotta-accent transition-colors duration-state-change font-label text-label-md"
              >
                <span className="material-symbols-outlined text-title-md text-terracotta-accent" aria-hidden="true">
                  play_circle
                </span>
                <span>Launch Interactive Demo Mode (Customer + Admin)</span>
              </button>
            </div>
          </article>
        </div>
      </main>
    </div>
  )
}
