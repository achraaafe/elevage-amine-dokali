import React, { useEffect } from 'react'

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmText?: string
  cancelText?: string
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'نعم',
  cancelText = 'لا',
}) => {
  useEffect(() => {
    if (isOpen) {
      const handleEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose()
      }
      document.addEventListener('keydown', handleEsc)
      return () => document.removeEventListener('keydown', handleEsc)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 p-4"
      style={{
        background: 'rgba(3, 5, 14, 0.55)',
        backdropFilter: 'blur(14px)',
      }}
      onClick={onClose}
    >
      <div
        className="glass rounded-modal max-w-sm w-full modal-pop p-6"
        style={{
          background: 'linear-gradient(135deg, var(--glass), transparent)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold gradient-text mb-4">{title}</h3>
        <p className="mb-6" style={{ color: 'var(--mut)' }}>{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-2 rounded-pill font-medium transition-all border border-[var(--gb)] hover:opacity-80"
          >
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className="flex-1 px-6 py-2 rounded-pill font-medium transition-all hover:opacity-80"
            style={{
              background: 'var(--d)',
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
