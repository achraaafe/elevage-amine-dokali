import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p
        className="mb-6"
        style={{
          color: 'var(--tx)',
          fontFamily: 'var(--font)',
        }}
      >
        {message}
      </p>
      <div className="flex gap-4">
        <Button variant="danger" onClick={onConfirm} fullWidth>
          تأكيد
        </Button>
        <Button variant="outline" onClick={onClose} fullWidth>
          إلغاء
        </Button>
      </div>
    </Modal>
  );
};
