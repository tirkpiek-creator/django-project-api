import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { formatMoney, useApp } from '../context/AppContext'

export default function WalletPage() {
  const { mode, demoData, setDemoData, notify } = useApp()

  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(false)

  const [showAddModal, setShowAddModal] = useState(false)
  const [rawDigits, setRawDigits] = useState('')
  const [initialBalance, setInitialBalance] = useState('50.00')
  const [savingCard, setSavingCard] = useState(false)

  const [topupCard, setTopupCard] = useState(null)
  const [topupAmount, setTopupAmount] = useState('25.00')
  const [toppingUp, setToppingUp] = useState(false)

  const loadCards = async () => {
    if (mode === 'demo') {
      setCards(demoData.cards)
      return
    }
    setLoading(true)
    try {
      const list = await api.getAllCards()
      setCards(list)
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCards()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, demoData.cards])

  const formattedCardInput = rawDigits.replace(/(\d{4})(?=\d)/g, '$1 ')

  const handleCardNumberChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16)
    setRawDigits(digits)
  }

  const handleAddCard = async (e) => {
    e.preventDefault()
    if (rawDigits.length !== 16) {
      notify('Card number must contain exactly 16 digits.', 'error')
      return
    }
    const bal = Number(initialBalance || 0)
    if (Number.isNaN(bal) || bal < 0) {
      notify('Initial balance must be 0 or greater.', 'error')
      return
    }

    if (mode === 'demo') {
      const masked = `XXXX XXXX XXXX ${rawDigits.slice(-4)}`
      const newCard = {
        id: Date.now(),
        card_number: masked,
        balans: bal.toFixed(2),
        label: 'BistroPay Virtual',
        isPrimary: demoData.cards.length === 0,
      }
      setDemoData((prev) => ({
        ...prev,
        cards: [...prev.cards, newCard],
      }))
      setShowAddModal(false)
      setRawDigits('')
      setInitialBalance('50.00')
      notify('New wallet card added')
      return
    }

    setSavingCard(true)
    try {
      await api.createCard(rawDigits, bal.toFixed(2))
      setShowAddModal(false)
      setRawDigits('')
      setInitialBalance('50.00')
      notify('New wallet card added')
      loadCards()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSavingCard(false)
    }
  }

  const handleTopUp = async (e) => {
    e.preventDefault()
    if (!topupCard) return
    const amount = Number(topupAmount)
    if (Number.isNaN(amount) || amount < 0.01) {
      notify('Top-up amount must be at least $0.01.', 'error')
      return
    }

    if (mode === 'demo') {
      setDemoData((prev) => ({
        ...prev,
        cards: prev.cards.map((c) =>
          c.id === topupCard.id
            ? { ...c, balans: (Number(c.balans) + amount).toFixed(2) }
            : c
        ),
      }))
      setTopupCard(null)
      notify(`Added ${formatMoney(amount)} to ${topupCard.card_number}`)
      return
    }

    setToppingUp(true)
    try {
      await api.topupCard(topupCard.id, amount.toFixed(2))
      setTopupCard(null)
      notify(`Added ${formatMoney(amount)} to ${topupCard.card_number}`)
      loadCards()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setToppingUp(false)
    }
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Digital Wallet</h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Manage your virtual BistroPay cards and top up funds for instant checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container transition-colors duration-state-change font-label text-label-lg"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add_card
          </span>
          <span>+ Add New Card</span>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant animate-pulse"
            />
          ))}
        </div>
      ) : cards.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-display-md text-light-on-surface-variant">
            credit_card
          </span>
          <h2 className="font-headline text-headline-sm text-light-on-surface">No cards yet</h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Add a 16-digit BistroPay wallet card to pay for your restaurant orders.
          </p>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="mt-1 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            + Add New Card
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {cards.map((card, index) => {
            const isPrimary = index === 0 || card.isPrimary
            if (isPrimary) {
              return (
                <article
                  key={card.id}
                  className="h-full bg-light-inverse-surface text-light-inverse-on-surface rounded-lg p-6 shadow-md flex flex-col justify-between gap-6"
                >
                  <header className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-headline-md text-terracotta-accent"
                        aria-hidden="true"
                      >
                        contactless
                      </span>
                      <span className="font-label text-label-md text-light-inverse-on-surface/80">
                        {card.label || 'BistroPay Virtual'}
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                      Primary
                    </span>
                  </header>

                  <div className="flex flex-col gap-1">
                    <span className="font-body text-body-sm text-light-inverse-on-surface/70">
                      Card Number
                    </span>
                    <p className="font-headline text-headline-sm tracking-wider tabular-nums">
                      {card.card_number}
                    </p>
                  </div>

                  <footer className="pt-4 border-t border-light-inverse-on-surface/15 flex items-end justify-between gap-4">
                    <div>
                      <span className="font-body text-body-sm text-light-inverse-on-surface/70 block">
                        Available Balance
                      </span>
                      <span className="font-headline text-headline-lg text-light-inverse-on-surface tabular-nums">
                        {formatMoney(card.balans)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTopupCard(card)
                        setTopupAmount('25.00')
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container font-label text-label-lg transition-colors duration-state-change"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        add
                      </span>
                      <span>Top Up</span>
                    </button>
                  </footer>
                </article>
              )
            }

            return (
              <article
                key={card.id}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 shadow-sm flex flex-col justify-between gap-6"
              >
                <header className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-headline-md text-light-primary"
                      aria-hidden="true"
                    >
                      credit_card
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      {card.label || 'Wallet Card'}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-sm">
                    Active
                  </span>
                </header>

                <div className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Card Number
                  </span>
                  <p className="font-headline text-headline-sm text-light-on-surface tracking-wider tabular-nums">
                    {card.card_number}
                  </p>
                </div>

                <footer className="pt-4 border-t border-light-outline-variant flex items-end justify-between gap-4">
                  <div>
                    <span className="font-body text-body-sm text-light-on-surface-variant block">
                      Available Balance
                    </span>
                    <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                      {formatMoney(card.balans)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTopupCard(card)
                      setTopupAmount('25.00')
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-terracotta-accent font-label text-label-lg transition-colors duration-state-change"
                  >
                    <span
                      className="material-symbols-outlined text-title-md text-terracotta-accent"
                      aria-hidden="true"
                    >
                      add
                    </span>
                    <span>Top Up</span>
                  </button>
                </footer>
              </article>
            )
          })}
        </section>
      )}

      {/* Add New Card Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-inverse-surface/40"
          onClick={() => setShowAddModal(false)}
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
                  Add New Card
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Enter a 16-digit card number and starting balance.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form className="px-6 py-5 flex flex-col gap-4" onSubmit={handleAddCard}>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Card Number</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={19}
                  value={formattedCardInput}
                  onChange={handleCardNumberChange}
                  placeholder="1234 5678 9012 3456"
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-md text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Initial Balance ($)
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                  placeholder="50.00"
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-body-md text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none"
                />
              </label>

              <footer className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCard}
                  className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container disabled:opacity-50 font-label text-label-lg"
                >
                  {savingCard ? 'Saving...' : 'Save Card'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Top Up Balance Modal */}
      {topupCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-inverse-surface/40"
          onClick={() => setTopupCard(null)}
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
                  Top Up Balance
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1 tabular-nums">
                  {topupCard.card_number} · Current: {formatMoney(topupCard.balans)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTopupCard(null)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low inline-flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form className="px-6 py-5 flex flex-col gap-4" onSubmit={handleTopUp}>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Top-Up Amount ($)
                </span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={topupAmount}
                  onChange={(e) => setTopupAmount(e.target.value)}
                  className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2.5 text-headline-sm text-light-on-surface tabular-nums focus:border-terracotta-accent focus:ring-2 focus:ring-terracotta-accent/20 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-4 gap-2">
                {[10, 25, 50, 100].map((val) => {
                  const selected = Number(topupAmount) === val
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTopupAmount(val.toFixed(2))}
                      className={
                        selected
                          ? 'py-2 rounded-md border border-terracotta-accent bg-light-primary-container font-label text-label-md text-light-on-primary-container tabular-nums'
                          : 'py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low hover:border-terracotta-accent font-label text-label-md text-light-on-surface tabular-nums'
                      }
                    >
                      +${val}
                    </button>
                  )
                })}
              </div>

              <footer className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTopupCard(null)}
                  className="px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={toppingUp}
                  className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-on-primary-container disabled:opacity-50 font-label text-label-lg"
                >
                  {toppingUp ? 'Adding...' : 'Confirm Top Up'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}
