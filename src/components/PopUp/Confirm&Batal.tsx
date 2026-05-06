"use client";

type ModalConfirmProps = {
  isOpen: boolean;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onClose: () => void;
};

export default function ModalConfirm({ isOpen, title = "Konfirmasi", message, confirmText = "Ya, lanjutkan", cancelText = "Batal", onConfirm, onClose }: ModalConfirmProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-80 flex items-center justify-center bg-black/50 px-4" onClick={onClose}>
      <section className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-[#00885D]">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{message}</p>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
            {cancelText}
          </button>
          <button type="button" onClick={onConfirm} className="rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
            {confirmText}
          </button>
        </div>
      </section>
    </div>
  );
}
