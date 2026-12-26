export const PLACE_TYPES = {
  stop: "Stop",
  street: "Street",
  terminal: "Terminal",
};

const plain = (text) =>
  text
    .normalize("NFD")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();

// Explains how the API matched a typed place to a stop, or null when the names
// are simply the same.
export const describeMatch = (typed, place) => {
  if (place.matchedBy === "street") {
    return `This stop is on ${place.streetName ?? place.matchedText}, which matches "${typed}"`;
  }
  if (plain(place.name) === plain(typed)) return null;
  if (place.matchedBy === "alias") {
    return `"${place.matchedText}" is another name of this stop`;
  }
  return `Matched to your search "${typed}"`;
};
