import { useState } from "react";
import { MdLocationOn, MdMyLocation, MdStar } from "react-icons/md";
import Navbar from "../components/layout/Navbar";
import "./DashboardPage.css";

const DashboardPage = () => {
  const [currentLocation, setCurrentLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [recentSearches] = useState([]); // Empty by default

  // Sample popular routes data
  const popularRoutes = [
    {
      id: 1,
      code: "01C",
      route: "Colon - Lahug",
      distance: "8.3 km",
      fare: "₱13",
      rating: 4.5,
    },
    {
      id: 2,
      code: "10E",
      route: "Bulacao - SM City",
      distance: "12 km",
      fare: "₱15",
      rating: 4.7,
    },
    {
      id: 3,
      code: "17B",
      route: "Talamban - Ayala",
      distance: "9 km",
      fare: "₱18",
      rating: 4.6,
    },
    {
      id: 4,
      code: "04L",
      route: "Capitol - IT Park",
      distance: "6 km",
      fare: "₱13",
      rating: 4.8,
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
    <div className="dashboard">
      <Navbar />

      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Welcome to JeePS</h1>
          <p className="hero-subtitle">
            Your comprehensive guide to Cebu's jeepney routes. Find routes,
            check fares, and read reviews from fellow commuters.
          </p>

          {/* Route Finder Card */}
          <div className="route-finder-card">
            <h2 className="card-title">Find Your Route</h2>

            <form onSubmit={handleFindRoutes} className="route-form">
              <div className="form-group">
                <label htmlFor="current-location">Current Location</label>
                <div className="input-with-button">
                  <div className="input-wrapper">
                    <MdLocationOn className="input-icon" />
                    <input
                      id="current-location"
                      type="text"
                      placeholder="Enter your current location"
                      value={currentLocation}
                      onChange={(e) => setCurrentLocation(e.target.value)}
                      required
                    />
                  </div>
                  <button
                    type="button"
                    className="location-button"
                    onClick={handleUseMyLocation}
                    title="Use my location"
                  >
                    <MdMyLocation />
                    Use My Location
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="destination">Destination</label>
                <div className="input-wrapper">
                  <MdLocationOn className="input-icon" />
                  <input
                    id="destination"
                    type="text"
                    placeholder="Where do you want to go?"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="find-button">
                Find Routes
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="content-container">
          {/* Recent Searches */}
          <section className="section">
            <div className="section-header">
              <h2 className="section-title">
                <span className="title-icon">🕐</span> Recent Searches
              </h2>
            </div>

            {recentSearches.length === 0 ? (
              <div className="no-searches">
                <p className="no-searches-text">No recent searches yet</p>
                <p className="no-searches-subtext">
                  Start searching for routes to see your search history here
                </p>
              </div>
            ) : (
              <div className="recent-tags">
                {recentSearches.map((search) => (
                  <span key={search.id} className="search-tag">
                    {search.text}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Popular Routes */}
          <section className="section">
            <div className="section-header">
              <h2 className="section-title">
                <span className="title-icon">📍</span> Popular Routes
              </h2>
            </div>

            <div className="routes-grid">
              {popularRoutes.map((route) => (
                <div key={route.id} className="route-card">
                  <div className="route-code">{route.code}</div>
                  <div className="route-info">
                    <h3 className="route-name">{route.route}</h3>
                    <div className="route-details">
                      <span className="route-distance">
                        📏 {route.distance}
                      </span>
                      <div className="route-rating">
                        <MdStar className="star-icon" />
                        <span>{route.rating}</span>
                      </div>
                    </div>
                    <div className="route-footer">
                      <span className="route-type">Regular</span>
                      <span className="route-fare">{route.fare}</span>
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
