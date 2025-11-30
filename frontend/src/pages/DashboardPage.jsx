import { useState } from "react";
import { MdLocationOn, MdMyLocation, MdStar } from "react-icons/md";
import Navbar from "../components/layout/Navbar";

const DashboardPage = () => {
  const [currentLocation, setCurrentLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [recentSearches] = useState([]); // Empty by default

  // Sample popular routes data
  const popularRoutes = [
    {
      id: 1,
      code: "01K",
      route: "Urgello - Parkmall",
      distance: "8.5 km",
      fare: "₱13",
      rating: 5.0,
    },
    {
      id: 2,
      code: "03B",
      route: "Mabolo - Carbon",
      distance: "7.2 km",
      fare: "₱13",
      rating: 5.0,
    },
    {
      id: 3,
      code: "04L",
      route: "Lahug, Plaza Housing - Ayala",
      distance: "6.8 km",
      fare: "₱13",
      rating: 5.0,
    },
    {
      id: 4,
      code: "06H",
      route: "Guadalupe - SM",
      distance: "5.4 km",
      fare: "₱13",
      rating: 5.0,
    },
    {
      id: 5,
      code: "10H",
      route: "Bulacao - SM",
      distance: "11.5 km",
      fare: "₱15",
      rating: 5.0,
    },
    {
      id: 6,
      code: "12L",
      route: "Labangon - Ayala",
      distance: "9.3 km",
      fare: "₱15",
      rating: 5.0,
    },
    {
      id: 7,
      code: "13B",
      route: "Talamban - Carbon",
      distance: "14.2 km",
      fare: "₱18",
      rating: 5.0,
    },
    {
      id: 8,
      code: "20A",
      route: "Mandaue - Ayala",
      distance: "10.1 km",
      fare: "₱15",
      rating: 5.0,
    },
    {
      id: 9,
      code: "22D",
      route: "Mandaue - Cathedral",
      distance: "8.7 km",
      fare: "₱15",
      rating: 5.0,
    },
    {
      id: 10,
      code: "22I",
      route: "Mandaue - Gaisano Country Mall",
      distance: "9.6 km",
      fare: "₱15",
      rating: 5.0,
    },
    {
      id: 11,
      code: "62B",
      route: "Pit-os - Carbon",
      distance: "13.8 km",
      fare: "₱18",
      rating: 5.0,
    },
    {
      id: 12,
      code: "MI-02B",
      route: "Mandaue - Parkmall",
      distance: "7.9 km",
      fare: "₱15",
      rating: 5.0,
    },
  ];

  const handleFindRoutes = (e) => {
    e.preventDefault();
    console.log("Finding routes:", { currentLocation, destination });
  };

  const handleUseMyLocation = () => {
    console.log("Getting current location...");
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
                      placeholder="Enter your current location"
                      value={currentLocation}
                      onChange={(e) => setCurrentLocation(e.target.value)}
                      required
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

              <div className="flex flex-col gap-2">
                <label htmlFor="destination" className="text-sm font-semibold text-gray-700">
                  Destination
                </label>
                <div className="relative flex items-center">
                  <MdLocationOn className="absolute left-4 text-xl text-gray-400" />
                  <input
                    id="destination"
                    type="text"
                    placeholder="Where do you want to go?"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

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
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <span className="text-3xl">🕐</span> Recent Searches
              </h2>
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
              <div className="flex flex-wrap gap-3">
                {recentSearches.map((search) => (
                  <span
                    key={search.id}
                    className="px-4 py-2 bg-gray-100 rounded-full text-sm text-gray-700 font-medium"
                  >
                    {search.text}
                  </span>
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