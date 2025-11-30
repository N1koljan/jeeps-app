import { useState } from "react";
import { MdLocationOn } from "react-icons/md";
import Navbar from "../components/layout/Navbar";

const RoutesPage = () => {
  const [activeFilter, setActiveFilter] = useState("All Areas");

  // Sample routes data
  const allRoutes = [
    {
      id: 1,
      code: "01C",
      route: "Private - Colon",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 2,
      code: "01K",
      route: "Urgello - Parkmall",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 3,
      code: "02B",
      route: "South Bus Terminal - Colon",
      area: "South Area",
      baseFare: "₱13",
    },
    {
      id: 4,
      code: "03A",
      route: "Mabolo - Carbon",
      area: "North Area",
      baseFare: "₱13",
    },
    {
      id: 5,
      code: "03B",
      route: "Mabolo - Carbon",
      area: "North Area",
      baseFare: "₱13",
    },
    {
      id: 6,
      code: "03L",
      route: "Mabolo - Carbon",
      area: "North Area",
      baseFare: "₱13",
    },
    {
      id: 7,
      code: "03Q",
      route: "SM - Ayala",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 8,
      code: "04B",
      route: "Lahug, Plaza Housing - Carbon",
      area: "North Area",
      baseFare: "₱13",
    },
    {
      id: 9,
      code: "04H",
      route: "Lahug, Plaza Housing - Carbon",
      area: "North Area",
      baseFare: "₱13",
    },
    {
      id: 10,
      code: "04I",
      route: "Lahug, Plaza Housing - Carbon",
      area: "North Area",
      baseFare: "₱13",
    },
    {
      id: 11,
      code: "04L",
      route: "Lahug, Plaza Housing - Ayala",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 12,
      code: "04M",
      route: "Lahug - Ayala",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 13,
      code: "06B",
      route: "Guadalupe - Carbon",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 14,
      code: "06C",
      route: "Guadalupe - Carbon",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 15,
      code: "06G",
      route: "Guadalupe - C Padilla",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 16,
      code: "06H",
      route: "Guadalupe - SM",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 17,
      code: "07B",
      route: "Banawa - Carbon",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 18,
      code: "08F",
      route: "Alumnos - SM",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 19,
      code: "08G",
      route: "Alumnos - Colon",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 20,
      code: "09C",
      route: "Basak - Colon",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 21,
      code: "09F",
      route: "Basak - Piaridel",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 22,
      code: "09G",
      route: "Basak - Colon",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 23,
      code: "10F",
      route: "Bulacao - Colon",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 24,
      code: "10G",
      route: "Pardo - Magallanes",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 25,
      code: "10H",
      route: "Bulacao - SM",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 26,
      code: "10M",
      route: "Bulacao - SM",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 27,
      code: "11A",
      route: "Inayawan - Colon",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 28,
      code: "12D",
      route: "Labangon - Colon",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 29,
      code: "12G",
      route: "Labangon - SM",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 30,
      code: "12I",
      route: "Labangon - SM",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 31,
      code: "12L",
      route: "Labangon - Ayala",
      area: "South Area",
      baseFare: "₱15",
    },
    {
      id: 32,
      code: "13B",
      route: "Talamban - Carbon",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 33,
      code: "13C",
      route: "Talamban - Colon",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 34,
      code: "13H",
      route: "Pit-os - Mandaue Public Market",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 35,
      code: "14D",
      route: "Ayala - Colon",
      area: "Central Area",
      baseFare: "₱13",
    },
    {
      id: 36,
      code: "17B",
      route: "Apas Lahug - Carbon",
      area: "North Area",
      baseFare: "₱13",
    },
    {
      id: 37,
      code: "17C",
      route: "Apas Lahug - Carbon",
      area: "North Area",
      baseFare: "₱13",
    },
    {
      id: 38,
      code: "17D",
      route: "Apas Lahug - Carbon",
      area: "North Area",
      baseFare: "₱13",
    },
    {
      id: 39,
      code: "20A",
      route: "Mandaue - Ayala",
      area: "North Area",
      baseFare: "₱15",
    },
    {
      id: 40,
      code: "21A",
      route: "Mandaue - Cathedral",
      area: "North Area",
      baseFare: "₱15",
    },
    {
      id: 41,
      code: "22A",
      route: "Mandaue - Cathedral",
      area: "North Area",
      baseFare: "₱15",
    },
    {
      id: 42,
      code: "22D",
      route: "Mandaue - Cathedral",
      area: "North Area",
      baseFare: "₱15",
    },
    {
      id: 43,
      code: "22I",
      route: "Mandaue - Gaisano Country Mall",
      area: "North Area",
      baseFare: "₱15",
    },
    {
      id: 44,
      code: "23-",
      route: "Parkmall",
      area: "North Area",
      baseFare: "₱15",
    },
    {
      id: 45,
      code: "23D",
      route: "Parkmall - Opon",
      area: "North Area",
      baseFare: "₱15",
    },
    {
      id: 46,
      code: "62B",
      route: "Pit-os - Carbon",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 47,
      code: "MI-01A",
      route: "Mactan",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 48,
      code: "MI-02B",
      route: "Mandaue - Parkmall",
      area: "North Area",
      baseFare: "₱15",
    },
    {
      id: 49,
      code: "MI-03A",
      route: "Cordova - Lapu Lapu",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 50,
      code: "MI-03B",
      route: "Mactan",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 51,
      code: "MI-04A",
      route: "Mactan - Tamiya",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 52,
      code: "MI-04B",
      route: "Mactan",
      area: "North Area",
      baseFare: "₱18",
    },
    {
      id: 53,
      code: "MI-05A",
      route: "Mactan - Opon",
      area: "North Area",
      baseFare: "₱18",
    },
  ];

  const filterOptions = ["All Areas", "North", "Central", "South"];

  // Filter routes based on active filter
  const filteredRoutes = allRoutes.filter((route) => {
    if (activeFilter === "All Areas") return true;
    return route.area.includes(activeFilter);
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Header Section */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 px-6 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <h1 className="mb-3 flex items-center gap-3 text-3xl font-bold md:text-4xl">
            <span className="text-4xl">🚍</span> All Jeepney Routes
          </h1>
          <p className="text-base opacity-95">
            Browse and search all available routes in Cebu
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-10">
        <div className="mx-auto max-w-7xl">
          {/* Filter Tabs */}
          <div className="mb-8 flex w-fit flex-wrap gap-2 rounded-full bg-gray-100 p-1.5">
            {filterOptions.map((filter) => (
              <button
                key={filter}
                className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${
                  activeFilter === filter
                    ? "bg-white text-gray-800 shadow-sm"
                    : "bg-transparent text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                }`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Routes Grid */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredRoutes.map((route) => (
              <div
                key={route.id}
                className="flex cursor-pointer flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-all hover:-translate-y-1 hover:border-green-500 hover:shadow-lg"
              >
                {/* Card Header */}
                <div className="px-5 pt-5">
                  <span className="inline-block rounded-full bg-green-500 px-4 py-1.5 text-sm font-bold text-white">
                    {route.code}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex-1 px-5 py-4">
                  <h3 className="mb-3 text-lg font-bold text-gray-800">
                    {route.route}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <MdLocationOn className="text-base text-gray-400" />
                    <span>{route.area}</span>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-5 py-4">
                  <span className="text-xs font-medium text-gray-500">
                    Base Fare
                  </span>
                  <span className="text-lg font-bold text-green-500">
                    {route.baseFare}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* No Results */}
          {filteredRoutes.length === 0 && (
            <div className="py-15 px-5 text-center text-base text-gray-500">
              <p>No routes found for this area</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoutesPage;