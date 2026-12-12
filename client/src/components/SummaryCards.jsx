function formatAmount(amount) {
  return Number(amount || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function SummaryCards({ summary }) {
  const categories = summary?.byCategory || []

  return (
    <section className="summary-section" aria-label="Expense summary">
      <div className="summary-card summary-total">
        <span className="summary-label">Total spent</span>
        <strong>${formatAmount(summary?.total)}</strong>
        <span className="summary-footnote">Across selected dates</span>
      </div>
      <div className="summary-card">
        <span className="summary-label">Expenses</span>
        <strong>{summary?.count ?? 0}</strong>
        <span className="summary-footnote">Records in this period</span>
      </div>
      <div className="summary-card category-summary">
        <span className="summary-label">Top categories</span>
        {categories.length === 0 ? (
          <span className="category-empty">No category totals yet</span>
        ) : (
          <ul className="category-totals">
            {categories.slice(0, 3).map((item) => (
              <li key={item.category || 'uncategorized'}>
                <span>{item.category || 'Uncategorized'}</span>
                <strong>${formatAmount(item.total)}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default SummaryCards
