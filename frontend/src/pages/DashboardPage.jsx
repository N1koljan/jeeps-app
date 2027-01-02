import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdLocationOn, MdMyLocation, MdSwapVert, MdDelete } from "react-icons/md";
import PageLayout from "../components/layout/PageLayout";
import { ErrorMessage, Loading } from "../components/common/Feedback";
import PlaceInput from "../components/routes/PlaceInput";
import RouteGrid from "../components/routes/RouteGrid";
import { useApiData } from "../hooks/useApiData";
import { getPopularRoutes } from "../services/routesApi";

const readRecentSearches = () => {
  try {
    const searches = JSON.parse(localStorage.getItem("recentSearches"));
    return Array.isArray(searches) ? searches : [];
  } catch {
    return [];
  }
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const [currentLocation, setCurrentLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [formError, setFormError] = useState("");
  const [recentSearches, setRecentSearches] = useState(readRecentSearches);
  const popularRoutes = useApiData(getPopularRoutes, "popular");

  // Save a new search to localStorage
  const saveRecentSearch = (from, to) => {
    try {
      const newSearch = {
        id: Date.now(),
        from,
        to,
        timestamp: new Date().toISOString()
      };

      let searches = readRecentSearches();

      // Remove duplicate if exists
      searches = searches.filter(s =>
        !(s.from.toLowerCase() === from.toLowerCase() && s.to.toLowerCase() === to.toLowerCase())
      );

      // Add new search at the beginning
      searches.unshift(newSearch);

      // Keep only last 5 searches
      searches = searches.slice(0, 5);

      localStorage.setItem('recentSearches', JSON.stringify(searches));
      setRecentSearches(searches);
    } catch (error) {
      console.error('Error saving recent search:', error);
    }
  };

  // Delete a recent search
  const deleteRecentSearch = (id) => {
    try {
      const updated = recentSearches.filter(s => s.id !== id);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
      setRecentSearches(updated);
    } catch (error) {
      console.error('Error deleting recent search:', error);
    }
  };

  // Clear all recent searches
  const clearAllSearches = () => {
    if (window.confirm('Are you sure you want to clear all recent searches?')) {
      localStorage.removeItem('recentSearches');
      setRecentSearches([]);
    }
  };

  const showRides = (from, to) =>
    navigate(`/route-suggestions?${new URLSearchParams({ from, to })}`);

  const handleFindRoutes = (e) => {
    e.preventDefault();
    const from = currentLocation.trim();
    const to = destination.trim();

    if (!from || !to) {
      setFormError("Please enter both current location and destination");
      return;
    }

    saveRecentSearch(from, to);
    showRides(from, to);
  };

  const handleSwapLocations = () => {
    setCurrentLocation(destination);
    setDestination(currentLocation);
  };

  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => {
          alert("Location feature: This would use your GPS coordinates to find the nearest stop");
        },
        () => {
          alert("Unable to get your location. Please enter manually.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser");
    }
  };

  return (
    <PageLayout>
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 px-6 py-16 text-white">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-3 text-center">Welcome to JeePS</h1>
          <p className="text-base text-center mb-10 opacity-95 max-w-3xl mx-auto">
            Your comprehensive guide to Cebu's jeepney routes. Find routes,
            check fares, and read reviews from fellow commuters.
          </p>

          {/* Route Finder Card */}
          <div className="bg-white rounded-2xl p-5 sm:p-8 max-w-2xl mx-auto shadow-xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Find Your Route</h2>

            <form onSubmit={handleFindRoutes} className="flex flex-col gap-5">
              <PlaceInput
                id="current-location"
                label="Current Location"
                placeholder="e.g., SM City Cebu, Ayala Center"
                value={currentLocation}
                onChange={setCurrentLocation}
              >
                <button
                  type="button"
                  className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-50 hover:border-green-500 hover:text-green-600 transition-all whitespace-nowrap w-full md:w-auto justify-center"
                  onClick={handleUseMyLocation}
                  title="Use my location"
                >
                  <MdMyLocation />
                  Use My Location
                </button>
              </PlaceInput>

              {/* Swap Button */}
              <div className="flex justify-center -my-2">
                <button
                  type="button"
                  onClick={handleSwapLocations}
                  aria-label="Swap locations"
                  className="p-2.5 bg-gray-100 rounded-full text-gray-700 hover:bg-green-100 hover:text-green-600 transition-all"
                  title="Swap locations"
                >
                  <MdSwapVert className="text-2xl" />
                </button>
              </div>

              <PlaceInput
                id="destination"
                label="Destination"
                placeholder="e.g., Carbon Market, Colon"
                value={destination}
                onChange={setDestination}
              />

              {formError && (
                <p role="alert" className="text-sm text-red-600">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3.5 bg-green-600 text-white rounded-lg text-base font-semibold hover:bg-green-700 hover:-translate-y-0.5 transition-all shadow-md hover:shadow-lg mt-2"
              >
                Find Routes
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-16">
        <div className="max-w-7xl mx-auto">

          {/* Recent Searches */}
          <section className="mb-12">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <span className="text-3xl">🕐</span> Recent Searches
              </h2>
              {recentSearches.length > 0 && (
                <button
                  onClick={clearAllSearches}
                  className="text-sm text-red-600 hover:text-red-700 font-medium hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            {recentSearches.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-gray-300 rounded-xl py-12 px-6 text-center">
                <p className="text-base font-semibold text-gray-600 mb-2">
                  No recent searches yet
                </p>
                <p className="text-sm text-gray-400">
                  Start searching for routes to see your search history here
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentSearches.map((search) => (
                  <div
                    key={search.id}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-green-500 transition-all"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        className="flex-1 min-w-0 text-left"
                        onClick={() => showRides(search.from, search.to)}
                      >
                        <div className="flex items-center gap-2 text-sm mb-2">
                          <MdLocationOn className="text-green-600 flex-shrink-0" />
                          <span className="font-semibold text-gray-900 truncate">{search.from}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <MdLocationOn className="text-blue-600 flex-shrink-0" />
                          <span className="font-semibold text-gray-900 truncate">{search.to}</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                          {new Date(search.timestamp).toLocaleDateString()}
                        </p>
                      </button>
                      <button
                        onClick={() => deleteRecentSearch(search.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        aria-label={`Delete search from ${search.from} to ${search.to}`}
                      >
                        <MdDelete className="text-lg" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Popular Routes */}
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <span className="text-3xl">📍</span> Popular Routes
              </h2>
            </div>

            {popularRoutes.loading && (
              <Loading message="Loading popular routes..." />
            )}
            {popularRoutes.error && (
              <ErrorMessage
                message={popularRoutes.error.message}
                onRetry={popularRoutes.reload}
              />
            )}
            {popularRoutes.data?.length === 0 && (
              <p className="text-center text-gray-500 py-8">
                No popular routes yet
              </p>
            )}
            {popularRoutes.data && <RouteGrid routes={popularRoutes.data} />}
          </section>
        </div>
      </div>
    </PageLayout>
  );
};

export default DashboardPage;
