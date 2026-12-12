import { useState } from 'react'
import { EXPENSE_CATEGORIES } from '../constants'

function ExpenseFilters({ onApply, disabled }) {
  const [values, setValues] = useState({ category: '', startDate: '', endDate: '' })

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onApply(Object.fromEntries(Object.entries(values).filter(([, value]) => value)))
  }

  function clearFilters() {
    const cleared = { category: '', startDate: '', endDate: '' }
    setValues(cleared)
    onApply({})
  }

  return (
    <form className="filter-bar" onSubmit={handleSubmit}>
      <label className="filter-field">
        <span>Category</span>
        <select name="category" value={values.category} onChange={updateField}>
          <option value="">All categories</option>
          {EXPENSE_CATEGORIES.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </label>
      <label className="filter-field">
        <span>From</span>
        <input type="date" name="startDate" value={values.startDate} onChange={updateField} />
      </label>
      <label className="filter-field">
        <span>To</span>
        <input type="date" name="endDate" value={values.endDate} onChange={updateField} />
      </label>
      <div className="filter-actions">
        <button className="button button-primary button-small" type="submit" disabled={disabled}>
          Apply
        </button>
        <button className="text-button" type="button" onClick={clearFilters} disabled={disabled}>
          Clear
        </button>
      </div>
    </form>
  )
}

export default ExpenseFilters
