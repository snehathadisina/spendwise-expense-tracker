import { useEffect, useRef } from 'react'

function ConfirmDialog({ expenseTitle, onCancel, onConfirm, busy = false }) {
  const cancelButtonRef = useRef(null)

  useEffect(() => {
    const previousFocus = document.activeElement
    cancelButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onCancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus?.()
    }
  }, [onCancel])

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onCancel()
    }
  }

  return (
    <div className="dialog-backdrop" onMouseDown={handleBackdropClick}>
      <section
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
      >
        <div className="dialog-icon" aria-hidden="true">!</div>
        <h2 id="confirm-dialog-title">Delete expense?</h2>
        <p id="confirm-dialog-message">
          Are you sure you want to delete <strong>{expenseTitle}</strong>? This action cannot be undone.
        </p>
        <div className="dialog-actions">
          <button
            ref={cancelButtonRef}
            className="button dialog-cancel"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="button dialog-delete"
            type="button"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </section>
    </div>
  )
}

export default ConfirmDialog
