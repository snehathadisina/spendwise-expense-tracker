import { useCallback, useEffect, useState } from 'react'
import {
  createExpense,
  deleteExpense,
  getApiErrorMessage,
  getExpenseSummary,
  getExpenses,
  updateExpense,
} from './api/expenseApi'
import ExpenseFilters from './components/ExpenseFilters'
import ExpenseForm from './components/ExpenseForm'
import ExpenseList from './components/ExpenseList'
import SummaryCards from './components/SummaryCards'
import ConfirmDialog from './components/ConfirmDialog'
import './App.css'

function App() {
  const [formVersion, setFormVersion] = useState(0)
  const [expenses, setExpenses] = useState([])
  const [summary, setSummary] = useState(null)
  const [filters, setFilters] = useState({})
  const [editingExpense, setEditingExpense] = useState(null)
  const [expenseToDelete, setExpenseToDelete] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    const summaryFilters = Object.fromEntries(
      Object.entries({
        startDate: filters.startDate,
        endDate: filters.endDate,
      }).filter(([, value]) => value),
    )

    try {
      const [expenseData, summaryData] = await Promise.all([
        getExpenses(filters),
        getExpenseSummary(summaryFilters),
      ])
      setError('')
      setExpenses(expenseData)
      setSummary(summaryData)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [filters])

  // The effect fetches remote data; its state updates happen after the request settles.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    loadData()
  }, [loadData])

  function handleApplyFilters(nextFilters) {
    setLoading(true)
    setFilters(nextFilters)
  }

  async function handleSave(expenseData) {
    setSaving(true)
    setLoading(true)
    setError('')
    try {
      if (editingExpense) {
        await updateExpense(editingExpense._id, expenseData)
      } else {
        await createExpense(expenseData)
      }
      setEditingExpense(null)
      await loadData()
      setFormVersion((version) => version + 1)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
      setLoading(false)
    } finally {
      setSaving(false)
    }
  }

  function handleDelete(expense) {
    setExpenseToDelete(expense)
  }

  const cancelDelete = useCallback(() => {
    setExpenseToDelete(null)
  }, [])

  async function confirmDelete() {
    if (!expenseToDelete || deletingId) return
    const expense = expenseToDelete
    setDeletingId(expense._id)
    setLoading(true)
    setError('')
    try {
      await deleteExpense(expense._id)
      if (editingExpense?._id === expense._id) {
        setEditingExpense(null)
      }
      setExpenseToDelete(null)
      await loadData()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
      setLoading(false)
      setExpenseToDelete(null)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="SpendWise home">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>SpendWise<span className="brand-period">.</span></span>
        </a>
        <span className="topbar-caption">EXPENSE MANAGER</span>
      </header>

      <section className="page-intro">
        <div>
          <p className="eyebrow">TRACK. ANALYSE. SAVE.</p>
          <h1>Expense tracker</h1>
          <p className="intro-copy">Record your spending and see which categories take most of your money.</p>
        </div>
      </section>

      <SummaryCards summary={summary} />

      <div className="workspace">
        <ExpenseForm
          key={`${editingExpense?._id || 'new'}-${formVersion}`}
          expense={editingExpense}
          onSave={handleSave}
          onCancel={() => setEditingExpense(null)}
          saving={saving}
        />

        <section className="panel activity-panel">
          <div className="section-heading activity-heading">
            <div>
              <p className="eyebrow">TRANSACTIONS</p>
              <h2>Expense history</h2>
            </div>
            {loading && <span className="loading-label">Updating…</span>}
          </div>
          <ExpenseFilters onApply={handleApplyFilters} disabled={loading} />
          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setLoading(true)
                  loadData()
                }}
              >
                Try again
              </button>
            </div>
          )}
          {loading ? (
            <div className="loading-state" role="status">Loading expenses…</div>
          ) : !error  || expenses.length > 0 ?(
            <ExpenseList
              expenses={expenses}
              onEdit={setEditingExpense}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          ) : null}
        </section>
      </div>


      {expenseToDelete && (
        <ConfirmDialog
          expenseTitle={expenseToDelete.title}
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
          busy={Boolean(deletingId)}
        />
      )}
    </main>
  )
}

export default App
