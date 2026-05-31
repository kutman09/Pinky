import { useApp } from '../context/AppContext.jsx';

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div
      className="fixed left-1/2 -translate-x-1/2 bottom-24 z-50 toast-enter pointer-events-none"
      key={toast.id}
    >
      <div className="bg-ink text-white px-5 py-3 rounded-2xl shadow-pop font-bold text-sm">
        {toast.text}
      </div>
    </div>
  );
}
