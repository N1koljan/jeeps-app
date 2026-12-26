export const formatPeso = (amount) => `₱${Number(amount).toFixed(2)}`;

export const formatDistance = (metres) => {
  if (metres === null || metres === undefined) return "Distance unknown";
  return metres < 1000 ? `${metres} m` : `${(metres / 1000).toFixed(1)} km`;
};

// The shortest and longest direction of a route, as one text.
export const formatDistanceRange = (min, max) => {
  const shortest = formatDistance(min);
  const longest = formatDistance(max);
  return shortest === longest
    ? shortest
    : `${shortest.replace(" km", "")} - ${longest}`;
};
