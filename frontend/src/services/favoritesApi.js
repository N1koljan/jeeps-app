// src/services/favoritesApi.js

const API_URL = 'http://localhost:8080/api/favorites';

// Helper function to get token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Helper function to create headers with auth token
const getHeaders = () => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

// Get all user's favorites
export const getFavorites = async () => {
  try {
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: getHeaders()
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch favorites');
    }

    return await response.json();
  } catch (error) {
    console.error('Get favorites error:', error);
    throw error;
  }
};

// Add a route to favorites
export const addFavorite = async (routeData) => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(routeData)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add favorite');
    }

    return await response.json();
  } catch (error) {
    console.error('Add favorite error:', error);
    throw error;
  }
};

// Remove a route from favorites
export const removeFavorite = async (routeCode) => {
  try {
    const response = await fetch(`${API_URL}/${routeCode}`, {
      method: 'DELETE',
      headers: getHeaders()
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to remove favorite');
    }

    return await response.json();
  } catch (error) {
    console.error('Remove favorite error:', error);
    throw error;
  }
};

// Check if a route is favorited
export const checkFavorite = async (routeCode) => {
  try {
    const response = await fetch(`${API_URL}/check/${routeCode}`, {
      method: 'GET',
      headers: getHeaders()
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to check favorite');
    }

    const data = await response.json();
    return data.isFavorited;
  } catch (error) {
    console.error('Check favorite error:', error);
    throw error;
  }
};