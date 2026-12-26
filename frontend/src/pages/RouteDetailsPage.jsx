import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Clock, Heart, MapPin, MessageSquare, Star } from "lucide-react";
import PageLayout from "../components/layout/PageLayout";
import {
  ButtonLink,
  EmptyMessage,
  ErrorMessage,
  Loading,
} from "../components/common/Feedback";
import SignInDialog from "../components/common/SignInDialog";
import Toasts from "../components/common/Toasts";
import ReviewBadge from "../components/routes/ReviewBadge";
import ReviewDialog from "../components/routes/ReviewDialog";
import RouteDirections from "../components/routes/RouteDirections";
import RouteMap from "../components/routes/RouteMap";
import RouteReviews from "../components/routes/RouteReviews";
import { useApiData } from "../hooks/useApiData";
import { useSession } from "../hooks/useSession";
import { useToasts } from "../hooks/useToasts";
import { addFavorite, checkFavorite, removeFavorite } from "../services/favoritesApi";
import { deleteReview, getRouteReviews } from "../services/reviewsApi";
import { getRouteByCode } from "../services/routesApi";
import { formatDistanceRange, formatPeso } from "../utils/format";
import { sourceName } from "../utils/routes";

const VEHICLE_TYPES = {
  traditional: "Traditional jeepney",
  modern: "Modern jeepney",
};

const InfoItem = ({ icon, label, children }) => {
  const Icon = icon;
  return (
    <div className="pt-4 first:pt-0">
      <dt className="flex items-center gap-2 text-gray-500 mb-1 text-sm">
        <Icon className="w-4 h-4" />
        {label}
      </dt>
      <dd className="font-semibold ml-6">{children}</dd>
    </div>
  );
};

const Unverified = () => (
  <span className="text-xs font-normal text-gray-500">(unverified)</span>
);

