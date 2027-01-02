import { useEffect } from "react";
import { CheckCircle, XCircle } from "lucide-react";

const Toast = ({ id, message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(id), 4000);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  const isSuccess = type === "success";
  const Icon = isSuccess ? CheckCircle : XCircle;

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={`${isSuccess ? "bg-blue-600" : "bg-red-500"} animate-slide-in text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px]`}
    >
      <Icon className="w-6 h-6 flex-shrink-0" />
      <span className="font-medium">{message}</span>
      <button
        type="button"
        onClick={() => onClose(id)}
        aria-label="Close message"
        className="ml-auto hover:opacity-80 transition-opacity"
      >
        <XCircle className="w-5 h-5" />
      </button>
    </div>
  );
};

const Toasts = ({ toasts, onClose }) => (
  <div className="fixed top-28 md:top-20 right-4 left-4 sm:left-auto z-50 flex flex-col gap-3">
    {toasts.map((toast) => (
      <Toast key={toast.id} {...toast} onClose={onClose} />
    ))}
  </div>
);

export default Toasts;
