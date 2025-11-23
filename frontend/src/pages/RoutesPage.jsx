import { useState } from "react";
import { MdLocationOn } from "react-icons/md";
import Navbar from "../components/layout/Navbar";
import "./RoutesPage.css";

const RoutesPage = () => {
  const [activeFilter, setActiveFilter] = useState("All Areas");

  // Sample routes data
  const allRoutes = [
    {
      id: 1,
      code: "01K",
      route: "Urgello - Parkmall",
      area: "North Area",
      baseFare: "₱13",
    },
    {
      id: 2,
      code: "10H",
      route: "Bulacao - SM City",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 3,
      code: "22H",
      route: "Pit-os - Carbon",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 4,
      code: "05D",
      route: "Ayala - SM City",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 5,
      code: "07I",
      route: "Labangon - SM City",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 6,
      code: "40B",
      route: "Taalisay - Colon",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 7,
      code: "12C",
      route: "Mabolo - Carbon",
      area: "North Area",
      baseFare: "₱13",
    },
    {
      id: 8,
      code: "04L",
      route: "Capitol - IT Park",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 9,
      code: "17B",
      route: "Talamban - Ayala",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 10,
      code: "06B",
      route: "Lahug - SM City",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 11,
      code: "13A",
      route: "Basak - Colon",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 12,
      code: "20F",
      route: "Mandaue - Carbon",
      area: "North Area",
      baseFare: "₱15",
    },
  ];

  const filterOptions = ["All Areas", "North", "Central", "South"];

  // Filter routes based on active filter
  const filteredRoutes = allRoutes.filter((route) => {
    if (activeFilter === "All Areas") return true;
    return route.area.includes(activeFilter);
  });

  return (
    <div className="routes-page">
      <Navbar />

      {/* Header Section */}
      <div className="routes-header">
        <div className="routes-header-content">
          <h1 className="routes-title">
            <span className="routes-icon">🚍</span> All Jeepney Routes
          </h1>
          <p className="routes-subtitle">
            Browse and search all available routes in Cebu
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="routes-content">
        <div className="routes-container">
          {/* Filter Tabs */}
          <div className="filter-tabs">
            {filterOptions.map((filter) => (
              <button
                key={filter}
                className={`filter-tab ${
                  activeFilter === filter ? "active" : ""
                }`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Routes Grid */}
          <div className="routes-grid">
            {filteredRoutes.map((route) => (
              <div key={route.id} className="route-card-item">
                <div className="route-card-header">
                  <span className="route-badge">{route.code}</span>
                </div>
                <div className="route-card-body">
                  <h3 className="route-card-title">{route.route}</h3>
                  <div className="route-card-area">
                    <MdLocationOn className="area-icon" />
                    <span>{route.area}</span>
                  </div>
                </div>
                <div className="route-card-footer">
                  <span className="base-fare-label">Base Fare</span>
                  <span className="base-fare-price">{route.baseFare}</span>
                </div>
              </div>
            ))}
          </div>

          {/* No Results */}
          {filteredRoutes.length === 0 && (
            <div className="no-results">
              <p>No routes found for this area</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoutesPage;
