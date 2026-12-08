import { createContext, useContext } from "react";

export const ToastContext = createContext(() => {});

// showToast("Удалено", { actionLabel: "Отменить", onAction: () => ... })
export function useToast() {
  return useContext(ToastContext);
}
