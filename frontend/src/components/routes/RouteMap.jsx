import { useEffect, useState } from "react";
import { MapPin, Maximize2, XCircle } from "lucide-react";
import { ROUTE_MAP_URLS } from "../../constants/routeMaps";

const MapFrame = ({ url, title, height }) => (
  <iframe
    src={url}
    title={title}
    width="100%"
    height={height}
    style={{ border: 0 }}
    allowFullScreen
    loading="lazy"
    referrerPolicy="no-referrer-when-downgrade"
  />
);

const EnlargedMap = ({ url, title, onClose }) => {
  useEffect(() => {
    const closeOnEscape = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="bg-white rounded-xl w-full max-w-6xl h-[80vh] flex flex-col"
      >
        <div className="p-4 sm:p-6 border-b flex items-center justify-between gap-3">
          <h2 className="text-lg sm:text-2xl font-bold">{title}</h2>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close map"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XCircle className="w-6 h-6 text-gray-600" />
          </button>
        </div>
        <div className="flex-1 p-4 sm:p-6">
          <MapFrame url={url} title={title} height="100%" />
        </div>
      </div>
    </div>
  );
};

const RouteMap = ({ route }) => {
  const [enlarged, setEnlarged] = useState(false);
  const url = ROUTE_MAP_URLS[route.routeCode];
  const title = `Route ${route.routeCode} - ${route.routeName}`;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="p-6 border-b flex items-center justify-between gap-3 flex-wrap">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <MapPin className="w-5 h-5 text-green-500" />
          Route Map
        </h3>
        {url && (
          <button
            type="button"
            onClick={() => setEnlarged(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
          >
            <Maximize2 className="w-4 h-4" />
            Enlarge Map
          </button>
        )}
      </div>
      {url ? (
        <>
          <MapFrame url={url} title={`${title} map`} height="256" />
          <p className="px-6 py-3 text-xs text-gray-500">
            This older map is separate from the stop list and may differ from it.
          </p>
        </>
      ) : (
        <p className="p-8 text-center text-gray-500">
          No map for this route yet
        </p>
      )}
      {enlarged && (
        <EnlargedMap
          url={url}
          title={title}
          onClose={() => setEnlarged(false)}
        />
      )}
    </div>
  );
};

export default RouteMap;
