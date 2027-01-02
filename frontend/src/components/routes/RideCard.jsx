import { Link } from "react-router-dom";
import { MdArrowForward, MdLocationOn } from "react-icons/md";
import { formatDistance } from "../../utils/format";
import { describeMatch } from "../../utils/places";
import {
  MAIN_VARIANT,
  routePath,
  sourceName,
  STOP_NOTES,
} from "../../utils/routes";
import FareEstimate from "./FareEstimate";
import ReviewBadge from "./ReviewBadge";

const RidePlace = ({ action, typed, place, terminalNote, iconColor }) => {
  const byTerminal = place.matchedBy === "terminal";
  const notes = [
    byTerminal && terminalNote,
    !byTerminal &&
      place.matchedBy !== "street" &&
      place.streetName &&
      `On ${place.streetName}`,
    describeMatch(typed, place),
    STOP_NOTES[place.matchMethod]?.label,
  ].filter(Boolean);

  return (
    <div className="flex items-start gap-3">
      <MdLocationOn className={`text-xl flex-shrink-0 mt-0.5 ${iconColor}`} />
      <div className="min-w-0">
        <p className="text-base text-gray-900 break-words">
          {action} <span className="font-bold">{place.name}</span>
        </p>
        {notes.map((note) => (
          <p key={note} className="text-xs text-gray-600 break-words">
            {note}
          </p>
        ))}
      </div>
    </div>
  );
};

const RideCard = ({ ride, from, to }) => (
  <Link
    to={routePath(ride.routeCode, {
      variant: ride.variant,
      direction: ride.direction,
    })}
    className="flex flex-col bg-white rounded-xl border border-gray-200 p-5 sm:p-6 hover:shadow-lg hover:border-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-600 transition-all"
  >
    <div className="flex items-center justify-between gap-2 mb-2">
      <span className="bg-green-500 text-white px-4 py-1.5 rounded-full text-sm font-bold">
        {ride.routeCode}
      </span>
      <ReviewBadge status={ride.reviewStatus} />
    </div>
    <h3 className="text-lg font-bold text-gray-900">{ride.routeName}</h3>
    {ride.variant !== MAIN_VARIANT && (
      <p className="text-sm text-gray-600">Variant: {ride.variant}</p>
    )}
    <p className="text-sm text-gray-600 mb-4">
      Direction: {ride.directionFrom}{" "}
      <MdArrowForward className="inline" role="img" aria-label="to" />{" "}
      <span className="font-semibold">{ride.directionTo}</span>
    </p>

    <div className="flex-1 flex flex-col gap-3 mb-4">
      <RidePlace
        action="Board at"
        typed={from}
        place={ride.board}
        terminalNote="Route terminal, where this direction starts"
        iconColor="text-green-600"
      />
      <RidePlace
        action="Get off at"
        typed={to}
        place={ride.dropOff}
        terminalNote="Route terminal, where this direction ends"
        iconColor="text-blue-600"
      />
    </div>

    <div className="pt-4 border-t border-gray-200">
      <p className="text-sm text-gray-700 mb-2">
        {ride.distanceM === null
          ? "Distance unknown"
          : `Ride distance: ${formatDistance(ride.distanceM)}`}
      </p>
      <FareEstimate fare={ride.estimatedFare} minimumFare={ride.minimumFare} />
      <p className="text-xs text-gray-500 mt-3">
        Source: {sourceName(ride.source)}. Tap to see all stops.
      </p>
    </div>
  </Link>
);

export default RideCard;
