import type { ReactNode } from 'react';
import Dialog from './Dialog';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function Modal({
  open,
  onOpenChange,
  title,
  children,
  footer,
}: ModalProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      closeAriaLabel="Cerrar"
    >
      <div className="space-y-4">{children}</div>
      {footer && (
        <div className="flex items-center justify-end gap-3 pt-4 mt-4 border-t border-slate-700/50">
          {footer}
        </div>
      )}
    </Dialog>
  );
}
