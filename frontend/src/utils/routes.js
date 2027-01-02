export const MAIN_VARIANT = "Main";

// Address of a route's page, optionally opened on one variant and direction.
export const routePath = (code, selection) => {
  const query = selection ? `?${new URLSearchParams(selection)}` : "";
  return `/routes/${encodeURIComponent(code)}${query}`;
};

export const sourceName = (source) =>
  source === "legacy" ? "Old list" : "OpenStreetMap";

// How a stop got on the route, when OpenStreetMap does not list it there itself.
export const STOP_NOTES = {
  inferred_from_path: {
    label: "Added from the route path",
    explanation:
      "a mapped jeepney stop beside the route, not listed for this route in OpenStreetMap",
  },
  name_match: {
    label: "From the old list, placed by name",
    explanation: "a name from the old list, found on the map near the route",
  },
  legacy: {
    label: "From the old list",
    explanation: "from the old list, with no known position or distance",
  },
};
