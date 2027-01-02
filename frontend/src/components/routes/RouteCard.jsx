import { Link } from "react-router-dom";
import { MdLocationOn, MdStar } from "react-icons/md";
import { formatDistanceRange } from "../../utils/format";
import { routePath, sourceName } from "../../utils/routes";
import FareEstimate from "./FareEstimate";
import ReviewBadge from "./ReviewBadge";

const RouteCard = ({ route }) => (
  <Link
    to={routePath(route.routeCode)}
    className="flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden hover:-translate-y-1 hover:shadow-lg hover:border-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-600 transition-all"
  >
    <div className="flex-1 p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="bg-green-500 text-white px-4 py-1.5 rounded-full text-sm font-bold">
          {route.routeCode}
        </span>
        <ReviewBadge status={route.reviewStatus} />
      </div>
      <h3 className="text-base font-bold text-gray-900 mb-2">
        {route.routeName}
      </h3>
      <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
        <MdLocationOn className="text-gray-400 flex-shrink-0" />
        {route.area}
      </div>
      <div className="flex items-center justify-between gap-2 text-sm text-gray-600">
        <span>
          {formatDistanceRange(route.minDistanceM, route.maxDistanceM)}
        </span>
        {route.rating === null ? (
          <span className="text-gray-500">No reviews yet</span>
        ) : (
          <span className="flex items-center gap-1 font-semibold text-gray-700">
            <MdStar className="text-yellow-500" aria-hidden="true" />
            {route.rating.toFixed(1)} ({route.reviewCount})
          </span>
        )}
      </div>
    </div>
    <div className="border-t border-gray-200 bg-gray-50 px-5 py-4">
      <FareEstimate minimumFare={route.minimumFare} />
      <p className="text-xs text-gray-500 mt-2">
        Source: {sourceName(route.source)}
      </p>
    </div>
  </Link>
);

export default RouteCard;
