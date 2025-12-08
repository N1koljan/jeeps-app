import api from './api'; // Your axios instance

// Get user's favorite routes count
export const getUserFavoritesCount = async () => {
  try {
    const response = await api.get('/favorites');
    console.log('Favorites API Response:', response.data);

    // Handle different possible response structures
    if (Array.isArray(response.data)) {
      return response.data.length;
    }
    if (response.data.favorites && Array.isArray(response.data.favorites)) {
      return response.data.favorites.length;
    }
    if (response.data.data && Array.isArray(response.data.data)) {
      return response.data.data.length;
    }

    console.warn('Unexpected favorites response structure:', response.data);
    return 0;
  } catch (error) {
    console.error('Error fetching favorites count:', error.response?.data || error.message);
    throw error;
  }
};

// Get user's reviews count
export const getUserReviewsCount = async () => {
  try {
    const response = await api.get('/reviews/user/my-reviews');
    console.log('Reviews API Response:', response.data);

    // Handle different possible response structures
    if (Array.isArray(response.data)) {
      return response.data.length;
    }
    if (response.data.reviews && Array.isArray(response.data.reviews)) {
      return response.data.reviews.length;
    }
    if (response.data.data && Array.isArray(response.data.data)) {
      return response.data.data.length;
    }

    console.warn('Unexpected reviews response structure:', response.data);
    return 0;
  } catch (error) {
    console.error('Error fetching reviews count:', error.response?.data || error.message);
    throw error;
  }
};

// Get user's reviews/feedback for display
export const getUserReviews = async () => {
  try {
    const response = await api.get('/reviews/user/my-reviews');
    console.log('User Reviews Full Response:', response.data);

    let reviewsArray = [];

    if (Array.isArray(response.data)) {
      reviewsArray = response.data;
    } else if (response.data.reviews && Array.isArray(response.data.reviews)) {
      reviewsArray = response.data.reviews;
    } else if (response.data.data && Array.isArray(response.data.data)) {
      reviewsArray = response.data.data;
    }

    return reviewsArray.map(review => {
      console.log('Processing review:', review);

      // Handle null or missing route
      let routeName = `Route ${review.routeCode}`;
      if (review.route && review.route.routeName) {
        routeName = review.route.routeName;
      }

      return {
        id: review.id,
        route: routeName,
        comment: review.comment,
        rating: review.rating,
        date: review.createdAt,
      };
    });
  } catch (error) {
    console.error('Error fetching user reviews:', error);
    throw error;
  }
};