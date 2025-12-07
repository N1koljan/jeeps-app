import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MdLocationOn, MdMyLocation, MdStar, MdSwapVert, MdDelete } from "react-icons/md";
import Navbar from "../components/layout/Navbar";
import { getAllRoutes } from "../services/routesApi";

const DashboardPage = () => {
  const navigate = useNavigate();
  const [currentLocation, setCurrentLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [allRoutes, setAllRoutes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);

  // Sample popular routes data
  const popularRoutes = [
    { id: 1, code: "01K", route: "Urgello - Parkmall", distance: "8.5 km", fare: "₱13", rating: 5.0 },
    { id: 2, code: "03B", route: "Mabolo - Carbon", distance: "7.2 km", fare: "₱13", rating: 5.0 },
    { id: 3, code: "04L", route: "Lahug, Plaza Housing - Ayala", distance: "6.8 km", fare: "₱13", rating: 5.0 },
    { id: 4, code: "06H", route: "Guadalupe - SM", distance: "5.4 km", fare: "₱13", rating: 5.0 },
    { id: 5, code: "10H", route: "Bulacao - SM", distance: "11.5 km", fare: "₱15", rating: 5.0 },
    { id: 6, code: "12L", route: "Labangon - Ayala", distance: "9.3 km", fare: "₱15", rating: 5.0 },
    { id: 7, code: "13B", route: "Talamban - Carbon", distance: "14.2 km", fare: "₱18", rating: 5.0 },
    { id: 8, code: "20A", route: "Mandaue - Ayala", distance: "10.1 km", fare: "₱15", rating: 5.0 },
    { id: 9, code: "22D", route: "Mandaue - Cathedral", distance: "8.7 km", fare: "₱15", rating: 5.0 },
    { id: 10, code: "22I", route: "Mandaue - Gaisano Country Mall", distance: "9.6 km", fare: "₱15", rating: 5.0 },
    { id: 11, code: "62B", route: "Pit-os - Carbon", distance: "13.8 km", fare: "₱18", rating: 5.0 },
    { id: 12, code: "MI-02B", route: "Mandaue - Parkmall", distance: "7.9 km", fare: "₱15", rating: 5.0 },
  ];

  // Load recent searches from localStorage on mount
  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const routes = await getAllRoutes();
        setAllRoutes(routes);
      } catch (error) {
        console.error("Error fetching routes:", error);
      }
    };
    fetchRoutes();
    loadRecentSearches();
  }, []);

  // Load recent searches from localStorage
  const loadRecentSearches = () => {
    try {
      const saved = localStorage.getItem('recentSearches');
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading recent searches:', error);
    }
  };

  // Save a new search to localStorage
  const saveRecentSearch = (from, to) => {
    try {
      const newSearch = {
        id: Date.now(),
        from,
        to,
        timestamp: new Date().toISOString()
      };

      // Get existing searches
      const saved = localStorage.getItem('recentSearches');
      let searches = saved ? JSON.parse(saved) : [];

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

  const handleFindRoutes = (e) => {
    e.preventDefault();

    if (!currentLocation.trim() || !destination.trim()) {
      alert("Please enter both current location and destination");
      return;
    }

    // Save to recent searches
    saveRecentSearch(currentLocation.trim(), destination.trim());

    // Navigate to route suggestions page with query parameters
    navigate(`/route-suggestions?from=${encodeURIComponent(currentLocation.trim())}&to=${encodeURIComponent(destination.trim())}`);
  };

  // Handle clicking on a recent search
  const handleRecentSearchClick = (from, to) => {
    setCurrentLocation(from);
    setDestination(to);
    // Auto-submit after a brief moment
    setTimeout(() => {
      navigate(`/route-suggestions?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
    }, 100);
  };

  const handleSwapLocations = () => {
    setCurrentLocation(destination);
    setDestination(currentLocation);
  };

  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          alert("Location feature: This would use your GPS coordinates to find the nearest stop");
        },
        (error) => {
          alert("Unable to get your location. Please enter manually.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser");
    }
  };

  const handleRouteClick = (routeCode) => {
    navigate(`/routes/${routeCode}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 px-6 py-16 text-white">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-3 text-center">Welcome to JeePS</h1>
          <p className="text-base text-center mb-10 opacity-95 max-w-3xl mx-auto">
            Your comprehensive guide to Cebu's jeepney routes. Find routes,
            check fares, and read reviews from fellow commuters.
          </p>

          {/* Route Finder Card */}
          <div className="bg-white rounded-2xl p-8 max-w-2xl mx-auto shadow-xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Find Your Route</h2>

            <form onSubmit={handleFindRoutes} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="current-location" className="text-sm font-semibold text-gray-700">
                  Current Location
                </label>
                <div className="flex gap-3 items-start flex-col md:flex-row">
                  <div className="relative flex items-center flex-1 w-full">
                    <MdLocationOn className="absolute left-4 text-xl text-gray-400" />
                    <input
                      id="current-location"
                      type="text"
                      placeholder="e.g., SM City Cebu, Ayala Center"
                      value={currentLocation}
                      onChange={(e) => setCurrentLocation(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-50 hover:border-green-500 hover:text-green-600 transition-all whitespace-nowrap w-full md:w-auto justify-center"
                    onClick={handleUseMyLocation}
                    title="Use my location"
                  >
                    <MdMyLocation />
                    Use My Location
                  </button>
                </div>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center -my-2">
                <button
                  type="button"
                  onClick={handleSwapLocations}
                  className="p-2 bg-gray-100 rounded-full hover:bg-green-100 hover:text-green-600 transition-all"
                  title="Swap locations"
                >
                  <MdSwapVert className="text-2xl" />
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="destination" className="text-sm font-semibold text-gray-700">
                  Destination
                </label>
                <div className="relative flex items-center">
                  <MdLocationOn className="absolute left-4 text-xl text-gray-400" />
                  <input
                    id="destination"
                    type="text"
                    placeholder="e.g., Carbon Market, Colon"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-green-600 text-white rounded-lg text-base font-semibold hover:bg-green-700 hover:-translate-y-0.5 transition-all shadow-md hover:shadow-lg mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Searching..." : "Find Routes"}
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
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-green-500 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className="flex-1 cursor-pointer"
                        onClick={() => handleRecentSearchClick(search.from, search.to)}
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
                      </div>
                      <button
                        onClick={() => deleteRecentSearch(search.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete search"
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

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {popularRoutes.map((route) => (
                <div
                  key={route.id}
                  onClick={() => handleRouteClick(route.code)}
                  className="bg-white rounded-xl p-5 border border-gray-200 hover:-translate-y-1 hover:shadow-lg hover:border-green-500 transition-all cursor-pointer"
                >
                  <span className="inline-block bg-green-500 text-white px-4 py-1.5 rounded-full text-sm font-bold mb-3">
                    {route.code}
                  </span>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-base font-bold text-gray-900">
                      {route.route}
                    </h3>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        📏 {route.distance}
                      </span>
                      <div className="flex items-center gap-1 text-yellow-500 font-semibold">
                        <MdStar className="text-base" />
                        <span>{route.rating}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-200">
                      <span className="text-xs text-gray-600 font-medium">
                        Regular
                      </span>
                      <span className="text-base font-bold text-green-600">
                        {route.fare}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;