import { Link, useLocation } from "react-router-dom";
import {
  MdSearch,
  MdHome,
  MdRoute,
  MdFavorite,
  MdPerson,
} from "react-icons/md";

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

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

        {/* Search Bar */}
        <div className="relative max-w-[200px] flex-[0_1_500px] md:max-w-[300px] lg:max-w-[500px]">
          <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-gray-400" />
          <input
            type="text"
            placeholder="Search for routes or jeepneys"
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-12 pr-4 text-sm outline-none transition-all placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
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