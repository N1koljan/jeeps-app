import { useSearchParams } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader";
import PageLayout from "../components/layout/PageLayout";
import {
  ButtonLink,
  EmptyMessage,
  ErrorMessage,
  Loading,
} from "../components/common/Feedback";
import RideCard from "../components/routes/RideCard";
import { useApiData } from "../hooks/useApiData";
import { getDirectRides } from "../services/routesApi";
import { PLACE_TYPES } from "../utils/places";

const loadRides = (key) => getDirectRides(...JSON.parse(key));

const newSearchLink = <ButtonLink to="/dashboard">New Search</ButtonLink>;

const PlaceChoices = ({ title, places, onChoose }) => (
  <section className="mb-8">
    <h3 className="text-lg font-bold text-gray-900 mb-3 break-words">{title}</h3>
    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {places.map((place) => (
        <li key={`${place.type}-${place.name}`}>
          <button
            type="button"
            onClick={() => onChoose(place.name)}
            className="w-full flex items-center justify-between gap-3 text-left bg-white border border-gray-200 rounded-lg px-4 py-3 hover:border-green-500 hover:shadow-md transition-all"
          >
            <span className="min-w-0 break-words font-semibold text-gray-900">
              {place.name}
              {place.matchedText !== place.name && (
                <span className="font-normal text-gray-500">
                  {" "}
                  ({place.matchedText})
                </span>
              )}
            </span>
            <span className="text-xs text-gray-500 flex-shrink-0">
              {PLACE_TYPES[place.type]}
            </span>
          </button>
        </li>
      ))}
    </ul>
  </section>
);

const ChoosePlace = ({ result, from, to, onSearch }) => {
  const { message, fromSuggestions, toSuggestions } = result;
  const hasChoices = fromSuggestions.length > 0 || toSuggestions.length > 0;

  if (!hasChoices) {
    return (
      <EmptyMessage icon="🔍" title="Place not found">
        <p className="text-gray-600 max-w-md mx-auto mb-6 break-words">
          {message} Try the name of a nearby stop, street or landmark.
        </p>
        {newSearchLink}
      </EmptyMessage>
    );
  }

  return (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Which place do you mean?</h2>
        <p className="text-sm text-gray-600 mt-1 break-words">{message}</p>
      </div>
      {fromSuggestions.length > 0 && (
        <PlaceChoices
          title={`Starting point, for "${from}"`}
          places={fromSuggestions}
          onChoose={(name) => onSearch(name, to)}
        />
      )}
      {toSuggestions.length > 0 && (
        <PlaceChoices
          title={`Destination, for "${to}"`}
          places={toSuggestions}
          onChoose={(name) => onSearch(from, name)}
        />
      )}
      {newSearchLink}
    </>
  );
};

const RouteSuggestionsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const from = searchParams.get("from")?.trim() ?? "";
  const to = searchParams.get("to")?.trim() ?? "";
  const hasSearch = Boolean(from && to);
  const { data: result, error, loading, reload } = useApiData(
    loadRides,
    hasSearch ? JSON.stringify([from, to]) : null
  );

  return (
    <PageLayout>
      <PageHeader title="Route Suggestions">
        {hasSearch ? (
          <p className="flex items-center gap-2 flex-wrap">
            <span>Routes from</span>
            <span className="font-semibold bg-white/20 px-3 py-1 rounded-2xl break-words min-w-0">
              {from}
            </span>
            <span>to</span>
            <span className="font-semibold bg-white/20 px-3 py-1 rounded-2xl break-words min-w-0">
              {to}
            </span>
          </p>
        ) : (
          <p>Enter locations to search for routes</p>
        )}
      </PageHeader>

      <div className="px-4 sm:px-6 py-10">
        <div className="max-w-7xl mx-auto">
          {!hasSearch && (
            <EmptyMessage icon="🔍" title="Start Searching">
              <p className="text-gray-600 max-w-md mx-auto mb-6">
                Go back to the home page and enter your locations to find routes
              </p>
              <ButtonLink to="/dashboard">Go to Home</ButtonLink>
            </EmptyMessage>
          )}

          {loading && <Loading message="Finding best routes..." />}

          {error && (
            // Asking again does not help when the input itself is refused.
            <ErrorMessage
              message={error.message}
              onRetry={error.status === 400 ? undefined : reload}
            >
              {newSearchLink}
            </ErrorMessage>
          )}

          {result?.outcome === "choose_place" && (
            <ChoosePlace
              result={result}
              from={from}
              to={to}
              onSearch={(newFrom, newTo) =>
                setSearchParams({ from: newFrom, to: newTo })
              }
            />
          )}

          {result?.outcome === "no_direct_ride" && (
            <EmptyMessage icon="😕" title="No Direct Routes Found">
              <p className="text-gray-600 max-w-md mx-auto mb-6 break-words">
                We know both places, but no route goes directly from{" "}
                <span className="font-semibold text-green-600">{from}</span> to{" "}
                <span className="font-semibold text-green-600">{to}</span>. You
                may need more than one ride.
              </p>
              <div className="flex gap-3 justify-center flex-wrap">
                {newSearchLink}
                <ButtonLink to="/routes" variant="secondary">
                  Browse All Routes
                </ButtonLink>
              </div>
            </EmptyMessage>
          )}

          {result?.outcome === "rides_found" && (
            <>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {result.message}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Fares and distances are estimates. Confirm with the driver.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {result.rides.map((ride) => (
                  <RideCard
                    key={`${ride.routeCode}-${ride.variant}-${ride.direction}`}
                    ride={ride}
                    from={from}
                    to={to}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default RouteSuggestionsPage;
