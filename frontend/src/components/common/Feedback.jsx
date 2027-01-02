import { Link, useLocation } from "react-router-dom";

export const Loading = ({ message }) => (
  <div className="flex items-center justify-center py-20" role="status">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
      <p className="text-gray-600">{message}</p>
    </div>
  </div>
);

export const ErrorMessage = ({ message, onRetry, children }) => (
  <div
    className="bg-red-50 border border-red-200 rounded-xl p-6 text-center"
    role="alert"
  >
    <p className="text-red-600 font-medium mb-4">{message}</p>
    <div className="flex gap-3 justify-center flex-wrap">
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
        >
          Retry
        </button>
      )}
      {children}
    </div>
  </div>
);

// heading is "h1" when the message is the whole page.
export const EmptyMessage = ({ icon, title, heading = "h2", children }) => {
  const Heading = heading;
  return (
  <div className="bg-white rounded-2xl py-16 px-6 text-center border-2 border-dashed border-gray-300">
    <div className="text-6xl mb-6 opacity-50" aria-hidden="true">
      {icon}
    </div>
    <Heading className="text-2xl font-bold text-gray-900 mb-3">{title}</Heading>
    {children}
  </div>
  );
};

const LINK_STYLES = {
  primary: "bg-green-500 text-white hover:bg-green-600",
  secondary: "bg-gray-200 text-gray-700 hover:bg-gray-300",
};

export const ButtonLink = ({ variant = "primary", ...props }) => (
  <Link
    className={`inline-block px-6 py-3 rounded-lg transition-colors font-medium ${LINK_STYLES[variant]}`}
    {...props}
  />
);

// Goes to the sign-in page and comes back here afterwards.
export const SignInLink = () => {
  const { pathname, search } = useLocation();
  return (
    <ButtonLink to="/signin" state={{ from: pathname + search }}>
      Sign In
    </ButtonLink>
  );
};
