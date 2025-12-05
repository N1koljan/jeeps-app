// src/services/routesApi.js

const API_URL = 'http://localhost:8080/api/routes';

// Helper function to get token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Helper function to create headers with auth token
const getHeaders = () => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json'
  };

  // Only add Authorization header if token exists
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

// Get all routes
export const getAllRoutes = async () => {
  try {
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: getHeaders()
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch routes');
    }

    return await response.json();
  } catch (error) {
    console.error('Get routes error:', error);
    throw error;
  }
};

// Search routes
export const searchRoutes = async (query) => {
  try {
    const response = await fetch(`${API_URL}/search?query=${encodeURIComponent(query)}`, {
      method: 'GET',
      headers: getHeaders()
    });

    // Log the response for debugging
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);

    const text = await response.text();
    console.log('Response text:', text);

    if (!response.ok) {
      let error;
      try {
        error = JSON.parse(text);
      } catch (e) {
        throw new Error(`Server error: ${response.status} - ${text}`);
      }
      throw new Error(error.error || 'Failed to search routes');
    }

    // Parse the text as JSON
    if (!text) {
      return []; // Return empty array if no content
    }

    return JSON.parse(text);
  } catch (error) {
    console.error('Search routes error:', error);
    throw error;
  }
};

// Get autocomplete suggestions
export const getRouteSuggestions = async (query) => {
  try {
    const response = await fetch(`${API_URL}/suggestions?query=${encodeURIComponent(query)}`, {
      method: 'GET',
      headers: getHeaders()
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get suggestions');
    }

    return await response.json();
  } catch (error) {
    console.error('Get suggestions error:', error);
    throw error;
  }
};

// Get route by code
export const getRouteByCode = async (code) => {
  try {
    const response = await fetch(`${API_URL}/${code}`, {
      method: 'GET',
      headers: getHeaders()
    });

    if (!response.ok) {
      throw new Error('Route not found');
    }

    return await response.json();
  } catch (error) {
    console.error('Get route error:', error);
    throw error;
  }
};