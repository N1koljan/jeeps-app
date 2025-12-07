import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  MdSearch,
  MdHome,
  MdRoute,
  MdFavorite,
  MdPerson,
  MdClose,
} from "react-icons/md";
import { getRouteSuggestions } from "../../services/routesApi";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef(null);

  const isActive = (path) => location.pathname === path;

  // Fetch suggestions as user types
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchQuery.trim().length < 1) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      try {
        setLoading(true);
        const data = await getRouteSuggestions(searchQuery);
        setSuggestions(data);
        setShowSuggestions(data.length > 0);
      } catch (error) {
        console.error('Error fetching suggestions:', error);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    };

    // Debounce the API call
    const timeoutId = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate directly to route details page (won't save to recent searches)
      navigate(`/routes/${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
      setSearchQuery(""); // Clear search after navigation
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchQuery("");
    setShowSuggestions(false);
    // Navigate directly to route details (won't save to recent searches)
    navigate(`/routes/${suggestion.routeCode}`);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white py-3 shadow-sm">
      <div className="mx-auto flex max-w-full items-center justify-between gap-8 px-4 lg:px-6 xl:px-8">
        {/* Logo Section */}
        <div className="flex min-w-[200px] items-center gap-3">
          <span className="text-3xl">🚙</span>
          <div className="flex flex-col">
            <span className="text-xl font-bold text-gray-800">
              Jee<span className="text-green-600">PS</span>
            </span>
            <span className="hidden text-[11px] font-medium text-gray-500 md:block">
              Cebu Jeepney Routes
            </span>
          </div>
        </div>

        {/* Search Bar with Dropdown */}
        <div
          ref={searchRef}
          className="relative max-w-[200px] flex-[0_1_500px] md:max-w-[300px] lg:max-w-[500px]"
        >
          <form onSubmit={handleSearch} className="relative">
            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-gray-400 pointer-events-none z-10" />
            <input
              type="text"
              placeholder="Search for routes or jeepneys"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-12 pr-10 text-sm outline-none transition-all placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors z-10"
              >
                <MdClose className="text-xl" />
              </button>
            )}
          </form>

          {/* Dropdown Suggestions */}
          {showSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-y-auto z-50">
              {loading ? (
                <div className="p-4 text-center text-sm text-gray-500">
                  Loading suggestions...
                </div>
              ) : suggestions.length > 0 ? (
                <ul className="py-2">
                  {suggestions.map((suggestion, index) => (
                    <li key={index}>
                      <button
                        type="button"
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center gap-3 group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0 group-hover:bg-green-200 transition-colors">
                          <MdRoute className="text-green-600 text-lg" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-green-600 text-sm">
                              {suggestion.routeCode}
                            </span>
                            <span className="text-gray-400">•</span>
                            <span className="text-sm text-gray-700 truncate">
                              {suggestion.routeName}
                            </span>
                          </div>
                        </div>
                        <MdSearch className="text-gray-400 text-lg flex-shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 text-center text-sm text-gray-500">
                  No routes found
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <div className="ml-auto flex gap-2 lg:gap-2">
          <Link
            to="/dashboard"
            className={`flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium transition-all lg:px-4 ${
              isActive("/dashboard")
                ? "bg-green-100 text-green-700"
                : "text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            }`}
          >
            <MdHome className="text-lg" />
            <span className="hidden lg:inline">Home</span>
          </Link>
          <Link
            to="/routes"
            className={`flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium transition-all lg:px-4 ${
              isActive("/routes")
                ? "bg-green-100 text-green-700"
                : "text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            }`}
          >
            <MdRoute className="text-lg" />
            <span className="hidden lg:inline">Routes</span>
          </Link>
          <Link
            to="/favorites"
            className={`flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium transition-all lg:px-4 ${
              isActive("/favorites")
                ? "bg-green-100 text-green-700"
                : "text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            }`}
          >
            <MdFavorite className="text-lg" />
            <span className="hidden lg:inline">Favorites</span>
          </Link>
          <Link
            to="/profile"
            className={`flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium transition-all lg:px-4 ${
              isActive("/profile")
                ? "bg-green-100 text-green-700"
                : "text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            }`}
          >
            <MdPerson className="text-lg" />
            <span className="hidden lg:inline">Profile</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;