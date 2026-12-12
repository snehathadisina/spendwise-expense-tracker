function formatAmount(amount) {
  return Number(amount || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

function ExpenseList({ expenses, onEdit, onDelete, deletingId }) {
  return (
    <section className="panel list-panel">
      <div className="section-heading list-heading">
        <div>
          <p className="eyebrow">YOUR ACTIVITY</p>
          <h2>Recent expenses</h2>
        </div>
        <span className="record-count">{expenses.length} {expenses.length === 1 ? 'record' : 'records'}</span>
      </div>

      {expenses.length === 0 ? (
        <div className="empty-state">
          <span className="empty-mark" aria-hidden="true">+</span>
          <h3>No expenses found</h3>
          <p>Add your first expense or adjust the filters.</p>
        </div>
      ) : (
        <div className="expense-table-wrap">
          <table className="expense-table">
            <thead>
              <tr>
                <th scope="col">Expense</th>
                <th scope="col">Category</th>
                <th scope="col">Date</th>
                <th scope="col" className="amount-column">Amount</th>
                <th scope="col"><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense._id}>
                  <td>
                    <div className="expense-title">{expense.title}</div>
                    {expense.note && <div className="expense-note">{expense.note}</div>}
                  </td>
                  <td><span className="category-pill">{expense.category}</span></td>
                  <td className="date-cell">{formatDate(expense.date)}</td>
                  <td className="amount-cell">${formatAmount(expense.amount)}</td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-button" type="button" onClick={() => onEdit(expense)} aria-label={`Edit ${expense.title}`}>
                        Edit
                      </button>
                      <button
                        className="icon-button delete-action"
                        type="button"
                        onClick={() => onDelete(expense)}
                        disabled={deletingId === expense._id}
                        aria-label={`Delete ${expense.title}`}
                      >
                        {deletingId === expense._id ? '…' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default ExpenseList
