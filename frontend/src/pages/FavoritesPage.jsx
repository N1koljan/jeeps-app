import { Link } from "react-router-dom";
import { MdDelete, MdFavorite, MdLocationOn } from "react-icons/md";
import PageHeader from "../components/layout/PageHeader";
import PageLayout from "../components/layout/PageLayout";
import {
  ButtonLink,
  EmptyMessage,
  ErrorMessage,
  Loading,
  SignInLink,
} from "../components/common/Feedback";
import Toasts from "../components/common/Toasts";
import FareEstimate from "../components/routes/FareEstimate";
import ReviewBadge from "../components/routes/ReviewBadge";
import { useApiData } from "../hooks/useApiData";
import { useSession } from "../hooks/useSession";
import { useToasts } from "../hooks/useToasts";
import { getFavorites, removeFavorite } from "../services/favoritesApi";
import { formatDistanceRange } from "../utils/format";
import { routePath } from "../utils/routes";

const FavoriteCard = ({ favorite, onRemove }) => (
  <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:-translate-y-1 hover:shadow-lg hover:border-green-500 transition-all flex flex-col">
    <div className="p-5 flex-1">
      <div className="flex justify-between items-center gap-2 mb-4">
        <span className="bg-green-500 text-white px-5 py-1.5 rounded-full text-sm font-bold">
          {favorite.routeCode}
        </span>
        <span className="flex items-center gap-2">
          <ReviewBadge status={favorite.reviewStatus} />
          <MdFavorite className="text-2xl text-red-500" aria-hidden="true" />
        </span>
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2">
        {favorite.routeName}
      </h3>
      <p className="text-sm text-gray-500 mb-3">{favorite.area}</p>
      <p className="flex items-center gap-1.5 text-sm text-gray-600">
        <MdLocationOn className="text-base text-gray-400" />
        {formatDistanceRange(favorite.minDistanceM, favorite.maxDistanceM)}
      </p>
    </div>
    <div className="px-5 py-4 border-t border-gray-200 bg-gray-50 flex flex-col gap-3">
      <FareEstimate minimumFare={favorite.minimumFare} />
      <div className="flex gap-2">
        <Link
          to={routePath(favorite.routeCode)}
          className="flex-1 text-center py-2.5 px-4 bg-green-500 text-white rounded-lg text-sm font-semibold hover:bg-green-600 transition-all"
        >
          View Details
        </Link>
        <button
          type="button"
          aria-label={`Remove ${favorite.routeCode} from favorites`}
          className="py-2.5 px-4 bg-white border border-red-500 rounded-lg text-red-500 hover:bg-red-500 hover:text-white transition-all"
          onClick={() => onRemove(favorite.routeCode)}
        >
          <MdDelete className="text-lg" />
        </button>
      </div>
    </div>
  </div>
);

const FavoritesContent = ({ isSignedIn }) => {
  const { toasts, showToast, removeToast } = useToasts();
  const {
    data: favorites,
    error,
    loading,
    reload,
    updateData,
  } = useApiData(getFavorites, isSignedIn ? "favorites" : null);

  const handleRemove = async (routeCode) => {
    try {
      await removeFavorite(routeCode);
      updateData((old) => old.filter((item) => item.routeCode !== routeCode));
      showToast("Removed from favorites!");
    } catch (failure) {
      showToast(failure.message, "error");
    }
  };

  return (
    <PageLayout>
      <Toasts toasts={toasts} onClose={removeToast} />
      <PageHeader icon="🔖" title="Favorite Routes">
        <p>
          Quick access to your saved routes
          {favorites &&
            ` (${favorites.length} ${favorites.length === 1 ? "route" : "routes"})`}
        </p>
      </PageHeader>

      <div className="px-6 py-10">
        <div className="max-w-7xl mx-auto">
          {!isSignedIn && (
            <EmptyMessage icon="🔒" title="Please sign in">
              <p className="text-gray-600 max-w-md mx-auto mb-6">
                Sign in to see your favorites. If you were signed in before, your
                session has ended.
              </p>
              <SignInLink />
            </EmptyMessage>
          )}
          {loading && <Loading message="Loading favorites..." />}
          {isSignedIn && error && (
            <ErrorMessage message={error.message} onRetry={reload} />
          )}
          {favorites?.length === 0 && (
            <EmptyMessage icon="❤️" title="No favorites yet">
              <p className="text-gray-600 max-w-md mx-auto mb-6">
                Start adding routes to your favorites to see them here
              </p>
              <ButtonLink to="/routes">Browse Routes</ButtonLink>
            </EmptyMessage>
          )}
          {favorites?.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((favorite) => (
                <FavoriteCard
                  key={favorite.id}
                  favorite={favorite}
                  onRemove={handleRemove}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

const FavoritesPage = () => {
  const { isSignedIn, userId } = useSession();
  return <FavoritesContent key={userId} isSignedIn={isSignedIn} />;
};

export default FavoritesPage;
