import { useEffect, useRef, useState } from 'react'

// A pop-up form. onSubmit may throw an Error, and its message is shown.
export default function Dialog({ title, submitLabel, danger, onSubmit, onClose, children }) {
  const ref = useRef(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await onSubmit()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <dialog ref={ref} aria-label={title} onCancel={(event) => { event.preventDefault(); onClose() }}>
      <form onSubmit={submit}>
        <h2>{title}</h2>
        {children}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="button" onClick={onClose}>Cancel</button>
          <button className={`button ${danger ? 'danger' : 'primary'}`} disabled={busy}>
            {busy ? 'Please wait…' : submitLabel}
          </button>
        </div>
      </form>
    </dialog>
  )
}
