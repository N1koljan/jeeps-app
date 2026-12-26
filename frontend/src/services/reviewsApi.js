import api from "./api";

// Reviews of a route, newest first, with the average rating (null when none).
export const getRouteReviews = async (routeCode) => {
  const path = `/reviews/${encodeURIComponent(routeCode)}`;
  const [reviews, rating] = await Promise.all([
    api.get(path),
    api.get(`${path}/rating`),
  ]);
  return {
    reviews: reviews.data.reviews,
    averageRating: rating.data.averageRating,
    totalReviews: rating.data.totalReviews,
  };
};

export const getMyReviews = async () =>
  (await api.get("/reviews/user/my-reviews")).data.reviews;

export const addReview = async ({ routeCode, rating, comment }) => {
  await api.post("/reviews", { routeCode, rating, comment });
};

export const updateReview = async (reviewId, { rating, comment }) => {
  await api.put(`/reviews/${reviewId}`, { rating, comment });
};

export const deleteReview = async (reviewId) => {
  await api.delete(`/reviews/${reviewId}`);
};
