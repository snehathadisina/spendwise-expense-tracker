import { useState } from 'react'
import { EXPENSE_CATEGORIES } from '../constants'

function today() {
  return new Date().toISOString().slice(0, 10)
}

function getInitialValues(expense) {
  return {
    title: expense?.title || '',
    amount: expense?.amount ?? '',
    category: expense?.category || '',
    date: expense?.date ? new Date(expense.date).toISOString().slice(0, 10) : today(),
    note: expense?.note || '',
  }
}

function validate(values) {
  const errors = {}
  const amount = Number(values.amount)

  if (!values.title.trim()) {
    errors.title = 'Enter a title.'
  }
  if (!Number.isFinite(amount) || amount < 0.01) {
    errors.amount = 'Amount must be at least 0.01.'
  }
  if (!EXPENSE_CATEGORIES.includes(values.category)) {
    errors.category = 'Choose a valid category.'
  }
  if (values.note.length > 200) {
    errors.note = 'Note must be 200 characters or fewer.'
  }

  return errors
}

function ExpenseForm({ expense, onSave, onCancel, saving }) {
  const [values, setValues] = useState(() => getInitialValues(expense))
  const [errors, setErrors] = useState({})

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validate(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    onSave({
      title: values.title.trim(),
      amount: Number(values.amount),
      category: values.category,
      date: values.date,
      note: values.note.trim(),
    })
  }

  return (
    <section className="panel form-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{expense ? 'UPDATE RECORD' : 'NEW RECORD'}</p>
          <h2>{expense ? 'Edit expense' : 'Add an expense'}</h2>
        </div>
        {expense && (
          <button className="text-button" type="button" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
      </div>

      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <label className="field field-wide">
          <span>Title</span>
          <input
            name="title"
            value={values.title}
            onChange={updateField}
            placeholder="e.g. Weekly groceries"
            maxLength={120}
            aria-invalid={Boolean(errors.title)}
          />
          {errors.title && <small className="field-error">{errors.title}</small>}
        </label>

        <label className="field">
          <span>Amount</span>
          <div className="amount-input">
            <span aria-hidden="true">$</span>
            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={values.amount}
              onChange={updateField}
              placeholder="0.00"
              aria-invalid={Boolean(errors.amount)}
            />
          </div>
          {errors.amount && <small className="field-error">{errors.amount}</small>}
        </label>

        <label className="field">
          <span>Category</span>
          <select
            name="category"
            value={values.category}
            onChange={updateField}
            aria-invalid={Boolean(errors.category)}
          >
            <option value="">Select category</option>
            {EXPENSE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && <small className="field-error">{errors.category}</small>}
        </label>

        <label className="field">
          <span>Date</span>
          <input name="date" type="date" value={values.date} onChange={updateField} />
        </label>

        <label className="field">
          <span>Note <span className="optional">Optional</span></span>
          <textarea
            name="note"
            value={values.note}
            onChange={updateField}
            placeholder="Add a short note"
            maxLength={200}
            rows={3}
            aria-invalid={Boolean(errors.note)}
          />
          <span className="field-meta">
            {errors.note ? <small className="field-error">{errors.note}</small> : <span />}
            <small>{values.note.length}/200</small>
          </span>
        </label>

        <div className="form-actions field-wide">
          <button className="button button-primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : expense ? 'Save changes' : 'Add expense'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default ExpenseForm
