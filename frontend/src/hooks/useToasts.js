import { useCallback, useState } from "react";

let nextId = 1;

export const useToasts = () => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success") => {
    const id = nextId++;
    setToasts((old) => [...old, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((old) => old.filter((toast) => toast.id !== id));
  }, []);

  return { toasts, showToast, removeToast };
};
