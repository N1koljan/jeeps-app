import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MdFavorite, MdDelete, MdLocationOn } from "react-icons/md";
import { CheckCircle, XCircle } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import { getFavorites, removeFavorite } from "../services/favoritesApi";

// Alert Component
const Alert = ({ message, type = "success", onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === "success" ? "bg-blue-600" : "bg-red-500";
  const Icon = type === "success" ? CheckCircle : XCircle;

  return (
    <div className="fixed top-20 right-4 z-50 animate-slide-in">
      <div className={`${bgColor} text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px]`}>
        <Icon className="w-6 h-6 flex-shrink-0" />
        <span className="font-medium">{message}</span>
        <button
          onClick={onClose}
          className="ml-auto hover:opacity-80 transition-opacity"
        >
          <XCircle className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

const FavoritesPage = () => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alerts, setAlerts] = useState([]);

  // Alert functions
  const showAlert = (message, type = "success") => {
    const id = Date.now();
    setAlerts(prev => [...prev, { id, message, type }]);
  };

  const removeAlert = (id) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  // Fetch favorites when component mounts
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getFavorites();
        setFavorites(data);
      } catch (err) {
        console.error("Failed to load favorites:", err);
        setError(err.message);

        // If unauthorized, redirect to login
        if (err.message.includes('401') || err.message.includes('Unauthorized')) {
          localStorage.removeItem('token');
          navigate('/signin');
        }
      } finally {
        setLoading(false);
      }
    };

    loadFavorites();
  }, [navigate]);

  const handleRemoveFavorite = async (routeCode) => {
    try {
      await removeFavorite(routeCode);
      // Update local state to remove the favorite
      setFavorites(favorites.filter((fav) => fav.routeCode !== routeCode));
      showAlert("Removed from favorites!", "success");
    } catch (err) {
      console.error("Failed to remove favorite:", err);
      showAlert(err.message || "Failed to remove from favorites", "error");
    }
  };

  const handleViewRoute = (routeCode) => {
    navigate(`/routes/${routeCode}`);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading favorites...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && favorites.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Render alerts */}
      {alerts.map(alert => (
        <Alert
          key={alert.id}
          message={alert.message}
          type={alert.type}
          onClose={() => removeAlert(alert.id)}
        />
      ))}

      {/* Header Section */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 px-6 py-12 text-white">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-3 flex items-center gap-3">
            <span className="text-4xl">🔖</span> Favorite Routes
          </h1>
          <p className="text-base opacity-95">
            Quick access to your saved routes ({favorites.length} {favorites.length === 1 ? 'route' : 'routes'})
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-10">
        <div className="max-w-7xl mx-auto">
          {favorites.length === 0 ? (
            // No Favorites State
            <div className="bg-white rounded-2xl py-20 px-10 text-center border-2 border-dashed border-gray-300">
              <div className="text-6xl mb-6 opacity-50">❤️</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                No favorites yet
              </h2>
              <p className="text-base text-gray-600 max-w-md mx-auto mb-6">
                Start adding routes to your favorites to see them here
              </p>
              <button
                onClick={() => navigate('/routes')}
                className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
              >
                Browse Routes
              </button>
            </div>
          ) : (
            // Favorites Grid
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((favorite) => (
                <div
                  key={favorite.id}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:-translate-y-1 hover:shadow-lg hover:border-green-500 transition-all flex flex-col"
                >
                  {/* Card Header */}
                  <div className="pt-5 px-5 flex justify-between items-start">
                    <span className="inline-block bg-green-500 text-white px-5 py-1.5 rounded-full text-sm font-bold">
                      {favorite.routeCode}
                    </span>
                    <MdFavorite className="text-2xl text-red-500" />
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {favorite.routeName}
                    </h3>
                    <p className="text-sm text-gray-500 mb-3">{favorite.area}</p>
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                      <MdLocationOn className="text-base text-gray-400" />
                      <span>{favorite.distance}</span>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="px-5 py-4 border-t border-gray-200 bg-gray-50 flex flex-col gap-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-600 font-medium">
                        Base Fare
                      </span>
                      <span className="text-lg font-bold text-green-600">
                        {favorite.baseFare}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 bg-green-500 text-white rounded-lg text-sm font-semibold hover:bg-green-600 transition-all"
                        onClick={() => handleViewRoute(favorite.routeCode)}
                      >
                        View Details
                      </button>
                      <button
                        className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-white border border-red-500 rounded-lg text-red-500 text-sm font-semibold hover:bg-red-500 hover:text-white transition-all"
                        onClick={() => handleRemoveFavorite(favorite.routeCode)}
                      >
                        <MdDelete className="text-lg" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default FavoritesPage;