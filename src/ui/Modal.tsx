import React, { useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  isBottomSheet?: boolean;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, isBottomSheet = false }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  if (isBottomSheet) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end justify-center"
        onClick={onClose}
        style={{
          background: 'var(--overlay)',
        }}
      >
        <div
          className="fade-in-up w-full max-h-[92dvh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'var(--card)',
            borderRadius: '24px 24px 0 0',
            padding: '20px',
            paddingBottom: 'calc(20px + env(safe-area-inset-bottom))',
          }}
        >
          <div
            className="w-12 h-1 mx-auto mb-4"
            style={{
              background: 'var(--line)',
              borderRadius: '4px',
            }}
          />
          <h2
            className="text-xl font-bold mb-4"
            style={{
              color: 'var(--tx)',
              fontFamily: 'var(--font)',
            }}
          >
            {title}
          </h2>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
      style={{
        background: 'var(--overlay)',
      }}
    >
      <div
        className="fade-in-up max-w-lg w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--card)',
          border: '1px solid var(--line)',
          boxShadow: 'var(--sh)',
          borderRadius: 'var(--radius-modal)',
          padding: '24px',
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2
            className="text-2xl font-bold"
            style={{
              color: 'var(--tx)',
              fontFamily: 'var(--font)',
            }}
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-2xl font-bold"
            style={{
              color: 'var(--mut)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '8px',
              minWidth: '44px',
              minHeight: '44px',
            }}
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
