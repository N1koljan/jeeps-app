import { useState } from "react";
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

const ProfilePage = () => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // User data
  const [userData, setUserData] = useState({
    name: "John Doe",
    email: "johndoe@gmail.com",
    initials: "JD",
  });

  // Form states
  const [editForm, setEditForm] = useState({
    name: userData.name,
    email: userData.email,
  });

  const [settings, setSettings] = useState({
    pushNotifications: true,
    darkMode: false,
  });

  // Activity data - default to 0
  const activityData = {
    favoriteRoutes: 0,
    reviewsGiven: 0,
    routesSearched: 0,
  };

  // Feedback history - empty by default
  const feedbackHistory = [];

  const handleEditProfile = (e) => {
    e.preventDefault();
    setUserData({
      ...userData,
      name: editForm.name,
      email: editForm.email,
      initials: editForm.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase(),
    });
    setShowEditModal(false);
  };

  const handleSaveSettings = () => {
    setShowSettingsModal(false);
  };

  const handleLogout = () => {
    setShowLogoutModal(false);
    console.log("Logging out...");
    // Add your logout logic here
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <MdStar
        key={`star-${index}`}
        className={index < rating ? "text-green-500" : "text-gray-300"}
      />
    ));
  };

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
                {userData.name}
              </h2>
              <p className="text-sm text-gray-600">{userData.email}</p>
            </div>
            <button
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-700 text-sm font-semibold hover:bg-gray-50 hover:border-green-500 hover:text-green-600 transition-all w-full md:w-auto justify-center"
              onClick={() => {
                setEditForm({ name: userData.name, email: userData.email });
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

            {/* Activity Section */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Activity</h3>
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center py-3 border-b border-gray-200">
                  <span className="text-sm text-gray-600 font-medium">
                    Favorite Routes
                  </span>
                  <span className="text-xl font-bold text-green-600">
                    {activityData.favoriteRoutes}
                  </span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-200">
                  <span className="text-sm text-gray-600 font-medium">
                    Reviews Given
                  </span>
                  <span className="text-xl font-bold text-green-600">
                    {activityData.reviewsGiven}
                  </span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-sm text-gray-600 font-medium">
                    Routes Searched
                  </span>
                  <span className="text-xl font-bold text-green-600">
                    {activityData.routesSearched}
                  </span>
                </div>
              </div>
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
                  htmlFor="edit-name"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Full Name
                </label>
                <input
                  id="edit-name"
                  type="text"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  required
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
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all"
                />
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
              {feedbackHistory.length === 0 ? (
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
                          {feedback.date}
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