import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmActionModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel,
  busy = false,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-action-title"
    >
      <div className="bg-white w-full max-w-[420px] border border-[#ccc] shadow-[0_6px_24px_rgba(0,0,0,0.28)] rounded-[2px] overflow-hidden">
        <div className="px-4 py-2.5 bg-[#ffcc00] border-b border-[#e0a800] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#1a1a1a]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <h2 id="confirm-action-title" className="text-[13px] font-bold">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Cerrar"
            className="text-[#1a1a1a]/75 hover:text-[#1a1a1a] disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-4 text-[13px] text-[#333] leading-[1.45]">{message}</div>

        <div className="px-4 py-2.5 bg-[#fafafa] border-t border-[#e2e2e2] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rg-classic-btn px-3 py-1.5 text-[12px] rounded-[2px] disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="px-3 py-1.5 bg-[#c92a2a] hover:bg-[#b02525] border border-[#a61e1e] text-white text-[12px] font-bold rounded-[2px] disabled:opacity-60"
          >
            {busy ? 'Procesando...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
