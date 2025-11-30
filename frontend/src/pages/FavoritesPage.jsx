import { useState } from "react";
import { MdFavorite, MdDelete, MdLocationOn } from "react-icons/md";
import Navbar from "../components/layout/Navbar";

const FavoritesPage = () => {
  // Start with empty favorites - change this to add sample data
  const [favorites, setFavorites] = useState([]);

  // Sample data (uncomment to test with favorites)
  //const [favorites, setFavorites] = useState([
  //   { id: 1, code: '20h', route: 'Ayala - Mandaue', distance: '8 km', baseFare: '₱13' },
  //   { id: 2, code: '02H', route: 'Pit-os - Carbon', distance: '16 km', baseFare: '₱15' }
  //]);

  const handleRemoveFavorite = (id) => {
    setFavorites(favorites.filter((fav) => fav.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Header Section */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 px-6 py-12 text-white">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-3 flex items-center gap-3">
            <span className="text-4xl">🔖</span> Favorite Routes
          </h1>
          <p className="text-base opacity-95">
            Quick access to your saved routes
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
              <p className="text-base text-gray-600 max-w-md mx-auto">
                Start adding routes to your favorites to see them here
              </p>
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
                      {favorite.code}
                    </span>
                    <MdFavorite className="text-2xl text-red-500" />
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-3">
                      {favorite.route}
                    </h3>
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
                    <button
                      className="flex items-center justify-center gap-1.5 w-full py-2.5 px-4 bg-white border border-red-500 rounded-lg text-red-500 text-sm font-semibold hover:bg-red-500 hover:text-white transition-all"
                      onClick={() => handleRemoveFavorite(favorite.id)}
                    >
                      <MdDelete className="text-lg" />
                      Remove from Favorites
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FavoritesPage;