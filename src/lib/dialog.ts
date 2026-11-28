import type { PointerEvent } from 'react'

// Safari has no closedby yet, so the modals close on a press and release on the
// backdrop there. Tests the pointer position, as the dialog is also the target
// for clicks on its own padding
export const isOutside = (e: PointerEvent, dialog: HTMLDialogElement) => {
  const r = dialog.getBoundingClientRect()
  return (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
}

export const needsLightDismiss = () =>
  !('closedBy' in HTMLDialogElement.prototype)
