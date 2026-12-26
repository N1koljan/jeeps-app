import { useEffect } from "react";
import { SignInLink } from "./Feedback";

const SignInDialog = ({ message, onClose }) => {
  useEffect(() => {
    const closeOnEscape = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sign-in-dialog-title"
        className="bg-white rounded-xl max-w-md w-full p-6 text-center"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="sign-in-dialog-title" className="text-xl font-bold mb-2">
          Please sign in
        </h2>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex gap-3 justify-center">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            Not now
          </button>
          <SignInLink />
        </div>
      </div>
    </div>
  );
};

export default SignInDialog;
