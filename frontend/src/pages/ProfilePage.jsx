import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  MdEdit,
  MdSettings,
  MdFeedback,
  MdLogout,
  MdChevronRight,
  MdClose,
  MdStar,
} from "react-icons/md";
import Navbar from "../components/layout/Navbar";
import { getUserProfile, updateUserProfile, logoutUser } from "../services/userApi";
import { getUserFavoritesCount, getUserReviewsCount, getUserReviews } from "../services/statsApi";

const ProfilePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // User data from backend
  const [userData, setUserData] = useState({
    id: null,
    username: "",
    email: "",
    isActive: true,
    createdAt: null,
    updatedAt: null,
    initials: "",
  });

  // Form states
  const [editForm, setEditForm] = useState({
    username: "",
    email: "",
    currentPassword: "",
    newPassword: "",
  });

  const [settings, setSettings] = useState({
    pushNotifications: true,
    darkMode: false,
  });

  // Activity data - fetch from backend (removed routesSearched)
  const [activityData, setActivityData] = useState({
    favoriteRoutes: 0,
    reviewsGiven: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // Feedback history - fetch from backend
  const [feedbackHistory, setFeedbackHistory] = useState([]);
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  // Auto-hide success/error messages after 5 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  // Fetch user profile on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        const profile = await getUserProfile();

        const initials = profile.username
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase();

        setUserData({
          ...profile,
          initials,
        });
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        setError(err.message);

        // If unauthorized, redirect to login
        if (err.message.includes('401') || err.message.includes('Unauthorized')) {
          localStorage.removeItem('token');
          navigate('/signin');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // Fetch user reviews/feedback when modal opens
  useEffect(() => {
    const fetchFeedback = async () => {
      if (showFeedbackModal) {
        try {
          setLoadingFeedback(true);
          const reviews = await getUserReviews();
          setFeedbackHistory(reviews);
        } catch (error) {
          console.error('Failed to fetch feedback:', error);
          setFeedbackHistory([]);
        } finally {
          setLoadingFeedback(false);
        }
      }
    };

    fetchFeedback();
  }, [showFeedbackModal]);

  // Fetch activity stats (removed route searches)
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoadingStats(true);
        console.log('Starting to fetch stats...');

        // Fetch favorites count
        let favoritesCount = 0;
        try {
          favoritesCount = await getUserFavoritesCount();
          console.log('Favorites count:', favoritesCount);
        } catch (error) {
          console.error('Failed to fetch favorites:', error);
          // Continue with default value
        }

        // Fetch reviews count
        let reviewsCount = 0;
        try {
          reviewsCount = await getUserReviewsCount();
          console.log('Reviews count:', reviewsCount);
        } catch (error) {
          console.error('Failed to fetch reviews:', error);
          // Continue with default value
        }

        // Update state with all counts
        setActivityData({
          favoriteRoutes: favoritesCount,
          reviewsGiven: reviewsCount,
        });

        console.log('Stats updated successfully:', {
          favoriteRoutes: favoritesCount,
          reviewsGiven: reviewsCount,
        });
      } catch (err) {
        console.error('Unexpected error fetching stats:', err);
        // Keep default values (0)
      } finally {
        setLoadingStats(false);
      }
    };

    // Only fetch stats if user is loaded
    if (userData.id) {
      console.log('User ID found, fetching stats for user:', userData.id);
      fetchStats();
    } else {
      console.log('No user ID, skipping stats fetch');
    }
  }, [userData.id]);

  const handleEditProfile = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      // Prepare update data - only send fields that are filled
      const updateData = {};

      if (editForm.username && editForm.username !== userData.username) {
        updateData.username = editForm.username;
      }

      if (editForm.email && editForm.email !== userData.email) {
        updateData.email = editForm.email;
      }

      if (showPasswordSection && editForm.currentPassword && editForm.newPassword) {
        updateData.currentPassword = editForm.currentPassword;
        updateData.newPassword = editForm.newPassword;
      }

      // Only make API call if there are changes
      if (Object.keys(updateData).length === 0) {
        setShowEditModal(false);
        return;
      }

      const updatedProfile = await updateUserProfile(updateData);

      const initials = updatedProfile.username
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase();

      setUserData({
        ...updatedProfile,
        initials,
      });

      // Reset form
      setEditForm({
        username: "",
        email: "",
        currentPassword: "",
        newPassword: "",
      });
      setShowPasswordSection(false);
      setShowEditModal(false);

      // Show success message
      setSuccessMessage("Profile updated successfully!");
    } catch (err) {
      console.error("Failed to update profile:", err);
      setErrorMessage(err.message || "Failed to update profile");
    }
  };

  const handleSaveSettings = () => {
    // Settings are stored locally for now
    // You can extend this to save to backend if needed
    setShowSettingsModal(false);
    setSuccessMessage("Settings saved successfully!");
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      setShowLogoutModal(false);
      navigate('/signin');
    } catch (err) {
      console.error("Logout error:", err);
      // Even if API call fails, remove token and redirect
      localStorage.removeItem('token');
      navigate('/signin');
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <MdStar
        key={`star-${index}`}
        className={index < rating ? "text-green-500" : "text-gray-300"}
      />
    ));
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !userData.id) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Header Section */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 px-6 py-12 text-white">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-3 flex items-center gap-3">
            <span className="text-4xl">👤</span> My Profile
          </h1>
          <p className="text-base opacity-95">
            Manage your account and preferences
          </p>
        </div>
      </div>

      {/* Success Alert */}
      {successMessage && (
        <div className="px-6 pt-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3 animate-fade-in">
              <svg className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-green-800">Success!</h3>
                <p className="text-sm text-green-700 mt-1">{successMessage}</p>
              </div>
              <button
                onClick={() => setSuccessMessage("")}
                className="text-green-500 hover:text-green-700 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <div className="px-6 pt-6">
          <div className="max-w-4xl mx-auto">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 animate-fade-in">
              <svg className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{errorMessage}</p>
              </div>
              <button
                onClick={() => setErrorMessage("")}
                className="text-red-500 hover:text-red-700 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="px-6 py-10">
        <div className="max-w-4xl mx-auto">
          {/* User Card */}
          <div className="bg-white rounded-xl p-8 mb-6 flex flex-col md:flex-row items-center gap-6 border border-gray-200">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-green-600 text-white flex items-center justify-center text-3xl font-bold flex-shrink-0">
              {userData.initials}
            </div>
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                {userData.username}
              </h2>
              <p className="text-sm text-gray-600">{userData.email}</p>
              {userData.createdAt && (
                <p className="text-xs text-gray-400 mt-1">
                  Member since {new Date(userData.createdAt).toLocaleDateString()}
                </p>
              )}
            </div>
            <button
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-700 text-sm font-semibold hover:bg-gray-50 hover:border-green-500 hover:text-green-600 transition-all w-full md:w-auto justify-center"
              onClick={() => {
                setEditForm({
                  username: userData.username,
                  email: userData.email,
                  currentPassword: "",
                  newPassword: ""
                });
                setShowPasswordSection(false);
                setShowEditModal(true);
              }}
            >
              <MdEdit /> Edit Profile
            </button>
          </div>

          {/* Profile Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Account Settings Section */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Account Settings
              </h3>
              <div className="flex flex-col gap-2">
                <button
                  className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 hover:border-green-500 transition-all w-full text-left"
                  onClick={() => setShowSettingsModal(true)}
                >
                  <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                    <MdSettings className="text-xl text-gray-600" />
                    <span>Settings</span>
                  </div>
                  <MdChevronRight className="text-xl text-gray-400" />
                </button>
                <button
                  className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 hover:border-green-500 transition-all w-full text-left"
                  onClick={() => setShowFeedbackModal(true)}
                >
                  <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                    <MdFeedback className="text-xl text-gray-600" />
                    <span>My Feedback</span>
                  </div>
                  <MdChevronRight className="text-xl text-gray-400" />
                </button>
              </div>
            </div>

            {/* Activity Section - Routes Searched removed */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Activity</h3>
              {loadingStats ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center py-3 border-b border-gray-200">
                    <span className="text-sm text-gray-600 font-medium">
                      Favorite Routes
                    </span>
                    <span className="text-xl font-bold text-green-600">
                      {activityData.favoriteRoutes}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-3">
                    <span className="text-sm text-gray-600 font-medium">
                      Reviews Given
                    </span>
                    <span className="text-xl font-bold text-green-600">
                      {activityData.reviewsGiven}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Logout Button - Centered with max width */}
          <div className="flex justify-center">
            <button
              className="flex items-center justify-center gap-2 py-3.5 px-8 bg-white border border-red-500 rounded-lg text-red-500 text-base font-semibold hover:bg-red-500 hover:text-white transition-all max-w-xs w-full"
              onClick={() => setShowLogoutModal(true)}
            >
              <MdLogout /> Log Out
            </button>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-5"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 text-center">
              <div className="mb-4 flex justify-center">
                <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
                  <MdLogout className="text-3xl text-red-500" />
                </div>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                Log Out?
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                Are you sure you want to log out of your account?
              </p>
              <div className="flex gap-3">
                <button
                  className="flex-1 py-3 px-6 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
                  onClick={() => setShowLogoutModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="flex-1 py-3 px-6 bg-red-500 rounded-lg text-sm font-semibold text-white hover:bg-red-600 transition-all"
                  onClick={handleLogout}
                >
                  Log Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-5"
          onClick={() => setShowEditModal(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  Edit Profile
                </h2>
                <p className="text-sm text-gray-600">
                  Update your profile information
                </p>
              </div>
              <button
                className="text-gray-600 hover:text-gray-900 text-2xl transition-colors"
                onClick={() => setShowEditModal(false)}
              >
                <MdClose />
              </button>
            </div>
            <form onSubmit={handleEditProfile} className="p-6">
              <div className="mb-5">
                <label
                  htmlFor="edit-username"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Username
                </label>
                <input
                  id="edit-username"
                  type="text"
                  value={editForm.username}
                  onChange={(e) =>
                    setEditForm({ ...editForm, username: e.target.value })
                  }
                  placeholder={userData.username}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all"
                />
              </div>
              <div className="mb-5">
                <label
                  htmlFor="edit-email"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Email
                </label>
                <input
                  id="edit-email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                  placeholder={userData.email}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all"
                />
              </div>

              {/* Change Password Section */}
              <div className="mb-5 pt-5 border-t border-gray-200">
                <button
                  type="button"
                  className="text-sm font-semibold text-green-600 hover:text-green-700 mb-3"
                  onClick={() => setShowPasswordSection(!showPasswordSection)}
                >
                  {showPasswordSection ? "Hide" : "Change Password"}
                </button>

                {showPasswordSection && (
                  <div className="space-y-4 mt-3">
                    <div>
                      <label
                        htmlFor="current-password"
                        className="block text-sm font-semibold text-gray-700 mb-2"
                      >
                        Current Password
                      </label>
                      <input
                        id="current-password"
                        type="password"
                        value={editForm.currentPassword}
                        onChange={(e) =>
                          setEditForm({ ...editForm, currentPassword: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="new-password"
                        className="block text-sm font-semibold text-gray-700 mb-2"
                      >
                        New Password
                      </label>
                      <input
                        id="new-password"
                        type="password"
                        value={editForm.newPassword}
                        onChange={(e) =>
                          setEditForm({ ...editForm, newPassword: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Must be at least 6 characters
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  className="flex-1 py-3 px-6 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-6 bg-green-500 rounded-lg text-sm font-semibold text-white hover:bg-green-600 transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-5"
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  Settings
                </h2>
                <p className="text-sm text-gray-600">
                  Manage your app preferences
                </p>
              </div>
              <button
                className="text-gray-600 hover:text-gray-900 text-2xl transition-colors"
                onClick={() => setShowSettingsModal(false)}
              >
                <MdClose />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-5">
              <div className="flex justify-between items-center pb-5 border-b border-gray-200">
                <div>
                  <h4 className="text-base font-semibold text-gray-900 mb-1">
                    Push Notifications
                  </h4>
                  <p className="text-sm text-gray-600">
                    Receive route updates and alerts
                  </p>
                </div>
                <label className="relative inline-block w-12 h-7">
                  <input
                    type="checkbox"
                    checked={settings.pushNotifications}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        pushNotifications: e.target.checked,
                      })
                    }
                    className="opacity-0 w-0 h-0 peer"
                  />
                  <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-green-500 before:content-[''] before:absolute before:h-5 before:w-5 before:left-1 before:bottom-1 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
                </label>
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-base font-semibold text-gray-900 mb-1">
                    Dark Mode
                  </h4>
                  <p className="text-sm text-gray-600">Toggle dark theme</p>
                </div>
                <label className="relative inline-block w-12 h-7">
                  <input
                    type="checkbox"
                    checked={settings.darkMode}
                    onChange={(e) =>
                      setSettings({ ...settings, darkMode: e.target.checked })
                    }
                    className="opacity-0 w-0 h-0 peer"
                  />
                  <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition-all peer-checked:bg-green-500 before:content-[''] before:absolute before:h-5 before:w-5 before:left-1 before:bottom-1 before:bg-white before:rounded-full before:transition-all peer-checked:before:translate-x-5"></span>
                </label>
              </div>
            </div>
            <div className="flex gap-3 px-6 pb-6">
              <button
                className="flex-1 py-3 px-6 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
                onClick={() => setShowSettingsModal(false)}
              >
                Cancel
              </button>
              <button
                className="flex-1 py-3 px-6 bg-green-500 rounded-lg text-sm font-semibold text-white hover:bg-green-600 transition-all"
                onClick={handleSaveSettings}
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback History Modal */}
      {showFeedbackModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-5"
          onClick={() => setShowFeedbackModal(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  My Feedback History
                </h2>
                <p className="text-sm text-gray-600">
                  Reviews and feedback you've submitted
                </p>
              </div>
              <button
                className="text-gray-600 hover:text-gray-900 text-2xl transition-colors"
                onClick={() => setShowFeedbackModal(false)}
              >
                <MdClose />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4 min-h-[200px]">
              {loadingFeedback ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
                </div>
              ) : feedbackHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-15 text-center">
                  <p className="text-base font-semibold text-gray-600 mb-2">
                    No feedback yet
                  </p>
                  <p className="text-sm text-gray-400">
                    Your reviews and feedback will appear here
                  </p>
                </div>
              ) : (
                <>
                  {feedbackHistory.map((feedback) => (
                    <div
                      key={feedback.id}
                      className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      {feedback.route && (
                        <h4 className="text-base font-bold text-gray-900 mb-2">
                          {feedback.route}
                        </h4>
                      )}
                      <p className="text-sm text-gray-700 mb-3">
                        {feedback.comment}
                      </p>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-600">
                          {new Date(feedback.date).toLocaleDateString()}
                        </span>
                        <div className="flex gap-0.5">
                          {renderStars(feedback.rating)}
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;