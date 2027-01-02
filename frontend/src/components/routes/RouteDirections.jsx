import { MapPin } from "lucide-react";
import { formatDistance } from "../../utils/format";
import { sourceName, STOP_NOTES } from "../../utils/routes";
import FareEstimate from "./FareEstimate";
import ReviewBadge from "./ReviewBadge";

const Choices = ({ label, options, selected, onSelect }) => (
  <div className="mb-4" role="group" aria-label={label}>
    <p className="text-sm font-semibold text-gray-700 mb-2">{label}</p>
    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === selected}
          onClick={() => onSelect(option.value)}
          className={`px-4 py-2.5 rounded-lg border text-sm font-semibold text-left break-words transition-colors ${
            option.value === selected
              ? "bg-green-500 border-green-500 text-white"
              : "bg-white border-gray-300 text-gray-700 hover:border-green-500"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  </div>
);

const StopMarker = ({ isListed }) => (
  <span
    aria-hidden="true"
    className={`w-3.5 h-3.5 rounded-full border-2 border-green-500 flex-shrink-0 ${
      isListed ? "bg-green-500" : "bg-white"
    }`}
  />
);

const Stop = ({ stop, showNote, endLabel }) => {
  const note = STOP_NOTES[stop.matchMethod];
  const place = [
    stop.streetName,
    stop.distanceFromStartM > 0 &&
      `${formatDistance(stop.distanceFromStartM)} from start`,
  ].filter(Boolean);

  return (
    <li className="relative flex items-center gap-4 py-3 pr-2 hover:bg-gray-50 rounded">
      <span
        aria-hidden="true"
        className="absolute left-1.5 top-0 bottom-0 w-0.5 bg-green-500"
      />
      <span className="relative flex">
        <StopMarker isListed={!note} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-medium break-words">{stop.name}</p>
        {place.length > 0 && (
          <p className="text-xs text-gray-500 break-words">
            {place.join(", ")}
          </p>
        )}
        {showNote && note && (
          <p className="text-xs italic text-gray-500">{note.label}</p>
        )}
      </div>
      {endLabel && (
        <span
          className={`text-xs px-3 py-1 rounded-full font-medium ${
            endLabel === "Start"
              ? "bg-green-100 text-green-700"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          {endLabel}
        </span>
      )}
    </li>
  );
};

const StopList = ({ stops }) => {
  if (stops.length === 0) {
    return (
      <p className="text-center text-gray-500 py-8">
        No stops are known for this direction yet.
      </p>
    );
  }

  const methods = [...new Set(stops.map((stop) => stop.matchMethod))];
  const notedMethods = methods.filter((method) => STOP_NOTES[method]);
  const isMixed = methods.length > 1;

  return (
    <>
      {notedMethods.length > 0 && (
        <div className="mb-4 rounded-lg bg-gray-50 border border-gray-200 px-4 py-3 text-xs text-gray-600 space-y-1">
          {notedMethods.map((method) => (
            <p key={method} className="flex items-start gap-2">
              <span className="mt-0.5 flex">
                <StopMarker isListed={false} />
              </span>
              <span>
                <span className="font-semibold">
                  {isMixed ? STOP_NOTES[method].label : "All stops"}:
                </span>{" "}
                {STOP_NOTES[method].explanation}. It may be wrong.
              </span>
            </p>
          ))}
        </div>
      )}
      <ol
        className="max-h-96 overflow-y-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-600"
        tabIndex={0}
        aria-label="Stops in riding order"
      >
        {stops.map((stop, index) => (
          <Stop
            key={stop.order}
            stop={stop}
            showNote={isMixed}
            endLabel={
              index === 0 ? "Start" : index === stops.length - 1 ? "End" : null
            }
          />
        ))}
      </ol>
    </>
  );
};

const directionName = ({ from, to }) => `${from} → ${to}`;

// Lets the user switch variant and direction, and shows its fare and stops.
const RouteDirections = ({ route, variant, direction, onSelect }) => {
  const returnIsMissing =
    variant.directions.length === 1 && direction.direction !== "loop";

  return (
    <section className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
      <h2 className="font-bold text-2xl mb-6 flex items-center gap-2">
        <MapPin className="w-6 h-6 text-green-500" />
        Route Stops
      </h2>

      {route.variants.length > 1 && (
        <Choices
          label="Variant"
          options={route.variants.map(({ name }) => ({
            value: name,
            label: name,
          }))}
          selected={variant.name}
          onSelect={(name) => onSelect(name, direction.direction)}
        />
      )}
      <Choices
        label="Direction"
        options={variant.directions.map((item) => ({
          value: item.direction,
          label:
            item.direction === "loop"
              ? `${directionName(item)} (loop)`
              : directionName(item),
        }))}
        selected={direction.direction}
        onSelect={(name) => onSelect(variant.name, name)}
      />
      {returnIsMissing && (
        <p className="mb-4 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
          The other direction is missing from our data. The return trip may use
          other streets and stops.
        </p>
      )}

      <div className="mb-6 rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between gap-2 flex-wrap mb-3 text-sm text-gray-700">
          <span>
            {direction.distanceM === null
              ? "Distance unknown"
              : `Full trip: ${formatDistance(direction.distanceM)}`}
          </span>
          <ReviewBadge status={direction.reviewStatus} />
        </div>
        <FareEstimate
          fare={direction.fullTripFare}
          minimumFare={route.minimumFare}
        />
        <p className="text-xs text-gray-500 mt-3">
          Source: {sourceName(direction.source)}.
          {direction.fullTripFare && " Shorter rides can cost less."}
        </p>
      </div>

      <StopList
        key={`${variant.name}-${direction.direction}`}
        stops={direction.stops}
      />
    </section>
  );
};

export default RouteDirections;
