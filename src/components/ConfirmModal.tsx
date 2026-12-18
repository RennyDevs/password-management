import { useTranslation } from 'react-i18next';
import Dialog from './ui/Dialog';

interface ConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  destructive?: boolean;
}

export default function ConfirmModal({
  open,
  onOpenChange,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  destructive = false,
}: ConfirmModalProps) {
  const { t } = useTranslation();
  const resolvedConfirmLabel = confirmLabel ?? t('confirmModal.confirm');
  const resolvedCancelLabel = cancelLabel ?? t('confirmModal.cancel');

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      closeAriaLabel={t('confirmModal.closeAriaLabel')}
    >
      <p className="text-sm text-slate-300 mb-6">{message}</p>
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="btn-secondary text-xs"
        >
          {resolvedCancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={destructive ? 'btn-danger' : 'btn-primary'}
        >
          {resolvedConfirmLabel}
        </button>
      </div>
    </Dialog>
  );
}
