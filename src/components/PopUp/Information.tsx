"use client";

type ModalInformationProps = {
  isOpen: boolean;
  title?: string;
  message: string;
  buttonText?: string;
  onClose: () => void;
};

export default function ModalInformation({ isOpen, title = "Informasi", message, buttonText = "Oke", onClose }: ModalInformationProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-80 flex items-center justify-center bg-black/50 px-4" onClick={onClose}>
      <section className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="rounded-2xl bg-slate-50 px-4 py-3">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{message}</p>
        </div>
        <div className="mt-6 flex justify-end">
          <button type="button" onClick={onClose} className="rounded-xl bg-[#00885D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
            {buttonText}
          </button>
        </div>
      </section>
    </div>
  );
}
