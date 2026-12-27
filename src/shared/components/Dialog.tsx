/** Modal window, built on the browser's own dialog so focus and Escape work. */
import { type ReactNode, useEffect, useId, useRef } from 'react'
import { CloseIcon } from './Icons'

interface DialogProps {
  title: string
  /** Called once the dialog has closed, however that happened. */
  onClose: () => void
  /** Receives a function that closes the dialog. */
  children: (close: () => void) => ReactNode
}

/** Modal window. Render it to open it; Escape, the close button and a click outside close it. */
export function Dialog({ title, onClose, children }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const close = () => dialog.current?.close()

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // The dialog's own box is covered by its content, so this is a click on the backdrop.
        if (event.target === dialog.current) close()
      }}
    >
      <div className="dialog-body">
        <header className="card-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-button" onClick={close} aria-label="Close">
            <CloseIcon />
          </button>
        </header>
        {children(close)}
      </div>
    </dialog>
  )
}
