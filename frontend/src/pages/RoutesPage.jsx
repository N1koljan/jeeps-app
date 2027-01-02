import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader";
import PageLayout from "../components/layout/PageLayout";
import {
  ButtonLink,
  EmptyMessage,
  ErrorMessage,
  Loading,
} from "../components/common/Feedback";
import RouteGrid from "../components/routes/RouteGrid";
import { useApiData } from "../hooks/useApiData";
import { getAllRoutes, searchRoutes } from "../services/routesApi";

const ALL_AREAS = "All Areas";
const FILTERS = [ALL_AREAS, "North", "Central", "South"];

const loadRoutes = (search) => (search ? searchRoutes(search) : getAllRoutes());

const RoutesPage = () => {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search")?.trim() ?? "";
  const [activeFilter, setActiveFilter] = useState(ALL_AREAS);
  const { data: routes, error, loading, reload } = useApiData(loadRoutes, search);

  const shownRoutes = routes?.filter(
    (route) => activeFilter === ALL_AREAS || route.area?.includes(activeFilter)
  );

  return (
    <PageLayout>
      <PageHeader
        icon="🚍"
        title={search ? "Route Search" : "All Jeepney Routes"}
      >
        <p className="break-words">
          {search
            ? `Routes matching "${search}"`
            : "Browse and search all available routes in Cebu"}
        </p>
      </PageHeader>

      <div className="px-6 py-10">
        <div className="mx-auto max-w-7xl">
          <div
            role="group"
            aria-label="Filter by area"
            className="mb-8 flex w-fit flex-wrap gap-1 sm:gap-2 rounded-2xl sm:rounded-full bg-gray-100 p-1.5"
          >
            {FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={activeFilter === filter}
                className={`rounded-full px-3 sm:px-6 py-2.5 text-sm font-semibold transition-all ${
                  activeFilter === filter
                    ? "bg-white text-gray-800 shadow-sm"
                    : "bg-transparent text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                }`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {loading && <Loading message="Loading routes..." />}
          {error && <ErrorMessage message={error.message} onRetry={reload} />}
          {shownRoutes?.length > 0 && <RouteGrid routes={shownRoutes} />}
          {shownRoutes?.length === 0 && (
            <EmptyMessage icon="🔍" title="No routes found">
              <p className="text-gray-600 mb-6">
                {search
                  ? "Try another route code or name."
                  : "There are no routes for this area."}
              </p>
              {search && <ButtonLink to="/routes">Browse All Routes</ButtonLink>}
            </EmptyMessage>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default RoutesPage;
