import api from "./api";

export const getAllRoutes = async () => (await api.get("/routes")).data;

export const getPopularRoutes = async () =>
  (await api.get("/routes/popular")).data;

export const searchRoutes = async (query) =>
  (await api.get("/routes/search", { params: { query } })).data;

// Up to 5 routes for the search box, by code or name.
export const getRouteSuggestions = async (query) =>
  (await api.get("/routes/suggestions", { params: { query } })).data;

export const getRouteByCode = async (code) => {
  const { data } = await api.get(`/routes/${encodeURIComponent(code)}`);
  // Words such as "popular" are other addresses of the API, not route codes.
  if (!data?.routeCode) {
    throw Object.assign(new Error("Route not found"), { status: 404 });
  }
  return data;
};

export const getDirectRides = async (from, to) =>
  (await api.get("/routes/direct", { params: { from, to } })).data;

// Up to 10 stops, streets and terminals while typing.
export const searchPlaces = async (query) =>
  (await api.get("/stops", { params: { query } })).data;
