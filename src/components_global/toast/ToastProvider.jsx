import { useCallback, useRef, useState } from "react";
import PropTypes from "prop-types";

import { ToastContext } from "./toastContext";
import "./Toast.scss";

function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message, { actionLabel, onAction, duration = 4000 } = {}) => {
      clearTimeout(timer.current);
      setToast({ message, actionLabel, onAction, key: Date.now() });
      timer.current = setTimeout(() => setToast(null), duration);
    },
    [],
  );

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && (
        <div className="toast" role="status" key={toast.key}>
          <span className="toast-message">{toast.message}</span>
          {toast.actionLabel && (
            <button
              type="button"
              className="toast-action"
              onClick={() => {
                toast.onAction?.();
                hide();
              }}
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </ToastContext.Provider>
  );
}

ToastProvider.propTypes = {
  children: PropTypes.node,
};

export default ToastProvider;