const RouteDetails = ({ route, userId, onSignInRequired }) => {
  const { routeCode } = route;
  const isSignedIn = userId !== undefined;
  const { toasts, showToast, removeToast } = useToasts();
  const [searchParams, setSearchParams] = useSearchParams();
  const [savingFavorite, setSavingFavorite] = useState(false);
  // null when closed; otherwise { review }, without a review for a new one.
  const [reviewDialog, setReviewDialog] = useState(null);

  const reviewData = useApiData(getRouteReviews, routeCode);
  const favorite = useApiData(checkFavorite, isSignedIn ? routeCode : null);
  const isFavorite = favorite.data === true;
  const averageRating = reviewData.data
    ? reviewData.data.averageRating
    : route.rating;
  const reviewCount = reviewData.data
    ? reviewData.data.totalReviews
    : route.reviewCount;

  const variant =
    route.variants.find(({ name }) => name === searchParams.get("variant")) ??
    route.variants[0];
  const direction =
    variant?.directions.find(
      (item) => item.direction === searchParams.get("direction")
    ) ?? variant?.directions[0];

  const selectDirection = (variantName, directionName) =>
    setSearchParams(
      { variant: variantName, direction: directionName },
      { replace: true, preventScrollReset: true }
    );

  const askToSignIn = (action) =>
    onSignInRequired(`You need an account to ${action}.`);

  const handleToggleFavorite = async () => {
    if (!isSignedIn) {
      askToSignIn("save favorites");
      return;
    }
    setSavingFavorite(true);
    try {
      if (isFavorite) {
        await removeFavorite(routeCode);
      } else {
        await addFavorite(routeCode);
      }
      favorite.updateData(() => !isFavorite);
      showToast(isFavorite ? "Removed from favorites!" : "Added to favorites!");
    } catch (error) {
      if (error.signInRequired) askToSignIn("save favorites");
      else showToast(error.message, "error");
    } finally {
      setSavingFavorite(false);
    }
  };

  const openReview = (review) => {
    if (isSignedIn) setReviewDialog({ review });
    else askToSignIn("write a review");
  };

  const handleReviewSaved = (message) => {
    setReviewDialog(null);
    reviewData.reload();
    showToast(message);
  };

  const handleDeleteReview = async (review) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      await deleteReview(review.id);
      reviewData.reload();
      showToast("Review deleted successfully!");
    } catch (error) {
      if (error.signInRequired) askToSignIn("delete a review");
      else showToast(error.message, "error");
    }
  };

  const favoriteBusy = savingFavorite || favorite.loading;

  return (
    <>
      <Toasts toasts={toasts} onClose={removeToast} />

      <div className="bg-gradient-to-r from-green-500 to-green-600 text-white py-8 px-6">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/routes"
            className="inline-flex items-center gap-2 mb-4 px-4 py-2.5 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Routes
          </Link>

          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="space-y-3 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="bg-white text-green-600 font-bold text-xl px-5 py-2 rounded-full">
                  {routeCode}
                </span>
                <h1 className="text-3xl font-bold">{route.routeName}</h1>
                <ReviewBadge status={route.reviewStatus} />
              </div>
              <div className="flex items-center gap-x-6 gap-y-2 text-sm flex-wrap">
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {formatDistanceRange(route.minDistanceM, route.maxDistanceM)}
                </span>
                <span>
                  <span className="font-semibold text-lg">
                    {route.minimumFare
                      ? `Estimated fare from ${formatPeso(route.minimumFare.regular)}`
                      : "Fare unknown"}
                  </span>
                  {route.minimumFare &&
                    ` (students, seniors and PWDs from ${formatPeso(route.minimumFare.discounted)})`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg">
              <Star className="w-5 h-5 fill-yellow-300 text-yellow-300" />
              {averageRating === null ? (
                <span className="text-sm">No reviews yet</span>
              ) : (
                <>
                  <span className="font-bold text-lg">
                    {averageRating.toFixed(1)}
                  </span>
                  <span className="text-sm">
                    /5.0 ({reviewCount}{" "}
                    {reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-8 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6 min-w-0">
            {direction ? (
              <RouteDirections
                route={route}
                variant={variant}
                direction={direction}
                onSelect={selectDirection}
              />
            ) : (
              <EmptyMessage icon="🚏" title="No stops yet">
                <p className="text-gray-600">
                  The stops of this route are not known yet.
                </p>
              </EmptyMessage>
            )}
            <RouteReviews
              reviewData={reviewData}
              userId={userId}
              onWrite={() => openReview()}
              onEdit={openReview}
              onDelete={handleDeleteReview}
            />
          </div>

          <div className="space-y-6 min-w-0">
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
              <h3 className="font-semibold mb-4 text-lg">Quick Actions</h3>
              <button
                type="button"
                onClick={handleToggleFavorite}
                disabled={favoriteBusy}
                className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed ${
                  isFavorite
                    ? "bg-red-500 text-white hover:bg-red-600"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <Heart className={`w-5 h-5 ${isFavorite ? "fill-white" : ""}`} />
                {favoriteBusy
                  ? "Loading..."
                  : isFavorite
                    ? "Remove from Favorites"
                    : "Add to Favorites"}
              </button>
              <button
                type="button"
                onClick={() => openReview()}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors font-medium"
              >
                <MessageSquare className="w-5 h-5" />
                Give Feedback
              </button>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold mb-4 text-lg">Route Information</h3>
              <dl className="space-y-4 divide-y divide-gray-200">
                <InfoItem icon={Clock} label="Operating Hours">
                  {route.schedule ?? "Unknown"} {route.schedule && !route.scheduleVerified && <Unverified />}
                </InfoItem>
                <InfoItem icon={Clock} label="Travel Time">
                  {route.travelTime ?? "Unknown"} {route.travelTime && !route.scheduleVerified && <Unverified />}
                </InfoItem>
                <InfoItem icon={MapPin} label="Area">
                  {route.area}
                </InfoItem>
                <InfoItem icon={MapPin} label="Vehicle">
                  {VEHICLE_TYPES[route.vehicleType] ?? route.vehicleType}
                </InfoItem>
                <InfoItem icon={MapPin} label="Data Source">
                  {sourceName(route.source)}
                </InfoItem>
              </dl>
            </div>

            <RouteMap route={route} />
          </div>
        </div>
      </div>

      {reviewDialog && (
        <ReviewDialog
          routeCode={routeCode}
          review={reviewDialog.review}
          onSaved={handleReviewSaved}
          onSignInRequired={() => {
            setReviewDialog(null);
            askToSignIn("write a review");
          }}
          onClose={() => setReviewDialog(null)}
        />
      )}
    </>
  );
};

const RouteDetailsPage = () => {
  const { code } = useParams();
  const { isSignedIn, userId } = useSession();
  // Kept here, because RouteDetails starts again when the session ends.
  const [signInMessage, setSignInMessage] = useState("");
  const { data: route, error, loading, reload } = useApiData(getRouteByCode, code);
  const browseLink = (
    <ButtonLink to="/routes" variant={error?.status === 404 ? "primary" : "secondary"}>
      Browse All Routes
    </ButtonLink>
  );

  if (route) {
    return (
      <PageLayout>
        <RouteDetails
          key={`${route.routeCode}-${userId}`}
          route={route}
          userId={userId}
          onSignInRequired={setSignInMessage}
        />
        {signInMessage && !isSignedIn && (
          <SignInDialog
            message={signInMessage}
            onClose={() => setSignInMessage("")}
          />
        )}
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="px-6 py-10 max-w-3xl mx-auto">
        {loading && <Loading message="Loading route..." />}
        {error?.status === 404 && (
          <EmptyMessage icon="🔍" title="Route not found" heading="h1">
            <p className="text-gray-600 mb-6 break-words">
              There is no route with the code "{code}".
            </p>
            {browseLink}
          </EmptyMessage>
        )}
        {error && error.status !== 404 && (
          <ErrorMessage message={error.message} onRetry={reload}>
            {browseLink}
          </ErrorMessage>
        )}
      </div>
    </PageLayout>
  );
};

export default RouteDetailsPage;
