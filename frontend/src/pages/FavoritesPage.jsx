import { useState } from "react";
import { MdFavorite, MdDelete, MdLocationOn } from "react-icons/md";
import Navbar from "../components/layout/Navbar";
import "./FavoritesPage.css";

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
    <div className="favorites-page">
      <Navbar />

      {/* Header Section */}
      <div className="favorites-header">
        <div className="favorites-header-content">
          <h1 className="favorites-title">
            <span className="favorites-icon">🔖</span> Favorite Routes
          </h1>
          <p className="favorites-subtitle">
            Quick access to your saved routes
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="favorites-content">
        <div className="favorites-container">
          {favorites.length === 0 ? (
            // No Favorites State
            <div className="no-favorites">
              <div className="no-favorites-icon">❤️</div>
              <h2 className="no-favorites-title">No favorites yet</h2>
              <p className="no-favorites-text">
                Start adding routes to your favorites to see them here
              </p>
            </div>
          ) : (
            // Favorites Grid
            <div className="favorites-grid">
              {favorites.map((favorite) => (
                <div key={favorite.id} className="favorite-card">
                  <div className="favorite-card-header">
                    <span className="favorite-badge">{favorite.code}</span>
                    <MdFavorite className="favorite-heart-icon" />
                  </div>

                  <div className="favorite-card-body">
                    <h3 className="favorite-route-name">{favorite.route}</h3>
                    <div className="favorite-distance">
                      <MdLocationOn className="distance-icon" />
                      <span>{favorite.distance}</span>
                    </div>
                  </div>

                  <div className="favorite-card-footer">
                    <div className="favorite-fare-section">
                      <span className="fare-label">Base Fare</span>
                      <span className="fare-price">{favorite.baseFare}</span>
                    </div>
                    <button
                      className="remove-favorite-btn"
                      onClick={() => handleRemoveFavorite(favorite.id)}
                    >
                      <MdDelete className="remove-icon" />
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
