import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MdLocationOn, MdAccessTime, MdAttachMoney, MdStar } from "react-icons/md";
import Navbar from "../components/layout/Navbar";
import { getAllRoutes } from "../services/routesApi";

const RouteSuggestionsPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromLocation = searchParams.get('from') || '';
  const toLocation = searchParams.get('to') || '';

  const [loading, setLoading] = useState(false);
  const [routes, setRoutes] = useState([]);
  const [error, setError] = useState(null);

  // Fetch and filter routes
  useEffect(() => {
    const fetchAndFilterRoutes = async () => {
      if (!fromLocation || !toLocation) {
        setRoutes([]);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Get all routes
        const allRoutes = await getAllRoutes();

        // Filter routes that contain both stops
        const matchingRoutes = findRoutesWithStops(allRoutes, fromLocation, toLocation);
        setRoutes(matchingRoutes);
      } catch (err) {
        console.error('Search error:', err);
        setError(err.message);
        setRoutes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAndFilterRoutes();
  }, [fromLocation, toLocation]);

  const findRoutesWithStops = (allRoutes, source, dest) => {
    const sourceLower = source.toLowerCase().trim();
    const destLower = dest.toLowerCase().trim();

    return allRoutes.filter(route => {
      // Check if route has stops
      if (!route.stops || route.stops.length === 0) return false;

      // Find indices of source and destination in stops array
      const sourceIndex = route.stops.findIndex(stop =>
        stop.toLowerCase().includes(sourceLower) || sourceLower.includes(stop.toLowerCase())
      );
      const destIndex = route.stops.findIndex(stop =>
        stop.toLowerCase().includes(destLower) || destLower.includes(stop.toLowerCase())
      );

      // Both stops must exist and source must come before destination
      return sourceIndex !== -1 && destIndex !== -1 && sourceIndex < destIndex;
    }).map(route => {
      // Calculate stops between source and destination
      const sourceIndex = route.stops.findIndex(stop =>
        stop.toLowerCase().includes(sourceLower) || sourceLower.includes(stop.toLowerCase())
      );
      const destIndex = route.stops.findIndex(stop =>
        stop.toLowerCase().includes(destLower) || destLower.includes(stop.toLowerCase())
      );

      return {
        ...route,
        stopsInBetween: destIndex - sourceIndex - 1,
        relevantStops: route.stops.slice(sourceIndex, destIndex + 1)
      };
    });
  };

  const handleRouteClick = (code) => {
    navigate(`/routes/${code}`);
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <MdStar
          key={i}
          className={`${i <= Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'} text-lg`}
        />
      );
    }
    return stars;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Header Section */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 px-6 py-12 text-white">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Route Suggestions
          </h1>
          {fromLocation && toLocation ? (
            <div className="flex items-center gap-2 text-base opacity-95 flex-wrap">
              <span>Routes from</span>
              <span className="font-semibold bg-white/20 px-3 py-1 rounded-full">{fromLocation}</span>
              <span>to</span>
              <span className="font-semibold bg-white/20 px-3 py-1 rounded-full">{toLocation}</span>
            </div>
          ) : (
            <p className="text-base opacity-95">
              Enter locations to search for routes
            </p>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-10">
        <div className="max-w-7xl mx-auto">

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
                <p className="text-gray-600">Finding best routes...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
              <p className="text-red-600 font-semibold mb-2">Error</p>
              <p className="text-red-500">{error}</p>
            </div>
          )}

          {/* No Search Query */}
          {!loading && (!fromLocation || !toLocation) && !error && (
            <div className="bg-white rounded-2xl py-20 px-10 text-center border-2 border-dashed border-gray-300">
              <div className="text-6xl mb-6 opacity-50">🔍</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Start Searching
              </h2>
              <p className="text-base text-gray-600 max-w-md mx-auto mb-6">
                Go back to the home page and enter your locations to find routes
              </p>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
              >
                Go to Home
              </button>
            </div>
          )}

          {/* No Results Found */}
          {!loading && fromLocation && toLocation && routes.length === 0 && !error && (
            <div className="bg-white rounded-2xl py-20 px-10 text-center border-2 border-dashed border-gray-300">
              <div className="text-6xl mb-6 opacity-50">😕</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                No Direct Routes Found
              </h2>
              <p className="text-base text-gray-600 max-w-md mx-auto mb-6">
                We couldn't find any direct routes from <span className="font-semibold text-green-600">{fromLocation}</span> to <span className="font-semibold text-green-600">{toLocation}</span>.
                Try searching with different location names or check individual routes.
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
                >
                  New Search
                </button>
                <button
                  onClick={() => navigate('/routes')}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Browse All Routes
                </button>
              </div>
            </div>
          )}

          {/* Results */}
          {!loading && routes.length > 0 && (
            <>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {routes.length} Route{routes.length !== 1 ? 's' : ''} Found
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Select a route to view detailed information
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {routes.map((route) => (
                  <div
                    key={route.id}
                    onClick={() => handleRouteClick(route.routeCode)}
                    className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg hover:border-green-500 transition-all cursor-pointer"
                  >
                    {/* Route Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <span className="inline-block bg-green-500 text-white px-4 py-1.5 rounded-full text-sm font-bold mb-2">
                          {route.routeCode}
                        </span>
                        <h3 className="text-lg font-bold text-gray-900">
                          {route.routeName}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1">
                        {renderStars(route.rating || 5.0)}
                        <span className="text-sm font-semibold text-gray-700 ml-1">
                          ({route.rating?.toFixed(1) || '5.0'})
                        </span>
                      </div>
                    </div>

                    {/* Route Details Grid */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      {/* Distance */}
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                          <MdLocationOn className="text-xl text-green-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Distance</p>
                          <p className="text-base font-bold text-gray-900">{route.distance || 'N/A'}</p>
                        </div>
                      </div>

                      {/* Travel Time */}
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                          <MdAccessTime className="text-xl text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Travel Time</p>
                          <p className="text-base font-bold text-gray-900">{route.travelTime || 'N/A'}</p>
                        </div>
                      </div>

                      {/* Base Fare */}
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-yellow-50 flex items-center justify-center flex-shrink-0">
                          <MdAttachMoney className="text-xl text-yellow-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Base Fare</p>
                          <p className="text-base font-bold text-green-600">{route.baseFare || 'N/A'}</p>
                        </div>
                      </div>

                      {/* Stops in Between */}
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center flex-shrink-0">
                          <MdLocationOn className="text-xl text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Stops Between</p>
                          <p className="text-base font-bold text-gray-900">{route.stopsInBetween} {route.stopsInBetween === 1 ? 'stop' : 'stops'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Route Path */}
                    <div className="pt-4 border-t border-gray-200">
                      <p className="text-xs font-semibold text-gray-600 mb-2">Route Path:</p>
                      <div className="flex items-center gap-2 text-xs text-gray-600 flex-wrap">
                        <span className="font-semibold text-green-600">{route.relevantStops[0]}</span>
                        <span>→</span>
                        {route.stopsInBetween > 0 && (
                          <>
                            <span className="text-gray-400">({route.stopsInBetween} {route.stopsInBetween === 1 ? 'stop' : 'stops'})</span>
                            <span>→</span>
                          </>
                        )}
                        <span className="font-semibold text-green-600">{route.relevantStops[route.relevantStops.length - 1]}</span>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-xs text-gray-500 text-center">
                        Tap to view full route details and all stops
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </>
        )}
      </div>
    </div>
  </div>
 );
};
export default RouteSuggestionsPage;