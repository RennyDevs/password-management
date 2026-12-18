import { useEffect, useCallback, useRef, useId, type ReactNode, type MouseEvent as ReactMouseEvent } from 'react';

/**
 * Primitivo de diálogo basado en el elemento nativo `<dialog>`.
 *
 * Sigue la guía de Modern Web Guidance:
 *  - Se abre con showModal() (top layer, ::backdrop, foco contenido, Esc nativo)
 *  - No se añade role="dialog", aria-modal, focus trap ni inert manual
 *  - El navegador devuelve el foco al invocador al cerrar
 *  - Cada diálogo tiene un nombre accesible mediante aria-labelledby
 *  - Se sincroniza el evento nativo close() con el estado de React
 *
 * @param open        Si el diálogo está abierto
 * @param onOpenChange Callback cuando el estado de apertura cambia (Esc, click fuera, close)
 * @param title       Título visible (se usa para aria-labelledby)
 * @param titleId     Id opcional para el encabezado (se genera con useId si no se pasa)
 * @param children    Contenido del diálogo
 * @param closeAriaLabel Etiqueta accesible del botón de cierre
 */
interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  titleId?: string;
  children: ReactNode;
  closeAriaLabel?: string;
}

export default function Dialog({
  open,
  onOpenChange,
  title,
  titleId: propTitleId,
  children,
  closeAriaLabel = 'Cerrar',
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const generatedTitleId = useId();
  const titleId = propTitleId ?? generatedTitleId;

  // Sincronizar el cierre nativo del navegador (Esc, back gesture) con React
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onOpenChange(false);
    };

    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('close', handleClose);
    };
  }, [onOpenChange]);

  // Abrir / cerrar mediante el elemento nativo
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  }, [open]);

  // cancel event: Esc o click en el backdrop (cuando closedby no está soportado)
  const handleCancel = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  // Light-dismiss fallback: clic fuera del rectángulo del diálogo
  const handleBackdropClick = useCallback(
    (e: ReactMouseEvent<HTMLDialogElement>) => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      const rect = dialog.getBoundingClientRect();
      const outside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      if (outside) {
        onOpenChange(false);
      }
    },
    [onOpenChange],
  );

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-labelledby={title ? titleId : undefined}
      className={`
        fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 max-h-full w-full max-w-[calc(100vw-1rem)]
        bg-slate-900/95
        ${open ? '' : 'hidden'}
      `}
    >
      <div
        className="relative w-full max-w-lg vault-card max-h-[90vh] overflow-y-auto flex flex-col animate-scale-in p-6"
      >
        {title && (
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-700/50">
            <h2 id={titleId} className="text-base font-semibold text-slate-100">
              {title}
            </h2>
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
              aria-label={closeAriaLabel}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        )}
        <div className="flex-1 space-y-4 overflow-y-auto">{children}</div>
      </div>
    </dialog>
  );
}
