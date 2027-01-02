import api from "./api";

const favoritePath = (routeCode) => `/favorites/${encodeURIComponent(routeCode)}`;

export const getFavorites = async () => (await api.get("/favorites")).data;

export const addFavorite = async (routeCode) =>
  (await api.post("/favorites", { routeCode })).data;

export const removeFavorite = async (routeCode) => {
  await api.delete(favoritePath(routeCode));
};

export const checkFavorite = async (routeCode) => {
  const { data } = await api.get(
    `/favorites/check/${encodeURIComponent(routeCode)}`
  );
  return data.isFavorited;
};
